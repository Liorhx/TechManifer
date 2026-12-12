"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Lock,
  Printer,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  AGENCY_SERVICES,
  PAYMENT_STAGES,
  QUICK_AMOUNTS_INR,
  ServiceCategory,
  PaymentType,
  formatInr,
  getServiceLabel,
} from "@/lib/servicesData";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

interface PaymentReceipt {
  orderId: string;
  paymentId: string;
  receiptNumber: string;
  clientName: string;
  clientEmail: string;
  companyName?: string;
  serviceCategory: ServiceCategory;
  paymentType: PaymentType;
  invoiceRef?: string;
  projectDescription?: string;
  amountInr: number;
  currency: string;
  status: string;
  mode: "razorpay" | "demo";
  paidAt: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentPortal() {
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(
    null
  );
  const [selectedService, setSelectedService] =
    useState<ServiceCategory>("website");
  const [paymentType, setPaymentType] = useState<PaymentType>("advance");
  const [amountInr, setAmountInr] = useState<string>("15000");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [invoiceRef, setInvoiceRef] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);

  useEffect(() => {
    function onSelectService(e: Event) {
      const custom = e as CustomEvent<{
        serviceId: ServiceCategory;
        amountInr: number;
      }>;
      if (custom.detail?.serviceId) {
        setSelectedService(custom.detail.serviceId);
      }
      if (custom.detail?.amountInr) {
        setAmountInr(String(custom.detail.amountInr));
      }
    }

    window.addEventListener("techmanifer:select-service", onSelectService);
    return () => {
      window.removeEventListener(
        "techmanifer:select-service",
        onSelectService
      );
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/payments/config")
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setRazorpayConfigured(Boolean(data?.configured));
        }
      })
      .catch(() => {
        if (active) {
          setRazorpayConfigured(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handlePayment(useDemoPreview = false) {
    setErrorMsg(null);

    const numericAmount = Number(amountInr);
    if (!Number.isFinite(numericAmount) || numericAmount < 100) {
      setErrorMsg("Minimum payment amount is ₹100.");
      return;
    }

    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim()) {
      setErrorMsg(
        "Please fill in your Name, Email, and Phone number to proceed."
      );
      return;
    }

    setIsProcessing(true);

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          serviceCategory: selectedService,
          paymentType,
          invoiceRef,
          amountInr: numericAmount,
          demoMode: useDemoPreview,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not create payment order.");
      }

      const clientMeta = {
        receiptNumber: orderData.receiptNumber,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        companyName: companyName.trim(),
        serviceCategory: selectedService,
        paymentType,
        invoiceRef: invoiceRef.trim(),
        projectDescription: projectDescription.trim(),
        amountInr: numericAmount,
      };

      if (orderData.mode === "demo") {
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.orderId,
            demoMode: true,
            clientMeta,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData.verified) {
          throw new Error(verifyData.error || "Demo verification failed.");
        }
        setReceipt(verifyData.receipt);
        setIsProcessing(false);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please check your internet connection."
        );
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || "INR",
        name: "Tech Manifer",
        description: `${getServiceLabel(selectedService)} — ${paymentType.toUpperCase()}`,
        order_id: orderData.orderId,
        prefill: {
          name: clientName.trim(),
          email: clientEmail.trim(),
          contact: clientPhone.trim(),
        },
        notes: {
          service: selectedService,
          paymentType,
          invoiceRef: invoiceRef.trim(),
        },
        theme: {
          color: "#2563EB",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                clientMeta,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error || "Payment verification failed."
              );
            }
            setReceipt(verifyData.receipt);
          } catch (err) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : "Payment verification failed."
            );
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });

      rzp.on("payment.failed", (resp: unknown) => {
        const failed = resp as { error?: { description?: string } };
        setErrorMsg(
          failed?.error?.description || "Payment was declined or cancelled."
        );
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unexpected payment error."
      );
      setIsProcessing(false);
    }
  }

  function resetForNewPayment() {
    setReceipt(null);
    setErrorMsg(null);
  }

  const parsedPreviewAmount = Number(amountInr) || 0;

  return (
    <section id="pay" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
            <Lock className="h-3.5 w-3.5" />
            Razorpay Client Payment Desk
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Pay for Website, App, SEO or Hosting
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Existing or new Tech Manifer clients can pay project advances,
            development milestones, SEO retainers, or domain/hosting invoices
            instantly via UPI, Credit/Debit Cards, or NetBanking.
          </p>
        </div>

        {razorpayConfigured === false && !receipt && (
          <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">
                  Razorpay Keys Not Set Yet (Demo Preview Active)
                </p>
                <p className="text-amber-800">
                  Add{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                    RAZORPAY_KEY_ID
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                    RAZORPAY_KEY_SECRET
                  </code>{" "}
                  in Vercel/Render Environment Variables (or{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                    .env.local
                  </code>
                  ) to activate live Razorpay Checkout.
                </p>
              </div>
            </div>
          </div>
        )}

        {receipt ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-900">
                      Payment Verified &amp; Confirmed
                    </h3>
                    {receipt.mode === "demo" && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Demo Preview
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">
                    Receipt #{receipt.receiptNumber} &bull; Tech Manifer Agency
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Amount Paid
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatInr(receipt.amountInr)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">Client</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {receipt.clientName}
                </p>
                <p className="text-xs text-slate-600">{receipt.clientEmail}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Service &amp; Stage
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {getServiceLabel(receipt.serviceCategory)}
                </p>
                <p className="text-xs capitalize text-slate-600">
                  {receipt.paymentType} payment
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Transaction IDs
                </p>
                <p className="mt-1 truncate font-mono text-xs text-slate-800">
                  Order: {receipt.orderId}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-slate-800">
                  Payment: {receipt.paymentId}
                </p>
              </div>
            </div>

            <div className="no-print mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                Print / Save Receipt
              </button>
              <button
                type="button"
                onClick={resetForNewPayment}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
                Make Another Payment
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePayment(razorpayConfigured === false);
              }}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  1. Select Service Category
                </label>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {[
                    ...AGENCY_SERVICES.map((s) => ({
                      id: s.id,
                      title: s.title,
                    })),
                    { id: "custom" as ServiceCategory, title: "Custom Invoice" },
                  ].map((item) => {
                    const active = selectedService === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedService(item.id)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                          active
                            ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {item.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="paymentType"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    2. Payment Stage
                  </label>
                  <select
                    id="paymentType"
                    value={paymentType}
                    onChange={(e) =>
                      setPaymentType(e.target.value as PaymentType)
                    }
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  >
                    {PAYMENT_STAGES.map((stage) => (
                      <option key={stage.value} value={stage.value}>
                        {stage.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="amountInr"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    3. Amount (INR ₹)
                  </label>
                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                      ₹
                    </span>
                    <input
                      id="amountInr"
                      type="number"
                      min={100}
                      max={5000000}
                      required
                      value={amountInr}
                      onChange={(e) => setAmountInr(e.target.value)}
                      placeholder="15000"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Quick amounts:
                </span>
                {QUICK_AMOUNTS_INR.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInr(String(amt))}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      Number(amountInr) === amt
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {formatInr(amt)}
                  </button>
                ))}
              </div>

              <div className="mt-7 border-t border-slate-100 pt-6">
                <p className="text-sm font-semibold text-slate-900">
                  4. Client Details (for Razorpay Receipt)
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="clientName"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Full Name *
                    </label>
                    <input
                      id="clientName"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clientEmail"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Email Address *
                    </label>
                    <input
                      id="clientEmail"
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="client@company.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clientPhone"
                      className="block text-xs font-medium text-slate-600"
                    >
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      id="clientPhone"
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="companyName"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Business / Brand Name (Optional)
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your Brand Pvt Ltd"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="invoiceRef"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Invoice / Project Code (Optional)
                    </label>
                    <input
                      id="invoiceRef"
                      type="text"
                      value={invoiceRef}
                      onChange={(e) => setInvoiceRef(e.target.value)}
                      placeholder="e.g. INV-2026-042"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="projectDescription"
                      className="block text-xs font-medium text-slate-600"
                    >
                      Project Note (Optional)
                    </label>
                    <input
                      id="projectDescription"
                      type="text"
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      placeholder="e.g. E-commerce website 50% advance"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  256-bit SSL &bull; Stateless HMAC-SHA256 verification
                </p>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Initializing Checkout...</span>
                    </>
                  ) : razorpayConfigured === false ? (
                    <>
                      <CreditCard className="h-4 w-4" />
                      <span>
                        Preview Demo Checkout (
                        {parsedPreviewAmount >= 100
                          ? formatInr(parsedPreviewAmount)
                          : "₹0"}
                        )
                      </span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      <span>
                        Pay{" "}
                        {parsedPreviewAmount >= 100
                          ? formatInr(parsedPreviewAmount)
                          : ""}{" "}
                        with Razorpay
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <aside className="flex flex-col justify-between rounded-3xl bg-slate-900 p-6 text-white shadow-sm sm:p-8 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Payment Summary
                </p>
                <h3 className="mt-2 text-xl font-bold">Tech Manifer</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Official client payment gateway for website, mobile app, SEO
                  &amp; hosting projects.
                </p>

                <dl className="mt-6 space-y-3 border-t border-slate-800 pt-5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-400">Selected Service</dt>
                    <dd className="font-medium text-white">
                      {getServiceLabel(selectedService)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-400">Payment Stage</dt>
                    <dd className="capitalize font-medium text-white">
                      {paymentType}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-400">Currency</dt>
                    <dd className="font-medium text-white">INR (₹)</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                    <dt className="text-slate-300">Total Payable</dt>
                    <dd className="text-xl font-bold text-sky-400">
                      {parsedPreviewAmount >= 100
                        ? formatInr(parsedPreviewAmount)
                        : "₹0"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-800/60 p-4">
                <p className="text-xs font-semibold text-slate-200">
                  Accepted via Razorpay
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  UPI (GPay, PhonePe, Paytm, BHIM), Visa/Mastercard/RuPay
                  Credit &amp; Debit Cards, NetBanking &amp; Wallets.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
