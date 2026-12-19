import Link from "next/link";
import { notFound } from "next/navigation";
import { FileImage } from "lucide-react";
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
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><FileImage className="h-5 w-5" /></span><span className="text-lg font-bold">Manish Image To PDF</span></Link>
          <Link href="/#tools" className="text-sm font-medium text-brand-600 hover:underline">All tools</Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-slate-600">{t.desc}</p>
        <p className="mt-1 text-sm text-brand-700">Private: processed in your browser, never uploaded.</p>
        <div className="mt-8"><ToolRunner slug={t.slug} /></div>
      </main>
    </div>
  );
}
