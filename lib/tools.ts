import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { ArrowUpDown, Crop, Droplets, FileOutput, Hash, Merge, RotateCw, Scissors, Trash2, type LucideIcon } from "lucide-react";

export interface Out { name: string; bytes: Uint8Array }
export interface Opt { key: string; label: string; type: "text" | "number" | "select"; def: string; ph?: string; choices?: [string, string][]; help?: string }
export interface Tool {
  slug: string; title: string; desc: string; icon: LucideIcon; multi?: boolean; options: Opt[];
  run: (files: File[], o: Record<string, string>) => Promise<Out[]>;
}

const base = (f: File) => f.name.replace(/\.pdf$/i, "");
const num = (s: string, d: number) => { const v = parseFloat(s); return Number.isFinite(v) ? v : d; };
const save = async (d: PDFDocument, name: string): Promise<Out> => ({ name, bytes: await d.save() });

async function load(f: File) {
  try { return await PDFDocument.load(await f.arrayBuffer()); }
  catch { throw new Error(`${f.name}: can't open this file. It may be password-protected or damaged.`); }
}
async function pick(src: PDFDocument, idx: number[]) {
  const d = await PDFDocument.create();
  (await d.copyPages(src, idx)).forEach((p) => d.addPage(p));
  return d;
}
/** "1,3,5-8", "5-" (to end) -> zero-based indexes, in the order written */
export function parsePages(s: string, n: number): number[] {
  const out: number[] = [];
  for (const part of s.split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    if (m) {
      const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : n;
      if (a < 1 || b > n || a > b) throw new Error(`"${part}" is out of range. This PDF has ${n} pages.`);
      for (let i = a; i <= b; i++) out.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const p = +part;
      if (p < 1 || p > n) throw new Error(`Page ${p} doesn't exist. This PDF has ${n} pages.`);
      out.push(p - 1);
    } else throw new Error(`Can't read "${part}". Use numbers like 1,3,5-8.`);
  }
  return out;
}

const pagesOpt = (label: string, ph: string, def = ""): Opt => ({ key: "pages", label, type: "text", def, ph });

