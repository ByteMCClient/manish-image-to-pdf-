import Link from "next/link";
import { FileImage } from "lucide-react";
import { TOOLS } from "@/lib/tools";

const items = [
  { href: "/image-to-pdf", title: "Image to PDF", desc: "Turn JPG, PNG and WEBP images into one PDF. Reorder, set page size and margins.", icon: FileImage },
  ...TOOLS.map((t) => ({ href: `/tools/${t.slug}`, title: t.title, desc: t.desc, icon: t.icon })),
];

export default function ToolsGrid() {
  return (
    <section id="tools" aria-labelledby="tools-h" className="scroll-mt-20">
      <h2 id="tools-h" className="sr-only">All tools</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="block h-full rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><t.icon className="h-5 w-5" /></span>
              <h3 className="mt-3 font-semibold">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
