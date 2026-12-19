import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { ArrowUpDown, Crop, Droplets, FileDown, FileOutput, FileText, FileUp, Hash, Image as ImageIcon, Merge, Minimize2, RotateCw, Scissors, Trash2, type LucideIcon } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";

export interface Out { name: string; bytes: Uint8Array; mime?: string }
export interface Opt { key: string; label: string; type: "text" | "number" | "select"; def: string; ph?: string; choices?: [string, string][]; help?: string }
export interface Tool {
  slug: string; title: string; desc: string; icon: LucideIcon; multi?: boolean; options: Opt[]; kind: string; exts: string[]; steps: string[];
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


async function pdfjs() {
  const m = await import("pdfjs-dist");
  m.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.js", import.meta.url).toString();
  return m;
}
async function openPdf(f: File): Promise<PDFDocumentProxy> {
  const m = await pdfjs();
  try { return await m.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; }
  catch { throw new Error(`${f.name}: can't open this file. It may be password-protected or damaged.`); }
}
async function render(doc: PDFDocumentProxy, n: number, scale: number) {
  const page = await doc.getPage(n), vp = page.getViewport({ scale });
  const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return { c, w: vp.width / scale, h: vp.height / scale };
}
async function jpeg(c: HTMLCanvasElement, q: number) {
  const b: Blob | null = await new Promise((r) => c.toBlob(r, "image/jpeg", q));
  if (!b) throw new Error("Could not encode image.");
  return new Uint8Array(await b.arrayBuffer());
}
async function imageToJpeg(f: File) {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" } as ImageBitmapOptions); }
  catch { throw new Error(`${f.name}: can't read this image.`); }
  const k = Math.min(1, 3000 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(bmp, 0, 0, w, h); bmp.close();
  return { bytes: await jpeg(c, 0.92), w, h };
}
async function docxBytes(docx: import("docx").Document) {
  const { Packer } = await import("docx");
  return new Uint8Array(await (await Packer.toBlob(docx)).arrayBuffer());
}
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const pagesOpt = (label: string, ph: string, def = ""): Opt => ({ key: "pages", label, type: "text", def, ph });

type Raw = Omit<Tool, "kind" | "exts" | "steps"> & Partial<Pick<Tool, "kind" | "exts">>;
const RAW: Raw[] = [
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
  {
    slug: "pdf-to-jpg", title: "PDF to JPG", desc: "Turn every PDF page into a JPG image.", icon: ImageIcon, kind: "PDF", exts: [".pdf"],
    options: [{ key: "q", label: "Quality", type: "select", def: "2", choices: [["1.5", "Standard"], ["2", "High"], ["3", "Very high (large files)"]] }],
    run: async ([f], o) => {
      const doc = await openPdf(f), outs: Out[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const { c } = await render(doc, i, +o.q);
        outs.push({ name: `${base(f)}-page${i}.jpg`, bytes: await jpeg(c, 0.92), mime: "image/jpeg" });
        c.width = 0; c.height = 0;
      }
      return outs;
    },
  },
  {
    slug: "compress-pdf", title: "Compress PDF", desc: "Make a PDF smaller. Pages become images, so text can't be selected afterwards.", icon: Minimize2, kind: "PDF", exts: [".pdf"],
    options: [{ key: "lvl", label: "Compression", type: "select", def: "mid", choices: [["low", "Light (best quality)"], ["mid", "Recommended"], ["high", "Strong (smallest)"]] }],
    run: async ([f], o) => {
      const [scale, q] = ({ low: [2, 0.8], mid: [1.4, 0.6], high: [1, 0.45] } as Record<string, number[]>)[o.lvl];
      const doc = await openPdf(f), out = await PDFDocument.create();
      for (let i = 1; i <= doc.numPages; i++) {
        const { c, w, h } = await render(doc, i, scale);
        const img = await out.embedJpg(await jpeg(c, q));
        out.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
        c.width = 0; c.height = 0;
      }
      const res = await save(out, `${base(f)}-compressed.pdf`);
      if (res.bytes.length >= f.size) throw new Error("This PDF is already small. Compressing it would make it bigger, so it was left unchanged.");
      return [res];
    },
  },
  {
    slug: "pdf-to-word", title: "PDF to Word", desc: "Extract the text of a PDF into an editable Word file (text only, no layout or images).", icon: FileDown, kind: "PDF", exts: [".pdf"], options: [],
    run: async ([f]) => {
      const { Document, Paragraph, TextRun } = await import("docx");
      const doc = await openPdf(f), paras: InstanceType<typeof Paragraph>[] = [];
      let any = false;
      for (let i = 1; i <= doc.numPages; i++) {
        const tc = await (await doc.getPage(i)).getTextContent();
        const items = (tc.items as { str?: string; transform: number[] }[]).filter((t) => t.str && t.str.trim());
        items.sort((a, b) => b.transform[5] - a.transform[5] || a.transform[4] - b.transform[4]);
        const lines: { y: number; t: string[] }[] = [];
        for (const t of items) { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - t.transform[5]) < 3) l.t.push(t.str!); else lines.push({ y: t.transform[5], t: [t.str!] }); }
        if (lines.length) any = true;
        lines.forEach((l, j) => paras.push(new Paragraph({ pageBreakBefore: i > 1 && j === 0, children: [new TextRun(l.t.join(" "))] })));
      }
      if (!any) throw new Error("No selectable text found. This looks like a scanned PDF.");
      return [{ name: `${base(f)}.docx`, bytes: await docxBytes(new Document({ sections: [{ children: paras }] })), mime: DOCX }];
    },
  },
  {
    slug: "word-to-pdf", title: "Word to PDF", desc: "Convert a .docx file into a PDF. Text only: images, tables and fonts are not kept.", icon: FileUp, kind: "Word (.docx)", exts: [".docx"], options: [],
    run: async ([f]) => {
      const mammoth = await import("mammoth");
      let text = "";
      try { text = (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
      catch { throw new Error(`${f.name}: can't read this file. Only .docx files are supported.`); }
      text = text.replace(/[^\t\n\r\x20-\x7E\xA0-\xFF]/g, "?");
      if (!text.trim()) throw new Error("No text found in this document.");
      const d = await PDFDocument.create(), font = await d.embedFont(StandardFonts.Helvetica);
      const W = 595.28, H = 841.89, M = 56, maxW = W - M * 2, lh = 15, perPage = Math.floor((H - M * 2) / lh);
      const lines: string[] = [];
      for (const para of text.split(/\r?\n/)) {
        if (!para.trim()) { lines.push(""); continue; }
        let cur = "";
        for (const w of para.split(/\s+/)) { const t = cur ? `${cur} ${w}` : w; if (cur && font.widthOfTextAtSize(t, 11) > maxW) { lines.push(cur); cur = w; } else cur = t; }
        lines.push(cur);
      }
      for (let i = 0; i < lines.length; i += perPage) {
        const pg = d.addPage([W, H]);
        lines.slice(i, i + perPage).forEach((ln, j) => ln && pg.drawText(ln, { x: M, y: H - M - 11 - j * lh, size: 11, font }));
      }
      return [await save(d, `${base(f)}.pdf`)];
    },
  },
  {
    slug: "image-to-word", title: "Image to Word", desc: "Put your images into a Word document, one image per page.", icon: FileText, multi: true, kind: "image", exts: [".jpg", ".jpeg", ".png", ".webp"], options: [],
    run: async (fs) => {
      const { Document, Paragraph, ImageRun } = await import("docx");
      const paras = [];
      for (let i = 0; i < fs.length; i++) {
        const { bytes, w, h } = await imageToJpeg(fs[i]), k = Math.min(600 / w, 930 / h);
        paras.push(new Paragraph({ pageBreakBefore: i > 0, children: [new ImageRun({ data: bytes, transformation: { width: Math.round(w * k), height: Math.round(h * k) } })] }));
      }
      return [{ name: "images.docx", bytes: await docxBytes(new Document({ sections: [{ children: paras }] })), mime: DOCX }];
    },
  },

];

const STEPS: Record<string, string[]> = {
  "merge-pdf": ["Add two or more PDF files.", "Use the up and down arrows to set the order.", "Tap Merge PDF, then download the combined file."],
  "split-pdf": ["Add one PDF.", "Pick a mode. For ranges, type something like 1-3, 4, 5-8: each comma makes one file.", "Tap Split PDF and download each file."],
  "remove-pages": ["Add one PDF.", "Type the pages to delete, for example 2, 5-7.", "Tap Remove pages and download the result."],
  "extract-pages": ["Add one PDF.", "Type the pages to keep, for example 1, 3, 6-9.", "Tap Extract pages and download the new PDF."],
  "organize-pdf": ["Add one PDF.", "Type the new order, for example 3, 1, 2. Leave blank to reverse all pages.", "Tap Organize PDF and download the result."],
  "rotate-pdf": ["Add one PDF.", "Choose the angle, and optionally the pages to rotate.", "Tap Rotate PDF and download the result."],
  "crop-pdf": ["Add one PDF.", "Enter how many millimetres to trim from each side.", "Tap Crop PDF and download the result."],
  "page-numbers": ["Add one PDF.", "Choose position, format and the starting number.", "Tap Add page numbers and download the result."],
  "watermark-pdf": ["Add one PDF.", "Type your text and set size, opacity and angle.", "Tap Add watermark and download the result."],
  "pdf-to-jpg": ["Add one PDF.", "Choose the image quality.", "Tap PDF to JPG, then download each page image."],
  "compress-pdf": ["Add one PDF.", "Choose a compression level. Stronger means smaller but lower quality.", "Tap Compress PDF and download the smaller file."],
  "pdf-to-word": ["Add a PDF that has selectable text (not a scan).", "Tap PDF to Word.", "Download the .docx and edit it in Word or Google Docs."],
  "word-to-pdf": ["Add a .docx file.", "Tap Word to PDF.", "Download the PDF. Only text is converted."],
  "image-to-word": ["Add one or more JPG, PNG or WEBP images.", "Use the arrows to set the order.", "Tap Image to Word and download the .docx."],
};
export const TOOLS: Tool[] = RAW.map((t) => ({ kind: "PDF", exts: [".pdf"], ...t, steps: STEPS[t.slug] ?? [] }));
