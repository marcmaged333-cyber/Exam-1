import type { ClozeQuestion, Exam, Question, Section } from "@/data/exams";

export type AnswerValue = string | number | string[] | null;

export type Answers = Record<string, AnswerValue>;

export type QuestionResult = {
  id: string;
  sectionId: string;
  kind: Question["kind"];
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  correct: boolean | null;
  earned: number;
  marks: number;
  pending: boolean;
};

export type GradeSummary = {
  score: number;
  totalMarks: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  pendingCount: number;
  percentage: number;
  results: QuestionResult[];
  sections: { id: string; title: string; titleAr: string; earned: number; marks: number }[];
};

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestions(questions: Question[], randomize: boolean): Question[] {
  if (!randomize) return [...questions];

  const groups: { label?: string; items: Question[] }[] = [];
  for (const question of questions) {
    const last = groups[groups.length - 1];
    if (last && last.label === question.groupLabel) {
      last.items.push(question);
    } else {
      groups.push({ label: question.groupLabel, items: [question] });
    }
  }
  return groups.flatMap((group) => shuffle(group.items));
}

/** يرتّب الأقسام والأسئلة ترتيبًا عشوائيًا مختلفًا في كل محاولة */
export function shuffleExam(exam: Exam, randomize: boolean): Exam {
  const sections: Section[] = randomize
    ? shuffle(exam.sections).map((section) => ({
        ...section,
        questions: shuffleQuestions(section.questions, randomize),
      }))
    : exam.sections.map((section) => ({
        ...section,
        questions: shuffleQuestions(section.questions, false),
      }));
  return { ...exam, sections };
}

export function normalize(value: string | null | undefined): string {
  return (value ?? "")
    .toString()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^the\s+/, "")
    .trim();
}

function isAccepted(value: string, accepted: string[]): boolean {
  const normalized = normalize(value);
  if (!normalized) return false;
  return accepted.some((option) => normalize(option) === normalized);
}

export function describeAnswer(question: Question): string {
  if (question.kind === "mcq") return question.options[question.answer];
  if (question.kind === "fill") return question.answers[0];
  if (question.kind === "cloze") return question.answers.map((a) => a[0]).join(" / ");
  return question.modelAnswer;
}

export function answerToString(question: Question, value: AnswerValue | undefined): string {
  if (value === undefined || value === null) return "";
  if (question.kind === "mcq") {
    if (typeof value !== "number") return "";
    return question.options[value] ?? "";
  }
  if (question.kind === "cloze") {
    if (!Array.isArray(value)) return "";
    return value.map((item) => (item ?? "").toString()).join(" / ");
  }
  return value.toString();
}

export function gradeExam(
  exam: Exam,
  answers: Answers,
  selfGrades: Record<string, boolean>,
): GradeSummary {
  const results: QuestionResult[] = [];
  const sections: GradeSummary["sections"] = [];
  let score = 0;
  let totalMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let pendingCount = 0;

  for (const section of exam.sections) {
    let sectionEarned = 0;
    let sectionMarks = 0;

    for (const question of section.questions) {
      const value = answers[question.id];
      const studentAnswer = answerToString(question, value);

      if (question.kind === "mcq") {
        const answered = typeof value === "number";
        const correct = answered && value === question.answer;
        const earned = correct ? question.marks : 0;
        if (!answered) unansweredCount += 1;
        else if (correct) correctCount += 1;
        else incorrectCount += 1;
        score += earned;
        sectionEarned += earned;
        totalMarks += question.marks;
        sectionMarks += question.marks;
        results.push({
          id: question.id,
          sectionId: section.id,
          kind: question.kind,
          prompt: question.prompt,
          studentAnswer,
          correctAnswer: question.options[question.answer],
          correct,
          earned,
          marks: question.marks,
          pending: false,
        });
      } else if (question.kind === "fill") {
        const answered = studentAnswer.trim().length > 0;
        const correct = answered && isAccepted(studentAnswer, question.answers);
        const earned = correct ? question.marks : 0;
        if (!answered) unansweredCount += 1;
        else if (correct) correctCount += 1;
        else incorrectCount += 1;
        score += earned;
        sectionEarned += earned;
        totalMarks += question.marks;
        sectionMarks += question.marks;
        results.push({
          id: question.id,
          sectionId: section.id,
          kind: question.kind,
          prompt: `${question.before}____${question.after}`,
          studentAnswer,
          correctAnswer: question.answers[0],
          correct,
          earned,
          marks: question.marks,
          pending: false,
        });
      } else if (question.kind === "cloze") {
        const blanks = Array.isArray(value) ? value : [];
        let earned = 0;
        question.answers.forEach((accepted, index) => {
          const given = blanks[index] ?? "";
          const answered = given.trim().length > 0;
          const correct = answered && isAccepted(given, accepted);
          if (correct) earned += 1;
          if (!answered) unansweredCount += 1;
          else if (correct) correctCount += 1;
          else incorrectCount += 1;
          results.push({
            id: `${question.id}-b${index + 1}`,
            sectionId: section.id,
            kind: question.kind,
            prompt: `Blank (${index + 1})`,
            studentAnswer: given || "—",
            correctAnswer: accepted[0],
            correct,
            earned: correct ? 1 : 0,
            marks: 1,
            pending: false,
          });
        });
        score += earned;
        totalMarks += question.answers.length;
        sectionMarks += question.answers.length;
        sectionEarned += earned;
      } else {
        const answered = studentAnswer.trim().length > 0;
        const graded = typeof selfGrades[question.id] === "boolean";
        const correct = graded ? selfGrades[question.id] : null;
        const earned = correct ? question.marks : 0;
        if (!answered) unansweredCount += 1;
        else if (!graded) pendingCount += 1;
        else if (correct) correctCount += 1;
        else incorrectCount += 1;
        score += earned;
        totalMarks += question.marks;
        sectionMarks += question.marks;
        sectionEarned += earned;
        results.push({
          id: question.id,
          sectionId: section.id,
          kind: question.kind,
          prompt: question.prompt,
          studentAnswer: studentAnswer || "—",
          correctAnswer: question.modelAnswer,
          correct,
          earned,
          marks: question.marks,
          pending: answered && !graded,
        });
      }
    }

    sections.push({
      id: section.id,
      title: section.title,
      titleAr: section.titleAr,
      earned: sectionEarned,
      marks: sectionMarks,
    });
  }

  return {
    score,
    totalMarks,
    correctCount,
    incorrectCount,
    unansweredCount,
    pendingCount,
    percentage: totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0,
    results,
    sections,
  };
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(rest)}` : `${pad(minutes)}:${pad(rest)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return hours === 1 ? "ساعة واحدة" : `${hours} ساعات`;
  return `${hours} س ${rest} د`;
}

export function performanceLabel(percentage: number): { label: string; tone: string } {
  if (percentage >= 90) return { label: "ممتاز", tone: "text-emerald-300" };
  if (percentage >= 75) return { label: "جيد جدًا", tone: "text-lime-300" };
  if (percentage >= 60) return { label: "جيد", tone: "text-gold-300" };
  if (percentage >= 40) return { label: "مقبول", tone: "text-orange-300" };
  return { label: "يحتاج مراجعة", tone: "text-rose-300" };
}

export function makeToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `attempt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function blankCount(question: ClozeQuestion): number {
  return question.answers.length;
}
