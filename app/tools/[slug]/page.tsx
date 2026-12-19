import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import ToolRunner from "@/components/ToolRunner";
import { TOOLS } from "@/lib/tools";

export function generateStaticParams() { return TOOLS.map((t) => ({ slug: t.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }) {
  const t = TOOLS.find((x) => x.slug === params.slug);
  return { title: `${t?.title ?? "PDF tool"} – Manish Image To PDF`, description: t?.desc };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const t = TOOLS.find((x) => x.slug === params.slug);
  if (!t) notFound();
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-slate-600">{t.desc}</p>
        <p className="mt-1 text-sm text-brand-700">Private: processed in your browser, never uploaded.</p>
        <div className="mt-8"><ToolRunner slug={t.slug} /></div>
        <section className="mt-12 rounded-3xl border border-slate-200 p-6" aria-labelledby="how-h">
          <h2 id="how-h" className="text-xl font-bold">How to use {t.title}</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        </section>
      </main>
    </div>
  );
}
