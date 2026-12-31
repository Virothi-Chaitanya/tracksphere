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
import { PLANS, calculateMonthlyEquivalent, formatInr } from "@tracksphere/shared";
import { DEMO_DEVICES } from "@/lib/demo-data";
import { InteractiveMap } from "./InteractiveMap";

export function HomeClient() {
  const [devices, setDevices] = useState(DEMO_DEVICES);
  const [selectedId, setSelectedId] = useState(DEMO_DEVICES[0].id);
  const [annual, setAnnual] = useState(false);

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
              Real-time location sharing, intelligent safety alerts and device management for families and teams.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Start Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Explore Live Demo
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
                No phone-number-only or IMEI lookup · Official OS APIs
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

      {/* Core pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Safety without silent surveillance
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Every feature shows clear permission status, who can see it, for what purpose, and when access expires.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, title: "Location & Trips", desc: "Street/satellite view, accuracy circles, freshness labels, route replay, and revocable share links." },
            { icon: BellRing, title: "Geofences & SOS", desc: "Home, school, and office zones with arrival alerts, check-ins, and duplicate suppression." },
            { icon: BatteryCharging, title: "Device Health", desc: "Battery, charging state, free storage, OS patch level, and authorized locate or ring actions." },
            { icon: Users, title: "Family & Fleet Roles", desc: "Separate personal, guardian, and business access so private archives stay owner-only." },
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

      {/* Phone companion preview */}
      <section className="border-y border-slate-200 bg-slate-900 text-white dark:border-slate-800">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Visible Android companion controls</h2>
            <p className="mt-4 text-slate-300">
              Our Kotlin &amp; Jetpack Compose companion uses official foreground location services, WorkManager deferred sync, encrypted local storage, and a persistent notification whenever active sharing is running.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/download"
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Download &amp; Pairing Guide
              </Link>
              <Link
                href="/compatibility"
                className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                View Compatibility Matrix
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-xs rounded-[2rem] border border-slate-700 bg-slate-950 p-4 shadow-2xl">
            <div className="rounded-[1.5rem] bg-slate-900 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>TrackSphere Companion</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-medium text-emerald-300">Visible</span>
              </div>
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-xs text-slate-400">Active sharing with</div>
                <div className="mt-1 text-sm font-semibold">Rao Family Circle (Demo)</div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span>Location: Precise</span>
                  <span>±12m</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-slate-800 px-3 py-2 text-center text-xs font-medium">Pause Now</div>
                <div className="rounded-xl bg-red-600/20 px-3 py-2 text-center text-xs font-medium text-red-300">Revoke All</div>
              </div>
              <div className="mt-3 rounded-xl bg-blue-600/15 px-3 py-2 text-center text-[11px] text-blue-200">
                Screen share: Requires fresh tap approval
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Plans preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Transparent INR plans
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Pause, revoke, export, deletion, and essential SOS are free on every tier. Sandbox billing only until live credentials are added.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                !annual ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                annual ? "bg-slate-900 text-white dark:bg-blue-600" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Annual · Save 20%
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`ts-card flex flex-col p-5 ${plan.highlighted ? "ring-2 ring-blue-600" : ""}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{plan.name}</h3>
                {plan.highlighted && (
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                    Popular
                  </span>
                )}
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {plan.isStartingPrice ? "From " : ""}
                  {formatInr(calculateMonthlyEquivalent(plan.monthlyInr, annual))}
                </span>
                <span className="text-xs text-slate-500"> / mo</span>
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" /> {plan.devicesIncluded} devices</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" /> {plan.historyLabel}</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" /> {plan.zonesLimit} zones</li>
                <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" /> {plan.storageLabel}</li>
              </ul>
              <Link
                href="/pricing"
                className="mt-auto pt-5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Compare details →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Frequently asked questions
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { q: "Can I track a phone using only a phone number or IMEI?", a: "No. TrackSphere strictly requires an authenticated account, a single-use pairing code, and explicit device permission." },
              { q: "Does a paid plan let me read someone's private chats?", a: "No. Family membership or billing never grants access to another person's personal SMS, call, or social archives." },
              { q: "Are screenshots or screen sharing silent?", a: "Never. Every WebRTC session requires fresh local approval on the device and displays a persistent Stop indicator." },
              { q: "Can I test everything before connecting a phone?", a: "Yes. Open the Live Demo or Dashboard to explore all 12 modules using clearly labeled synthetic demo data." },
            ].map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{item.q}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
