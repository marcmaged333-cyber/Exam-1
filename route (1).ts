import { EXAMS, SUBJECTS, countQuestions, examLabel } from "@/data/exams";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    ok: true,
    subjects: SUBJECTS,
    exams: EXAMS.map((exam) => ({
      key: exam.key,
      label: examLabel(exam),
      modelNumber: exam.modelNumber,
      subject: exam.subject,
      grade: exam.grade,
      month: exam.month,
      academicYear: exam.academicYear,
      directorate: exam.directorate,
      source: exam.source,
      totalMarks: exam.totalMarks,
      sections: exam.sections.length,
      questions: countQuestions(exam),
    })),
  });
}
