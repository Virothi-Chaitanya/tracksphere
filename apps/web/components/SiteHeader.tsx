"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

const MENUS = [
  {
    label: "Features",
    items: [
      { label: "All Features", href: "/features" },
      { label: "GPS Location Sharing", href: "/gps-tracking" },
      { label: "Parental Controls", href: "/parental-controls" },
      { label: "Lost Phone Recovery", href: "/lost-phone-recovery" },
      { label: "Compatibility Matrix", href: "/compatibility" },
    ],
  },
  {
    label: "Solutions",
    items: [
      { label: "Family Safety", href: "/family-safety" },
      { label: "Employee Device Management", href: "/employee-device-management" },
      { label: "Business & Fleet", href: "/business" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Help & Pairing Guide", href: "/help" },
      { label: "FAQ", href: "/faq" },
      { label: "Download Android App", href: "/download" },
      { label: "Security & Trust", href: "/security" },
      { label: "Engineering Blog", href: "/blog" },
    ],
  },
];

export function SiteHeader() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Brand />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {MENUS.map((menu) => (
              <div
                key={menu.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(menu.label)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === menu.label ? null : menu.label)}
                  aria-expanded={openMenu === menu.label}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                >
                  {menu.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
                {openMenu === menu.label && (
                  <div className="absolute left-0 top-full w-60 pt-1.5">
                    <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                      {menu.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <Link
              href="/parent"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
            >
              Admin / Parent
            </Link>
            <Link
              href="/child"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
            >
              Child / Client
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-200 dark:hover:bg-slate-900"
          >
            Log in
          </Link>
          <Link
            href="/child"
            className="hidden rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 md:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Child / Client
          </Link>
          <Link
            href="/parent"
            className="inline-flex rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            Admin / Parent
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            {MENUS.map((menu) => (
              <div key={menu.label}>
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{menu.label}</div>
                <div className="grid gap-1">
                  {menu.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Link href="/parent" onClick={() => setMobileOpen(false)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
                Admin / Parent
              </Link>
              <Link href="/child" onClick={() => setMobileOpen(false)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white">
                Child / Client
              </Link>
              <Link href="/demo" onClick={() => setMobileOpen(false)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium dark:bg-slate-900">
                Live Demo
              </Link>
              <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium dark:bg-slate-900">
                Log in
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
