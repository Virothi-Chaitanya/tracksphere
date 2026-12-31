"use client";

import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";

export default function RecoverPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Brand />
        </div>
        <div className="ts-card p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Account recovery</h1>
          <p className="mt-1 text-xs text-slate-500">Account recovery is always free and never paywalled.</p>
          {submitted ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              Recovery workflow simulated for <strong>{email}</strong>. Configure SMTP or Supabase Auth to send live verification links.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label htmlFor="recover-email" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Registered email
                </label>
                <input
                  id="recover-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Send Recovery Link
              </button>
            </form>
          )}
          <div className="mt-5 text-center text-xs">
            <Link href="/login" className="text-blue-600 hover:underline dark:text-blue-400">
              Back to Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
