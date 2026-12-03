"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClearHistoryButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const clear = async () => {
    setBusy(true);
    try {
      await fetch("/api/attempts", { method: "DELETE" });
    } finally {
      setBusy(false);
      setConfirming(false);
      router.refresh();
    }
  };

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="btn-soft rounded-2xl px-4 py-2.5 text-xs font-bold text-white/75"
      >
        مسح السجل بالكامل
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200">
      متأكد؟
      <button
        type="button"
        onClick={clear}
        disabled={busy}
        className="rounded-xl bg-rose-400 px-3 py-1.5 text-night-950 disabled:opacity-60"
      >
        {busy ? "جارٍ المسح..." : "نعم، امسح"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="text-white/60 hover:text-white">
        إلغاء
      </button>
    </span>
  );
}
