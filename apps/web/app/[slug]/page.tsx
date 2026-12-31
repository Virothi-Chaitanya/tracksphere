import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_PAGES } from "@/lib/site-pages";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function generateStaticParams() {
  return Object.keys(SITE_PAGES).map((slug) => ({ slug }));
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = SITE_PAGES[slug];
  if (!page) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          {page.category}
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {page.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">{page.subtitle}</p>

        {page.notice && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            {page.notice}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {page.highlights.map((h) => (
            <div key={h.heading} className="ts-card p-6">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">{h.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{h.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/demo" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
            Explore Live Demo
          </Link>
          <Link href="/dashboard" className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            Open Dashboard
          </Link>
          <Link href="/compatibility" className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            Compatibility Matrix
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
