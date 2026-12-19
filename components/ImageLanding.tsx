import Link from "next/link";
import Converter from "@/components/Converter";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { IMAGE_PAGES } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function imageMeta(key: string) {
  const p = IMAGE_PAGES[key];
  return { title: { absolute: p.title }, description: p.desc, alternates: { canonical: `/${key}` }, openGraph: { title: p.title, description: p.desc, url: `/${key}` } };
}

export default function ImageLanding({ page }: { page: string }) {
  const p = IMAGE_PAGES[page];
  const steps = [`Drop or browse your ${p.fmt} images. You can add more later.`, "Drag the handle on each page to reorder, or delete pages you don't need.", "Choose A4 or fit-to-image, orientation and margin.", "Tap Generate PDF, then Download PDF."];
  const faqs: [string, string][] = [
    [`Is ${p.h1} free?`, "Yes. It is free, with no sign-up and no limit on files."],
    ["Are my images uploaded?", "No. The conversion runs in your browser and your images never leave your device."],
    [`How do I convert ${p.fmt} to PDF?`, steps.join(" ")],
  ];
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "WebApplication", name: `${p.h1} – ${SITE_NAME}`, url: `${SITE_URL}/${page}`, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: p.desc },
        { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      ] }} />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="py-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{p.h1} Converter</h1>
          <p className="mx-auto mt-2 max-w-xl text-slate-600">{p.about}</p>
        </section>
        <Converter />
        <section className="mx-auto mt-16 max-w-2xl rounded-3xl border border-slate-200 p-6" aria-labelledby="how-h">
          <h2 id="how-h" className="text-xl font-bold">How to convert {p.fmt} to PDF</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
        <section className="mx-auto mt-8 max-w-2xl" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-xl font-bold">Frequently asked questions</h2>
          {faqs.map(([q, a]) => <div key={q} className="mt-4"><h3 className="font-semibold">{q}</h3><p className="mt-1 text-slate-700">{a}</p></div>)}
        </section>
        <nav className="mx-auto mt-10 max-w-2xl text-sm" aria-label="Related converters">
          <p className="font-semibold">Related:</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-brand-600">
            {Object.keys(IMAGE_PAGES).filter((k) => k !== page).map((k) => <li key={k}><Link href={`/${k}`} className="hover:underline">{IMAGE_PAGES[k].h1}</Link></li>)}
            <li><Link href="/tools/word-to-pdf" className="hover:underline">Word to PDF</Link></li>
            <li><Link href="/tools/merge-pdf" className="hover:underline">Merge PDF</Link></li>
            <li><Link href="/#tools" className="hover:underline">All tools</Link></li>
          </ul>
        </nav>
      </main>
    </div>
  );
}
