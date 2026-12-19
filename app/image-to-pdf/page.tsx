import type { Metadata } from "next";
import Converter from "@/components/Converter";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Image to PDF – Manish Image To PDF", description: "Convert JPG, PNG and WEBP images to a PDF in your browser." };

const steps = ["Drop or browse your JPG, PNG or WEBP images. You can add more later.", "Drag the handle on each page to reorder, or delete pages you don't need.", "Choose A4 or fit-to-image, orientation and margin.", "Tap Generate PDF, then Download PDF."];

export default function Page() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="py-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Image to PDF</h1>
          <p className="mt-2 text-slate-600">Private: processed in your browser, never uploaded.</p>
        </section>
        <Converter />
        <section className="mx-auto mt-16 max-w-2xl rounded-3xl border border-slate-200 p-6" aria-labelledby="how-h">
          <h2 id="how-h" className="text-xl font-bold">How to use</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
      </main>
    </div>
  );
}
