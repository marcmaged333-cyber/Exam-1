import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function LogoMark(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" {...props}>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#ffd98a" />
          <stop offset="55%" stopColor="#f5a623" />
          <stop offset="100%" stopColor="#e08a12" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="14" fill="url(#logo-g)" />
      <path
        d="M15 15.5h18M15 21h18M15 26.5h10"
        stroke="#20160a"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M31.5 27.5l3.2 3.2 5.3-6.4"
        stroke="#20160a"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5" />
      <path d="M8.5 7.5h7M8.5 11h5" />
    </svg>
  );
}

export function CalculatorIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M8.5 7h7M8.5 11.5h2M13.5 11.5h2M8.5 15h2M13.5 15h2M8.5 18.5h7" />
    </svg>
  );
}

export function LanguageIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 6h9M8.5 4v2M11 6c-.7 3.6-3 6.6-6.5 8.3" />
      <path d="M6.5 10.5c1.3 2.2 3.2 3.7 5.5 4.5" />
      <path d="M13 20l4-9.5L21 20M14.6 16.8h5" />
    </svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9.5h17M3.5 14.5h17" />
      <path d="M12 3c2.6 2.7 3.9 5.7 3.9 9S14.6 18.3 12 21c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

export function ShuffleIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 6.5h3.2c1.6 0 2.6.8 3.5 2.1l2.6 3.8c.9 1.3 1.9 2.1 3.5 2.1H20" />
      <path d="M4 17.5h3.2c1.2 0 2-.4 2.8-1.2M14.4 7.7c.8-.8 1.6-1.2 2.8-1.2H20" />
      <path d="M17.6 4l2.6 2.5-2.6 2.5M17.6 15l2.6 2.5-2.6 2.5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={2.2} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

export function XIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={2.2} {...props}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 5.5H5.5A2.5 2.5 0 0 0 8 10.6M16 5.5h2.5A2.5 2.5 0 0 1 16 10.6" />
      <path d="M12 13v3.5M8.5 20h7l-.8-3.5H9.3z" />
    </svg>
  );
}

export function HistoryIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3.8 12a8.2 8.2 0 1 0 2.6-6" />
      <path d="M3.5 4v4h4" />
      <path d="M12 8v4.3l2.8 1.7" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M14.5 5.5L8 12l6.5 6.5" />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M9.5 5.5L16 12l-6.5 6.5" />
    </svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7z" />
      <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-3-3l-10 10z" />
      <path d="M13.5 7.5l3 3" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.8 20c1.1-3.4 3.9-5.2 7.2-5.2s6.1 1.8 7.2 5.2" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 3.2.8 5 1.8 6.1H4.7c1-1.1 1.8-2.9 1.8-6.1z" />
      <path d="M10.2 19.5a2 2 0 0 0 3.6 0" />
    </svg>
  );
}

export function LinkIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M10.2 13.8a3.6 3.6 0 0 0 5.4.4l2.4-2.4a3.6 3.6 0 0 0-5.1-5.1l-1.3 1.3" />
      <path d="M13.8 10.2a3.6 3.6 0 0 0-5.4-.4L6 12.2a3.6 3.6 0 0 0 5.1 5.1l1.3-1.3" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.8" y="5.2" width="16.4" height="15" rx="3" />
      <path d="M3.8 10h16.4M8.5 3.5v3.4M15.5 3.5v3.4" />
      <path d="M8 14h2.2M13.8 14H16M8 17h2.2M13.8 17H16" />
    </svg>
  );
}

export const SUBJECT_ICONS = {
  english: BookIcon,
  math: CalculatorIcon,
  arabic: LanguageIcon,
  social: GlobeIcon,
} as const;
