import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpayServer";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) || {};
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      demoMode = false,
      clientMeta = {},
    } = body;

    if (!razorpay_order_id) {
      return NextResponse.json(
        { error: "Missing razorpay_order_id." },
        { status: 400 }
      );
    }

    if (demoMode) {
      return NextResponse.json({
        verified: true,
        receipt: {
          orderId: razorpay_order_id,
          paymentId:
            razorpay_payment_id ||
            `pay_demo_${crypto.randomBytes(6).toString("hex")}`,
          receiptNumber:
            clientMeta.receiptNumber || `TM-${Date.now().toString().slice(-8)}`,
          clientName: clientMeta.clientName || "Client",
          clientEmail: clientMeta.clientEmail || "",
          companyName: clientMeta.companyName || "",
          serviceCategory: clientMeta.serviceCategory || "website",
          paymentType: clientMeta.paymentType || "advance",
          invoiceRef: clientMeta.invoiceRef || "",
          projectDescription: clientMeta.projectDescription || "",
          amountInr: Number(clientMeta.amountInr) || 0,
          currency: "INR",
          status: "paid",
          mode: "demo",
          paidAt: new Date().toISOString(),
        },
      });
    }

    if (!razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment ID or signature." },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpaySignature({
      orderId: String(razorpay_order_id),
      paymentId: String(razorpay_payment_id),
      signature: String(razorpay_signature),
    });

    if (!isValid) {
      return NextResponse.json(
        {
          verified: false,
          error: "Invalid Razorpay payment signature. Verification failed.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      receipt: {
        orderId: String(razorpay_order_id),
        paymentId: String(razorpay_payment_id),
        receiptNumber:
          clientMeta.receiptNumber || `TM-${Date.now().toString().slice(-8)}`,
        clientName: clientMeta.clientName || "Client",
        clientEmail: clientMeta.clientEmail || "",
        companyName: clientMeta.companyName || "",
        serviceCategory: clientMeta.serviceCategory || "website",
        paymentType: clientMeta.paymentType || "advance",
        invoiceRef: clientMeta.invoiceRef || "",
        projectDescription: clientMeta.projectDescription || "",
        amountInr: Number(clientMeta.amountInr) || 0,
        currency: "INR",
        status: "paid",
        mode: "razorpay",
        paidAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Payment verification error." },
      { status: 500 }
    );
  }
}
