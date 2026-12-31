"use client";

import { useState } from "react";
import Link from "next/link";
import { PauseCircle, PlayCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import { DEMO_DEVICES, DEMO_ROUTE_POINTS } from "@/lib/demo-data";
import { InteractiveMap } from "@/components/InteractiveMap";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function DemoPage() {
  const [devices, setDevices] = useState(DEMO_DEVICES);
  const [selectedId, setSelectedId] = useState(DEMO_DEVICES[0].id);
  const [replayIndex, setReplayIndex] = useState(DEMO_ROUTE_POINTS.length - 1);
  const [sosNotice, setSosNotice] = useState<string | null>(null);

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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Isolated Sandbox · 100% Fictional Demo Data
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Interactive Family &amp; Fleet Demo
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Open Full 12-Module Dashboard →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {devices.map((d) => (
              <div
                key={d.id}
                onClick={() => setSelectedId(d.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedId(d.id);
                }}
                className={`ts-card cursor-pointer p-4 transition ${
                  selectedId === d.id ? "ring-2 ring-blue-600" : "hover:border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-slate-900 dark:text-white">{d.name}</div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      d.sharingPaused
                        ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        : d.freshness === "live"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {d.sharingPaused ? "Paused" : d.freshness}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {d.sharingPaused ? "Hidden immediately by owner pause" : d.location?.address}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>{d.batteryPct}% battery · {d.networkType}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePause(d.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {d.sharingPaused ? <PlayCircle className="h-3.5 w-3.5 text-emerald-600" /> : <PauseCircle className="h-3.5 w-3.5" />}
                    {d.sharingPaused ? "Resume" : "Pause"}
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setSosNotice(
                  `Demo SOS simulated for ${selected.name}. Note: TrackSphere notifies trusted contacts and logs delivery status, and does not guarantee emergency service dispatch.`
                )
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <ShieldAlert className="h-4 w-4" />
              Test Demo SOS Notice
            </button>
            {sosNotice && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                {sosNotice}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-8">
            <InteractiveMap
              devices={devices}
              selectedId={selectedId}
              onSelect={setSelectedId}
              showRoute
              replayIndex={replayIndex}
              heightClass="h-[420px]"
            />
            <div className="ts-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Route replay (never interpolates missing samples)</span>
                <span>{DEMO_ROUTE_POINTS[replayIndex].time} · {DEMO_ROUTE_POINTS[replayIndex].place}</span>
              </div>
              <input
                type="range"
                min={0}
                max={DEMO_ROUTE_POINTS.length - 1}
                value={replayIndex}
                onChange={(e) => setReplayIndex(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
                aria-label="Route replay timeline"
              />
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-500 sm:grid-cols-4">
                {DEMO_ROUTE_POINTS.map((pt, i) => (
                  <button
                    key={pt.time}
                    type="button"
                    onClick={() => setReplayIndex(i)}
                    className={`rounded-lg px-2 py-1 text-left ${i <= replayIndex ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" : "bg-slate-100 dark:bg-slate-800"}`}
                  >
                    <div className="font-semibold">{pt.time}</div>
                    <div className="truncate">{pt.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
