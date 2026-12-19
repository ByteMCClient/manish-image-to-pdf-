import Link from "next/link";
import { notFound } from "next/navigation";
import ImageLanding, { imageMeta } from "@/components/ImageLanding";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import ToolRunner from "@/components/ToolRunner";
import { DOCS } from "@/lib/info";
import { ALIASES, IMAGE_PAGES } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

const HAS_FOLDER = new Set(["image-to-pdf", "jpg-to-pdf", "png-to-pdf", "webp-to-pdf"]);
const imageKeys = Object.keys(IMAGE_PAGES).filter((k) => !HAS_FOLDER.has(k));

export const dynamicParams = false;
export function generateStaticParams() { return [...Object.keys(DOCS), ...Object.keys(ALIASES), ...imageKeys].map((doc) => ({ doc })); }
export function generateMetadata({ params }: { params: { doc: string } }) {
  const k = params.doc, a = ALIASES[k];
  if (a) return { title: { absolute: a.title }, description: a.desc, alternates: { canonical: `/${k}` }, openGraph: { title: a.title, description: a.desc, url: `/${k}` } };
  if (IMAGE_PAGES[k]) return imageMeta(k);
  const d = DOCS[k];
  return { title: d?.title, description: d?.intro ?? d?.sections[0]?.p[0] };
}

export default function DocPage({ params }: { params: { doc: string } }) {
  const k = params.doc;
  if (IMAGE_PAGES[k]) return <ImageLanding page={k} />;
  const a = ALIASES[k];
  if (a) {
    const t = TOOLS.find((x) => x.slug === a.tool)!;
    const faqs: [string, string][] = [[a.q, a.a], ["Is it free and private?", "Yes. It is free with no sign-up, and your files are processed in your browser and never uploaded."]];
    return (
      <div className="min-h-screen bg-white">
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [
          { "@type": "WebApplication", name: `${a.h1} – ${SITE_NAME}`, url: `${SITE_URL}/${k}`, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: a.desc },
          { "@type": "FAQPage", mainEntity: faqs.map(([q, an]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: an } })) },
        ] }} />
        <SiteHeader />
        <main className="mx-auto max-w-2xl px-4 py-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{a.h1}</h1>
          <p className="mt-2 text-slate-600">{a.intro}</p>
          <p className="mt-1 text-sm text-brand-700">Private: processed in your browser, never uploaded.</p>
          <div className="mt-8"><ToolRunner slug={t.slug} /></div>
          <section className="mt-12 rounded-3xl border border-slate-200 p-6" aria-labelledby="how-h">
            <h2 id="how-h" className="text-xl font-bold">How to use {a.h1}</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">{t.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
          <section className="mt-8" aria-labelledby="faq-h">
            <h2 id="faq-h" className="text-xl font-bold">Frequently asked questions</h2>
            {faqs.map(([q, an]) => <div key={q} className="mt-4"><h3 className="font-semibold">{q}</h3><p className="mt-1 text-slate-700">{an}</p></div>)}
          </section>
          <p className="mt-8 text-sm"><Link href={`/tools/${t.slug}`} className="text-brand-600 hover:underline">See all options for {t.title}</Link> · <Link href="/#tools" className="text-brand-600 hover:underline">All tools</Link></p>
        </main>
      </div>
    );
  }
  const d = DOCS[k];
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
            {s.p.map((x) => <p key={x} className="mt-2 leading-relaxed text-slate-700">{x}</p>)}
          </section>
        ))}
      </main>
    </div>
  );
}
