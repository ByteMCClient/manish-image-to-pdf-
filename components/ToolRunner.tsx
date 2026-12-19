"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, Download, ExternalLink, Loader2, Plus, UploadCloud, X } from "lucide-react";
import { TOOLS } from "@/lib/tools";

interface Res { name: string; url: string; size: number }
const fmt = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function ToolRunner({ slug }: { slug: string }) {
  const tool = TOOLS.find((t) => t.slug === slug)!;
  const [files, setFiles] = useState<File[]>([]);
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(tool.options.map((o) => [o.key, o.def])));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Res[]>([]);
  const [over, setOver] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const resRef = useRef<Res[]>([]);
  resRef.current = res;

  const free = () => { resRef.current.forEach((r) => URL.revokeObjectURL(r.url)); setRes([]); };
  useEffect(() => () => resRef.current.forEach((r) => URL.revokeObjectURL(r.url)), []);

  const add = (list: FileList | File[]) => {
    const all = Array.from(list), pdfs = all.filter((f) => tool.exts.some((e) => f.name.toLowerCase().endsWith(e)));
    setErr(pdfs.length < all.length ? `Only ${tool.exts.join(", ")} files are supported here.` : "");
    if (!pdfs.length) return;
    setFiles((p) => (tool.multi ? [...p, ...pdfs] : [pdfs[0]]));
    free();
  };
  const move = (i: number, d: number) => setFiles((p) => { const a = [...p], j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });

  const run = async () => {
    if (lock.current || !files.length) return;
    lock.current = true; setBusy(true); setErr(""); free();
    try {
      await new Promise((r) => setTimeout(r, 30));
      const outs = await tool.run(files, vals);
      setRes(outs.map((o) => { const b = new Blob([o.bytes as BlobPart], { type: o.mime ?? "application/pdf" }); return { name: o.name, url: URL.createObjectURL(b), size: b.size }; }));
    } catch (e) { setErr((e as Error).message || "Something went wrong."); }
    finally { lock.current = false; setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <input ref={inp} type="file" accept={tool.exts.join(",")} multiple={tool.multi} className="hidden" onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`rounded-3xl border-2 border-dashed p-8 text-center transition ${over ? "border-brand-500 bg-brand-50" : "border-brand-100 bg-brand-50/50 hover:border-brand-500"}`}>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white"><UploadCloud className="h-6 w-6" /></div>
        <p className="mt-3 font-semibold">{tool.multi ? `Drop ${tool.kind} files here` : `Drop a ${tool.kind} file here`}</p>
        <button onClick={() => inp.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-white hover:bg-brand-600">
          <Plus className="h-5 w-5" /> {files.length && tool.multi ? "Add more files" : "Choose file"}
        </button>
      </div>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-2xl border border-slate-200 p-3">
              <span className="w-6 text-center text-sm font-semibold text-brand-600">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm">{f.name} <span className="text-slate-400">· {fmt(f.size)}</span></span>
              {tool.multi && <>
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Move down" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              </>}
              <button onClick={() => { setFiles((p) => p.filter((_, j) => j !== i)); free(); }} aria-label={`Remove ${f.name}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 && tool.options.length > 0 && (
        <div className="grid gap-4 rounded-3xl border border-slate-200 p-5 sm:grid-cols-2">
          {tool.options.map((o) => (
            <div key={o.key}>
              <label htmlFor={o.key} className="mb-1.5 block text-sm font-medium text-slate-700">{o.label}</label>
              {o.type === "select" ? (
                <select id={o.key} value={vals[o.key]} onChange={(e) => { setVals({ ...vals, [o.key]: e.target.value }); free(); }} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
                  {o.choices!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ) : (
                <input id={o.key} type={o.type} inputMode={o.type === "number" ? "decimal" : undefined} value={vals[o.key]} placeholder={o.ph} onChange={(e) => { setVals({ ...vals, [o.key]: e.target.value }); free(); }} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400" />
              )}
              {o.help && <p className="mt-1 text-xs text-slate-500">{o.help}</p>}
            </div>
          ))}
        </div>
      )}

      {err && <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span className="break-words">{err}</span></div>}

      {files.length > 0 && (
        <button onClick={run} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-6 py-4 text-lg font-semibold text-white shadow-md hover:bg-brand-600 disabled:cursor-wait disabled:opacity-80">
          {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Working…</> : tool.title}
        </button>
      )}

      {res.length > 0 && (
        <section aria-live="polite" className="rounded-3xl border border-brand-100 bg-brand-50 p-5">
          <h2 className="text-lg font-semibold">Done! {res.length > 1 ? `${res.length} files ready` : "Your file is ready"}</h2>
          <ul className="mt-3 space-y-2">
            {res.map((r) => (
              <li key={r.name} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3">
                <span className="min-w-0 flex-1 break-all text-sm">{r.name} <span className="text-slate-400">· {fmt(r.size)}</span></span>
                <a href={r.url} download={r.name} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"><Download className="h-4 w-4" /> Download</a>
                <a href={r.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-xl border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50"><ExternalLink className="h-4 w-4" /> Open</a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">On iPhone, if Download doesn&apos;t start, tap Open, then the share icon and Save to Files.</p>
        </section>
      )}
    </div>
  );
}
