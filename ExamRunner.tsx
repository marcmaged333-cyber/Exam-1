"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { examLabel, type Exam, type Question, type Section } from "@/data/exams";
import {
  type Answers,
  type GradeSummary,
  formatClock,
  formatDuration,
  gradeExam,
  makeToken,
  performanceLabel,
  shuffleExam,
} from "@/lib/exam-utils";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  ClockIcon,
  HistoryIcon,
  LinkIcon,
  ShuffleIcon,
  SparkIcon,
  TrophyIcon,
  UserIcon,
  XIcon,
} from "@/components/icons";

type Phase = "setup" | "running" | "result";

const PRESETS = [10, 15, 20, 30, 45, 60, 90];

const LETTERS = ["A", "B", "C", "D"];

function isQuestionAnswered(question: Question, value: Answers[string] | undefined): boolean {
  if (question.kind === "mcq") return typeof value === "number";
  if (question.kind === "cloze") {
    if (!Array.isArray(value)) return false;
    return question.answers.every((_, index) => (value[index] ?? "").trim().length > 0);
  }
  return typeof value === "string" && value.trim().length > 0;
}

export default function ExamRunner({ exam }: { exam: Exam }) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [studentName, setStudentName] = useState("");
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(20);
  const [randomize, setRandomize] = useState(true);
  const [sections, setSections] = useState<Section[]>(exam.sections);
  const [answers, setAnswers] = useState<Answers>({});
  const [selfGrades, setSelfGrades] = useState<Record<string, boolean>>({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [startedAt, setStartedAt] = useState(0);
  const [token, setToken] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [shareCopied, setShareCopied] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = useMemo(
    () =>
      sections.reduce(
        (sum, section) =>
          sum +
          section.questions.reduce(
            (s, q) => s + (q.kind === "cloze" ? q.answers.length : 1),
            0,
          ),
        0,
      ),
    [sections],
  );

  const answeredCount = useMemo(
    () =>
      sections.reduce(
        (sum, section) =>
          sum +
          section.questions.reduce((s, question) => {
            const value = answers[question.id];
            if (question.kind === "cloze") {
              return s + (Array.isArray(value) ? value.filter((v) => (v ?? "").trim()).length : 0);
            }
            return s + (isQuestionAnswered(question, value) ? 1 : 0);
          }, 0),
        0,
      ),
    [sections, answers],
  );

  const summary: GradeSummary = useMemo(
    () => gradeExam({ ...exam, sections }, answers, selfGrades),
    [exam, sections, answers, selfGrades],
  );

  const persist = useCallback(
    (data: GradeSummary) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaveState("saving");
      saveTimer.current = setTimeout(() => {
        fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token,
            studentName: studentName.trim() || "طالب",
            examKey: exam.key,
            subject: exam.subject,
            modelNumber: exam.modelNumber,
            durationMinutes,
            score: data.score,
            totalMarks: data.totalMarks,
            correctCount: data.correctCount,
            incorrectCount: data.incorrectCount,
            unansweredCount: data.unansweredCount,
            timeSpentSeconds: Math.round((Date.now() - startedAt) / 1000),
            passed: data.percentage >= 50,
            details: {
              model: exam.modelNumber,
              randomize,
              sections: data.sections,
              pending: data.pendingCount,
            },
          }),
        })
          .then((response) => response.json())
          .then((payload) => setSaveState(payload.ok ? "saved" : "failed"))
          .catch(() => setSaveState("failed"));
      }, 350);
    },
    [token, studentName, exam, durationMinutes, startedAt, randomize],
  );

  useEffect(() => {
    if (phase === "result") persist(summary);
  }, [phase, summary, persist]);

  const start = () => {
    const duration = hours * 60 + minutes;
    if (duration <= 0) return;
    setDurationMinutes(duration);
    setSections(shuffleExam(exam, randomize).sections);
    setAnswers({});
    setSelfGrades({});
    setCurrent(0);
    setTimeLeft(duration * 60);
    setStartedAt(Date.now());
    setToken(makeToken());
    setAutoSubmitted(false);
    setSaveState("idle");
    setPhase("running");
  };

  const finish = useCallback(
    (auto: boolean) => {
      setConfirming(false);
      if (auto) setAutoSubmitted(true);
      setPhase("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      setTimeLeft((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && timeLeft === 0) finish(true);
  }, [timeLeft, phase, finish]);

  const setAnswer = (id: string, value: Answers[string]) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const section = sections[current];
  const timeRatio =
    durationMinutes > 0 ? timeLeft / (durationMinutes * 60) : 0;

  /* ----------------------------- SETUP ----------------------------- */

  if (phase === "setup") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-gold-300"
        >
          <ArrowRightIcon className="h-4 w-4" /> العودة للرئيسية
        </Link>

        <div className="glass animate-fade-up rounded-3xl p-6 sm:p-9">
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold-400/15 px-4 py-1.5 text-sm font-bold text-gold-300 ring-1 ring-gold-400/30">
              {examLabel(exam)}
            </span>
            <span className="rounded-full bg-emerald-400/15 px-4 py-1.5 text-sm font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              {exam.totalMarks} درجة
            </span>
            <span className="latin rounded-full bg-white/8 px-4 py-1.5 text-sm text-white/70 ring-1 ring-white/12">
              {exam.grade} • {exam.month}
            </span>
          </div>

          <h1 className="text-3xl font-black leading-snug text-white sm:text-4xl">
            اختبار شهر نوفمبر <span className="text-gold-300">{examLabel(exam)}</span>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-white/65">
            حدّد اسمك والمدة المناسبة لك، وبعدها ابدأ. ترتيب الأسئلة والأقسام بيتغيّر عشوائيًا في كل
            مرة، والامتحان بيتسلّم تلقائيًا لما الوقت يخلص.
          </p>

          <div className="mt-8 grid gap-6">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-bold text-white/85">
                <UserIcon className="h-4 w-4 text-gold-300" /> اسم الطالب (اختياري)
              </span>
              <input
                value={studentName}
                onChange={(event) => setStudentName(event.target.value)}
                placeholder="اكتب اسمك هنا"
                maxLength={60}
                className="field w-full rounded-2xl px-4 py-3 text-base text-white placeholder:text-white/30"
              />
            </label>

            <div>
              <span className="mb-2 flex items-center gap-2 text-sm font-bold text-white/85">
                <ClockIcon className="h-4 w-4 text-gold-300" /> مدة الامتحان
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => {
                  const active = hours * 60 + minutes === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setHours(0);
                        setMinutes(preset);
                      }}
                      className={`rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                        active
                          ? "bg-gold-400 text-night-950 shadow-lg shadow-gold-500/25"
                          : "btn-soft text-white/75"
                      }`}
                    >
                      {formatDuration(preset)}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
                <span className="text-sm font-bold text-white/75">مدة مخصّصة:</span>
                <select
                  value={hours}
                  onChange={(event) => setHours(Number(event.target.value))}
                  className="field rounded-xl px-3 py-2 text-sm text-white"
                >
                  {[0, 1, 2, 3, 4].map((value) => (
                    <option key={value} value={value} className="bg-night-900">
                      {value === 0 ? "0 ساعة" : value === 1 ? "ساعة واحدة" : `${value} ساعات`}
                    </option>
                  ))}
                </select>
                <span className="text-white/40">+</span>
                <select
                  value={minutes}
                  onChange={(event) => setMinutes(Number(event.target.value))}
                  className="field rounded-xl px-3 py-2 text-sm text-white"
                >
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((value) => (
                    <option key={value} value={value} className="bg-night-900">
                      {value} دقيقة
                    </option>
                  ))}
                </select>
                <span className="ms-auto rounded-xl bg-brand-500/20 px-3 py-1.5 text-sm font-bold text-brand-200 ring-1 ring-brand-400/30">
                  الإجمالي: {formatDuration(hours * 60 + minutes)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRandomize((value) => !value)}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/4 p-4 text-start transition hover:border-white/25"
            >
              <span className="flex items-center gap-3">
                <ShuffleIcon className="h-6 w-6 text-emerald-300" />
                <span>
                  <span className="block text-sm font-bold text-white">ترتيب عشوائي للأسئلة</span>
                  <span className="block text-xs text-white/55">
                    كل محاولة هتلاقي الأسئلة والأقسام بترتيب مختلف
                  </span>
                </span>
              </span>
              <span
                className={`relative h-7 w-13 shrink-0 rounded-full transition ${
                  randomize ? "bg-emerald-400" : "bg-white/15"
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                    randomize ? "right-1" : "right-7"
                  }`}
                />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={start}
            disabled={hours * 60 + minutes <= 0}
            className="btn-primary mt-8 w-full rounded-2xl px-6 py-4 text-lg font-black"
          >
            ابدأ الامتحان • {formatDuration(hours * 60 + minutes)}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(`${window.location.origin}/exam/${exam.key}`)
                  .then(() => setShareCopied(true))
                  .catch(() => undefined);
                window.setTimeout(() => setShareCopied(false), 2500);
              }}
              className="btn-soft inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white/80"
            >
              <LinkIcon className="h-4 w-4 text-emerald-300" />
              {shareCopied ? "تم نسخ اللينك ✓" : "انسخ لينك الامتحان وابعته لصحابك"}
            </button>
            <Link
              href="/reminders"
              className="btn-soft inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white/80"
            >
              <BellIcon className="h-4 w-4 text-gold-300" /> حدّد ميعاد للامتحان ده
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------- RUNNING ---------------------------- */

  if (phase === "running" && section) {
    const isLast = current === sections.length - 1;
    return (
      <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-6">
        <div className="glass sticky top-3 z-30 rounded-3xl p-4 shadow-2xl shadow-black/40">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0">
                <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
                  <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    stroke={timeLeft <= 60 ? "#fb7185" : "#ffc24d"}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 24}
                    strokeDashoffset={2 * Math.PI * 24 * (1 - Math.max(0, Math.min(1, timeRatio)))}
                    style={{ transition: "stroke-dashoffset 1s linear" }}
                  />
                </svg>
                <span
                  className={`latin absolute inset-0 flex items-center justify-center text-[13px] font-bold ${
                    timeLeft <= 60 ? "animate-tick text-rose-300" : "text-white"
                  }`}
                >
                  {formatClock(timeLeft)}
                </span>
              </div>
              <div>
                <p className="text-xs text-white/50">الوقت المتبقي</p>
                <p className="text-sm font-bold text-white">
                  أجبت {answeredCount} من {totalQuestions}
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-1.5">
              {sections.map((item, index) => {
                const state =
                  index === current ? "current" : index < current ? "done" : "todo";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrent(index)}
                    aria-label={`القسم ${index + 1}`}
                    className={`h-2.5 flex-1 rounded-full transition ${
                      state === "current"
                        ? "bg-gold-400"
                        : state === "done"
                          ? "bg-emerald-400/70"
                          : "bg-white/12"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="btn-primary rounded-2xl px-5 py-3 text-sm font-black"
            >
              إنهاء وتسليم
            </button>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-gradient-to-l from-gold-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${(answeredCount / Math.max(1, totalQuestions)) * 100}%` }}
            />
          </div>
        </div>

        <div key={section.id} className="animate-fade-up">
          <SectionCard
            section={section}
            index={current}
            total={sections.length}
            answers={answers}
            setAnswer={setAnswer}
          />
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrent((value) => Math.max(0, value - 1))}
            disabled={current === 0}
            className="btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/80 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowRightIcon className="h-4 w-4" /> القسم السابق
          </button>

          <span className="text-xs text-white/45">
            القسم {current + 1} من {sections.length}
          </span>

          {isLast ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black"
            >
              <CheckIcon className="h-4 w-4" /> إنهاء الامتحان
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrent((value) => Math.min(sections.length - 1, value + 1))}
              className="btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
            >
              القسم التالي <ArrowLeftIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {confirming && (
          <ConfirmDialog
            answered={answeredCount}
            total={totalQuestions}
            onCancel={() => setConfirming(false)}
            onConfirm={() => finish(false)}
          />
        )}
      </div>
    );
  }

  /* ----------------------------- RESULT ---------------------------- */

  return (
    <ResultView
      exam={exam}
      sections={sections}
      summary={summary}
      selfGrades={selfGrades}
      setSelfGrades={setSelfGrades}
      studentName={studentName}
      saveState={saveState}
      autoSubmitted={autoSubmitted}
      durationLabel={formatDuration(durationMinutes)}
      onRestart={() => {
        setPhase("setup");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );
}

/* ------------------------------------------------------------------ */

function SectionCard({
  section,
  index,
  total,
  answers,
  setAnswer,
}: {
  section: Section;
  index: number;
  total: number;
  answers: Answers;
  setAnswer: (id: string, value: Answers[string]) => void;
}) {
  const number = useRef(0);
  number.current = 0;

  let lastGroup: string | undefined;

  return (
    <section className="glass mt-5 rounded-3xl p-5 sm:p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs font-bold text-gold-300">
            السؤال {index + 1} من {total}
          </p>
          <h2 className="latin mt-1 text-lg font-extrabold text-white sm:text-xl">
            {index + 1}. {section.title}
          </h2>
          <p className="mt-1 text-sm text-white/50">{section.titleAr}</p>
        </div>
        <span className="latin rounded-2xl bg-white/8 px-4 py-2 text-sm font-bold text-white/80 ring-1 ring-white/12">
          {section.marks} Marks
        </span>
      </header>

      {section.passage && (
        <div className="paper-shadow mb-7 rounded-2xl border border-gold-400/20 bg-gradient-to-br from-[#fdfbf5] to-[#f3ecdd] p-5 text-slate-800 sm:p-6">
          <p className="latin text-[15px] leading-8 sm:text-base">{section.passage}</p>
        </div>
      )}

      <div className="space-y-7">
        {section.questions.map((question, questionIndex) => {
          const showGroup = question.groupLabel && question.groupLabel !== lastGroup;
          lastGroup = question.groupLabel;
          number.current += 1;
          const displayNumber = number.current;
          return (
            <div key={question.id}>
              {showGroup && (
                <div className="mb-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/8 px-4 py-3">
                  <p className="latin text-sm font-extrabold text-emerald-200">
                    {question.groupLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-100/60">
                    {question.groupLabel === "Choose the correct answer:"
                      ? "اختر الإجابة الصحيحة"
                      : "أجب عن الأسئلة التالية"}
                  </p>
                </div>
              )}
              <QuestionView
                question={question}
                number={displayNumber}
                value={answers[question.id]}
                onChange={(next) => setAnswer(question.id, next)}
                firstOfSection={questionIndex === 0 && !question.groupLabel}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function QuestionView({
  question,
  number,
  value,
  onChange,
  firstOfSection,
}: {
  question: Question;
  number: number;
  value: Answers[string] | undefined;
  onChange: (value: Answers[string]) => void;
  firstOfSection: boolean;
}) {
  if (question.kind === "mcq") {
    const selected = typeof value === "number" ? value : null;
    return (
      <div className={firstOfSection ? "" : "border-t border-white/8 pt-6"}>
        <p className="latin mb-4 text-[15px] font-semibold text-white sm:text-base">
          <span className="me-2 text-gold-300">{number}.</span>
          {question.prompt}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {question.options.map((option, index) => {
            const active = selected === index;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onChange(index)}
                className={`option-btn latin flex items-center gap-3 rounded-2xl border px-4 py-3 text-start text-sm font-semibold ${
                  active
                    ? "border-gold-400 bg-gold-400/15 text-gold-200 shadow-lg shadow-gold-500/10"
                    : "border-white/12 bg-white/4 text-white/80"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                    active ? "bg-gold-400 text-night-950" : "bg-white/10 text-white/70"
                  }`}
                >
                  {LETTERS[index]}
                </span>
                {option}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (question.kind === "fill") {
    return (
      <div className="border-t border-white/8 pt-6 first:border-0 first:pt-0">
        <p className="latin flex flex-wrap items-center gap-x-2 gap-y-2 text-[15px] font-semibold text-white sm:text-base">
          <span className="text-gold-300">{number}.</span>
          {question.before}
          <input
            value={typeof value === "string" ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="........"
            autoComplete="off"
            className="field latin w-36 rounded-xl px-3 py-2 text-center text-base font-bold text-gold-200 placeholder:text-white/25"
          />
          <span className="rounded-lg bg-white/8 px-2 py-1 text-sm text-white/45">
            ({question.hint})
          </span>
          {question.after}
        </p>
      </div>
    );
  }

  if (question.kind === "cloze") {
    const values = Array.isArray(value) ? value : [];
    const parts = question.text.split(/(\[\d+\])/g).filter(Boolean);
    const usedWords = new Set(values.map((item) => (item ?? "").trim().toLowerCase()));

    const fillNextEmpty = (word: string) => {
      const next = [...values];
      const emptyIndex = next.findIndex((item) => !(item ?? "").trim());
      const target = emptyIndex === -1 ? -1 : emptyIndex;
      if (target === -1) return;
      next[target] = word;
      onChange(next);
    };

    return (
      <div>
        <div className="mb-5 rounded-2xl border border-brand-400/25 bg-brand-500/10 p-4">
          <p className="mb-3 text-xs font-bold text-brand-200">الكلمات المتاحة — اضغط على كلمة لتعبّئ الفراغ:</p>
          <div className="flex flex-wrap gap-2">
            {question.bank.map((word) => {
              const used = usedWords.has(word.toLowerCase());
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => fillNextEmpty(word)}
                  className={`latin rounded-xl border px-3 py-2 text-sm font-bold transition ${
                    used
                      ? "border-white/8 bg-white/4 text-white/30 line-through"
                      : "border-gold-400/35 bg-gold-400/12 text-gold-200 hover:bg-gold-400/25"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>

        <div className="latin paper-shadow rounded-2xl border border-white/10 bg-gradient-to-br from-[#fdfbf5] to-[#f3ecdd] p-5 text-[16px] leading-10 text-slate-800 sm:p-6">
          {parts.map((part) => {
            const match = part.match(/^\[(\d+)\]$/);
            if (!match) return <span key={part}>{part}</span>;
            const blankIndex = Number(match[1]) - 1;
            return (
              <span key={part} className="inline-flex items-center gap-1 align-middle">
                <input
                  value={values[blankIndex] ?? ""}
                  onChange={(event) => {
                    const next = [...values];
                    next[blankIndex] = event.target.value;
                    onChange(next);
                  }}
                  placeholder={`(${match[1]})`}
                  autoComplete="off"
                  className="latin w-28 rounded-lg border-2 border-dashed border-slate-400 bg-white/80 px-2 py-1 text-center text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none sm:w-36"
                />
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-white/8 pt-6 first:border-0 first:pt-0">
      <p className="latin mb-3 text-[15px] font-semibold text-white sm:text-base">
        <span className="me-2 text-gold-300">{number}.</span>
        {question.prompt}
      </p>
      <textarea
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        rows={2}
        placeholder="Type your answer here..."
        className="field latin w-full resize-none rounded-2xl px-4 py-3 text-base text-white placeholder:text-white/25"
      />
    </div>
  );
}

function ConfirmDialog({
  answered,
  total,
  onCancel,
  onConfirm,
}: {
  answered: number;
  total: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const remaining = total - answered;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-950/80 p-4 backdrop-blur-sm">
      <div className="glass animate-pop w-full max-w-md rounded-3xl p-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-300">
          <TrophyIcon className="h-7 w-7" />
        </div>
        <h3 className="text-xl font-black text-white">تسليم الامتحان؟</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/65">
          {remaining > 0
            ? `لسه فيه ${remaining} سؤال من ${total} من غير إجابة. لو سلّمت دلوقتي هتتصحح على اللي أجبت عليه.`
            : `أجبت على كل الأسئلة (${total} من ${total}). جاهز تشوف نتيجتك؟`}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-soft rounded-2xl px-4 py-3 text-sm font-bold text-white/85"
          >
            كمّل الحل
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn-primary rounded-2xl px-4 py-3 text-sm font-black"
          >
            سلّم الآن
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ResultView({
  exam,
  sections,
  summary,
  selfGrades,
  setSelfGrades,
  studentName,
  saveState,
  autoSubmitted,
  durationLabel,
  onRestart,
}: {
  exam: Exam;
  sections: Section[];
  summary: GradeSummary;
  selfGrades: Record<string, boolean>;
  setSelfGrades: (updater: (prev: Record<string, boolean>) => Record<string, boolean>) => void;
  studentName: string;
  saveState: "idle" | "saving" | "saved" | "failed";
  autoSubmitted: boolean;
  durationLabel: string;
  onRestart: () => void;
}) {
  const { label, tone } = performanceLabel(summary.percentage);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-8">
      <div className="glass animate-fade-up overflow-hidden rounded-3xl p-6 sm:p-9">
        {autoSubmitted && (
          <div className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/12 px-4 py-3 text-sm font-bold text-rose-200">
            انتهى الوقت — تم تسليم الامتحان تلقائيًا.
          </div>
        )}

        <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center">
          <div className="relative h-44 w-44 shrink-0">
            <svg viewBox="0 0 160 160" className="h-44 w-44 -rotate-90">
              <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="14" />
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="url(#scoreGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - summary.percentage / 100)}
                style={{ transition: "stroke-dashoffset 1.1s ease-out" }}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="160" y2="160">
                  <stop offset="0%" stopColor="#ffd98a" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-white">{summary.score}</span>
              <span className="text-xs text-white/50">من {summary.totalMarks}</span>
            </div>
          </div>

          <div className="flex-1 text-center sm:text-start">
            <p className="text-sm text-white/55">
              {studentName.trim() ? `نتيجة ${studentName.trim()} في` : "نتيجتك في"}{" "}
              {examLabel(exam)} • {durationLabel}
            </p>
            <h1 className={`mt-1 text-4xl font-black ${tone}`}>{label}</h1>
            <p className="mt-2 text-sm text-white/60">{summary.percentage}% من الدرجة الكلية</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <StatChip tone="text-emerald-300" label="صحيح" value={summary.correctCount} />
              <StatChip tone="text-rose-300" label="خطأ" value={summary.incorrectCount} />
              <StatChip tone="text-white/60" label="بدون إجابة" value={summary.unansweredCount} />
              {summary.pendingCount > 0 && (
                <StatChip tone="text-gold-300" label="بانتظار تقييمك" value={summary.pendingCount} />
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {summary.sections.map((item, index) => (
            <div key={item.id} className="rounded-2xl border border-white/10 bg-white/4 p-4">
              <p className="text-xs font-bold text-white/55">القسم {index + 1}</p>
              <p className="latin mt-1 line-clamp-2 text-xs text-white/70">{item.title}</p>
              <p className="mt-3 text-lg font-black text-white">
                {item.earned} <span className="text-sm font-bold text-white/40">/ {item.marks}</span>
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-gold-400 to-emerald-400"
                  style={{ width: `${(item.earned / Math.max(1, item.marks)) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black"
          >
            <ShuffleIcon className="h-4 w-4" /> أعد المحاولة بترتيب جديد
          </button>
          <Link
            href="/"
            className="btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
          >
            العودة للرئيسية
          </Link>
          <Link
            href="/history"
            className="btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
          >
            <HistoryIcon className="h-4 w-4" /> سجل النتائج
          </Link>
          <span className="ms-auto flex items-center gap-2 text-xs text-white/45">
            {saveState === "saving" && <SparkIcon className="h-4 w-4 animate-pulse text-gold-300" />}
            {saveState === "saving" && "جارٍ حفظ النتيجة..."}
            {saveState === "saved" && (
              <>
                <CheckIcon className="h-4 w-4 text-emerald-300" /> تم حفظ النتيجة في سجلك
              </>
            )}
            {saveState === "failed" && "تعذّر الحفظ — النتيجة معروضة لك"}
          </span>
        </div>
      </div>

      {summary.pendingCount > 0 && (
        <div className="glass mt-6 rounded-3xl border-gold-400/25 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-gold-200">
            <SparkIcon className="h-4 w-4" />
            عندك {summary.pendingCount} سؤال مقالي — قارن إجابتك بالإجابة النموذجية وقيّمها بنفسك، والدرجة
            هتتحدّث فورًا.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {sections.map((section, sectionIndex) => {
          const sectionResults = summary.results.filter((item) => item.sectionId === section.id);
          return (
            <div key={section.id} className="glass rounded-3xl p-5 sm:p-7">
              <header className="mb-5 border-b border-white/10 pb-4">
                <p className="text-xs font-bold text-gold-300">القسم {sectionIndex + 1}</p>
                <h2 className="latin mt-1 text-base font-extrabold text-white">{section.title}</h2>
              </header>

              <div className="space-y-5">
                {section.questions.map((question) => {
                  const related = sectionResults.filter(
                    (item) => item.id === question.id || item.id.startsWith(`${question.id}-b`),
                  );
                  return (
                    <div key={question.id} className="rounded-2xl border border-white/8 bg-white/3 p-4">
                      {question.kind === "cloze" ? (
                        <div>
                          <p className="latin mb-3 text-sm font-semibold text-white">
                            {section.title}
                          </p>
                          <div className="space-y-2">
                            {related.map((item) => (
                              <ResultRow key={item.id} item={item} />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="latin mb-3 text-sm font-semibold text-white">
                            {question.kind === "mcq" || question.kind === "written"
                              ? question.prompt
                              : `${question.before}____${question.after} (${question.hint})`}
                          </p>
                          {related.map((item) => (
                            <div key={item.id}>
                              <ResultRow item={item} />
                              {question.kind === "written" && item.studentAnswer !== "—" && (
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <span className="text-xs text-white/50">تقييمك لإجابتك:</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelfGrades((prev) => ({ ...prev, [question.id]: true }))
                                    }
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                                      selfGrades[question.id] === true
                                        ? "bg-emerald-400 text-night-950"
                                        : "btn-soft text-emerald-200"
                                    }`}
                                  >
                                    <CheckIcon className="h-3.5 w-3.5" /> صحيحة
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelfGrades((prev) => ({ ...prev, [question.id]: false }))
                                    }
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                                      selfGrades[question.id] === false
                                        ? "bg-rose-400 text-night-950"
                                        : "btn-soft text-rose-200"
                                    }`}
                                  >
                                    <XIcon className="h-3.5 w-3.5" /> خاطئة
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ResultRow({ item }: { item: GradeSummary["results"][number] }) {
  const tone =
    item.correct === true
      ? "border-emerald-400/30 bg-emerald-400/10"
      : item.correct === false
        ? "border-rose-400/30 bg-rose-400/10"
        : "border-gold-400/25 bg-gold-400/8";

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3 py-2 ${tone}`}>
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
          item.correct === true
            ? "bg-emerald-400 text-night-950"
            : item.correct === false
              ? "bg-rose-400 text-night-950"
              : "bg-gold-400 text-night-950"
        }`}
      >
        {item.correct === true ? (
          <CheckIcon className="h-3.5 w-3.5" />
        ) : item.correct === false ? (
          <XIcon className="h-3.5 w-3.5" />
        ) : (
          <span className="text-[10px] font-black">?</span>
        )}
      </span>
      <span className="latin text-sm text-white/85">
        <span className="text-white/40">إجابتك: </span>
        {item.studentAnswer || "—"}
      </span>
      <span className="latin text-sm text-emerald-200">
        <span className="text-white/40">الصحيح: </span>
        {item.correctAnswer}
      </span>
      <span className="ms-auto text-xs font-bold text-white/50">
        {item.earned}/{item.marks}
      </span>
    </div>
  );
}

function StatChip({ tone, label, value }: { tone: string; label: string; value: number }) {
  return (
    <span className={`rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold ${tone}`}>
      {label}: {value}
    </span>
  );
}
