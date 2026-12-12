import crypto from "crypto";

const PLACEHOLDER_KEYS = new Set([
  "",
  "rzp_test_your_key_id",
  "your_razorpay_key_secret",
]);

export function getRazorpayCredentials() {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

  const configured =
    Boolean(keyId) &&
    Boolean(keySecret) &&
    !PLACEHOLDER_KEYS.has(keyId) &&
    !PLACEHOLDER_KEYS.has(keySecret);

  return { keyId, keySecret, configured };
}

export async function createRazorpayOrderApi(params: {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}) {
  const { keyId, keySecret, configured } = getRazorpayCredentials();
  if (!configured) {
    throw new Error("Razorpay credentials are not configured.");
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: params.currency || "INR",
      receipt: params.receipt,
      notes: params.notes || {},
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      data?.error?.description || "Failed to create Razorpay order."
    );
  }
  return data as { id: string; amount: number; currency: string };
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret, configured } = getRazorpayCredentials();
  if (!configured) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const signatureBuf = Buffer.from(String(params.signature || ""), "utf8");

  if (expectedBuf.length !== signatureBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, signatureBuf);
}
