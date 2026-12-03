import Link from "next/link";
import { notFound } from "next/navigation";
import AdoptSchedule from "@/components/AdoptSchedule";
import { BellIcon, CalendarIcon, ClockIcon, LogoMark } from "@/components/icons";
import { db } from "@/db";
import { reminders, type Reminder } from "@/db/schema";
import { examLabel, getExamByKey } from "@/data/exams";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const WEEK_DAYS: Record<number, string> = {
  6: "السبت",
  0: "الأحد",
  1: "الإثنين",
  2: "الثلاثاء",
  3: "الأربعاء",
  4: "الخميس",
  5: "الجمعة",
};

function formatTime(hour: number, minute: number): string {
  const suffix = hour < 12 ? "ص" : "م";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${minute.toString().padStart(2, "0")} ${suffix}`;
}

export default async function SharedSchedulePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let rows: Reminder[] = [];
  try {
    rows = await db
      .select()
      .from(reminders)
      .where(eq(reminders.ownerToken, token))
      .orderBy(asc(reminders.hour), asc(reminders.id));
  } catch {
    rows = [];
  }

  if (rows.length === 0) notFound();

  const grouped = rows.reduce<Record<string, typeof rows>>((acc, row) => {
    acc[row.examKey] = acc[row.examKey] ? [...acc[row.examKey], row] : [row];
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-night-950/75 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-3.5">
          <LogoMark className="h-9 w-9" />
          <span className="text-base font-black text-white">الامتحانات الشاملة</span>
          <Link
            href="/"
            className="btn-primary ms-auto rounded-2xl px-4 py-2 text-xs font-black"
          >
            الرئيسية
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-10">
        <div className="glass animate-fade-up rounded-3xl p-6 sm:p-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1.5 text-xs font-bold text-gold-200">
            <BellIcon className="h-4 w-4" /> جدول مواعيد مشارَك
          </span>
          <h1 className="mt-4 text-3xl font-black text-white sm:text-4xl">
            صاحبك بعّتلك جدول امتحاناته
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
            ده جدول المواعيد اللي حدّده — أيام الأسبوع والساعات بتاعة كل امتحان. احفظه عندك بضغطة
            واحدة، والموقع هيبلّغك في الميعاد زيّه بالظبط، وتقدر تعدّل عليه بعدين من صفحة مواعيدي.
          </p>

          <AdoptSchedule shareToken={token} />
        </div>

        <div className="mt-6 space-y-5">
          {Object.entries(grouped).map(([examKey, list]) => {
            const exam = getExamByKey(examKey);
            const title = exam ? examLabel(exam) : list[0]?.title ?? examKey;
            return (
              <section key={examKey} className="glass rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-black text-white">{title}</h2>
                  <span className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-bold text-white/65">
                    {list.length} موعد
                  </span>
                </div>

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {list.map((row) => {
                    const days =
                      row.mode === "once"
                        ? row.specificDate ?? "—"
                        : row.mode === "daily"
                          ? "كل يوم"
                          : (row.daysOfWeek ?? "")
                              .split(",")
                              .filter(Boolean)
                              .map((value) => WEEK_DAYS[Number(value)] ?? value)
                              .join(" ، ");
                    return (
                      <li
                        key={row.id}
                        className="rounded-2xl border border-white/10 bg-white/4 p-4"
                      >
                        <p className="flex items-center gap-2 text-lg font-black text-gold-300">
                          <ClockIcon className="h-5 w-5" />
                          {formatTime(row.hour, row.minute)}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-xs text-white/65">
                          <CalendarIcon className="h-4 w-4 text-emerald-300" />
                          {days}
                        </p>
                        <p className="mt-1 text-[11px] text-white/40">
                          مدة الامتحان المقترحة: {row.durationMinutes} دقيقة
                        </p>
                      </li>
                    );
                  })}
                </ul>

                {exam && (
                  <Link
                    href={`/exam/${exam.key}`}
                    className="btn-soft mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
                  >
                    افتح الامتحان ده
                  </Link>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
