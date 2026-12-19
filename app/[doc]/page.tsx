import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { DOCS } from "@/lib/info";

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(DOCS).map((doc) => ({ doc })); }
export function generateMetadata({ params }: { params: { doc: string } }) {
  const d = DOCS[params.doc];
  return { title: d?.title, description: d?.intro ?? d?.sections[0]?.p[0] };
}

export default function DocPage({ params }: { params: { doc: string } }) {
  const d = DOCS[params.doc];
  if (!d) notFound();
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight">{d.title}</h1>
        {d.updated && <p className="mt-1 text-sm text-slate-500">Last updated: December 19, 2026</p>}
        {d.intro && <p className="mt-4 text-lg text-slate-700">{d.intro}</p>}
        {d.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-xl font-bold">{s.h}</h2>
            {s.p.map((t) => <p key={t} className="mt-2 leading-relaxed text-slate-700">{t}</p>)}
          </section>
        ))}
      </main>
    </div>
  );
}
