"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, LinkIcon } from "@/components/icons";
import { getOwnerToken } from "@/components/ReminderWatcher";

export default function AdoptSchedule({ shareToken }: { shareToken: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [copied, setCopied] = useState(0);

  const adopt = async () => {
    setState("busy");
    const ownerToken = getOwnerToken();
    try {
      const response = await fetch("/api/reminders/adopt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareToken, ownerToken }),
      });
      const payload = await response.json();
      if (payload.ok) {
        setCopied(payload.copied ?? 0);
        setState("done");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => void adopt()}
        disabled={state === "busy"}
        className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black"
      >
        {state === "busy" ? (
          "جارٍ النسخ..."
        ) : state === "done" ? (
          <>
            <CheckIcon className="h-4 w-4" /> اتحفظ عندك ({copied} موعد)
          </>
        ) : (
          <>
            <LinkIcon className="h-4 w-4" /> احفظ الجدول ده عندي
          </>
        )}
      </button>

      {state === "done" ? (
        <Link
          href="/reminders"
          className="btn-soft rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
        >
          افتح مواعيدي
        </Link>
      ) : (
        <Link
          href="/reminders"
          className="btn-soft rounded-2xl px-5 py-3 text-sm font-bold text-white/85"
        >
          اعمل جدولك الخاص
        </Link>
      )}

      {state === "error" && (
        <span className="text-xs font-bold text-rose-300">
          حصل خطأ — جرّب تاني أو اعمل جدولك من صفحة المواعيد
        </span>
      )}
    </div>
  );
}
