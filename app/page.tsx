import { Lock } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import ToolsGrid from "@/components/ToolsGrid";
import { SITE_NAME } from "@/lib/site";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 py-14 text-center sm:py-20">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">Every tool you need to work with PDFs in one place</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">{SITE_NAME}: convert images to PDF, merge, split, compress, rotate and more. Simple, fast &amp; free.</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-brand-700 shadow-sm ring-1 ring-brand-100">
          <Lock className="h-4 w-4" /> Private: your files never leave your browser
        </p>
      </section>
      <main className="mx-auto max-w-6xl px-4 pb-20"><ToolsGrid /></main>
    </div>
  );
}
