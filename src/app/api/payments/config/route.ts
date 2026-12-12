import { NextResponse } from "next/server";
import { getRazorpayCredentials } from "@/lib/razorpayServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const { keyId, configured } = getRazorpayCredentials();
  return NextResponse.json({
    configured,
    keyId: configured ? keyId : null,
    currency: "INR",
    agencyName: "Tech Manifer",
  });
}
