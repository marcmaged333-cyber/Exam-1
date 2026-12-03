import { db } from "@/db";
import { attempts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type AttemptPayload = {
  token?: string;
  studentName?: string;
  examKey?: string;
  subject?: string;
  modelNumber?: number;
  durationMinutes?: number;
  score?: number;
  totalMarks?: number;
  correctCount?: number;
  incorrectCount?: number;
  unansweredCount?: number;
  timeSpentSeconds?: number;
  passed?: boolean;
  details?: unknown;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const examKey = searchParams.get("examKey");
  const limit = Math.min(Number(searchParams.get("limit") ?? 50) || 50, 200);

  try {
    const rows = examKey
      ? await db
          .select()
          .from(attempts)
          .where(eq(attempts.examKey, examKey))
          .orderBy(desc(attempts.createdAt))
          .limit(limit)
      : await db
          .select()
          .from(attempts)
          .orderBy(desc(attempts.createdAt))
          .limit(limit);

    return Response.json({ ok: true, attempts: rows });
  } catch (error) {
    return Response.json(
      { ok: false, attempts: [], error: (error as Error).message },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: AttemptPayload;
  try {
    body = (await request.json()) as AttemptPayload;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const token = (body.token ?? "").trim();
  if (!token) {
    return Response.json({ ok: false, error: "token is required" }, { status: 400 });
  }

  const values = {
    studentName: (body.studentName ?? "طالب").slice(0, 80) || "طالب",
    examKey: (body.examKey ?? "unknown").slice(0, 80),
    subject: (body.subject ?? "english").slice(0, 40),
    modelNumber: Number(body.modelNumber ?? 0),
    durationMinutes: Math.max(1, Number(body.durationMinutes ?? 30)),
    score: Math.max(0, Number(body.score ?? 0)),
    totalMarks: Math.max(1, Number(body.totalMarks ?? 15)),
    correctCount: Math.max(0, Number(body.correctCount ?? 0)),
    incorrectCount: Math.max(0, Number(body.incorrectCount ?? 0)),
    unansweredCount: Math.max(0, Number(body.unansweredCount ?? 0)),
    timeSpentSeconds: Math.max(0, Number(body.timeSpentSeconds ?? 0)),
    passed: Boolean(body.passed),
    details: body.details ?? null,
    updatedAt: new Date(),
  };

  try {
    const existing = await db
      .select({ id: attempts.id })
      .from(attempts)
      .where(eq(attempts.token, token))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(attempts)
        .set(values)
        .where(eq(attempts.token, token))
        .returning();
      return Response.json({ ok: true, attempt: updated, updated: true });
    }

    const [created] = await db
      .insert(attempts)
      .values({ ...values, token })
      .returning();
    return Response.json({ ok: true, attempt: created, updated: false });
  } catch (error) {
    return Response.json(
      { ok: false, error: (error as Error).message },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    await db.delete(attempts);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}


