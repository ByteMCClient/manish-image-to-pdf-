import { Lock } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import ToolsGrid from "@/components/ToolsGrid";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="py-10 text-center sm:py-14">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Manish Image To PDF</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-slate-600">Convert Images to PDF – Simple, Fast &amp; Free.</p>
          <p className="mt-2 text-slate-600">Pick a tool below to get started.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Lock className="h-4 w-4" /> Private: your files never leave your browser
          </p>
        </section>
        <ToolsGrid />
      </main>
      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Manish Image To PDF. Free to use. No sign-up. No uploads.</p>
      </footer>
    </div>
  );
}
