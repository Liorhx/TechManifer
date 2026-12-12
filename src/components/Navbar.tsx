import Link from "next/link";
import { ShieldCheck, Terminal } from "lucide-react";

export function Navbar() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Terminal className="h-4.5 w-4.5 text-sky-400" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Tech Manifer
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Digital Agency &amp; Engineering
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#services" className="transition hover:text-slate-900">
            Services
          </a>
          <a href="#pay" className="transition hover:text-slate-900">
            Client Payment
          </a>
          <a href="#process" className="transition hover:text-slate-900">
            How It Works
          </a>
          <a href="#contact" className="transition hover:text-slate-900">
            Request Quote
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#pay"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Pay via Razorpay</span>
          </a>
        </div>
      </div>
    </header>
  );
}
