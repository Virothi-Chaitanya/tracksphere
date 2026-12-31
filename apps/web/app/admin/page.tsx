"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/Brand";
import { formatInr } from "@tracksphere/shared";

interface Metrics {
  note: string;
  registeredUsers: number;
  activeDevices: number;
  pausedDevices: number;
  pendingPairingCodes: number;
  sosIncidents: number;
  deletionRequests: number;
  mrrInrSample: number;
  arrInrSample: number;
  churnPctSample: number;
  recentAudit: { id: string; actor: string; action: string; target: string; at: string }[];
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    fetch("/api/admin/metrics")
      .then((r) => r.json())
      .then(setMetrics)
      .catch(() => undefined);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Brand compact />
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-blue-600">
              Platform Admin · Aggregate Only
            </span>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Privacy-by-design operator boundary
          </div>
          <p className="mt-1">
            Admin operators see aggregate platform health, billing metrics, abuse queue counts, and redacted audit events only. Customer GPS coordinates, SMS, calls, media, and personal vaults are inaccessible here.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Registered Users (Sandbox)", value: metrics?.registeredUsers ?? "—" },
            { label: "Active Consented Devices", value: metrics?.activeDevices ?? "—" },
            { label: "Paused / Revoked Devices", value: metrics?.pausedDevices ?? "—" },
            { label: "Pending Pairing Codes", value: metrics?.pendingPairingCodes ?? "—" },
            { label: "Sample MRR (Demo)", value: metrics ? formatInr(metrics.mrrInrSample) : "—" },
            { label: "Sample ARR (Demo)", value: metrics ? formatInr(metrics.arrInrSample) : "—" },
            { label: "SOS Incidents Logged", value: metrics?.sosIncidents ?? "—" },
            { label: "Deletion Requests", value: metrics?.deletionRequests ?? "—" },
          ].map((stat) => (
            <div key={stat.label} className="ts-card p-5">
              <div className="text-xs text-slate-500">{stat.label}</div>
              <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="ts-card mt-8 overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Redacted Audit Trail
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(metrics?.recentAudit ?? []).map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3 text-slate-500">{new Date(row.at).toLocaleString()}</td>
                    <td className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200">{row.actor}</td>
                    <td className="px-5 py-3 font-mono text-blue-600 dark:text-blue-400">{row.action}</td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-400">{row.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
