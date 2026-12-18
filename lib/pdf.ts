import { PDFDocument } from "pdf-lib";

export type PageSize = "a4" | "fit";
export type Orientation = "portrait" | "landscape";
export interface PdfSettings { pageSize: PageSize; orientation: Orientation; marginMm: number; }

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_MB = 40;
const A4 = { w: 595.28, h: 841.89 };
const MM = 72 / 25.4;
const MAX_SIDE = 5000; // px cap keeps mobile memory safe

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

interface Decoded { bytes: Uint8Array; png: boolean; w: number; h: number; }

/** Decode with EXIF orientation applied, then re-encode (PNG stays lossless, others JPEG 0.95). */
async function decode(file: File): Promise<Decoded> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  } catch {
    bmp = await createImageBitmap(file);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  const png = file.type === "image/png";
  if (!png) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, png ? "image/png" : "image/jpeg", 0.95));
  canvas.width = 0; canvas.height = 0;
  if (!blob) throw new Error("Could not encode image.");
  return { bytes: new Uint8Array(await blob.arrayBuffer()), png, w, h };
}

/** Validates that a file is a readable image. Returns natural size or throws. */
export async function validateImage(file: File): Promise<void> {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new Error("Unsupported format. Use JPG, PNG or WEBP.");
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`Larger than ${MAX_FILE_MB} MB.`);
  try { const b = await createImageBitmap(file); b.close(); } catch { throw new Error("File is corrupted or can't be read."); }
}

export async function buildPdf(files: File[], s: PdfSettings, onProgress: (done: number) => void): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setProducer("Manish Image To PDF");
  pdf.setCreator("Manish Image To PDF");
  const margin = s.marginMm * MM;

  for (let i = 0; i < files.length; i++) {
    await tick();
    const d = await decode(files[i]);
    const img = d.png ? await pdf.embedPng(d.bytes) : await pdf.embedJpg(d.bytes);
    let pw: number, ph: number, dw: number, dh: number, x: number, y: number;

    if (s.pageSize === "fit") {
      // 1 px = 0.75 pt (96 dpi); margins add around the image
      dw = d.w * 0.75; dh = d.h * 0.75;
      pw = dw + margin * 2; ph = dh + margin * 2; x = margin; y = margin;
    } else {
      [pw, ph] = s.orientation === "portrait" ? [A4.w, A4.h] : [A4.h, A4.w];
      const aw = Math.max(1, pw - margin * 2), ah = Math.max(1, ph - margin * 2);
      const r = Math.min(aw / d.w, ah / d.h); // contain: never stretch
      dw = d.w * r; dh = d.h * r;
      x = (pw - dw) / 2; y = (ph - dh) / 2;
    }
    pdf.addPage([pw, ph]).drawImage(img, { x, y, width: dw, height: dh });
    onProgress(i + 1);
  }
  return pdf.save();
}

export function defaultFilename(): string {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, "0");
  return `manish-image-to-pdf-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.pdf`;
}
