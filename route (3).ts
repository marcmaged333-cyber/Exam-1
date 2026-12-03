import { db } from "@/db";
import { reminders } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * صاحبك يفتح لينك المشاركة ويضغط «احفظ الجدول ده عندي»
 * فبينسخ جدول المواعيد كله على جهازه.
 */
export async function POST(request: Request) {
  let body: { shareToken?: string; ownerToken?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const shareToken = (body.shareToken ?? "").trim();
  const ownerToken = (body.ownerToken ?? "").trim();
  if (!shareToken || !ownerToken) {
    return Response.json(
      { ok: false, error: "shareToken and ownerToken are required" },
      { status: 400 },
    );
  }

  if (shareToken === ownerToken) {
    return Response.json({ ok: true, copied: 0, message: "الجدول ده أصلاً بتاعك" });
  }

  try {
    const source = await db
      .select()
      .from(reminders)
      .where(eq(reminders.ownerToken, shareToken))
      .orderBy(asc(reminders.id));

    if (source.length === 0) {
      return Response.json({ ok: false, copied: 0, error: "مفيش مواعيد في اللينك ده" });
    }

    const existing = await db
      .select()
      .from(reminders)
      .where(eq(reminders.ownerToken, ownerToken));

    const existingKeys = new Set(
      existing.map(
        (row) =>
          `${row.examKey}|${row.mode}|${row.daysOfWeek ?? ""}|${row.specificDate ?? ""}|${row.hour}|${row.minute}`,
      ),
    );

    const values = source
      .filter((row) => row.active)
      .filter((row) => {
        const key = `${row.examKey}|${row.mode}|${row.daysOfWeek ?? ""}|${row.specificDate ?? ""}|${row.hour}|${row.minute}`;
        if (existingKeys.has(key)) return false;
        existingKeys.add(key);
        return true;
      })
      .map((row) => ({
        ownerToken,
        examKey: row.examKey,
        subject: row.subject,
        title: row.title,
        mode: row.mode,
        daysOfWeek: row.daysOfWeek,
        specificDate: row.specificDate,
        hour: row.hour,
        minute: row.minute,
        durationMinutes: row.durationMinutes,
        active: true,
      }));

    if (values.length > 0) {
      await db.insert(reminders).values(values);
    }

    return Response.json({ ok: true, copied: values.length });
  } catch (error) {
    return Response.json({ ok: false, copied: 0, error: (error as Error).message }, { status: 500 });
  }
}
