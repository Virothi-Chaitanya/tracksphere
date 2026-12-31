"use client";

import { useState } from "react";
import { Check, Info, ShieldCheck } from "lucide-react";
import {
  ADDONS,
  PLANS,
  PREMIUM_TRIAL_DAYS,
  calculateMonthlyEquivalent,
  calculatePlanPrice,
  formatInr,
  isAddonRedundantForPlan,
} from "@tracksphere/shared";
import type { PlanId } from "@tracksphere/shared";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("premium");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quoteMsg, setQuoteMsg] = useState<string | null>(null);

  const plan = PLANS.find((p) => p.id === selectedPlan) ?? PLANS[0];

  function toggleAddon(id: string) {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const addonTotalMonthly = selectedAddons.reduce((sum, id) => {
    if (isAddonRedundantForPlan(id, selectedPlan)) return sum;
    const item = ADDONS.find((a) => a.id === id);
    return sum + (item?.monthlyInr ?? 0);
  }, 0);

  async function requestSandboxQuote() {
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: selectedPlan, annual, addons: selectedAddons }),
    });
    const data = await res.json();
    setQuoteMsg(
      data.message || `Sandbox quote calculated: ${formatInr(data.totalInr)} (${annual ? "annual" : "monthly"}). No card charged.`
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Plans &amp; Entitlements (INR)
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Single configurable catalog shared across web, Android, and server checks. Includes a {PREMIUM_TRIAL_DAYS}-day Premium trial (sandbox). Never paywalls pause, revoke, export, deletion, or essential SOS.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            <Info className="h-4 w-4 shrink-0" />
            Razorpay &amp; Stripe live keys are not configured. Checkout calculates server-verified sandbox quotes only.
          </div>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold ${!annual ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 dark:text-slate-300"}`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold ${annual ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 dark:text-slate-300"}`}
            >
              Annual Billing · 20% Off
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {PLANS.map((p) => {
            const active = selectedPlan === p.id;
            return (
              <div
                key={p.id}
                className={`ts-card flex flex-col p-5 transition ${active ? "ring-2 ring-blue-600" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">{p.name}</h2>
                  {p.highlighted && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">Best value</span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">{p.tagline}</p>
                <div className="mt-4">
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">
                    {p.isStartingPrice ? "From " : ""}
                    {formatInr(calculateMonthlyEquivalent(p.monthlyInr, annual))}
                  </span>
                  <span className="text-xs text-slate-500"> / mo</span>
                  {annual && p.monthlyInr > 0 && (
                    <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                      Billed {formatInr(calculatePlanPrice(p.monthlyInr, true))}/year
                    </div>
                  )}
                </div>
                <div className="mt-3 space-y-1 border-y border-slate-100 py-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <div><strong>{p.devicesIncluded}</strong> devices included</div>
                  <div><strong>{p.historyLabel}</strong> location history</div>
                  <div><strong>{p.zonesLimit}</strong> geofence zones</div>
                  <div><strong>{p.storageLabel}</strong> encrypted storage</div>
                </div>
                <ul className="mt-3 flex-1 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {p.features.slice(0, 6).map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(p.id)}
                  className={`mt-5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {active ? "Selected for Quote" : `Select ${p.name}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Add-ons */}
        <section className="mt-14">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Optional monthly add-ons</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            TrackSphere automatically prevents double-charging for features already included in your selected tier (for example, Ultra includes Advanced AI and Extended History).
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ADDONS.map((addon) => {
              const eligible = addon.eligiblePlans.includes(selectedPlan);
              const redundant = isAddonRedundantForPlan(addon.id, selectedPlan);
              const checked = selectedAddons.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  disabled={!eligible || redundant}
                  onClick={() => toggleAddon(addon.id)}
                  className={`ts-card p-4 text-left transition ${
                    checked ? "ring-2 ring-blue-600" : ""
                  } ${!eligible || redundant ? "cursor-not-allowed opacity-55" : "hover:border-blue-400"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{addon.name}</div>
                    <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{formatInr(addon.monthlyInr)}</div>
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {redundant ? "Already included in Ultra" : addon.allowanceQuantity}
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{addon.description}</p>
                  {!eligible && !redundant && (
                    <div className="mt-2 text-[10px] font-medium text-amber-600">
                      Requires: {addon.eligiblePlans.join(", ")}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Server-verified quote summary */}
        <section className="ts-card mt-10 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Sandbox Quote: {plan.name} ({annual ? "Annual" : "Monthly"})
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Renewal total: <strong>{formatInr(calculatePlanPrice(plan.monthlyInr + addonTotalMonthly, annual))}</strong>
              {annual ? " per year (20% annual discount applied)" : " per month"}. Downgrades never delete data without export notice.
            </p>
            {quoteMsg && <p className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400">{quoteMsg}</p>}
          </div>
          <button
            type="button"
            onClick={requestSandboxQuote}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Verify Sandbox Quote
          </button>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
