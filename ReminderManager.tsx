"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BellIcon,
  CalendarIcon,
  ClockIcon,
  LinkIcon,
  ShuffleIcon,
  XIcon,
} from "@/components/icons";
import {
  type ReminderRow,
  formatTime,
  getOwnerToken,
} from "@/components/ReminderWatcher";

type ExamOption = { key: string; label: string; subject: string; subjectName: string };

const WEEK_DAYS: { value: number; name: string }[] = [
  { value: 6, name: "السبت" },
  { value: 0, name: "الأحد" },
  { value: 1, name: "الإثنين" },
  { value: 2, name: "الثلاثاء" },
  { value: 3, name: "الأربعاء" },
  { value: 4, name: "الخميس" },
  { value: 5, name: "الجمعة" },
];

const HOURS = Array.from({ length: 18 }, (_, index) => index + 6); // 6 ص → 11 م
const MINUTES = [0, 15, 30, 45];
const DURATIONS = [10, 15, 20, 30, 45, 60, 90];

const MODES = [
  { value: "daily", title: "الأسبوع كله", hint: "كل يوم في الأسبوع" },
  { value: "weekly", title: "أيام معيّنة", hint: "اختار أيام الأسبوع" },
  { value: "once", title: "تاريخ محدد", hint: "يوم واحد وساعة" },
] as const;

