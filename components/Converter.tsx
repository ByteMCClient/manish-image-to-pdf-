"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertCircle, Download, ExternalLink, FileText, GripVertical, Loader2, Eye, Trash2, UploadCloud, X, Plus } from "lucide-react";
import { ACCEPTED_TYPES, buildPdf, defaultFilename, validateImage, Orientation, PageSize } from "@/lib/pdf";

interface Item { id: string; file: File; url: string; }
interface Result { url: string; name: string; size: number; blob: Blob; }

let counter = 0;
const uid = () => `img-${Date.now()}-${counter++}`;
const fmt = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function Thumb({ item, index, onRemove, onPreview }: { item: Item; index: number; onRemove: () => void; onPreview: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 20 : undefined }}
      className={`group relative rounded-2xl border bg-white p-2 shadow-sm ${isDragging ? "border-brand-500 shadow-xl" : "border-slate-200"}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt={`Page ${index + 1}: ${item.file.name}`} className="h-full w-full object-contain" draggable={false} />
        <button onClick={onPreview} aria-label={`Preview page ${index + 1}`} className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition hover:bg-slate-900/40 hover:opacity-100 focus-visible:opacity-100">
          <Eye className="h-6 w-6" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-1">
        <button ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag to reorder page ${index + 1}`} className="touch-none cursor-grab rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 active:cursor-grabbing">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">Page {index + 1}</p>
          <p className="truncate text-xs text-slate-500">{item.file.name}</p>
        </div>
        <button onClick={onRemove} aria-label={`Delete page ${index + 1}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

export default function Converter() {
  const [items, setItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [margin, setMargin] = useState(10);
  const [filename, setFilename] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [genError, setGenError] = useState("");
  const [preview, setPreview] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const itemsRef = useRef<Item[]>([]);
  const resultRef = useRef<Result | null>(null);
  itemsRef.current = items;
  resultRef.current = result;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Free object URLs when leaving the page
  useEffect(() => {
    const cleanup = () => { itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)); if (resultRef.current) URL.revokeObjectURL(resultRef.current.url); };
    window.addEventListener("pagehide", cleanup);
    return () => { window.removeEventListener("pagehide", cleanup); cleanup(); };
  }, []);

  const dropResult = useCallback(() => {
    setResult((r) => { if (r) URL.revokeObjectURL(r.url); return null; });
    setGenError("");
  }, []);

  const addFiles = useCallback(async (list: FileList | File[]) => {
    const files = Array.from(list);
    if (!files.length) return;
    setAdding(true);
    const errs: string[] = [];
    const ok: Item[] = [];
    for (const f of files) {
      try { await validateImage(f); ok.push({ id: uid(), file: f, url: URL.createObjectURL(f) }); }
      catch (e) { errs.push(`${f.name}: ${(e as Error).message}`); }
    }
    setErrors(errs);
    if (ok.length) { setItems((p) => [...p, ...ok]); dropResult(); }
    setAdding(false);
  }, [dropResult]);

  const remove = (id: string) => {
    setItems((p) => { const t = p.find((i) => i.id === id); if (t) URL.revokeObjectURL(t.url); return p.filter((i) => i.id !== id); });
    setPreview(null); dropResult();
  };
  const clearAll = () => { items.forEach((i) => URL.revokeObjectURL(i.url)); setItems([]); setErrors([]); setPreview(null); setFilename(""); dropResult(); };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      setItems((p) => arrayMove(p, p.findIndex((i) => i.id === active.id), p.findIndex((i) => i.id === over.id)));
      dropResult();
    }
  };

  const generate = async () => {
    if (busyRef.current || !items.length) return;
    busyRef.current = true; setBusy(true); setDone(0); setGenError(""); dropResult();
    try {
      const bytes = await buildPdf(items.map((i) => i.file), { pageSize, orientation, marginMm: margin }, setDone);
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      let name = (filename.trim() || defaultFilename()).replace(/[\\/:*?"<>|]+/g, "-");
      if (!name.toLowerCase().endsWith(".pdf")) name += ".pdf";
      setResult({ url: URL.createObjectURL(blob), name, size: blob.size, blob });
      setTimeout(() => document.getElementById("download")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    } catch (e) {
      setGenError(`Couldn't create the PDF: ${(e as Error).message || "unknown error"}. Remove very large images and try again.`);
    } finally { busyRef.current = false; setBusy(false); }
  };

  const share = async () => {
    if (!result) return;
    const f = new File([result.blob], result.name, { type: "application/pdf" });
    try { await navigator.share({ files: [f], title: result.name }); } catch { /* cancelled */ }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.canShare === "function" &&
    typeof File !== "undefined" && navigator.canShare({ files: [new File([""], "a.pdf", { type: "application/pdf" })] });

  const seg = (active: boolean) => `flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-brand-500 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`;

  return (
    <div className="space-y-8">
      <input ref={inputRef} type="file" multiple accept={ACCEPTED_TYPES.join(",") + ",.jpg,.jpeg,.png,.webp"} className="hidden"
        onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />

      {/* Upload */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
        className={`rounded-3xl border-2 border-dashed p-8 text-center transition sm:p-12 ${dragOver ? "border-brand-500 bg-brand-50" : "border-brand-100 bg-brand-50/50 hover:border-brand-500"}`}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white">
          {adding ? <Loader2 className="h-7 w-7 animate-spin" /> : <UploadCloud className="h-7 w-7" />}
        </div>
        <h2 className="mt-4 text-xl font-semibold">{items.length ? "Add more images" : "Drop your images here"}</h2>
        <p className="mt-1 text-sm text-slate-600">JPG, PNG or WEBP. Stays on your device.</p>
        <button onClick={() => inputRef.current?.click()} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-[.98]">
          <Plus className="h-5 w-5" /> Browse files
        </button>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <ul className="flex-1 space-y-1">{errors.map((e, i) => <li key={i} className="break-words">{e}</li>)}</ul>
            <button onClick={() => setErrors([])} aria-label="Dismiss errors"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Organizer */}
      {items.length > 0 && (
        <section aria-labelledby="pages-h">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="pages-h" className="text-xl font-semibold">Your pages ({items.length})</h2>
              <p className="text-sm text-slate-600">Drag the handle to reorder. Tap a page to preview.</p>
            </div>
            <button onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
              <Trash2 className="h-4 w-4" /> Clear all
            </button>
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                {items.map((it, idx) => <Thumb key={it.id} item={it} index={idx} onRemove={() => remove(it.id)} onPreview={() => setPreview(idx)} />)}
              </ul>
            </SortableContext>
          </DndContext>
        </section>
      )}

      {/* Settings + generate */}
      {items.length > 0 && (
        <section aria-labelledby="set-h" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 id="set-h" className="text-xl font-semibold">PDF settings</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Page size</p>
              <div className="flex gap-2">
                <button className={seg(pageSize === "a4")} aria-pressed={pageSize === "a4"} onClick={() => { setPageSize("a4"); dropResult(); }}>A4</button>
                <button className={seg(pageSize === "fit")} aria-pressed={pageSize === "fit"} onClick={() => { setPageSize("fit"); dropResult(); }}>Fit to image</button>
              </div>
            </div>
            <div className={pageSize === "fit" ? "opacity-50" : ""}>
              <p className="mb-2 text-sm font-medium text-slate-700">Orientation</p>
              <div className="flex gap-2">
                <button disabled={pageSize === "fit"} className={seg(orientation === "portrait")} aria-pressed={orientation === "portrait"} onClick={() => { setOrientation("portrait"); dropResult(); }}>Portrait</button>
                <button disabled={pageSize === "fit"} className={seg(orientation === "landscape")} aria-pressed={orientation === "landscape"} onClick={() => { setOrientation("landscape"); dropResult(); }}>Landscape</button>
              </div>
              {pageSize === "fit" && <p className="mt-1 text-xs text-slate-500">Fit to image follows each image&apos;s own shape.</p>}
            </div>
            <div>
              <label htmlFor="margin" className="mb-2 flex justify-between text-sm font-medium text-slate-700"><span>Margin</span><span className="text-brand-600">{margin} mm</span></label>
              <input id="margin" type="range" min={0} max={30} step={1} value={margin} onChange={(e) => { setMargin(+e.target.value); dropResult(); }} className="w-full accent-blue-600" />
              <p className="mt-1 text-xs text-slate-500">Images keep their aspect ratio and are never stretched.</p>
            </div>
            <div>
              <label htmlFor="fname" className="mb-2 block text-sm font-medium text-slate-700">File name</label>
              <input id="fname" value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="manish-image-to-pdf-date.pdf" maxLength={100}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-brand-500" />
            </div>
          </div>

          <button onClick={generate} disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-6 py-4 text-lg font-semibold text-white shadow-md transition hover:bg-brand-600 active:scale-[.99] disabled:cursor-wait disabled:opacity-80">
            {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Processing {done} of {items.length}</> : <><FileText className="h-5 w-5" /> Generate PDF ({items.length} {items.length === 1 ? "page" : "pages"})</>}
          </button>
          {busy && <progress className="mt-3 h-2 w-full overflow-hidden rounded-full accent-blue-600" max={items.length} value={done} aria-label="PDF progress" />}
          {genError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{genError}</p>}
        </section>
      )}

      {/* Download */}
      {result && (
        <section id="download" aria-live="polite" className="rounded-3xl border border-brand-100 bg-brand-50 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white"><FileText className="h-6 w-6" /></div>
          <h2 className="mt-3 text-xl font-semibold">Your PDF is ready</h2>
          <p className="mt-1 break-all text-sm text-slate-600">{result.name} · {fmt(result.size)}</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={result.url} download={result.name} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-600">
              <Download className="h-5 w-5" /> Download PDF
            </a>
            <a href={result.url} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-500 bg-white px-6 py-3 font-semibold text-brand-600 hover:bg-brand-50">
              <ExternalLink className="h-5 w-5" /> Open PDF
            </a>
            {canShare && <button onClick={share} className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">Share or save</button>}
          </div>
          <p className="mt-3 text-xs text-slate-500">If Download doesn&apos;t start on iPhone, tap Open PDF, then the share icon and Save to Files.</p>
        </section>
      )}

      {/* Preview modal */}
      {preview !== null && items[preview] && (
        <div role="dialog" aria-modal="true" aria-label={`Preview page ${preview + 1}`} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4" onClick={() => setPreview(null)}
          onKeyDown={(e) => e.key === "Escape" && setPreview(null)}>
          <button autoFocus onClick={() => setPreview(null)} aria-label="Close preview" className="absolute right-4 top-4 rounded-full bg-white p-2 text-slate-800"><X className="h-5 w-5" /></button>
          <div className="max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={items[preview].url} alt={`Page ${preview + 1} preview`} className="max-h-[85vh] max-w-full rounded-xl bg-white object-contain" />
            <p className="mt-2 text-center text-sm text-white">Page {preview + 1} of {items.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
