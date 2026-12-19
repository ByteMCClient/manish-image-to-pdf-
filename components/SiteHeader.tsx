import Link from "next/link";
import { FileImage } from "lucide-react";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><FileImage className="h-5 w-5" /></span>
          <span className="text-lg font-bold tracking-tight">Manish Image To PDF</span>
        </Link>
        <Link href="/#tools" className="text-sm font-medium text-brand-600 hover:underline">All tools</Link>
      </div>
    </header>
  );
}
