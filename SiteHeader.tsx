import Link from "next/link";
import { BellIcon, LogoMark } from "@/components/icons";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-night-950/75 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3.5">
        <Link href="/" className="flex items-center gap-3">
          <LogoMark className="h-10 w-10 shrink-0 drop-shadow-lg" />
          <span>
            <span className="block text-lg font-black leading-tight text-white">الامتحانات الشاملة</span>
            <span className="block text-[11px] text-white/45">الصف الرابع الابتدائي • 2026 / 2027</span>
          </span>
        </Link>

        <nav className="ms-auto hidden items-center gap-1 sm:flex">
          <Link
            href="/"
            className="rounded-2xl px-4 py-2 text-sm font-bold text-white/70 transition hover:bg-white/8 hover:text-white"
          >
            الرئيسية
          </Link>
          <Link
            href="/history"
            className="rounded-2xl px-4 py-2 text-sm font-bold text-white/70 transition hover:bg-white/8 hover:text-white"
          >
            سجل النتائج
          </Link>
          <Link
            href="/reminders"
            className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold text-white/70 transition hover:bg-white/8 hover:text-white"
          >
            <BellIcon className="h-4 w-4 text-gold-300" /> مواعيدي
          </Link>
          <Link
            href="/#subjects"
            className="rounded-2xl px-4 py-2 text-sm font-bold text-white/70 transition hover:bg-white/8 hover:text-white"
          >
            المواد
          </Link>
          <Link
            href="/exam/english-model-2"
            className="btn-primary ms-2 rounded-2xl px-5 py-2.5 text-sm font-black"
          >
            ابدأ الآن
          </Link>
        </nav>

        <Link
          href="/exam/english-model-2"
          className="btn-primary ms-auto rounded-2xl px-4 py-2.5 text-xs font-black sm:hidden"
        >
          ابدأ الآن
        </Link>
      </div>
    </header>
  );
}
