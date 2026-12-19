import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import ToolRunner from "@/components/ToolRunner";
import { SEO } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export function generateStaticParams() { return TOOLS.map((t) => ({ slug: t.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }) {
  const s = SEO[params.slug];
  if (!s) return {};
  const url = `/tools/${params.slug}`;
  return { title: { absolute: s.title }, description: s.desc, alternates: { canonical: url }, openGraph: { title: s.title, description: s.desc, url } };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const t = TOOLS.find((x) => x.slug === params.slug);
  const s = SEO[params.slug];
  if (!t || !s) notFound();
  const faqs: [string, string][] = [
    [`Is ${t.title} free?`, "Yes. It is free, with no sign-up and no limit on files."],
    ["Are my files uploaded to a server?", "No. Everything runs in your browser, so your files never leave your device."],
    [`How do I use ${t.title}?`, t.steps.join(" ")],
  ];
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "WebApplication", name: `${t.title} – ${SITE_NAME}`, url: `${SITE_URL}/tools/${t.slug}`, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: s.desc },
        { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      ] }} />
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
        <section className="mt-8" aria-labelledby="about-h">
          <h2 id="about-h" className="text-xl font-bold">About {t.title}</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{s.about}</p>
          {faqs.slice(0, 2).map(([q, a]) => <div key={q} className="mt-4"><h3 className="font-semibold">{q}</h3><p className="mt-1 text-slate-700">{a}</p></div>)}
        </section>
        <nav className="mt-10 text-sm" aria-label="More tools">
          <p className="font-semibold">More free tools:</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-brand-600">
            <li><Link href="/image-to-pdf" className="hover:underline">Image to PDF</Link></li>
            {TOOLS.filter((x) => x.slug !== t.slug).map((x) => <li key={x.slug}><Link href={`/tools/${x.slug}`} className="hover:underline">{x.title}</Link></li>)}
          </ul>
        </nav>
      </main>
    </div>
  );
}
