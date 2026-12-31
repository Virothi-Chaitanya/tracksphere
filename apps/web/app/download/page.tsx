"use client";

import { useState } from "react";
import Link from "next/link";
import { HelpCircle, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PairingModal } from "@/components/PairingModal";

export default function DownloadPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <div className="ts-card p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Add an Authorized Android Device</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Kotlin &amp; Jetpack Compose companion source is included in <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">apps/android</code>.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            <p className="font-semibold">Honest availability notice</p>
            <p className="mt-1 text-xs leading-relaxed">
              No signed Play Store binary is published yet. Use the source project in <code>apps/android</code> to build locally with Android Studio, or generate a single-use pairing code below to test the enrollment API. TrackSphere never asks you to disable Play Protect or hide the app icon.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <QrCode className="h-4 w-4" />
              Generate Pairing Code / QR
            </button>
            <Link
              href="/help"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <HelpCircle className="h-4 w-4" />
              Help for Installation
            </Link>
          </div>

          <ol className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span><strong>Step 1:</strong> Install the signed companion on a device you own or are authorized to manage.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span><strong>Step 2:</strong> Enter the expiring 6-digit single-use code generated from your authenticated dashboard.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span><strong>Step 3:</strong> Review each permission explanation before accepting. A persistent notification remains visible while sharing.</span>
            </li>
          </ol>
        </div>
      </main>
      <PairingModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <SiteFooter />
    </div>
  );
}
