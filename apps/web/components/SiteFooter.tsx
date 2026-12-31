import Link from "next/link";
import { Brand } from "./Brand";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Admin / Parent Portal", href: "/parent" },
      { label: "Child / Client Portal", href: "/child" },
      { label: "Features", href: "/features" },
      { label: "GPS Tracking", href: "/gps-tracking" },
      { label: "Parental Controls", href: "/parental-controls" },
      { label: "Lost Phone Recovery", href: "/lost-phone-recovery" },
      { label: "Interactive Demo", href: "/demo" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Family Safety", href: "/family-safety" },
      { label: "Employee Management", href: "/employee-device-management" },
      { label: "Business & Fleet", href: "/business" },
      { label: "Android Companion", href: "/download" },
      { label: "Compatibility Matrix", href: "/compatibility" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Trust & Resources",
    links: [
      { label: "Security & Trust", href: "/security" },
      { label: "Help & Pairing Guide", href: "/help" },
      { label: "FAQ", href: "/faq" },
      { label: "Engineering Notes", href: "/blog" },
      { label: "Report Misuse", href: "/report-misuse" },
      { label: "Data Deletion", href: "/data-deletion" },
    ],
  },
  {
    title: "Company & Legal",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy (Draft)", href: "/privacy" },
      { label: "Terms of Service (Draft)", href: "/terms" },
      { label: "Refunds (Draft)", href: "/refunds" },
      { label: "Acceptable Use (Draft)", href: "/acceptable-use" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-4">
            <Brand />
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Consent-based family safety, personal cloud backup, approved remote assistance, and work-hour device management.
            </p>
            <p className="text-xs text-slate-500">
              Demo figures and maps use synthetic data. Legal drafts require professional review (DPDP &amp; GDPR).
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
                {col.title}
              </h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800">
          <p>© {new Date().getFullYear()} TrackSphere. Original branding &amp; consent-first architecture.</p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-slate-900 dark:hover:text-white">
              Admin Console (MFA)
            </Link>
            <Link href="/report-misuse" className="text-red-600 hover:underline dark:text-red-400">
              Report Unauthorized Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
