import Link from "next/link";
import { FileText } from "lucide-react";
import { SITE_NAME } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><FileText className="h-5 w-5" /></span>
          <span className="text-xl font-extrabold tracking-tight">{SITE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-700 sm:gap-6">
          <Link href="/#tools" className="hover:text-brand-600">Tools</Link>
          <Link href="/faq" className="hover:text-brand-600">FAQ</Link>
          <Link href="/contact" className="rounded-xl bg-brand-500 px-3 py-1.5 text-white hover:bg-brand-600">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
