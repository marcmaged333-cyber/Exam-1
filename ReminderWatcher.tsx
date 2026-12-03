"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BellIcon, XIcon } from "@/components/icons";

export const OWNER_KEY = "almas7-owner-token";
const FIRED_KEY = "almas7-fired-reminders";

export type ReminderRow = {
  id: number;
  ownerToken: string;
  examKey: string;
  subject: string;
  title: string;
  mode: string;
  daysOfWeek: string | null;
  specificDate: string | null;
  hour: number;
  minute: number;
  durationMinutes: number;
  active: boolean;
};

export function getOwnerToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const stored = window.localStorage.getItem(OWNER_KEY);
    if (stored) return stored;
    const fresh =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `owner-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    window.localStorage.setItem(OWNER_KEY, fresh);
    return fresh;
  } catch {
    return "guest";
  }
}

export function formatTime(hour: number, minute: number): string {
  const suffix = hour < 12 ? "ص" : "م";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${minute.toString().padStart(2, "0")} ${suffix}`;
}

export function todayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function matchesNow(row: ReminderRow, now: Date): boolean {
  if (!row.active) return false;
  if (row.hour !== now.getHours() || row.minute !== now.getMinutes()) return false;
  if (row.mode === "once") {
    return row.specificDate === `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }
  if (row.mode === "daily") return true;
  const days = (row.daysOfWeek ?? "")
    .split(",")
    .filter(Boolean)
    .map((value) => Number(value));
  return days.includes(now.getDay());
}

function readFired(): Set<string> {
  try {
    const raw = window.localStorage.getItem(FIRED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeFired(fired: Set<string>) {
  try {
    const list = Array.from(fired).slice(-300);
    window.localStorage.setItem(FIRED_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

function beep() {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.28, 0.56].forEach((offset, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = index === 2 ? 1046 : 880;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.25);
    });
    window.setTimeout(() => ctx.close().catch(() => undefined), 1400);
  } catch {
    /* ignore */
  }
}

type Toast = { id: number; title: string; body: string; examKey: string; count: number };

export default function ReminderWatcher() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [rows, setRows] = useState<ReminderRow[]>([]);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [enabled, setEnabled] = useState(true);

  const refresh = useCallback(async () => {
    if (typeof window === "undefined") return;
    const token = getOwnerToken();
    try {
      const response = await fetch(`/api/reminders?owner=${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      const payload = await response.json();
      if (payload.ok) setRows(payload.reminders as ReminderRow[]);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof Notification === "undefined") {
      setPermission("unsupported");
    } else {
      setPermission(Notification.permission);
    }
    void refresh();
    const id = window.setInterval(() => void refresh(), 45_000);
    return () => window.clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    if (!enabled) return;
    const tick = () => {
      if (rows.length === 0) return;
      const now = new Date();
      const fired = readFired();
      const due = rows.filter((row) => matchesNow(row, now));
      if (due.length === 0) return;

      const fresh: ReminderRow[] = [];
      for (const row of due) {
        const key = `${row.id}-${todayKey(now)}-${row.hour}-${row.minute}`;
        if (fired.has(key)) continue;
        fired.add(key);
        fresh.push(row);
      }
      if (fresh.length === 0) return;
      writeFired(fired);

      const first = fresh[0];
      const grouped = fresh.reduce<Record<string, ReminderRow[]>>((acc, row) => {
        acc[row.examKey] = acc[row.examKey] ? [...acc[row.examKey], row] : [row];
        return acc;
      }, {});

      setToasts((prev) => [
        ...prev,
        ...Object.values(grouped).map((group, index) => ({
          id: Date.now() + index,
          title: `🔔 امتحان ${group[0].title}`,
          body: `موعده دلوقتي الساعة ${formatTime(first.hour, first.minute)} — مدة مقترحة ${group[0].durationMinutes} دقيقة`,
          examKey: group[0].examKey,
          count: group.length,
        })),
      ]);

      beep();

      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        for (const group of Object.values(grouped)) {
          try {
            new Notification(`🔔 موعد امتحان ${group[0].title}`, {
              body: `الساعة ${formatTime(group[0].hour, group[0].minute)} — افتح الموقع وابدأ الامتحان`,
              tag: `exam-${group[0].examKey}`,
              requireInteraction: true,
            });
          } catch {
            /* ignore */
          }
        }
      }
    };

    const id = window.setInterval(tick, 15_000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [rows, enabled, refresh]);

  const askPermission = async () => {
    if (typeof Notification === "undefined") return;
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
    } catch {
      /* ignore */
    }
  };

  const dismiss = (id: number) => setToasts((prev) => prev.filter((toast) => toast.id !== id));

  return (
    <>
      {/* زرّار تفعيل التنبيهات — بيظهر لو عنده مواعيد والتنبيهات مقفولة */}
      {rows.length > 0 && permission === "default" && (
        <div className="fixed bottom-4 left-4 z-40 hidden max-w-xs sm:block">
          <button
            type="button"
            onClick={() => void askPermission()}
            className="glass flex items-center gap-3 rounded-2xl px-4 py-3 text-start shadow-2xl shadow-black/50 transition hover:border-gold-400/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-300">
              <BellIcon className="h-5 w-5" />
            </span>
            <span className="text-xs">
              <span className="block font-black text-white">فعّل تنبيهات المتصفح</span>
              <span className="block text-white/55">
                عشان نوصلّك رسالة وقت الامتحان حتى لو الموقع مقفول
              </span>
            </span>
          </button>
        </div>
      )}

      {/* رسائل التنبيه جوه الموقع */}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-3 px-4">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto w-full max-w-md animate-pop rounded-3xl border border-gold-400/40 bg-gradient-to-br from-brand-900 to-night-900 p-5 shadow-2xl shadow-black/60"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-night-950">
                  <BellIcon className="h-6 w-6" />
                </span>
                <div className="flex-1">
                  <p className="text-base font-black text-white">{toast.title}</p>
                  <p className="mt-1 text-sm text-white/70">{toast.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/exam/${toast.examKey}`}
                      onClick={() => dismiss(toast.id)}
                      className="btn-primary rounded-xl px-4 py-2 text-xs font-black"
                    >
                      ابدأ الامتحان الآن
                    </Link>
                    <button
                      type="button"
                      onClick={() => dismiss(toast.id)}
                      className="btn-soft rounded-xl px-3 py-2 text-xs font-bold text-white/75"
                    >
                      تمام، شكرًا
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="إغلاق"
                  className="rounded-lg p-1 text-white/40 transition hover:bg-white/10 hover:text-white"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setEnabled((value) => !value)}
        className="sr-only"
        aria-hidden
        tabIndex={-1}
      />
    </>
  );
}
