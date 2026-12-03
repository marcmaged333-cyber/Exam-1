import Link from "next/link";
import ClearHistoryButton from "@/components/ClearHistoryButton";
import SiteHeader from "@/components/SiteHeader";
import { ArrowLeftIcon, HistoryIcon, TrophyIcon } from "@/components/icons";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { EXAMS, examLabel, getExamByKey } from "@/data/exams";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "سجل النتائج | الامتحانات الشاملة",
};

async function loadAttempts() {
  try {
    return await db
      .select()
      .from(attempts)
      .orderBy(desc(attempts.createdAt))
      .limit(100);
  } catch {
    return [];
  }
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function HistoryPage() {
  const rows = await loadAttempts();

  const totalScore = rows.reduce((sum, row) => sum + row.score, 0);
  const average = rows.length ? Math.round((totalScore / rows.length) * 10) / 10 : 0;
  const best = rows.reduce((max, row) => Math.max(max, row.score), 0);
  const passed = rows.filter((row) => row.passed).length;

  const perExam = EXAMS.map((exam) => {
    const examRows = rows.filter((row) => row.examKey === exam.key);
    const bestScore = examRows.reduce((max, row) => Math.max(max, row.score), 0);
    const averageScore = examRows.length
      ? Math.round((examRows.reduce((sum, row) => sum + row.score, 0) / examRows.length) * 10) / 10
      : 0;
    return { exam, count: examRows.length, bestScore, averageScore };
  });

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-bold text-white/70">
              <HistoryIcon className="h-4 w-4 text-gold-300" /> سجل النتائج
            </span>
            <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">نتائجك المحفوظة</h1>
            <p className="mt-2 text-sm text-white/55">
              كل محاولة بتتسجل تلقائيًا هنا — قارن أداءك بين النماذج وارجع حلّي نموذج تاني بترتيب جديد.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="btn-soft inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white/80"
            >
              <ArrowLeftIcon className="h-4 w-4 rotate-180" /> الرئيسية
            </Link>
            {rows.length > 0 && <ClearHistoryButton />}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "عدد المحاولات", value: rows.length, tone: "text-white" },
            { label: "متوسط الدرجة", value: average, tone: "text-brand-200" },
            { label: "أعلى درجة", value: best, tone: "text-gold-300" },
            { label: "محاولات ناجحة", value: passed, tone: "text-emerald-300" },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-3xl p-5">
              <p className="text-xs text-white/50">{stat.label}</p>
              <p className={`mt-2 text-3xl font-black ${stat.tone}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {perExam.map(({ exam, count, bestScore, averageScore }) => (
            <div key={exam.key} className="glass card-hover rounded-3xl p-5">
              <p className="text-xs text-white/50">{examLabel(exam)}</p>
              <p className="latin text-[11px] text-white/35">
                {exam.month} • {exam.modelNumber > 0 ? `Model ${exam.modelNumber}` : "Exam"}
              </p>
              <p className="mt-3 flex items-center gap-2 text-2xl font-black text-gold-300">
                <TrophyIcon className="h-5 w-5" /> {bestScore}
                <span className="text-xs font-bold text-white/40">/ {exam.totalMarks}</span>
              </p>
              <div className="mt-3 space-y-1 text-[11px] text-white/50">
                <p>المحاولات: {count}</p>
                <p>المتوسط: {averageScore}</p>
              </div>
              {count === 0 && (
                <Link
                  href={`/exam/${exam.key}`}
                  className="btn-primary mt-4 block rounded-xl px-3 py-2 text-center text-xs font-black"
                >
                  ابدأ الآن
                </Link>
              )}
            </div>
          ))}
        </div>

        <section className="glass mt-8 overflow-hidden rounded-3xl">
          <header className="border-b border-white/10 px-5 py-4">
            <h2 className="text-lg font-black text-white">آخر المحاولات</h2>
          </header>

          {rows.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm text-white/55">لسه مفيش محاولات محفوظة.</p>
              <Link
                href="/exam/english-model-2"
                className="btn-primary mt-5 inline-block rounded-2xl px-5 py-3 text-sm font-black"
              >
                ابدأ أول امتحان
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="text-xs text-white/45">
                    <th className="px-5 py-3 text-start font-bold">الطالب</th>
                    <th className="px-5 py-3 text-start font-bold">النموذج</th>
                    <th className="px-5 py-3 text-start font-bold">المدة</th>
                    <th className="px-5 py-3 text-start font-bold">الدرجة</th>
                    <th className="px-5 py-3 text-start font-bold">النسبة</th>
                    <th className="px-5 py-3 text-start font-bold">صحيح / خطأ</th>
                    <th className="px-5 py-3 text-start font-bold">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 40).map((row) => {
                    const exam = getExamByKey(row.examKey);
                    const percentage =
                      row.totalMarks > 0 ? Math.round((row.score / row.totalMarks) * 100) : 0;
                    return (
                      <tr key={row.id} className="border-t border-white/6 hover:bg-white/3">
                        <td className="px-5 py-3.5 font-bold text-white">{row.studentName}</td>
                        <td className="px-5 py-3.5 text-white/75">
                          {exam ? `${examLabel(exam)} • ${exam.month}` : row.examKey}
                        </td>
                        <td className="px-5 py-3.5 text-white/60">{row.durationMinutes} دقيقة</td>
                        <td className="px-5 py-3.5">
                          <span className="font-black text-gold-300">{row.score}</span>
                          <span className="text-white/40"> / {row.totalMarks}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-block h-2 w-24 overflow-hidden rounded-full bg-white/10 align-middle">
                            <span
                              className="block h-full rounded-full bg-gradient-to-l from-gold-400 to-emerald-400"
                              style={{ width: `${percentage}%` }}
                            />
                          </span>
                          <span className="ms-2 text-xs text-white/55">{percentage}%</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          <span className="text-emerald-300">{row.correctCount}</span>
                          <span className="text-white/30"> / </span>
                          <span className="text-rose-300">{row.incorrectCount}</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-white/45">
                          {formatDate(row.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
