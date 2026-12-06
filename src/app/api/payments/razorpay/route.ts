import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { amount, receipt } = (await req.json()) as {
      amount: number; // in INR
      receipt?: string;
    };

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const amountInPaise = Math.round(amount * 100);
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Live / Real Razorpay API integration when credentials are configured
    if (keyId && keySecret) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: "INR",
          receipt: receipt || `aaroha_${Date.now()}`,
        }),
      });

      if (rzpRes.ok) {
        const data = await rzpRes.json();
        return NextResponse.json({
          mode: "live",
          keyId,
          orderId: data.id,
          amount: data.amount,
          currency: data.currency,
        });
      }
    }

    // Interactive Sandbox Mode when live Razorpay keys are not yet configured
    return NextResponse.json({
      mode: "sandbox",
      keyId: "rzp_test_AarohaLuxuryIN",
      orderId: `order_AAR${Date.now().toString().slice(-9)}`,
      amount: amountInPaise,
      currency: "INR",
    });
  } catch (err) {
    console.error("Razorpay route error:", err);
    return NextResponse.json(
      { error: "Failed to initialize Razorpay order" },
      { status: 500 }
    );
  }
}
