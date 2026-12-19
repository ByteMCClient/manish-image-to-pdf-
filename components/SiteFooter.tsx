import Link from "next/link";
import { EMAIL, SITE_NAME } from "@/lib/site";

const cols: { h: string; links: [string, string][] }[] = [
  { h: "PRODUCT", links: [["Home", "/"], ["All tools", "/#tools"], ["Image to PDF", "/image-to-pdf"], ["FAQ", "/faq"]] },
  { h: "POPULAR TOOLS", links: [["Merge PDF", "/tools/merge-pdf"], ["Split PDF", "/tools/split-pdf"], ["Compress PDF", "/tools/compress-pdf"], ["PDF to JPG", "/tools/pdf-to-jpg"], ["Word to PDF", "/tools/word-to-pdf"]] },
  { h: "LEGAL", links: [["Security", "/security"], ["Privacy policy", "/privacy"], ["Terms & conditions", "/terms"], ["Cookies", "/cookies"]] },
  { h: "COMPANY", links: [["About us", "/about"], ["Contact us", "/contact"]] },
];

export default function SiteFooter() {
  return (
    <footer className="bg-[#2a2a32] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="text-sm font-bold tracking-wide text-white">{c.h}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {c.links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-white hover:underline">{l}</Link></li>)}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="text-sm font-bold tracking-wide text-white">GET IN TOUCH</h2>
            <p className="mt-4 text-sm">Questions or feedback?</p>
            <a href={`mailto:${EMAIL}`} className="mt-1 block break-all text-sm text-white hover:underline">{EMAIL}</a>
            <p className="mt-4 rounded-xl border border-slate-600 px-3 py-2 text-xs">Free · No sign-up · Files never leave your browser</p>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-slate-600 pt-6 text-xs sm:flex-row sm:justify-between">
          <p>icreatepdf.site</p>
          <p>© {new Date().getFullYear()} {SITE_NAME} - Your PDF Editor</p>
        </div>
      </div>
    </footer>
  );
}
