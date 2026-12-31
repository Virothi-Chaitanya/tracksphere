import Link from "next/link";
import { CheckCircle2, ShieldCheck, Smartphone, Users } from "lucide-react";
import { PLANS } from "@tracksphere/shared";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function FreeAccessPage() {
  const free = PLANS[0];
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6">
        <div className="ts-card p-8 sm:p-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Free — No Pricing or Subscriptions
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Every TrackSphere feature is free
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            We removed all paid plans, trials, and add-ons. Choose the portal that matches your role to get started immediately with full consent-based features.
          </p>

          <ul className="mt-6 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-300">
            {free.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Link
              href="/parent"
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Users className="h-4 w-4" />
              Open Admin / Parent Portal
            </Link>
            <Link
              href="/child"
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Smartphone className="h-4 w-4" />
              Open Child / Client Portal
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