export default function ReminderManager({ exams }: { exams: ExamOption[] }) {
  const [rows, setRows] = useState<ReminderRow[]>([]);
  const [ownerToken, setOwnerToken] = useState("");
  const [examKey, setExamKey] = useState(exams[0]?.key ?? "");
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("weekly");
  const [days, setDays] = useState<number[]>([6, 0, 3]);
  const [date, setDate] = useState("");
  const [hours, setHours] = useState<number[]>([18, 20]);
  const [minute, setMinute] = useState(0);
  const [duration, setDuration] = useState(20);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const exam = useMemo(
    () => exams.find((item) => item.key === examKey) ?? exams[0],
    [exams, examKey],
  );

  const load = async (token: string) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/reminders?owner=${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      const payload = await response.json();
      if (payload.ok) setRows(payload.reminders as ReminderRow[]);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const token = getOwnerToken();
    setOwnerToken(token);
    void load(token);
  }, []);

  const toggleHour = (hour: number) =>
    setHours((prev) => (prev.includes(hour) ? prev.filter((h) => h !== hour) : [...prev, hour].sort((a, b) => a - b)));

  const toggleDay = (day: number) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const save = async () => {
    setMessage(null);
    if (!exam) return;
    if (hours.length === 0) {
      setMessage({ tone: "error", text: "اختار ساعة واحدة على الأقل" });
      return;
    }
    if (mode === "weekly" && days.length === 0) {
      setMessage({ tone: "error", text: "اختار يوم واحد على الأقل من أيام الأسبوع" });
      return;
    }
    if (mode === "once" && !date) {
      setMessage({ tone: "error", text: "اختار التاريخ" });
      return;
    }

    setBusy(true);
    const dayList =
      mode === "weekly"
        ? days
        : mode === "daily"
          ? WEEK_DAYS.map((day) => day.value)
          : [new Date(`${date}T00:00:00`).getDay()];

    const items = hours.flatMap((hour) =>
      dayList.map((day) => ({
        examKey: exam.key,
        subject: exam.subject,
        title: exam.label,
        mode,
        daysOfWeek: mode === "weekly" ? String(day) : mode === "daily" ? dayList.join(",") : null,
        specificDate: mode === "once" ? date : null,
        hour,
        minute,
        durationMinutes: duration,
      })),
    );

    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerToken, items }),
      });
      const payload = await response.json();
      if (payload.ok) {
        setMessage({ tone: "ok", text: `تم حفظ ${items.length} موعد — هنبعتّلك رسالة في معادها` });
        await load(ownerToken);
      } else {
        setMessage({ tone: "error", text: payload.error ?? "حصل خطأ" });
      }
    } catch {
      setMessage({ tone: "error", text: "تعذّر الاتصال بالخادم" });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
    await fetch(`/api/reminders?owner=${encodeURIComponent(ownerToken)}&id=${id}`, {
      method: "DELETE",
    });
  };

  const clearAll = async () => {
    setRows([]);
    await fetch(`/api/reminders?owner=${encodeURIComponent(ownerToken)}`, { method: "DELETE" });
  };

  const copyShareLink = async () => {
    const link = `${window.location.origin}/schedule/${ownerToken}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage({ tone: "error", text: `انسخ اللينك يدويًا: ${link}` });
    }
  };

  const enableNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setMessage({
      tone: result === "granted" ? "ok" : "error",
      text:
        result === "granted"
          ? "تمام — التنبيهات شغّالة، هتوصلك رسالة حتى لو الموقع في التاب التاني"
          : "المتصفح رفض التنبيهات، هننبّهك جوّه الموقع",
    });
  };

  const grouped = rows.reduce<Record<string, ReminderRow[]>>((acc, row) => {
    acc[row.examKey] = acc[row.examKey] ? [...acc[row.examKey], row] : [row];
    return acc;
  }, {});

  const describe = (row: ReminderRow) => {
    if (row.mode === "once" && row.specificDate) {
      const parsed = new Date(`${row.specificDate}T00:00:00`);
      return parsed instanceof Date && !Number.isNaN(parsed.getTime())
        ? WEEK_DAYS.find((day) => day.value === parsed.getDay())?.name ?? row.specificDate
        : row.specificDate;
    }
    if (row.mode === "daily") return "كل يوم";
    const list = (row.daysOfWeek ?? "")
      .split(",")
      .filter(Boolean)
      .map((value) => WEEK_DAYS.find((day) => day.value === Number(value))?.name ?? value);
    return list.join(" ، ");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      {/* ------------------------- نموذج الإضافة ------------------------- */}
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-400/15 text-gold-300">
            <CalendarIcon className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-black text-white">حدّد مواعيد امتحاناتك</h2>
            <p className="text-xs text-white/50">نوبّهك في الميعاد بالظبط برسالة جوّه الموقع</p>
          </div>
        </div>

        <div className="mt-7 space-y-6">
          <div>
            <p className="mb-2 text-sm font-bold text-white/85">الامتحان</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {exams.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setExamKey(item.key)}
                  className={`rounded-2xl border px-4 py-3 text-start transition ${
                    item.key === examKey
                      ? "border-gold-400 bg-gold-400/15"
                      : "border-white/10 bg-white/4 hover:border-white/25"
                  }`}
                >
                  <span className="block text-sm font-black text-white">{item.label}</span>
                  <span className="block text-[11px] text-white/45">{item.subjectName}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-bold text-white/85">نوع الموعد</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {MODES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setMode(item.value)}
                  className={`rounded-2xl border px-4 py-3 text-start transition ${
                    mode === item.value
                      ? "border-emerald-400 bg-emerald-400/12"
                      : "border-white/10 bg-white/4 hover:border-white/25"
                  }`}
                >
                  <span className="block text-sm font-black text-white">{item.title}</span>
                  <span className="block text-[11px] text-white/45">{item.hint}</span>
                </button>
              ))}
            </div>
          </div>

          {mode === "weekly" && (
            <div>
              <p className="mb-2 text-sm font-bold text-white/85">أيام الأسبوع</p>
              <div className="flex flex-wrap gap-2">
                {WEEK_DAYS.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={`rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                      days.includes(day.value)
                        ? "bg-brand-500 text-white shadow-lg shadow-brand-500/25"
                        : "btn-soft text-white/70"
                    }`}
                  >
                    {day.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === "once" && (
            <div>
              <p className="mb-2 text-sm font-bold text-white/85">التاريخ</p>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="field latin w-full rounded-2xl px-4 py-3 text-sm text-white sm:w-64"
              />
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-bold text-white/85">
              <ClockIcon className="h-4 w-4 text-gold-300" />
              الساعات اللي عايز تتنبّه فيها (اختار أكتر من ساعة)
            </p>
            <div className="flex flex-wrap gap-2">
              {HOURS.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  onClick={() => toggleHour(hour)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                    hours.includes(hour)
                      ? "bg-gold-400 text-night-950 shadow-lg shadow-gold-500/20"
                      : "btn-soft text-white/65"
                  }`}
                >
                  {formatTime(hour, 0).replace(":00", "")}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-xs text-white/55">الدقايق:</span>
              <div className="flex gap-2">
                {MINUTES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMinute(value)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      minute === value ? "bg-emerald-400 text-night-950" : "btn-soft text-white/65"
                    }`}
                  >
                    :{value.toString().padStart(2, "0")}
                  </button>
                ))}
              </div>
              <span className="text-xs text-white/55">مدة الامتحان:</span>
              <div className="flex flex-wrap gap-2">
                {DURATIONS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDuration(value)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      duration === value ? "bg-brand-500 text-white" : "btn-soft text-white/65"
                    }`}
                  >
                    {value} د
                  </button>
                ))}
              </div>
            </div>
          </div>

          {message && (
            <p
              className={`rounded-2xl px-4 py-3 text-sm font-bold ${
                message.tone === "ok"
                  ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                  : "border border-rose-400/30 bg-rose-500/10 text-rose-200"
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="button"
            onClick={() => void save()}
            disabled={busy || !exam}
            className="btn-primary w-full rounded-2xl px-5 py-4 text-base font-black"
          >
            {busy ? "جارٍ الحفظ..." : "احفظ المواعيد"}
          </button>

          <button
            type="button"
            onClick={() => void enableNotifications()}
            className="btn-soft flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
          >
            <BellIcon className="h-4 w-4 text-gold-300" /> فعّل تنبيهات المتصفح
          </button>
        </div>
      </div>

      {/* ------------------------- المواعيد المحفوظة ------------------------- */}
      <div className="space-y-5">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black text-white">مواعيدك المحفوظة</h2>
            <span className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-bold text-white/70">
              {rows.length} موعد
            </span>
          </div>

          {rows.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-white/45">
              لسه مفيش مواعيد — حدّد ميعاد من اليسار وهيظهر هنا.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {Object.entries(grouped).map(([key, list]) => {
                const option = exams.find((item) => item.key === key);
                const sortedDays = [...list].sort(
                  (a, b) => (a.daysOfWeek ?? "").localeCompare(b.daysOfWeek ?? "") || a.hour - b.hour,
                );
                return (
                  <div key={key} className="rounded-2xl border border-white/10 bg-white/4 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-black text-white">
                        {option?.label ?? list[0]?.title ?? key}
                      </p>
                      <p className="text-[11px] text-white/45">
                        {option?.subjectName ?? list[0]?.subject}
                      </p>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {sortedDays.map((row) => (
                        <li
                          key={row.id}
                          className="flex flex-wrap items-center gap-3 rounded-xl bg-white/5 px-3 py-2"
                        >
                          <span className="text-xs font-bold text-gold-200">
                            {formatTime(row.hour, row.minute)}
                          </span>
                          <span className="text-xs text-white/65">{describe(row)}</span>
                          <span className="text-[11px] text-white/40">
                            {row.specificDate ? `${row.specificDate} • ` : ""}
                            {row.durationMinutes} دقيقة
                          </span>
                          <button
                            type="button"
                            onClick={() => void remove(row.id)}
                            aria-label="حذف الموعد"
                            className="ms-auto rounded-lg p-1.5 text-white/40 transition hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => void copyShareLink()}
              className="btn-soft flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
            >
              <LinkIcon className="h-4 w-4 text-emerald-300" />
              {copied ? "تم نسخ اللينك ✓" : "انسخ لينك جدولك وابعته لصحابك"}
            </button>
            {ownerToken && (
              <p className="latin break-all rounded-xl bg-white/4 px-3 py-2 text-[10px] text-white/35">
                /schedule/{ownerToken}
              </p>
            )}
            {rows.length > 0 && (
              <button
                type="button"
                onClick={() => void clearAll()}
                className="w-full rounded-2xl border border-rose-400/25 px-5 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/10"
              >
                امسح كل المواعيد
              </button>
            )}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 text-base font-black text-white">
            <ShuffleIcon className="h-5 w-5 text-emerald-300" /> إزاي التنبيه شغال؟
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-white/60">
            <li>• الموقع بيراجع مواعيدك كل 15 ثانية، وأول ما الساعة توصل الميعاد بيظهر تنبيه جوّه الموقع بصوت.</li>
            <li>• لو فعّلت تنبيهات المتصفح بتوصلك رسالة نوبيفكيشن حتى لو الموقع في تاب تاني.</li>
            <li>• كل موعد بيتنفّذ مرة واحدة في اليوم، ومش هيتكرر في نفس الدقيقة.</li>
            <li>• لو قفلت المتصفح خالص، افتح الموقع تاني وهتلاقي مواعيدك محفوظة ومستنية معادها.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
