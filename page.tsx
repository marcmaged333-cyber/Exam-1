import Link from "next/link";
import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import SiteHeader from "@/components/SiteHeader";
import { getExamByKey } from "@/data/exams";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const exam = getExamByKey(key);
  return {
    title: exam ? `نموذج ${exam.modelNumber} إنجليزي | الامتحانات الشاملة` : "الامتحانات الشاملة",
  };
}

export default async function ExamPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const exam = getExamByKey(key);
  if (!exam) notFound();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <ExamRunner exam={exam} />
      </main>
      <footer className="border-t border-white/8 py-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
          <p className="text-xs text-white/40">
            الامتحانات الشاملة • الصف الرابع الابتدائي • شهر نوفمبر
          </p>
          <Link href="/" className="text-xs font-bold text-gold-300 hover:text-gold-200">
            العودة للرئيسية
          </Link>
        </div>
      </footer>
    </div>
  );
}
