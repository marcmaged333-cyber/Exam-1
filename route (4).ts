import { db } from "@/db";
import { reminders } from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export type ReminderInput = {
  examKey?: string;
  subject?: string;
  title?: string;
  mode?: string;
  daysOfWeek?: string | null;
  specificDate?: string | null;
  hour?: number;
  minute?: number;
  durationMinutes?: number;
};

const MODES = new Set(["weekly", "daily", "once"]);

function sanitize(item: ReminderInput, ownerToken: string) {
  const mode = item.mode && MODES.has(item.mode) ? item.mode : "weekly";
  const hour = Math.min(23, Math.max(0, Math.floor(Number(item.hour ?? 18))));
  const minute = Math.min(59, Math.max(0, Math.floor(Number(item.minute ?? 0))));
  return {
    ownerToken,
    examKey: (item.examKey ?? "").slice(0, 80),
    subject: (item.subject ?? "english").slice(0, 40),
    title: (item.title ?? "امتحان").slice(0, 120),
    mode,
    daysOfWeek:
      mode === "weekly" ? (item.daysOfWeek ?? "6").slice(0, 40) : null,
    specificDate: mode === "once" ? (item.specificDate ?? null)?.slice(0, 20) ?? null : null,
    hour,
    minute,
    durationMinutes: Math.min(240, Math.max(1, Math.floor(Number(item.durationMinutes ?? 20)))),
    active: true,
  };
}

export async function GET(request: Request) {
  const owner = new URL(request.url).searchParams.get("owner") ?? "";
  if (!owner) {
    return Response.json({ ok: true, reminders: [] });
  }
  try {
    const rows = await db
      .select()
      .from(reminders)
      .where(eq(reminders.ownerToken, owner))
      .orderBy(asc(reminders.hour), asc(reminders.id));
    return Response.json({ ok: true, reminders: rows });
  } catch (error) {
    return Response.json(
      { ok: false, reminders: [], error: (error as Error).message },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: { ownerToken?: string; items?: ReminderInput[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const ownerToken = (body.ownerToken ?? "").trim();
  const items = Array.isArray(body.items) ? body.items : [];
  if (!ownerToken || items.length === 0) {
    return Response.json(
      { ok: false, error: "ownerToken and items are required" },
      { status: 400 },
    );
  }

  const values = items.slice(0, 60).map((item) => sanitize(item, ownerToken));
  if (values.some((value) => !value.examKey)) {
    return Response.json({ ok: false, error: "examKey is required" }, { status: 400 });
  }

  try {
    const created = await db.insert(reminders).values(values).returning();
    return Response.json({ ok: true, reminders: created });
  } catch (error) {
    return Response.json(
      { ok: false, error: (error as Error).message },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const owner = url.searchParams.get("owner") ?? "";
  const idParam = url.searchParams.get("id");
  if (!owner) {
    return Response.json({ ok: false, error: "owner is required" }, { status: 400 });
  }
  try {
    if (idParam) {
      await db
        .delete(reminders)
        .where(and(eq(reminders.ownerToken, owner), eq(reminders.id, Number(idParam))));
    } else {
      await db.delete(reminders).where(eq(reminders.ownerToken, owner));
    }
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { ok: false, error: (error as Error).message },
      { status: 500 },
    );
  }
}
