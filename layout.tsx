import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import ReminderWatcher from "@/components/ReminderWatcher";
import "./globals.css";

export const metadata: Metadata = {
  title: "الامتحانات الشاملة | منصة الامتحانات الإلكترونية",
  description:
    "منصة الامتحانات الشاملة للصف الرابع الابتدائي - نماذج امتحانات شهر نوفمبر لمادة اللغة الإنجليزية مع مؤقت وترتيب عشوائي للأسئلة وتصحيح فوري.",
};

export const viewport: Viewport = {
  themeColor: "#05070f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <ReminderWatcher />
      </body>
    </html>
  );
}
