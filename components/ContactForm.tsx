"use client";
import { useState } from "react";
import { Mail } from "lucide-react";
import { EMAIL, SITE_NAME } from "@/lib/site";

export default function ContactForm() {
  const [name, setName] = useState(""), [from, setFrom] = useState(""), [msg, setMsg] = useState("");
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${msg}\n\n— ${name}${from ? ` (${from})` : ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${SITE_NAME}: message from ${name}`)}&body=${encodeURIComponent(body)}`;
  };
  const f = "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm placeholder:text-slate-400";
  return (
    <form onSubmit={send} className="space-y-4">
      <div><label htmlFor="n" className="mb-1.5 block text-sm font-medium">Your name</label><input id="n" required value={name} onChange={(e) => setName(e.target.value)} className={f} /></div>
      <div><label htmlFor="e" className="mb-1.5 block text-sm font-medium">Your email (so we can reply)</label><input id="e" type="email" required value={from} onChange={(e) => setFrom(e.target.value)} className={f} /></div>
      <div><label htmlFor="m" className="mb-1.5 block text-sm font-medium">Message</label><textarea id="m" required rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} className={f} /></div>
      <button className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white hover:bg-brand-600"><Mail className="h-5 w-5" /> Send message</button>
      <p className="text-xs text-slate-500">This opens your email app with the message ready to send. Nothing is stored on our server.</p>
    </form>
  );
}
