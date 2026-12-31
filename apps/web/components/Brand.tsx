import Link from "next/link";

export function Brand({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 font-semibold tracking-tight transition-opacity hover:opacity-90 ${
        inverse ? "text-white" : "text-slate-900 dark:text-white"
      }`}
    >
      <svg width={compact ? 28 : 34} height={compact ? 28 : 34} viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <linearGradient id="ts-logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill={inverse ? "rgba(255,255,255,0.12)" : "#0F172A"} />
        <circle cx="18" cy="18" r="10.5" fill="none" stroke="url(#ts-logo-grad)" strokeWidth="2.2" />
        <ellipse cx="18" cy="18" rx="10.5" ry="4.5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" transform="rotate(-24 18 18)" />
        <circle cx="18" cy="16" r="3.4" fill="#10B981" />
        <path d="M18 19.4 L18 24.5" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={compact ? "text-base" : "text-lg"}>
        Track<span className="text-blue-600 dark:text-blue-400">Sphere</span>
      </span>
    </Link>
  );
}
