import { CAPABILITY_STATE_META, COMPATIBILITY_MATRIX } from "@tracksphere/shared";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const TONE_CLASS: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  blue: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  red: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  slate: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
};

export default function CompatibilityPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Android &amp; Platform Compatibility Matrix
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            TrackSphere uses official OS APIs and documents every permission, enrollment mode, provider approval requirement, OS limitation, and legitimate alternative.
          </p>
        </div>

        <div className="ts-card mt-8 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">OS &amp; Mode</th>
                <th className="px-4 py-3">Permissions / Approval</th>
                <th className="px-4 py-3">Limitations &amp; Alternative</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {COMPATIBILITY_MATRIX.map((row) => {
                const meta = CAPABILITY_STATE_META[row.state];
                return (
                  <tr key={row.id} className="align-top">
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{row.capability}</div>
                      <div className="text-xs text-slate-500">{row.module}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONE_CLASS[meta.tone]}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-700 dark:text-slate-300">
                      <div className="font-medium">{row.minAndroid}</div>
                      <div className="text-slate-500">{row.enrollmentMode}</div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
                      <div>{row.permissions.join(", ")}</div>
                      <div className="mt-1 text-[11px] text-slate-500">{row.providerApproval}</div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
                      <div>{row.limitation}</div>
                      <div className="mt-1 text-emerald-700 dark:text-emerald-400">Alternative: {row.alternative}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
