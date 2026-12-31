"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  MapPin,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  XCircle,
} from "lucide-react";
import type { DeviceRecord } from "@tracksphere/shared";
import { DEMO_CALL_ARCHIVE, DEMO_CONTACTS, DEMO_DEVICES, DEMO_SMS_ARCHIVE } from "@/lib/demo-data";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";

interface ApprovalReq {
  id: string;
  deviceId: string;
  deviceName: string;
  type: string;
  requestedBy: string;
  note: string;
  status: "pending" | "approved" | "denied" | "stopped";
  createdAt: string;
}

export default function ChildClientPage() {
  const [devices, setDevices] = useState<DeviceRecord[]>(DEMO_DEVICES);
  const [deviceId, setDeviceId] = useState<string>("dev-aarav");
  const [requests, setRequests] = useState<ApprovalReq[]>([]);
  const [pairingCode, setPairingCode] = useState("");
  const [pairingMsg, setPairingMsg] = useState<string | null>(null);
  const [checkInNote, setCheckInNote] = useState("Arrived safely!");
  const [toast, setToast] = useState<string | null>(null);
  const [perms, setPerms] = useState({
    preciseLocation: true,
    backgroundLocation: true,
    screenTimeSummary: true,
    mediaBackup: false,
  });

  const device = devices.find((d) => d.id === deviceId) ?? devices[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const refreshAll = useCallback(async () => {
    try {
      const [devRes, reqRes] = await Promise.all([
        fetch("/api/devices", { cache: "no-store" }),
        fetch(`/api/requests?deviceId=${encodeURIComponent(deviceId)}`, { cache: "no-store" }),
      ]);
      if (devRes.ok) {
        const d = await devRes.json();
        if (Array.isArray(d.devices) && d.devices.length) setDevices(d.devices);
      }
      if (reqRes.ok) {
        const r = await reqRes.json();
        if (Array.isArray(r.requests)) setRequests(r.requests);
      }
    } catch {
      // Ignore transient network errors
    }
  }, [deviceId]);

  useEffect(() => {
    refreshAll();
    const timer = setInterval(refreshAll, 5000);
    return () => clearInterval(timer);
  }, [refreshAll]);

  async function redeemCode(e: React.FormEvent) {
    e.preventDefault();
    setPairingMsg(null);
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "redeem_pairing_code", pairingCode }),
    });
    const data = await res.json();
    if (res.ok) {
      setPairingMsg(`Paired successfully as "${data.label}". Visible notification enabled.`);
      setPairingCode("");
    } else {
      setPairingMsg(data.error || "Invalid or expired pairing code.");
    }
  }

  async function toggleSharing(action: "pause" | "resume" | "revoke") {
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, deviceId: device.id }),
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message || "Sharing preference updated.");
      refreshAll();
    } else {
      notify(data.error || "Could not update sharing.");
    }
  }

  async function respond(requestId: string, decision: "approved" | "denied" | "stopped") {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "respond_request", requestId, decision }),
    });
    if (res.ok) {
      notify(`Request ${decision}. Parent / Admin console updated immediately.`);
      refreshAll();
    }
  }

  async function sendCheckIn(status: "safe" | "delayed") {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_checkin",
        deviceId: device.id,
        status,
        note: checkInNote.trim() || (status === "safe" ? "Arrived safely." : "Running slightly late."),
      }),
    });
    if (res.ok) {
      notify(`Check-in (${status}) shared with authorized contacts.`);
    }
  }

  async function sendTestLocation() {
    if (device.sharingPaused || device.sharingRevoked) {
      notify("Location sharing is paused or revoked. Resume first to send a fix.");
      return;
    }
    const lat = 12.9592 + (Math.random() - 0.5) * 0.01;
    const lng = 77.6974 + (Math.random() - 0.5) * 0.01;
    const res = await fetch("/api/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: device.id, lat, lng, accuracyMeters: 15 }),
    });
    const data = await res.json();
    notify(res.ok ? "Test location fix shared with Parent / Admin view." : data.error || "Rejected.");
    refreshAll();
  }

  async function sendSos() {
    const res = await fetch("/api/sos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: device.id, note: "Emergency SOS triggered from Child / Client device" }),
    });
    const data = await res.json();
    notify(data.disclaimer || "SOS sent.");
  }

  function exportVault() {
    const payload = {
      exportedAt: new Date().toISOString(),
      owner: device.ownerName,
      scope: "Owner-only personal archive (never visible to Parent / Admin)",
      calls: DEMO_CALL_ARCHIVE,
      sms: DEMO_SMS_ARCHIVE,
      contacts: DEMO_CONTACTS,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my-private-vault-${device.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Owner-only personal archive exported.");
  }

  const labelForType: Record<string, string> = {
    screen_share: "WebRTC Screen Share Request",
    screenshot_request: "One-Time Screenshot Request",
    audio_video: "Two-Way Audio / Video Invite",
    ring_locate: "Ring / Locate Request",
    check_in_request: "Safe Arrival Check-In Request",
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-4xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Brand compact />
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Child / Client
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              aria-label="Choose simulated device"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={refreshAll}
              aria-label="Refresh inbox"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/parent"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            >
              Parent / Admin →
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
        {toast && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
            {toast}
          </div>
        )}

        {/* Always-visible indicator (never hidden!) */}
        <section
          className={`rounded-2xl border p-5 ${
            device.sharingRevoked
              ? "border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30"
              : device.sharingPaused
                ? "border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/30"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <Smartphone className="h-4 w-4" />
                Visible Companion Status · {device.name}
              </div>
              <h1 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                {device.sharingRevoked
                  ? "Access Revoked — Nothing Is Shared"
                  : device.sharingPaused
                    ? "Sharing Paused — Zero Uploads"
                    : "Sharing Is Active (Visible Notification On)"}
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                <strong>Who can see this:</strong> {device.sharingRecipients.join(", ")} · <strong>Until:</strong> {device.sharingUntil}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!device.sharingRevoked && (
                <button
                  type="button"
                  onClick={() => toggleSharing(device.sharingPaused ? "resume" : "pause")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600"
                >
                  {device.sharingPaused ? <PlayCircle className="h-4 w-4" /> : <PauseCircle className="h-4 w-4" />}
                  {device.sharingPaused ? "Resume Sharing" : "Pause Now"}
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleSharing("revoke")}
                className="rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-slate-900 dark:text-red-300"
              >
                Revoke &amp; Unpair
              </button>
            </div>
          </div>
        </section>

        {/* Quick safety actions */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="ts-card space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Safe Check-In &amp; Test Location
            </h2>
            <input
              type="text"
              value={checkInNote}
              onChange={(e) => setCheckInNote(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              placeholder="Write a short check-in message..."
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => sendCheckIn("safe")}
                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                I&apos;m Safe
              </button>
              <button
                type="button"
                onClick={() => sendCheckIn("delayed")}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900"
              >
                Running Late
              </button>
              <button
                type="button"
                onClick={sendTestLocation}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                <MapPin className="h-3.5 w-3.5 text-blue-600" /> Share Test Fix
              </button>
            </div>
          </div>

          <div className="ts-card flex flex-col justify-between gap-3 p-5">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
                <ShieldAlert className="h-4 w-4" />
                Emergency SOS (Always Free)
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Alerts your trusted contacts with delivery logging. TrackSphere does not guarantee emergency responder dispatch.
              </p>
            </div>
            <button
              type="button"
              onClick={sendSos}
              className="w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Send SOS Alert
            </button>
          </div>
        </div>

        {/* Incoming approval requests inbox */}
        <section className="ts-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Incoming Requests Requiring Your Approval
            </h2>
            <span className="text-[11px] text-slate-500">No silent screenshots or screen capture</span>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            {requests.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-3 text-slate-500 dark:bg-slate-900">
                No incoming prompts right now. Send a request from the Parent / Admin page to test real-time approval.
              </p>
            )}
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{labelForType[r.type] ?? r.type}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">From {r.requestedBy} · {r.note}</div>
                </div>
                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respond(r.id, "approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(r.id, "denied")}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Deny
                    </button>
                  </div>
                ) : r.status === "approved" ? (
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      Approved
                    </span>
                    <button
                      type="button"
                      onClick={() => respond(r.id, "stopped")}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-medium hover:bg-slate-100 dark:border-slate-700"
                    >
                      Stop Now
                    </button>
                  </div>
                ) : (
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {r.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Pair with 6-digit code + Permissions transparency */}
        <div className="grid gap-4 sm:grid-cols-2">
          <form onSubmit={redeemCode} className="ts-card space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <KeyRound className="h-4 w-4 text-blue-600" />
              Link with Single-Use Pairing Code
            </h2>
            <p className="text-[11px] text-slate-500">
              Generate a 10-minute code on the Parent / Admin page and enter it here to test consent-based pairing.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit code"
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tracking-widest dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Pair
              </button>
            </div>
            {pairingMsg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{pairingMsg}</p>}
          </form>

          <div className="ts-card space-y-2.5 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              My Permission Disclosures
            </h2>
            {[
              { key: "preciseLocation" as const, label: "Precise GPS location (turn off for approximate)" },
              { key: "backgroundLocation" as const, label: "Background geofence arrival alerts" },
              { key: "screenTimeSummary" as const, label: "Daily screen-time summary (no chat content)" },
              { key: "mediaBackup" as const, label: "Owner-only photo backup" },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={perms[item.key]}
                  onChange={(e) => setPerms((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                  className="h-4 w-4 rounded accent-emerald-600"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Owner-only personal archive */}
        <section className="ts-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Lock className="h-4 w-4 text-blue-600" />
                My Private Personal Vault (Owner-Only)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Call records, SMS backups, and contacts are encrypted and strictly hidden from Parent / Admin views.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={exportVault}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                <Download className="h-3.5 w-3.5" /> Export JSON
              </button>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/privacy", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ scope: "personal_archive" }),
                  });
                  notify("Personal vault deletion request queued (sandbox).");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Data
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
