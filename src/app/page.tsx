import {
  ArrowRight,
  Check,
  Code2,
  Globe,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PaymentPortal } from "@/components/PaymentPortal";
import { InquirySection } from "@/components/InquirySection";
import { SelectServiceButton } from "@/components/SelectServiceButton";
import {
  AGENCY_SERVICES,
  ServiceCategory,
  formatInr,
} from "@/lib/servicesData";

function ServiceIcon({ id }: { id: ServiceCategory }) {
  switch (id) {
    case "website":
      return <Globe className="h-5 w-5 text-blue-600" />;
    case "app":
      return <Smartphone className="h-5 w-5 text-indigo-600" />;
    case "seo":
      return <Search className="h-5 w-5 text-emerald-600" />;
    case "hosting-domain":
      return <Server className="h-5 w-5 text-sky-600" />;
    case "maintenance":
      return <Wrench className="h-5 w-5 text-amber-600" />;
    default:
      return <Code2 className="h-5 w-5 text-slate-700" />;
  }
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="no-print relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-slate-700">
                <Rocket className="h-3.5 w-3.5 text-blue-600" />
                <span>Tech Manifer Digital Agency</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Websites, Mobile Apps, SEO &amp; Hosting Built to Scale.
              </h1>

              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
                Tech Manifer helps businesses launch high-performing websites,
                Android &amp; iOS apps, rank on Google, and manage domains &amp;
                cloud hosting — with simple, verified client payments powered by{" "}
                <strong className="font-semibold text-slate-900">
                  Razorpay
                </strong>
                .
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#pay"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>Pay Client Invoice (Razorpay)</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <span>Explore Services</span>
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Website &amp; App Clients
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  UPI, Cards &amp; NetBanking
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Instant Verified Receipt
                </span>
              </div>
            </div>

            {/* Quick Client Payment Shortcuts */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-lg sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Quick Client Checkout
                </p>
                <h2 className="mt-1.5 text-xl font-bold">
                  Select What You Are Paying For
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Jump straight to Razorpay checkout for your project advance or
                  milestone.
                </p>

                <div className="mt-5 space-y-2.5">
                  {[
                    {
                      id: "website" as ServiceCategory,
                      label: "Website Client Payment",
                      sub: "Landing Page, Business Site, Next.js",
                      amount: 15000,
                    },
                    {
                      id: "app" as ServiceCategory,
                      label: "App Client Payment",
                      sub: "Android, iOS & Cross-Platform Builds",
                      amount: 25000,
                    },
                    {
                      id: "seo" as ServiceCategory,
                      label: "SEO Monthly Retainer",
                      sub: "Technical SEO, Keywords & Google Ranking",
                      amount: 8000,
                    },
                    {
                      id: "hosting-domain" as ServiceCategory,
                      label: "Hosting & Domain Renewal",
                      sub: "Domain Registration, VPS & SSL Setup",
                      amount: 4500,
                    },
                  ].map((quick) => (
                    <SelectServiceButton
                      key={quick.id}
                      serviceId={quick.id}
                      amountInr={quick.amount}
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-800 bg-slate-800/70 px-4 py-3 text-left transition hover:border-sky-500/60 hover:bg-slate-800"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {quick.label}
                        </p>
                        <p className="text-xs text-slate-400">{quick.sub}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-sky-300">
                        From {formatInr(quick.amount)}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </SelectServiceButton>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section
        id="services"
        className="no-print scroll-mt-20 border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Our Services
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything Your Brand Needs Online
            </h2>
            <p className="mt-3 text-base text-slate-600">
              From domain registration and cloud hosting to fast Next.js
              websites, mobile apps, and SEO — click any service below to pay an
              advance or milestone directly via Razorpay.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {AGENCY_SERVICES.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
                      <ServiceIcon id={service.id} />
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      Starts {formatInr(service.startingPriceInr)}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="text-xs font-medium text-blue-600">
                    {service.tagline}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-slate-600"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <SelectServiceButton
                  serviceId={service.id}
                  amountInr={service.startingPriceInr}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                >
                  <span>Pay for {service.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </SelectServiceButton>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Razorpay Payment Portal */}
      <PaymentPortal />

      {/* How It Works */}
      <section
        id="process"
        className="no-print scroll-mt-20 border-t border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose Service & Amount",
                desc: "Select Website, App, SEO, or Hosting/Domain and enter your agreed advance or invoice amount in INR.",
              },
              {
                step: "02",
                title: "Checkout on Razorpay",
                desc: "Pay securely using UPI, Credit/Debit Cards, or NetBanking through Tech Manifer's Razorpay gateway.",
              },
              {
                step: "03",
                title: "Instant Verified Receipt",
                desc: "Our stateless Next.js API verifies the Razorpay signature and generates your printable receipt immediately.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <span className="font-mono text-xs font-bold text-blue-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote / Contact */}
      <InquirySection />

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-slate-950 py-10 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-base font-bold text-white">Tech Manifer</p>
            <p className="mt-1 text-xs">
              Website Development &bull; App Development &bull; SEO &bull;
              Hosting &amp; Domain
            </p>
          </div>
          <p className="text-xs">
            &copy; {new Date().getFullYear()} Tech Manifer. Payments secured by
            Razorpay.
          </p>
        </div>
      </footer>
    </div>
  );
}
