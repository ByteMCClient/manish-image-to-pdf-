import type { Metadata } from "next";
import { Lock } from "lucide-react";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { ALIASES, IMAGE_PAGES } from "@/lib/seo";
import SiteHeader from "@/components/SiteHeader";
import ToolsGrid from "@/components/ToolsGrid";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const desc = "Free online PDF tools: image to PDF, Word to PDF, merge, split, compress, rotate, PDF to JPG and more. No sign-up, and your files never leave your browser.";
export const metadata: Metadata = { title: { absolute: `${SITE_NAME} – Free PDF Tools Online: Image to PDF, Word to PDF, Merge, Compress` }, description: desc, alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL, description: desc }} />
      <SiteHeader />
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 py-14 text-center sm:py-20">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">Every tool you need to work with PDFs in one place</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">{SITE_NAME}: convert images to PDF, merge, split, compress, rotate and more. Simple, fast &amp; free.</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-brand-700 shadow-sm ring-1 ring-brand-100">
          <Lock className="h-4 w-4" /> Private: your files never leave your browser
        </p>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-20">
        <ToolsGrid />
        <section className="mx-auto mt-16 max-w-3xl text-slate-700" aria-labelledby="why-h">
          <h2 id="why-h" className="text-2xl font-bold text-slate-900">Free online PDF tools that respect your privacy</h2>
          <p className="mt-3 leading-relaxed">{SITE_NAME} gives you the PDF tools people use every day: convert JPG, PNG and WEBP images to PDF, turn Word documents into PDF, merge and split PDF files, compress a PDF, rotate and crop pages, add page numbers and watermarks, and export PDF pages as JPG images.</p>
          <p className="mt-3 leading-relaxed">Everything runs inside your browser on your phone or computer. Your files are never uploaded, there is nothing to install, and you do not need an account.</p>
          <h3 className="mt-8 font-semibold text-slate-900">Popular searches</h3>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {[...Object.entries(IMAGE_PAGES).map(([k, v]) => [`/${k}`, v.h1]), ...Object.entries(ALIASES).map(([k, v]) => [`/${k}`, v.h1])].map(([h, l]) => <li key={h}><Link href={h} className="rounded-full border border-slate-200 px-3 py-1 text-brand-700 hover:border-brand-500">{l}</Link></li>)}
          </ul>
        </section>
      </main>
    </div>
  );
}
