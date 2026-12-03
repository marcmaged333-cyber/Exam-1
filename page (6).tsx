import Image from "next/image";
import Link from "next/link";
import HomeClient, { type BestScore } from "@/components/HomeClient";
import SiteHeader from "@/components/SiteHeader";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { EXAMS } from "@/data/exams";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function loadBestScores(): Promise<Record<string, BestScore>> {
  const empty: Record<string, BestScore> = {};
  for (const exam of EXAMS) empty[exam.key] = { best: 0, attempts: 0, lastScore: 0 };

  try {
    const rows = await db
      .select({
        examKey: attempts.examKey,
        score: attempts.score,
        createdAt: attempts.createdAt,
      })
      .from(attempts)
      .orderBy(desc(attempts.createdAt))
      .limit(500);

    for (const row of rows) {
      const entry = empty[row.examKey];
      if (!entry) continue;
      entry.attempts += 1;
      entry.best = Math.max(entry.best, row.score);
      if (entry.lastScore === 0) entry.lastScore = row.score;
    }
    return empty;
  } catch {
    return empty;
  }
}

const FEATURES = [
  {
    title: "مؤقّت تختاره بنفسك",
    body: "حدّد مدة الامتحان بالدقائق أو بالساعات قبل ما تبدأ، والامتحان بيتسلّم تلقائيًا لما الوقت يخلص.",
  },
  {
    title: "ترتيب عشوائي كل مرة",
    body: "الأقسام والأسئلة بتتخلط عشوائيًا في كل محاولة، فمفيش ترتيب ثابت يتحفظ.",
  },
  {
    title: "تصحيح فوري",
    body: "بمجرد التسليم تشوف درجتك، وإجاباتك الصح والغلط، والإجابة النموذجية لكل سؤال.",
  },
  {
    title: "سجل نتائج محفوظ",
    body: "كل محاولة بتتسجل باسمك، وتقدر تقارن أداءك بين النماذج من صفحة سجل النتائج.",
  },
  {
    title: "منبّه مواعيد الامتحانات",
    body: "حدّد أيام الأسبوع والساعات بتاعة امتحاناتك، والموقع هيبعتّلك رسالة في الميعاد — وابعت لينك جدولك لصحابك.",
  },
];

export default async function HomePage() {
  const bestScores = await loadBestScores();

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 pb-24">
        {/* Hero */}
        <section className="relative pt-10 sm:pt-16">
          <div className="pointer-events-none absolute inset-0 grid-lines" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-2 text-xs font-bold text-gold-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                منصة الامتحانات الإلكترونية • شهر نوفمبر
              </span>

              <h1 className="mt-5 text-4xl font-black leading-[1.15] text-white sm:text-5xl lg:text-6xl">
                الامتحانات <span className="shimmer-text">الشاملة</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
                امتحانات جاهزة للصف الرابع الابتدائي — اللغة الإنجليزية والرياضيات. اختار المادة، حدّد
                وقتك، وحلّ الامتحان بترتيب عشوائي مختلف في كل مرة، والتصحيح بيظهر فورًا مع الإجابة
                النموذجية. وحدّد مواعيد امتحاناتك عشان ننبّهك فيها.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/exam/english-model-2"
                  className="btn-primary rounded-2xl px-6 py-3.5 text-base font-black"
                >
                  ابدأ نموذج 1 إنجليزي
                </Link>
                <Link
                  href="/reminders"
                  className="btn-soft inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-base font-bold text-white/85"
                >
                  حدّد ميعاد امتحانك
                </Link>
                <Link
                  href="/history"
                  className="btn-soft rounded-2xl px-6 py-3.5 text-base font-bold text-white/85"
                >
                  سجل النتائج
                </Link>
              </div>

              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-3">
                {[
                  { value: "6", label: "امتحانات جاهزة" },
                  { value: "15", label: "درجة لكل امتحان" },
                  { value: "4", label: "خانات المواد" },
                ].map((stat) => (
                  <div key={stat.label} className="glass rounded-2xl px-4 py-3 text-center">
                    <dt className="text-2xl font-black text-gold-300">{stat.value}</dt>
                    <dd className="mt-0.5 text-[11px] text-white/55">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-brand-500/30 via-gold-400/10 to-emerald-400/20 blur-2xl" />
              <div className="relative animate-float-slow">
                <Image
                  src="/images/hero.png"
                  alt="طالب يحل امتحانًا إلكترونيًا"
                  width={720}
                  height={540}
                  priority
                  className="w-full rounded-[2rem] border border-white/12 shadow-2xl shadow-black/60"
                />
              </div>
              <div className="glass absolute -bottom-5 -right-2 flex animate-float-slower items-center gap-3 rounded-2xl px-4 py-3 sm:-right-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M5 12.5l4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="text-xs">
                  <span className="block font-black text-white">تصحيح فوري</span>
                  <span className="block text-white/50">15 سؤال • 3 أقسام</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Subjects */}
        <section id="subjects" className="mt-20 scroll-mt-24">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white sm:text-3xl">خانات المواد</h2>
            <p className="mt-2 text-sm text-white/55">
              أربع خانات: الرياضيات، اللغة العربية، الدراسات الاجتماعية، واللغة الإنجليزية.
            </p>
          </div>
          <HomeClient bestScores={bestScores} />
        </section>

        {/* Features */}
        <section className="mt-20">
          <h2 className="text-2xl font-black text-white sm:text-3xl">ليه الامتحانات الشاملة؟</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FEATURES.map((feature, index) => (
              <div key={feature.title} className="glass card-hover rounded-3xl p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-black text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-base font-black text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{feature.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="glass mt-16 rounded-3xl p-7 sm:p-10">
          <h2 className="text-2xl font-black text-white">طريقة الحل في 3 خطوات</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              {
                title: "اختار الامتحان",
                body: "من خانة اللغة الإنجليزية اختار نموذج 2 لحد نموذج 6، أو اختبار الرياضيات من خانة الماس.",
              },
              {
                title: "حدّد الوقت وابدأ",
                body: "اكتب اسمك، اختار مدة مناسبة، واضغط ابدأ — الترتيب عشوائي.",
              },
              {
                title: "سلّم وشوف نتيجتك",
                body: "الدرجة، والإجابات الصح والغلط، والإجابة النموذجية كلها بتظهر فورًا.",
              },
            ].map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-white/10 bg-white/4 p-5">
                <span className="text-3xl font-black text-gold-400/70">{index + 1}</span>
                <h3 className="mt-2 text-base font-black text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-white/8 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 text-center">
          <p className="text-sm font-black text-white">الامتحانات الشاملة</p>
          <p className="text-xs text-white/40">
            الصف الرابع الابتدائي • إدارة روض الفرج التعليمية • وزارة التربية والتعليم
          </p>
          <p className="latin mt-1 text-[11px] text-white/25">
            Rod-El-Farag Directorate • Primary 4 • November 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
