import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      (await req.json()) as {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
      };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { verified: false, error: "Missing Razorpay payment fields" },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      // Sandbox fallback when live secret is not configured
      return NextResponse.json({
        verified: true,
        mode: "sandbox",
        paymentId: razorpay_payment_id,
      });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const verified = expected === razorpay_signature;
    if (!verified) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay signature" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      mode: "live",
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("Razorpay verification error:", err);
    return NextResponse.json(
      { verified: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}
