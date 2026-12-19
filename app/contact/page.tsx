import type { Metadata } from "next";
import { Mail } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import SiteHeader from "@/components/SiteHeader";
import { EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us", description: "Questions, feedback or a tool request? Get in touch." };

export default function Contact() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight">Contact us</h1>
        <p className="mt-2 text-slate-600">Questions, feedback, a bug or a tool you want us to add? We read every message.</p>
        <a href={`mailto:${EMAIL}`} className="mt-6 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 font-semibold text-brand-700 hover:border-brand-500">
          <Mail className="h-5 w-5 shrink-0" /><span className="break-all">{EMAIL}</span>
        </a>
        <div className="mt-8"><ContactForm /></div>
      </main>
    </div>
  );
}
