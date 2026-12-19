import Link from "next/link";
import { TOOLS } from "@/lib/tools";

export default function ToolsGrid() {
  return (
    <section id="tools" className="mt-20" aria-labelledby="tools-h">
      <h2 id="tools-h" className="text-center text-2xl font-bold">More free PDF tools</h2>
      <p className="mt-2 text-center text-slate-600">Every tool runs in your browser. Your files never leave your device.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link href={`/tools/${t.slug}`} className="block h-full rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><t.icon className="h-5 w-5" /></span>
              <h3 className="mt-3 font-semibold">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
