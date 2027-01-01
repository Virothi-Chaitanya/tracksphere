"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BatteryCharging,
  BellRing,
  Camera,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  MonitorSmartphone,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Video,
  XCircle,
} from "lucide-react";
import type { DeviceRecord } from "@tracksphere/shared";
import { DEMO_DEVICES, DEMO_GEOFENCES, DEMO_ROUTE_POINTS } from "@/lib/demo-data";
import ParentTools from "../ParentTools";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InteractiveMap } from "@/components/InteractiveMap";
import { PairingModal } from "@/components/PairingModal";

interface ApprovalReq {
  id: string;
  deviceId: string;
  deviceName: string;
  type: string;
  requestedBy: string;
  note: string;
  status: "pending" | "approved" | "denied" | "stopped";
  createdAt: string;
  respondedAt?: string;
}

interface CheckInItem {
  id: string;
  deviceId: string;
  deviceName: string;
  status: "safe" | "delayed" | "help";
  note: string;
  at: string;
}

interface SosItem {
  id: string;
  deviceId: string;
  note: string;
  at: string;
  status: string;
}

export default function ParentAdminPage() {
  const [devices, setDevices] = useState<DeviceRecord[]>(DEMO_DEVICES);
  const [selectedId, setSelectedId] = useState<string>(DEMO_DEVICES[2]?.id ?? DEMO_DEVICES[0].id);
  const [requests, setRequests] = useState<ApprovalReq[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInItem[]>([]);
  const [sosList, setSosList] = useState<SosItem[]>([]);
  const [pairingOpen, setPairingOpen] = useState(false);
  const [replayIndex, setReplayIndex] = useState(DEMO_ROUTE_POINTS.length - 1);
  const [toast, setToast] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState("");

  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const refreshAll = useCallback(async () => {
    try {
      const [devRes, reqRes] = await Promise.all([
        fetch("/api/devices", { cache: "no-store" }),
        fetch("/api/requests", { cache: "no-store" }),
      ]);
      if (devRes.ok) {
        const d = await devRes.json();
        if (Array.isArray(d.devices) && d.devices.length) setDevices(d.devices);
      }
      if (reqRes.ok) {
        const r = await reqRes.json();
        if (Array.isArray(r.requests)) setRequests(r.requests);
        if (Array.isArray(r.checkIns)) setCheckIns(r.checkIns);
        if (Array.isArray(r.sos)) setSosList(r.sos);
      }
    } catch {
      // Keep current view state on transient errors
    }
  }, []);

  useEffect(() => {
    refreshAll();
    const timer = setInterval(refreshAll, 6000);
    return () => clearInterval(timer);
  }, [refreshAll]);

  async function sendRequest(
    type: "screen_share" | "screenshot_request" | "audio_video" | "ring_locate" | "check_in_request",
    fallbackNote: string
  ) {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_request",
        deviceId: selected.id,
        type,
        note: customNote.trim() || fallbackNote,
        requestedBy: "Admin / Parent Console",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCustomNote("");
      notify(data.message || "Request sent. Awaiting approval on the child/client device.");
      refreshAll();
    } else {
      notify(data.error || "Could not send request.");
    }
  }

  async function mutateDevice(deviceId: string, action: "pause" | "resume" | "revoke") {
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, deviceId }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message || "Device status updated.");
      refreshAll();
    } else {
      notify(data.error || "Could not update device.");
    }
  }

  const labelForType: Record<string, string> = {
    screen_share: "WebRTC Screen Share",
    screenshot_request: "Screenshot Request",
    audio_video: "Audio / Video Call",
    ring_locate: "Ring / Locate Device",
    check_in_request: "Safe Check-In Request",
  };

  const mapPanel=(
            <div className="ts-card p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Live Map &amp; Route Replay — {selected.name}
                </div>
                <span className="text-[11px] text-slate-500">Demo data · No missing gaps fabricated</span>
              </div>
              <InteractiveMap
                devices={devices}
                selectedId={selectedId}
                onSelect={setSelectedId}
                showRoute
                replayIndex={replayIndex}
                heightClass="h-[360px]"
              />
              <div className="mt-3 flex items-center gap-3">
                <span className="text-[11px] font-medium text-slate-500">Replay</span>
                <input
                  type="range"
                  min={0}
                  max={DEMO_ROUTE_POINTS.length - 1}
                  value={replayIndex}
                  onChange={(e) => setReplayIndex(Number(e.target.value))}
                  className="flex-1 accent-blue-600"
                  aria-label="Route replay slider"
                />
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  {DEMO_ROUTE_POINTS[replayIndex].time} · {DEMO_ROUTE_POINTS[replayIndex].place}
                </span>
              </div>
            </div>

  );
  const requestPanel=(<>
            <div className="ts-card p-5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Send Approval-Based Request to {selected.name}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Requests appear in the Child / Client Portal inbox. Nothing activates until the device owner approves.
              </p>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Optional note (e.g., 'Need help fixing Wi-Fi settings')"
                className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => sendRequest("check_in_request", "Please confirm you arrived safely.")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Ask Check-In
                </button>
                <button
                  type="button"
                  onClick={() => sendRequest("screen_share", "Requesting a temporary WebRTC screen share to help.")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <MonitorSmartphone className="h-3.5 w-3.5" /> Screen Share Prompt
                </button>
                <button
                  type="button"
                  onClick={() => sendRequest("screenshot_request", "Requesting a one-time screenshot for support.")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Camera className="h-3.5 w-3.5" /> Screenshot Prompt
                </button>
                <button
                  type="button"
                  onClick={() => sendRequest("audio_video", "Inviting you to a two-way audio/video help call.")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Video className="h-3.5 w-3.5" /> A/V Help Invite
                </button>
                <button
                  type="button"
                  onClick={() => sendRequest("ring_locate", "Ringing device for authorized locate/recovery.")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <BellRing className="h-3.5 w-3.5" /> Ring / Locate
                </button>
              </div>
            </div>
    <p role="status">{toast}</p>
    <p>Demo requests only. Approval does not start screen streaming or grant control of the phone.</p>
  </>);
  return (
    <>
    <ParentTools device={selected.name} pair={()=>setPairingOpen(true)} location={mapPanel} requests={requestPanel}
      stats={<div className="summary">{[["Devices",devices.length],["Battery",selected.batteryPct+"%"],["Check-ins",checkIns.filter(c=>c.deviceId===selected.id).length],["Pending requests",requests.filter(r=>r.deviceId===selected.id&&r.status==="pending").length]].map(([label,value])=><article key={label}><small>{label}</small><b>{value}</b></article>)}</div>}>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="relative border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex py-3 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            
            <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Admin / Parent
            </span>
            <span className="hidden rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 sm:inline-flex dark:bg-emerald-950 dark:text-emerald-300">
              All Features Free
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshAll}
              aria-label="Refresh live status"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPairingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <QrCode className="h-3.5 w-3.5" />
              Pair Child / Client
            </button>
            <Link
              href="/child"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Open Child / Client View →
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {toast && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
            {toast}
          </div>
        )}

        {/* Privacy boundary banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Consent-based supervision:</strong> Live location updates only while the child/client device has sharing enabled. Remote screen shares and screenshots always require fresh approval on the device.
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-medium">
            <Lock className="h-3.5 w-3.5" /> Private SMS/calls/media stay owner-only
          </span>
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="ts-card p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Connected Devices</span>
              <Smartphone className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {devices.filter((d) => !d.sharingPaused && !d.sharingRevoked).length} / {devices.length}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Paused devices are hidden instantly</div>
          </div>
          <div className="ts-card p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Selected Battery</span>
              <BatteryCharging className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{selected.batteryPct}%</div>
            <div className="mt-1 text-[11px] text-slate-500">{selected.charging ? "Charging" : selected.networkType}</div>
          </div>
          <div className="ts-card p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Pending Approvals</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {requests.filter((r) => r.status === "pending").length}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Waiting for child/client tap</div>
          </div>
          <div className="ts-card p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>SOS Incidents</span>
              <ShieldAlert className="h-4 w-4 text-red-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{sosList.length}</div>
            <div className="mt-1 text-[11px] text-slate-500">Does not guarantee emergency dispatch</div>
          </div>
        </div>

        {/* Main grid: device list + interactive map */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h1 className="text-sm font-bold text-slate-900 dark:text-white">Family / Client Devices</h1>
              <button
                type="button"
                onClick={() => setPairingOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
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
                      d.sharingRevoked
                        ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                        : d.sharingPaused
                          ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          : d.freshness === "live"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    }`}
                  >
                    {d.sharingRevoked ? "Revoked" : d.sharingPaused ? "Paused" : d.freshness}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {d.sharingRevoked
                    ? "Access revoked — re-pair required on device"
                    : d.sharingPaused
                      ? "Paused by owner — location hidden"
                      : d.location?.address ?? "No recent fix"}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{d.batteryPct}% · {d.networkType} · {d.lastSyncLabel}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        mutateDevice(d.id, d.sharingPaused ? "resume" : "pause");
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-1.5 py-0.5 text-[10px] font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      {d.sharingPaused ? <PlayCircle className="h-3 w-3 text-emerald-600" /> : <PauseCircle className="h-3 w-3" />}
                      {d.sharingPaused ? "Resume" : "Pause"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        mutateDevice(d.id, "revoke");
                      }}
                      className="rounded border border-red-200 px-1.5 py-0.5 text-[10px] font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-8">
            {mapPanel}

            {/* Consent-based remote request bar */}
            {requestPanel}
          </div>
        </div>

        {/* Request statuses, Check-ins, Geofences */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="ts-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Approval Request Status</h2>
            <div className="space-y-2.5 text-xs">
              {requests.length === 0 && <p className="text-slate-500">No requests yet.</p>}
              {requests.slice(0, 6).map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{labelForType[r.type] ?? r.type}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        r.status === "approved"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : r.status === "denied" || r.status === "stopped"
                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {r.status === "approved" && <CheckCircle2 className="h-3 w-3" />}
                      {r.status === "denied" && <XCircle className="h-3 w-3" />}
                      {r.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">{r.deviceName} · {r.note}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="ts-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Safe Check-Ins &amp; SOS</h2>
            <div className="space-y-2.5 text-xs">
              {sosList.map((s) => (
                <div key={s.id} className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
                  <div className="font-semibold">SOS Alert · {s.deviceId}</div>
                  <div className="mt-0.5 text-[11px]">{s.note}</div>
                </div>
              ))}
              {checkIns.slice(0, 5).map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white">{c.deviceName}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{c.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ts-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Active Geofences</h2>
            <div className="space-y-2.5 text-xs">
              {DEMO_GEOFENCES.map((gf) => (
                <div key={gf.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{gf.label}</span>
                    <span className="text-[10px] uppercase text-slate-500">{gf.shape}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">{gf.radiusMeters}m · {gf.schedule}</div>
                </div>
              ))}
              <Link
                href="/dashboard"
                className="block pt-1 text-center text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Open Full 12-Module Dashboard →
              </Link>
            </div>
          </div>
        </div>
      </div>

    </div>
    </ParentTools>
      <PairingModal open={pairingOpen} onClose={() => setPairingOpen(false)} />
    </>
  );
}
