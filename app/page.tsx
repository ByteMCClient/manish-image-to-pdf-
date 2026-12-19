import { FileImage, Lock, MousePointerClick, Download, ListOrdered } from "lucide-react";
import Link from "next/link";
import Converter from "@/components/Converter";
import ToolsGrid from "@/components/ToolsGrid";

const steps = [
  { icon: FileImage, t: "Add images", d: "Drop or browse JPG, PNG and WEBP files." },
  { icon: ListOrdered, t: "Arrange pages", d: "Drag to reorder, delete what you don't need." },
  { icon: MousePointerClick, t: "Choose settings", d: "Pick A4 or fit-to-image, orientation and margin." },
  { icon: Download, t: "Download", d: "Generate the PDF and save it." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><FileImage className="h-5 w-5" /></span>
          <span className="text-lg font-bold tracking-tight">Manish Image To PDF</span>
          <Link href="#tools" className="ml-auto text-sm font-medium text-brand-600 hover:underline">All tools</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="py-10 text-center sm:py-14">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Manish Image To PDF</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-slate-600">Convert Images to PDF – Simple, Fast &amp; Free.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Lock className="h-4 w-4" /> Private: images never leave your browser
          </p>
        </section>

        <Converter />

        <ToolsGrid />

        <section className="mt-20" aria-labelledby="how-h">
          <h2 id="how-h" className="text-center text-2xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl border border-slate-200 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><s.icon className="h-5 w-5" /></span>
                <h3 className="mt-3 font-semibold">{i + 1}. {s.t}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} Manish Image To PDF. Free to use. No sign-up. No uploads.</p>
      </footer>
    </div>
  );
}
