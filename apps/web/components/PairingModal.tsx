"use client";

import { useState } from "react";
import { CheckCircle2, Copy, QrCode, RefreshCw, ShieldCheck, Smartphone, X } from "lucide-react";

export function PairingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [label, setLabel] = useState("Family Android Device");
  const [code, setCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  if (!open) return null;

  async function generateCode() {
    setLoading(true);
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_pairing_code", label }),
      });
      const data = await res.json();
      if (res.ok) {
        setCode(data.pairingCode);
        setExpiresAt(data.expiresAt);
      }
    } finally {
      setLoading(false);
    }
  }

  function copyCode() {
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close add device modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Pair an Authorized Device</h2>
            <p className="text-xs text-slate-500">Single-use expiring code · Visible device confirmation required</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          TrackSphere never supports phone-number-only or IMEI tracking, hidden installation, or disabling Play Protect. Every permission is explained on the device before it is enabled.
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="ts-device-label" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Device label
            </label>
            <input
              id="ts-device-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I confirm I own this device or have documented guardian/enterprise authorization with disclosed notice to its user.
            </span>
          </label>

          {!code ? (
            <button
              type="button"
              disabled={!acknowledged || loading}
              onClick={generateCode}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
              Generate 10-Minute Single-Use Pairing Code
            </button>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="mx-auto mb-3 grid h-28 w-28 grid-cols-5 gap-1 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
                {[1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1].map((bit, i) => (
                  <div key={i} className={`rounded-[2px] ${bit ? "bg-slate-900" : "bg-slate-100"}`} />
                ))}
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">One-time pairing code (valid 10 minutes)</div>
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-bold tracking-[0.25em] text-slate-900 dark:text-white">{code}</span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  aria-label="Copy pairing code"
                >
                  {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              {expiresAt && (
                <p className="mt-1.5 text-[11px] text-slate-500">Expires at {new Date(expiresAt).toLocaleTimeString()}</p>
              )}
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Enter on Android companion → Confirm visible permissions → Sharing starts
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
