"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  BellRing,
  Check,
  Lock,
  MapPin,
  PauseCircle,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { PLANS } from "@tracksphere/shared";
import { DEMO_DEVICES } from "@/lib/demo-data";
import { InteractiveMap } from "./InteractiveMap";

export function HomeClient() {
  const [devices, setDevices] = useState(DEMO_DEVICES);
  const [selectedId, setSelectedId] = useState(DEMO_DEVICES[0].id);

  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];

  function togglePause(id: string) {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              sharingPaused: !d.sharingPaused,
              freshness: !d.sharingPaused ? "paused" : "live",
            }
          : d
      )
    );
  }

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-5">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Stay Connected. Stay Protected.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Consent-based location sharing, intelligent safety alerts and device management — 100% free with dedicated Admin / Parent and Child / Client portals.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/parent"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Admin / Parent Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/child"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Child / Client Portal
              </Link>
            </div>
            <ul className="mt-8 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Single-use QR pairing &amp; explicit device consent
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Owner-only personal archives · Immediate revoke
              </li>
              <li className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-slate-500" />
                100% free · Zero paywalls · Official OS APIs
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="ts-card p-3 sm:p-4">
              <InteractiveMap devices={devices} selectedId={selectedId} onSelect={setSelectedId} showRoute heightClass="h-[340px] sm:h-[390px]" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex flex-wrap gap-1.5">
                  {devices.slice(0, 3).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedId(d.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                        selectedId === d.id
                          ? "bg-slate-900 text-white dark:bg-blue-600"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {d.name.split("'s")[0]} · {d.sharingPaused ? "Paused" : `${d.batteryPct}%`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => togglePause(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <PauseCircle className="h-3.5 w-3.5" />
                  {selected.sharingPaused ? "Resume sharing" : "Pause selected"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two dedicated portals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Two dedicated portals — connected in real time
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Open both pages side by side to experience pairing codes, live pause/revoke, check-ins, SOS alerts, and approval-based remote assistance requests.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="ts-card flex flex-col p-7">
            <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Page 1 · Admin / Parent
            </span>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Admin / Parent Console</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              View consented locations, battery health, geofences, safe arrival check-ins, SOS alerts, generate single-use pairing codes, and send approval-based remote assistance requests.
            </p>
            <Link
              href="/parent"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Open Admin / Parent Page
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="ts-card flex flex-col p-7">
            <span className="w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Page 2 · Child / Client
            </span>
            <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Child / Client Device Portal</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Redeem pairing codes, see a persistent sharing indicator, toggle permissions, approve or deny remote prompts, send safe check-ins or SOS alerts, pause/revoke instantly, and manage your owner-only private vault.
            </p>
            <Link
              href="/child"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Open Child / Client Page
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Core pillars */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, title: "Location & Trips", desc: "Street/satellite view, accuracy circles, freshness labels, route replay, and revocable share links." },
            { icon: BellRing, title: "Geofences & SOS", desc: "Home, school, and office zones with arrival alerts, check-ins, and duplicate suppression." },
            { icon: BatteryCharging, title: "Device Health", desc: "Battery, charging state, free storage, OS patch level, and authorized locate or ring actions." },
            { icon: Users, title: "All Features Free", desc: "Every module is unlocked with zero paywalls while keeping private archives strictly owner-only." },
          ].map((item) => (
            <div key={item.title} className="ts-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Free features summary (replaces pricing) */}
      <section className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="ts-card p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  100% Free — Every Feature Included
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  No subscriptions, no credit card, no paid add-ons.
                </p>
              </div>
              <Link href="/dashboard" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600">
                Explore Full 12-Module Dashboard
              </Link>
            </div>
            <ul className="mt-6 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-300">
              {PLANS[0].features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
