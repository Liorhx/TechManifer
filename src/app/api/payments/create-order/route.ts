import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createRazorpayOrderApi,
  getRazorpayCredentials,
} from "@/lib/razorpayServer";

const ALLOWED_SERVICES = new Set([
  "website",
  "app",
  "seo",
  "hosting-domain",
  "maintenance",
  "custom",
]);

const ALLOWED_PAYMENT_TYPES = new Set([
  "advance",
  "milestone",
  "final",
  "retainer",
  "invoice",
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) || {};
    const {
      clientName,
      clientEmail,
      clientPhone,
      serviceCategory,
      paymentType = "advance",
      invoiceRef = "",
      amountInr,
      demoMode = false,
    } = body;

    if (!clientName || String(clientName).trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter the client name." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!clientEmail || !emailRegex.test(String(clientEmail).trim())) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const cleanPhone = String(clientPhone || "").replace(/[^\d+]/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (!ALLOWED_SERVICES.has(serviceCategory)) {
      return NextResponse.json(
        { error: "Please select a valid Tech Manifer service." },
        { status: 400 }
      );
    }

    if (!ALLOWED_PAYMENT_TYPES.has(paymentType)) {
      return NextResponse.json(
        { error: "Invalid payment stage selected." },
        { status: 400 }
      );
    }

    const parsedAmount = Number(amountInr);
    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < 100 ||
      parsedAmount > 5000000
    ) {
      return NextResponse.json(
        { error: "Amount must be between ₹100 and ₹50,00,000." },
        { status: 400 }
      );
    }

    const amountPaise = Math.round(parsedAmount * 100);
    const receiptNumber = `TM-${Date.now().toString().slice(-8)}`;
    const { configured, keyId } = getRazorpayCredentials();

    if (configured) {
      const order = await createRazorpayOrderApi({
        amountPaise,
        currency: "INR",
        receipt: receiptNumber,
        notes: {
          agency: "Tech Manifer",
          serviceCategory: String(serviceCategory),
          paymentType: String(paymentType),
          clientEmail: String(clientEmail).trim().toLowerCase(),
          invoiceRef: String(invoiceRef).trim(),
        },
      });

      return NextResponse.json(
        {
          orderId: order.id,
          amountPaise,
          amountInr: parsedAmount,
          currency: "INR",
          receiptNumber,
          keyId,
          mode: "razorpay",
        },
        { status: 201 }
      );
    }

    if (demoMode) {
      return NextResponse.json(
        {
          orderId: `order_demo_${crypto.randomBytes(6).toString("hex")}`,
          amountPaise,
          amountInr: parsedAmount,
          currency: "INR",
          receiptNumber,
          keyId: null,
          mode: "demo",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        code: "RAZORPAY_NOT_CONFIGURED",
        error:
          "Razorpay keys are not set yet in environment variables. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or use Demo Preview mode.",
      },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to create Razorpay order.",
      },
      { status: 500 }
    );
  }
}