export const TOOLS: Tool[] = [
  {
    slug: "merge-pdf", title: "Merge PDF", desc: "Combine several PDFs into one, in the order you choose.", icon: Merge, multi: true, options: [],
    run: async (fs) => {
      if (fs.length < 2) throw new Error("Add at least 2 PDF files.");
      const d = await PDFDocument.create();
      for (const f of fs) { const s = await load(f); (await d.copyPages(s, s.getPageIndices())).forEach((p) => d.addPage(p)); }
      return [await save(d, "merged.pdf")];
    },
  },
  {
    slug: "split-pdf", title: "Split PDF", desc: "Split a PDF by page ranges, or into one file per page.", icon: Scissors,
    options: [
      { key: "mode", label: "Split mode", type: "select", def: "ranges", choices: [["ranges", "By page ranges"], ["each", "Every page as its own PDF"]] },
      { key: "ranges", label: "Ranges (each comma makes one file)", type: "text", def: "", ph: "1-3, 4, 5-8", help: "Used for \"By page ranges\"." },
    ],
    run: async ([f], o) => {
      const s = await load(f), n = s.getPageCount();
      const groups = o.mode === "each" ? s.getPageIndices().map((i) => [i]) : o.ranges.split(",").map((x) => x.trim()).filter(Boolean).map((x) => parsePages(x, n));
      if (!groups.length) throw new Error("Enter at least one page range, like 1-3, 4-6.");
      const outs: Out[] = [];
      for (let i = 0; i < groups.length; i++) outs.push(await save(await pick(s, groups[i]), `${base(f)}-${o.mode === "each" ? `page${groups[i][0] + 1}` : `part${i + 1}`}.pdf`));
      return outs;
    },
  },
  {
    slug: "remove-pages", title: "Remove pages", desc: "Delete the pages you don't want from a PDF.", icon: Trash2, options: [pagesOpt("Pages to remove", "2, 5-7")],
    run: async ([f], o) => {
      const s = await load(f), n = s.getPageCount(), rm = new Set(parsePages(o.pages, n));
      if (!rm.size) throw new Error("Enter the pages to remove.");
      const keep = s.getPageIndices().filter((i) => !rm.has(i));
      if (!keep.length) throw new Error("That would remove every page.");
      return [await save(await pick(s, keep), `${base(f)}-edited.pdf`)];
    },
  },
  {
    slug: "extract-pages", title: "Extract pages", desc: "Pull selected pages out into a new PDF.", icon: FileOutput, options: [pagesOpt("Pages to extract", "1, 3, 6-9")],
    run: async ([f], o) => {
      const s = await load(f), idx = parsePages(o.pages, s.getPageCount());
      if (!idx.length) throw new Error("Enter the pages to extract.");
      return [await save(await pick(s, idx), `${base(f)}-extract.pdf`)];
    },
  },
  {
    slug: "organize-pdf", title: "Organize PDF", desc: "Reorder pages. Leave blank to reverse the whole document.", icon: ArrowUpDown,
    options: [{ key: "order", label: "New page order", type: "text", def: "", ph: "3, 1, 2, 4-6", help: "Pages you don't list are left out. Blank = reverse order." }],
    run: async ([f], o) => {
      const s = await load(f), n = s.getPageCount();
      const idx = o.order.trim() ? parsePages(o.order, n) : s.getPageIndices().reverse();
      return [await save(await pick(s, idx), `${base(f)}-organized.pdf`)];
    },
  },
  {
    slug: "rotate-pdf", title: "Rotate PDF", desc: "Rotate all pages, or only the ones you pick.", icon: RotateCw,
    options: [
      { key: "angle", label: "Rotate", type: "select", def: "90", choices: [["90", "90° clockwise"], ["180", "180°"], ["270", "90° counter-clockwise"]] },
      pagesOpt("Pages (blank = all)", "1, 3-5"),
    ],
    run: async ([f], o) => {
      const d = await load(f), n = d.getPageCount(), a = +o.angle;
      const idx = o.pages.trim() ? parsePages(o.pages, n) : d.getPageIndices();
      idx.forEach((i) => { const p = d.getPage(i); p.setRotation(degrees((p.getRotation().angle + a) % 360)); });
      return [await save(d, `${base(f)}-rotated.pdf`)];
    },
  },
  {
    slug: "crop-pdf", title: "Crop PDF", desc: "Trim margins from every page.", icon: Crop,
    options: (["top", "right", "bottom", "left"] as const).map((k) => ({ key: k, label: `${k[0].toUpperCase()}${k.slice(1)} (mm)`, type: "number" as const, def: "10" })),
    run: async ([f], o) => {
      const d = await load(f), mm = 72 / 25.4;
      const [t, r, b, l] = [o.top, o.right, o.bottom, o.left].map((v) => Math.max(0, num(v, 0)) * mm);
      for (const p of d.getPages()) {
        const m = p.getMediaBox();
        if (m.width - l - r < 10 || m.height - t - b < 10) throw new Error("Margins are too large for this page size.");
        p.setCropBox(m.x + l, m.y + b, m.width - l - r, m.height - t - b);
      }
      return [await save(d, `${base(f)}-cropped.pdf`)];
    },
  },
  {
    slug: "page-numbers", title: "Add page numbers", desc: "Number every page of your PDF.", icon: Hash,
    options: [
      { key: "pos", label: "Position", type: "select", def: "bc", choices: [["bc", "Bottom center"], ["br", "Bottom right"], ["bl", "Bottom left"], ["tc", "Top center"], ["tr", "Top right"], ["tl", "Top left"]] },
      { key: "fmt", label: "Format", type: "select", def: "n", choices: [["n", "1, 2, 3"], ["of", "Page 1 of 10"]] },
      { key: "start", label: "Start at", type: "number", def: "1" },
    ],
    run: async ([f], o) => {
      const d = await load(f), font = await d.embedFont(StandardFonts.Helvetica), n = d.getPageCount(), start = Math.floor(num(o.start, 1));
      d.getPages().forEach((p, i) => {
        const txt = o.fmt === "of" ? `Page ${start + i} of ${start + n - 1}` : `${start + i}`;
        const w = font.widthOfTextAtSize(txt, 11), { width, height } = p.getSize(), m = 28;
        const x = o.pos[1] === "c" ? (width - w) / 2 : o.pos[1] === "r" ? width - w - m : m;
        p.drawText(txt, { x, y: o.pos[0] === "b" ? m : height - m, size: 11, font, color: rgb(0.2, 0.2, 0.2) });
      });
      return [await save(d, `${base(f)}-numbered.pdf`)];
    },
  },
  {
    slug: "watermark-pdf", title: "Add watermark", desc: "Stamp text across every page.", icon: Droplets,
    options: [
      { key: "text", label: "Watermark text", type: "text", def: "CONFIDENTIAL", ph: "CONFIDENTIAL" },
      { key: "size", label: "Font size", type: "number", def: "60" },
      { key: "opacity", label: "Opacity (%)", type: "number", def: "25" },
      { key: "angle", label: "Angle (degrees)", type: "number", def: "45" },
    ],
    run: async ([f], o) => {
      if (!o.text.trim()) throw new Error("Enter the watermark text.");
      const d = await load(f), font = await d.embedFont(StandardFonts.HelveticaBold);
      const size = Math.max(8, num(o.size, 60)), a = (num(o.angle, 45) * Math.PI) / 180, op = Math.min(1, Math.max(0.02, num(o.opacity, 25) / 100));
      let tw: number;
      try { tw = font.widthOfTextAtSize(o.text, size); } catch { throw new Error("Watermark supports Latin letters, numbers and common symbols only."); }
      const h = size * 0.7;
      for (const p of d.getPages()) {
        const { width, height } = p.getSize();
        p.drawText(o.text, {
          x: width / 2 - (tw / 2) * Math.cos(a) + (h / 2) * Math.sin(a),
          y: height / 2 - (tw / 2) * Math.sin(a) - (h / 2) * Math.cos(a),
          size, font, color: rgb(0.5, 0.5, 0.5), opacity: op, rotate: degrees((a * 180) / Math.PI),
        });
      }
      return [await save(d, `${base(f)}-watermarked.pdf`)];
    },
  },
];
