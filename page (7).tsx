import Link from "next/link";
import ReminderManager from "@/components/ReminderManager";
import SiteHeader from "@/components/SiteHeader";
import { ArrowLeftIcon, BellIcon } from "@/components/icons";
import { EXAMS, examLabel, subjectName } from "@/data/exams";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "مواعيد الامتحانات والتنبيهات | الامتحانات الشاملة",
};

export default function RemindersPage() {
  const exams = EXAMS.map((exam) => ({
    key: exam.key,
    label: examLabel(exam),
    subject: exam.subject,
    subjectName: subjectName(exam.subject),
  }));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1.5 text-xs font-bold text-gold-200">
              <BellIcon className="h-4 w-4" /> المنبّه الذكي
            </span>
            <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              ما تنساش الامتحان تاني
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/60">
              حدّد أيام الأسبوع والساعات اللي فيها امتحاناتك — تقدر تختار يوم محدد، أيام معيّنة، أو
              الأسبوع كله — والموقع هيبعتّلك رسالة في الميعاد بالظبط. وابعت لينك جدولك لصحابك عشان
              يحفظوه عندهم بضغطة.
            </p>
          </div>
          <Link
            href="/"
            className="btn-soft inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white/80"
          >
            <ArrowLeftIcon className="h-4 w-4 rotate-180" /> الرئيسية
          </Link>
        </div>

        <div className="mt-8">
          <ReminderManager exams={exams} />
        </div>
      </main>
    </div>
  );
}
