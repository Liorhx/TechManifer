"use client";

import { useState } from "react";
import { Mail, MessageCircle, Send } from "lucide-react";

const AGENCY_EMAIL =
  process.env.NEXT_PUBLIC_AGENCY_EMAIL || "hello@techmanifer.com";
const AGENCY_WHATSAPP =
  process.env.NEXT_PUBLIC_AGENCY_WHATSAPP || "919876543210";

export function InquirySection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("Website Development");
  const [budgetRange, setBudgetRange] = useState("₹15,000 - ₹35,000");
  const [message, setMessage] = useState("");

  function buildBriefText() {
    return `Hi Tech Manifer Team,\n\nName: ${name || "Client"}\nEmail: ${email || "-"}\nService: ${service}\nBudget: ${budgetRange}\nProject Brief: ${message}`;
  }

  function handleWhatsAppQuote(e: React.FormEvent) {
    e.preventDefault();
    const url = `https://wa.me/${AGENCY_WHATSAPP}?text=${encodeURIComponent(
      buildBriefText()
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleEmailQuote() {
    const subject = encodeURIComponent(
      `Tech Manifer Quote Request - ${service}`
    );
    const body = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${AGENCY_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <section
      id="contact"
      className="no-print border-t border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Start a New Project
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Need a Custom Quote Before Paying?
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Tell Tech Manifer what you are building — website, Android/iOS
              app, SEO campaign, or cloud hosting &amp; domain setup — and send
              your brief directly via WhatsApp or Email.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-slate-600">
              <p>
                <strong className="text-slate-900">Services:</strong> Website,
                Mobile App, SEO, Hosting &amp; Domain
              </p>
              <p>
                <strong className="text-slate-900">Turnaround:</strong> Quote
                within 24 hours
              </p>
              <p>
                <strong className="text-slate-900">Billing:</strong> Transparent
                milestone invoices via Razorpay
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleWhatsAppQuote}
              className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inqName"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Your Name *
                  </label>
                  <input
                    id="inqName"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inqEmail"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email *
                  </label>
                  <input
                    id="inqEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inqService"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Service Needed
                  </label>
                  <select
                    id="inqService"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  >
                    <option>Website Development</option>
                    <option>Mobile App Development</option>
                    <option>SEO &amp; Digital Growth</option>
                    <option>Hosting &amp; Domain</option>
                    <option>Website + App + SEO Package</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="inqBudget"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Estimated Budget
                  </label>
                  <select
                    id="inqBudget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  >
                    <option>₹5,000 - ₹15,000</option>
                    <option>₹15,000 - ₹35,000</option>
                    <option>₹35,000 - ₹75,000</option>
                    <option>₹75,000+</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="inqMessage"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Project Brief *
                </label>
                <textarea
                  id="inqMessage"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Briefly describe your website, app, SEO, or hosting requirement..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleEmailQuote}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send via Email</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
