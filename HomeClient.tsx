"use client";

import Link from "next/link";
import { useState } from "react";
import { EXAMS, SUBJECTS, countQuestions, examLabel, type Exam, type SubjectKey } from "@/data/exams";
import {
  ArrowLeftIcon,
  BookIcon,
  CalculatorIcon,
  ClockIcon,
  GlobeIcon,
  LanguageIcon,
  LinkIcon,
  LockIcon,
  ShuffleIcon,
  TrophyIcon,
} from "@/components/icons";

const ICONS: Record<SubjectKey, typeof BookIcon> = {
  english: BookIcon,
  math: CalculatorIcon,
  arabic: LanguageIcon,
  social: GlobeIcon,
};

export type BestScore = {
  best: number;
  attempts: number;
  lastScore: number;
};

function ShareExamButton({ exam }: { exam: Exam }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const link = `${window.location.origin}/exam/${exam.key}`;
        try {
          await navigator.clipboard.writeText(link);
        } catch {
          /* ignore */
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }}
      className="btn-soft mt-3 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-white/75"
    >
      <LinkIcon className="h-4 w-4 text-emerald-300" />
      {copied ? "تم نسخ اللينك ✓" : "انسخ اللينك وابعته لصحابك"}
    </button>
  );
}

export default function HomeClient({
  bestScores,
}: {
  bestScores: Record<string, BestScore>;
}) {
  const [active, setActive] = useState<SubjectKey>("english");
  const subject = SUBJECTS.find((item) => item.key === active) ?? SUBJECTS[0];
  const exams = EXAMS.filter((exam) => exam.subject === subject.key);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUBJECTS.map((item) => {
          const Icon = ICONS[item.key];
          const isActive = item.key === active;
          const count = EXAMS.filter((exam) => exam.subject === item.key).length;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActive(item.key)}
              className={`card-hover group relative overflow-hidden rounded-3xl border p-5 text-start ${
                isActive
                  ? "border-gold-400/60 bg-gradient-to-br from-gold-400/18 to-transparent shadow-2xl shadow-gold-500/10"
                  : "glass border-white/10"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    item.ready
                      ? "bg-gradient-to-br from-gold-400 to-gold-600 text-night-950"
                      : "bg-white/8 text-white/45"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                {item.ready ? (
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    {count > 0 ? `${count} نماذج` : "قريباً"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/8 px-3 py-1 text-xs font-bold text-white/60 ring-1 ring-white/12">
                    <LockIcon className="h-3.5 w-3.5" /> قريباً
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-lg font-black text-white">{item.name}</h3>
              <p className="latin text-xs text-white/45">{item.nameEn}</p>
              <p className="mt-2 text-xs text-white/55">{item.tagline}</p>
            </button>
          );
        })}
      </div>

      {subject.ready ? (
        <div className="mt-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-white">نماذج {subject.name}</h2>
              <p className="mt-1 text-sm text-white/55">
                اختر النموذج وابدأ — الترتيب بيتغيّر عشوائيًا في كل محاولة.
              </p>
            </div>
            <span className="latin rounded-2xl bg-white/6 px-4 py-2 text-xs text-white/60 ring-1 ring-white/10">
              {exams[0]?.grade} • {exams[0]?.month} • {exams[0]?.academicYear}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => {
              const stats = bestScores[exam.key];
              return (
                <article
                  key={exam.key}
                  className="card-hover glass relative flex flex-col overflow-hidden rounded-3xl p-6"
                >
                  <div className="pointer-events-none absolute -left-10 -top-12 h-32 w-32 rounded-full bg-gold-400/12 blur-2xl" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-gold-300">اختبار شهر نوفمبر</p>
                      <h3 className="mt-1 text-2xl font-black text-white">{examLabel(exam)}</h3>
                      <p className="latin mt-1 text-xs text-white/45">
                        {exam.month} • {exam.modelNumber > 0 ? `Model ${exam.modelNumber}` : "Exam"}
                      </p>
                    </div>
                    <span className="latin rounded-2xl bg-white/8 px-3 py-2 text-xs font-bold text-white/75 ring-1 ring-white/12">
                      {exam.totalMarks} Marks
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/6 px-3 py-2 text-white/70">
                      <BookIcon className="h-4 w-4 text-brand-300" /> {exam.sections.length} أقسام
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/6 px-3 py-2 text-white/70">
                      <ShuffleIcon className="h-4 w-4 text-emerald-300" /> {countQuestions(exam)} سؤال
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/6 px-3 py-2 text-white/70">
                      <ClockIcon className="h-4 w-4 text-gold-300" /> مؤقّت مرن
                    </span>
                  </div>

                  {stats && stats.attempts > 0 ? (
                    <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3">
                      <TrophyIcon className="h-5 w-5 shrink-0 text-emerald-300" />
                      <p className="text-xs text-emerald-100/85">
                        أفضل نتيجة: <span className="font-black text-emerald-200">{stats.best}</span> من{" "}
                        {exam.totalMarks} • {stats.attempts} محاولة
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/4 px-4 py-3 text-xs text-white/50">
                      لسه ماحليتش النموذج ده — ابدأ أول محاولة.
                    </div>
                  )}

                  <Link
                    href={`/exam/${exam.key}`}
                    className="btn-primary mt-6 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black"
                  >
                    ابدأ الامتحان <ArrowLeftIcon className="h-4 w-4" />
                  </Link>

                  <ShareExamButton exam={exam} />
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="glass mt-8 rounded-3xl p-10 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white/6 text-gold-300">
            <LockIcon className="h-9 w-9" />
          </div>
          <h2 className="mt-5 text-3xl font-black text-white">{subject.name} — قريباً</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60">
            النماذج الخاصة بمادة {subject.name} لسه تحت الإعداد. أول ما تبعت النماذج الجديدة هتظهر في الخانة
            دي بنفس الشكل: مؤقّت، ترتيب عشوائي للأسئلة، وتصحيح فوري.
          </p>
          <p className="latin mt-5 text-xs text-white/35">{subject.nameEn} • Coming Soon</p>
        </div>
      )}
    </div>
  );
}
