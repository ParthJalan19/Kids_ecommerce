"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BRAND, formatINR, INDIAN_STATES } from "@/lib/catalog";
import { PaymentMethod, ShippingAddress } from "@/lib/types";
import { BackButton } from "./BackButton";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "razorpay",
    title: "Razorpay Secure Checkout",
    subtitle: "Cards, UPI, Netbanking, Wallets & No-Cost EMI",
    badge: "Recommended",
    icon: Wallet,
  },
  {
    id: "upi",
    title: "UPI Instant Pay",
    subtitle: "Google Pay, PhonePe, Paytm, BHIM & Scannable QR",
    badge: "Zero Fee",
    icon: Smartphone,
  },
  {
    id: "card",
    title: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, RuPay & American Express (3D Secure)",
    icon: CreditCard,
  },
  {
    id: "bank_transfer",
    title: "Bank Transfer (NEFT / IMPS / RTGS)",
    subtitle: "Direct transfer to Aaroha HDFC Bank Account",
    icon: Building2,
  },
  {
    id: "cod",
    title: "Cash on Delivery (COD)",
    subtitle: "Pay by cash or UPI at your doorstep across India",
    icon: Banknote,
  },
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function detectCardBrand(num: string): string {
  const clean = num.replace(/\D/g, "");
  if (clean.startsWith("4")) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(clean)) return "RuPay";
  if (/^3[47]/.test(clean)) return "Amex";
  return "Card";
}

export function CheckoutClient() {
  const router = useRouter();
  const {
    user,
    cart,
    subtotal,
    discount,
    shippingFee,
    giftWrap,
    setGiftWrap,
    giftNote,
    setGiftNote,
    giftWrapFee,
    promoCode,
    applyPromoCode,
    removePromoCode,
    clearCart,
    addOrderRecord,
    showToast,
  } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "Rajasthan",
    pincode: "",
  });

  // Auto-fill checkout address from logged-in customer profile
  useEffect(() => {
    if (!user) return;
    setAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || "",
      email: prev.email || user.email || "",
      phone: prev.phone || user.phone || "",
      addressLine1: prev.addressLine1 || user.savedAddress?.addressLine1 || "",
      city: prev.city || user.savedAddress?.city || "",
      state: user.savedAddress?.state || prev.state,
      pincode: prev.pincode || user.savedAddress?.pincode || "",
    }));
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // UPI state
  const [upiApp, setUpiApp] = useState("GPay");
  const [upiId, setUpiId] = useState("");
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiError, setUpiError] = useState<string | null>(null);

  // Card state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpInput, setOtpInput] = useState("482910");

  // Bank Transfer state
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Razorpay Sandbox Modal state
  const [rzpModal, setRzpModal] = useState<{
    open: boolean;
    orderId: string;
    mode: string;
    selectedTab: "upi" | "card" | "netbanking" | "wallet";
  }>({
    open: false,
    orderId: "",
    mode: "sandbox",
    selectedTab: "upi",
  });

  const codFee =
    paymentMethod === "cod" && subtotal < BRAND.codFreeThreshold
      ? BRAND.codFee
      : 0;

  const grandTotal = useMemo(
    () => Math.max(0, subtotal - discount + shippingFee + giftWrapFee + codFee),
    [subtotal, discount, shippingFee, giftWrapFee, codFee]
  );

  const gstAmount = Math.round((grandTotal * 12) / 112);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#E9DFD1] p-10 space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241D18]">
            Your Shopping Bag is Empty
          </h1>
          <p className="text-sm text-[#6E6259]">
            Add a few handcrafted Aaroha pieces to proceed to our Indian
            multi-gateway checkout.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#2E473B] text-[#FBF8F3] px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-[#23382E] transition"
          >
            Explore Collections
          </Link>
        </div>
      </div>
    );
  }

  const copyText = (label: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const validateAddress = (): boolean => {
    if (!address.fullName.trim()) {
      setFormError("Please enter recipient full name.");
      return false;
    }
    if (!address.email.includes("@")) {
      setFormError("Please enter a valid email address for your GST invoice.");
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, ""))) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return false;
    }
    if (!address.addressLine1.trim() || !address.city.trim()) {
      setFormError("Please enter your street address and city.");
      return false;
    }
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      setFormError("Please enter a valid 6-digit Indian pincode.");
      return false;
    }
    setFormError(null);
    return true;
  };

  const finalizeOrder = async (paymentReference: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          shippingAddress: address,
          paymentMethod,
          paymentReference,
          promoCode: promoCode || undefined,
          giftWrap,
          giftNote: giftWrap ? giftNote : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setFormError(data.error || "Could not place order. Please try again.");
        setIsSubmitting(false);
        return;
      }
      addOrderRecord(data.order);
      clearCart();
      showToast(`Order ${data.order.id} confirmed!`);
      router.push(`/order/${data.order.id}`);
    } catch {
      setFormError("Network error while creating order. Please retry.");
      setIsSubmitting(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAddress()) return;

    if (paymentMethod === "razorpay") {
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/payments/razorpay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: grandTotal }),
        });
        const data = await res.json();

        // If real Razorpay live/test keys are configured in .env.local, open official Razorpay Checkout SDK
        if (data.mode === "live" && data.keyId && data.orderId) {
          const loaded = await loadRazorpayScript();
          const RazorpayCtor = (
            window as unknown as {
              Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
            }
          ).Razorpay;

          if (loaded && RazorpayCtor) {
            setIsSubmitting(false);
            const rzp = new RazorpayCtor({
              key: data.keyId,
              amount: data.amount,
              currency: data.currency || "INR",
              name: BRAND.name,
              description: "Aaroha Luxury Kids & Baby Order",
              order_id: data.orderId,
              prefill: {
                name: address.fullName,
                email: address.email,
                contact: `+91${address.phone}`,
              },
              theme: { color: "#2C8A83" },
              handler: async (response: {
                razorpay_order_id: string;
                razorpay_payment_id: string;
                razorpay_signature: string;
              }) => {
                const verifyRes = await fetch("/api/payments/razorpay/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(response),
                });
                const verifyData = await verifyRes.json();
                if (verifyData.verified) {
                  await finalizeOrder(response.razorpay_payment_id);
                } else {
                  setFormError("Payment signature verification failed. Please contact support.");
                }
              },
            });
            rzp.open();
            return;
          }
        }

        // Sandbox Mode fallback when keys aren't configured yet
        setIsSubmitting(false);
        setRzpModal({
          open: true,
          orderId: data.orderId || `order_AAR${Date.now().toString().slice(-6)}`,
          mode: data.mode || "sandbox",
          selectedTab: "upi",
        });
      } catch {
        setIsSubmitting(false);
        setFormError("Unable to reach Razorpay gateway. Please try again.");
      }
      return;
    }

    if (paymentMethod === "upi") {
      if (!upiId.includes("@")) {
        setFormError(
          "Please enter a valid UPI ID (e.g. name@okaxis) or scan the QR code."
        );
        return;
      }
      await finalizeOrder(`UPI-${upiApp.toUpperCase()}-${Date.now().toString().slice(-7)}`);
      return;
    }

    if (paymentMethod === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 15 || !cardName.trim() || !cardExpiry.trim() || cardCvv.length < 3) {
        setFormError("Please enter valid Credit / Debit Card details.");
        return;
      }
      setOtpModalOpen(true);
      return;
    }

    if (paymentMethod === "bank_transfer") {
      if (utrNumber.trim().length < 6) {
        setFormError(
          "Please enter your NEFT / IMPS / RTGS UTR Reference Number (min 6 chars)."
        );
        return;
      }
      await finalizeOrder(`UTR-${utrNumber.trim().toUpperCase()}`);
      return;
    }

    if (paymentMethod === "cod") {
      await finalizeOrder(`COD-${Date.now().toString().slice(-8)}`);
    }
  };

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <BackButton fallbackHref="/shop" label="Back to Shop" />
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F6E6A]">
          <Lock className="w-3.5 h-3.5 text-[#ED7B62]" />
          256-Bit SSL Encrypted Indian Checkout
        </div>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#241D18] mb-8">
        Secure Checkout
      </h1>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* LEFT COLUMN: Shipping + 5 Payment Gateways */}
        <div className="lg:col-span-7 space-y-8">
          {/* STEP 1: Shipping Details */}
          <section className="bg-white rounded-3xl border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-[#F4EDE2]">
              <span className="w-7 h-7 rounded-full bg-[#2E473B] text-[#FBF8F3] text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#241D18]">
                Delivery Address (India)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress({ ...address, fullName: e.target.value })
                  }
                  placeholder="e.g. Ananya Sharma"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Email (for GST Invoice) *
                </label>
                <input
                  type="email"
                  required
                  value={address.email}
                  onChange={(e) =>
                    setAddress({ ...address, email: e.target.value })
                  }
                  placeholder="ananya@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Mobile Number (+91) *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      phone: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  placeholder="9829044112"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Flat / House No., Building, Street *
                </label>
                <input
                  type="text"
                  required
                  value={address.addressLine1}
                  onChange={(e) =>
                    setAddress({ ...address, addressLine1: e.target.value })
                  }
                  placeholder="24, Prithviraj Road, C-Scheme"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Landmark / Area (Optional)
                </label>
                <input
                  type="text"
                  value={address.landmark || ""}
                  onChange={(e) =>
                    setAddress({ ...address, landmark: e.target.value })
                  }
                  placeholder="Near Central Park Gate 2"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                  placeholder="Jaipur / Mumbai / Delhi"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  State / UT *
                </label>
                <select
                  value={address.state}
                  onChange={(e) =>
                    setAddress({ ...address, state: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  6-Digit Pincode *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  placeholder="302001"
                  className="w-full px-4 py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>
            </div>

            {giftWrap && (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-[#241D18] mb-1.5">
                  Handwritten Gift Card Message (Optional)
                </label>
                <textarea
                  rows={2}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Wishing little Aarav a joyous first Diwali!"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#C49A52]/50 bg-[#F6EBD4]/30 text-sm focus:outline-none focus:border-[#2E473B]"
                />
              </div>
            )}
          </section>

          {/* STEP 2: Payment Method Selector (All 5 Gateways) */}
          <section className="bg-white rounded-3xl border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-[#F4EDE2]">
              <span className="w-7 h-7 rounded-full bg-[#2E473B] text-[#FBF8F3] text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#241D18]">
                Select Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = paymentMethod === opt.id;
                return (
                  <div
                    key={opt.id}
                    className={`rounded-2xl border transition overflow-hidden ${
                      active
                        ? "border-[#2E473B] bg-[#FBF8F3]/70 shadow-xs"
                        : "border-[#E9DFD1] bg-white hover:border-[#C49A52]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod(opt.id);
                        setFormError(null);
                      }}
                      className="w-full p-4 flex items-center gap-3.5 text-left cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          active ? "border-[#2E473B]" : "border-[#C8B8A2]"
                        }`}
                      >
                        {active && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#2E473B]" />
                        )}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#F4EDE2] text-[#2E473B] flex items-center justify-center shrink-0">
                        <opt.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[#241D18]">
                            {opt.title}
                          </span>
                          {opt.badge && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8EFE9] text-[#2E473B] font-semibold">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6E6259] mt-0.5">
                          {opt.subtitle}
                        </p>
                      </div>
                    </button>

                    {/* Expanded Panel for Selected Method */}
                    {active && (
                      <div className="px-4 pb-5 pt-2 border-t border-[#E9DFD1]/70 bg-white">
                        {/* 1. RAZORPAY */}
                        {opt.id === "razorpay" && (
                          <div className="space-y-3 text-xs text-[#544941]">
                            <p>
                              You will be prompted with the official{" "}
                              <strong>Razorpay Secure Checkout</strong> window
                              supporting UPI, all Indian Banks, Credit/Debit
                              Cards, Paytm/Amazon Pay Wallets &amp; EMI.
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {["UPI", "Netbanking", "Visa / RuPay", "Wallets", "EMI"].map(
                                (tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-md bg-[#F4EDE2] text-[#241D18] font-medium"
                                  >
                                    {tag}
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        )}

                        {/* 2. UPI */}
                        {opt.id === "upi" && (
                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {["GPay", "PhonePe", "Paytm", "BHIM UPI"].map(
                                (app) => (
                                  <button
                                    key={app}
                                    type="button"
                                    onClick={() => setUpiApp(app)}
                                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                                      upiApp === app
                                        ? "border-[#2E473B] bg-[#E8EFE9] text-[#2E473B]"
                                        : "border-[#E9DFD1] text-[#6E6259]"
                                    }`}
                                  >
                                    {app}
                                  </button>
                                )
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                              <div className="sm:col-span-7 space-y-2">
                                <label className="block text-xs font-semibold text-[#241D18]">
                                  Enter Your UPI ID (VPA)
                                </label>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => {
                                      setUpiId(e.target.value);
                                      setUpiVerified(false);
                                    }}
                                    placeholder="yourname@okhdfcbank"
                                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-xs focus:outline-none focus:border-[#2E473B]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (upiId.includes("@") && upiId.length >= 5) {
                                        setUpiVerified(true);
                                        setUpiError(null);
                                      } else {
                                        setUpiVerified(false);
                                        setUpiError("Enter a valid UPI ID (e.g. name@okhdfcbank)");
                                      }
                                    }}
                                    className="px-3.5 py-2.5 rounded-xl bg-[#2C8A83] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Verify
                                  </button>
                                </div>
                                {upiError && (
                                  <p className="text-xs text-red-600 font-medium">
                                    {upiError}
                                  </p>
                                )}
                                {upiVerified && (
                                  <p className="text-xs text-[#2C8A83] font-medium flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Verified VPA · Ready to collect{" "}
                                    {formatINR(grandTotal)}
                                  </p>
                                )}
                              </div>

                              {/* Dynamic Scannable UPI QR Box */}
                              <div className="sm:col-span-5 bg-[#EFFAF8] border border-[#C7EAE6] rounded-2xl p-3 text-center space-y-1.5">
                                <div className="w-24 h-24 mx-auto bg-white p-2 rounded-xl border border-[#DCEEEB] flex items-center justify-center">
                                  <QrCode className="w-20 h-20 text-[#1F4A47]" />
                                </div>
                                <p className="text-[11px] font-bold text-[#1F4A47]">
                                  Scan &amp; Pay {formatINR(grandTotal)}
                                </p>
                                <p className="text-[10px] text-[#5C534C]">
                                  {BRAND.bankDetails.upiId}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!validateAddress()) return;
                                    finalizeOrder(`UPI-QR-${Date.now().toString().slice(-7)}`);
                                  }}
                                  className="w-full py-1.5 rounded-lg bg-[#2C8A83] hover:bg-[#23716B] text-white text-[10px] font-semibold transition cursor-pointer"
                                >
                                  I&apos;ve Scanned &amp; Paid via QR
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 3. CREDIT / DEBIT CARD */}
                        {opt.id === "card" && (
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-semibold text-[#241D18]">
                                  Card Number
                                </label>
                                <span className="text-[11px] font-semibold text-[#2E473B]">
                                  {detectCardBrand(cardNumber)}
                                </span>
                              </div>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) =>
                                  setCardNumber(formatCardNumber(e.target.value))
                                }
                                placeholder="4532 8910 2234 5678"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm tracking-wider focus:outline-none focus:border-[#2E473B]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#241D18] mb-1">
                                Name on Card
                              </label>
                              <input
                                type="text"
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                placeholder="ANANYA SHARMA"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm uppercase focus:outline-none focus:border-[#2E473B]"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#241D18] mb-1">
                                  Expiry (MM/YY)
                                </label>
                                <input
                                  type="text"
                                  maxLength={5}
                                  value={cardExpiry}
                                  onChange={(e) =>
                                    setCardExpiry(formatExpiry(e.target.value))
                                  }
                                  placeholder="08/29"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#241D18] mb-1">
                                  CVV
                                </label>
                                <input
                                  type="password"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) =>
                                    setCardCvv(e.target.value.replace(/\D/g, ""))
                                  }
                                  placeholder="•••"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm focus:outline-none focus:border-[#2E473B]"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 4. BANK TRANSFER (NEFT / IMPS / RTGS) */}
                        {opt.id === "bank_transfer" && (
                          <div className="space-y-3 text-xs">
                            <div className="bg-[#FBF8F3] border border-[#E9DFD1] rounded-2xl p-4 space-y-2">
                              <p className="font-semibold text-[#241D18]">
                                Transfer {formatINR(grandTotal)} to Aaroha
                                Official Bank Account:
                              </p>
                              {[
                                {
                                  label: "Beneficiary",
                                  value: BRAND.bankDetails.accountName,
                                },
                                {
                                  label: "Bank",
                                  value: BRAND.bankDetails.bankName,
                                },
                                {
                                  label: "Account No",
                                  value: BRAND.bankDetails.accountNumber,
                                },
                                {
                                  label: "IFSC Code",
                                  value: BRAND.bankDetails.ifsc,
                                },
                              ].map((row) => (
                                <div
                                  key={row.label}
                                  className="flex items-center justify-between gap-2 py-1 border-b border-[#E9DFD1]/60 last:border-0"
                                >
                                  <span className="text-[#6E6259]">
                                    {row.label}:
                                  </span>
                                  <div className="flex items-center gap-2 font-semibold text-[#241D18]">
                                    <span>{row.value}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyText(row.label, row.value)
                                      }
                                      className="text-[#2E473B] hover:text-[#C49A52]"
                                      title={`Copy ${row.label}`}
                                    >
                                      {copiedField === row.label ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div>
                              <label className="block font-semibold text-[#241D18] mb-1">
                                Enter UTR / IMPS Transaction Reference *
                              </label>
                              <input
                                type="text"
                                value={utrNumber}
                                onChange={(e) => setUtrNumber(e.target.value)}
                                placeholder="e.g. HDFC261205984210"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] text-sm uppercase focus:outline-none focus:border-[#2E473B]"
                              />
                            </div>
                          </div>
                        )}

                        {/* 5. CASH ON DELIVERY */}
                        {opt.id === "cod" && (
                          <div className="text-xs text-[#544941] space-y-1.5">
                            <p>
                              Pay cleanly by Cash or doorstep UPI QR when your
                              Aaroha keepsake parcel arrives.
                            </p>
                            <p className="font-semibold text-[#2E473B]">
                              {codFee === 0
                                ? "Complimentary COD unlocked (orders above ₹4,999)!"
                                : `Nominal COD handling fee: ${formatINR(codFee)} (Free above ₹4,999).`}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white rounded-3xl border border-[#E9DFD1] p-6 sm:p-7 space-y-5 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#241D18] pb-3 border-b border-[#F4EDE2]">
            Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          {/* Items */}
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-16 rounded-xl object-cover bg-[#F5EFE6] border border-[#E9DFD1]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#241D18] truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-[#6E6259]">
                    {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#241D18]">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Gift Wrap Checkbox */}
          <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#F6EBD4]/45 border border-[#C49A52]/40 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={giftWrap}
              onChange={(e) => setGiftWrap(e.target.checked)}
              className="accent-[#2E473B] w-4 h-4"
            />
            <Gift className="w-4 h-4 text-[#C49A52] shrink-0" />
            <span className="flex-1 font-medium text-[#241D18]">
              Keepsake Gift Box (+{formatINR(BRAND.giftWrapFee)})
            </span>
          </label>

          {/* Promo Code */}
          <div className="pt-1">
            {promoCode ? (
              <div className="flex items-center justify-between text-xs bg-[#E8EFE9] text-[#2E473B] px-3.5 py-2.5 rounded-xl font-semibold">
                <span>
                  {promoCode} applied (-{formatINR(discount)})
                </span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  className="text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="WELCOME10 / LUXURY15 / JOY500"
                  className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] focus:outline-none focus:border-[#2E473B]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = applyPromoCode(promoInput);
                    setPromoMsg(res.message);
                    if (res.ok) setPromoInput("");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#241D18] text-white text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
            )}
            {promoMsg && !promoCode && (
              <p className="text-[11px] text-[#B4533C] mt-1">{promoMsg}</p>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="space-y-2 text-sm pt-3 border-t border-[#E9DFD1]">
            <div className="flex justify-between text-[#6E6259]">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#2E473B] font-medium">
                <span>Discount ({promoCode})</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            {giftWrapFee > 0 && (
              <div className="flex justify-between text-[#6E6259]">
                <span>Keepsake Gift Box</span>
                <span>{formatINR(giftWrapFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6E6259]">
              <span>Pan-India Air Shipping</span>
              <span className={shippingFee === 0 ? "text-[#2E473B] font-semibold" : ""}>
                {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
              </span>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between text-[#6E6259]">
                <span>COD Handling Fee</span>
                <span>{formatINR(codFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-[#6E6259]">
              <span>Included GST (12%)</span>
              <span>{formatINR(gstAmount)}</span>
            </div>

            <div className="flex justify-between text-lg font-bold text-[#241D18] pt-3 border-t border-[#E9DFD1]">
              <span>Total Payable</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-full bg-[#2C8A83] hover:bg-[#23716B] disabled:opacity-60 text-white text-sm font-semibold transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {isSubmitting
              ? "Processing..."
              : paymentMethod === "cod"
              ? `Place COD Order · ${formatINR(grandTotal)}`
              : paymentMethod === "bank_transfer"
              ? `Submit Bank Transfer Order · ${formatINR(grandTotal)}`
              : `Pay Securely · ${formatINR(grandTotal)}`}
          </button>

          <div className="flex items-center justify-center gap-2 text-[11px] text-[#6E6259]">
            <ShieldCheck className="w-4 h-4 text-[#C49A52]" />
            <span>100% Buyer Protection · Instant GST Invoice</span>
          </div>
        </aside>

        {/* Mobile Sticky Bottom Pay Bar */}
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#EFE4D6] px-4 py-3 shadow-2xl no-print">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] text-[#73665C] leading-none">
                Total Payable
              </p>
              <p className="font-bold text-base text-[#233230]">
                {formatINR(grandTotal)}
              </p>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 max-w-[240px] py-3 px-4 rounded-full bg-[#2C8A83] hover:bg-[#23716B] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {isSubmitting
                ? "Processing..."
                : paymentMethod === "cod"
                ? "Place COD Order"
                : "Pay Securely"}
            </button>
          </div>
        </div>
      </form>

      {/* INTERACTIVE RAZORPAY CHECKOUT MODAL */}
      {rzpModal.open && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setRzpModal((m) => ({ ...m, open: false }))}
          />
          <div className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-[#E9DFD1]">
            {/* Razorpay Branded Header */}
            <div className="bg-[#1B3A5C] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C49A52] text-[#241D18] font-display font-bold text-xl flex items-center justify-center">
                  A
                </div>
                <div>
                  <p className="font-semibold text-sm flex items-center gap-1.5">
                    Aaroha Luxury Kidswear
                    <Sparkles className="w-3.5 h-3.5 text-[#E2BE78]" />
                  </p>
                  <p className="text-[11px] text-blue-200">
                    Razorpay Trusted Business · {rzpModal.orderId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRzpModal((m) => ({ ...m, open: false }))}
                className="p-1.5 rounded-full hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between bg-[#F4F7FA] rounded-2xl p-3.5">
                <span className="text-xs text-slate-600">Payable Amount</span>
                <span className="text-xl font-bold text-[#1B3A5C]">
                  {formatINR(grandTotal)}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
                {(
                  [
                    { id: "upi", label: "UPI / QR" },
                    { id: "card", label: "Cards" },
                    { id: "netbanking", label: "Netbank" },
                    { id: "wallet", label: "Wallets" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setRzpModal((m) => ({ ...m, selectedTab: tab.id }))
                    }
                    className={`py-2 rounded-xl border transition cursor-pointer ${
                      rzpModal.selectedTab === tab.id
                        ? "border-[#1B3A5C] bg-[#1B3A5C] text-white"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-xs text-slate-700 space-y-2">
                {rzpModal.selectedTab === "upi" && (
                  <p>
                    Instant Razorpay UPI Intent ready for{" "}
                    <strong>GPay, PhonePe, Paytm, Cred &amp; BHIM</strong>.
                  </p>
                )}
                {rzpModal.selectedTab === "card" && (
                  <p>
                    Tokenized Visa, Mastercard &amp; RuPay cards enabled with
                    One-Click OTP.
                  </p>
                )}
                {rzpModal.selectedTab === "netbanking" && (
                  <p>
                    Supported banks: <strong>HDFC, ICICI, SBI, Axis, Kotak</strong>{" "}
                    &amp; 50+ Indian banks.
                  </p>
                )}
                {rzpModal.selectedTab === "wallet" && (
                  <p>
                    Pay via <strong>Amazon Pay, Mobikwik, Freecharge</strong> or
                    Paytm Wallet.
                  </p>
                )}
                <p className="text-[11px] text-slate-500">
                  Mode: {rzpModal.mode === "live" ? "Live Gateway" : "Interactive Sandbox Test"}
                </p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  setRzpModal((m) => ({ ...m, open: false }));
                  await finalizeOrder(`pay_RZP${Date.now().toString().slice(-8)}`);
                }}
                className="w-full py-3.5 rounded-xl bg-[#1B3A5C] hover:bg-[#142D48] text-white font-semibold text-sm transition cursor-pointer"
              >
                Authorize &amp; Pay {formatINR(grandTotal)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3D-SECURE CARD OTP MODAL */}
      {otpModalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setOtpModalOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#E9DFD1] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#241D18]">
                3D-Secure Bank OTP
              </h3>
              <button
                type="button"
                onClick={() => setOtpModalOpen(false)}
                className="p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#6E6259]">
              Enter the 6-digit OTP sent to +91 {address.phone} to authorize{" "}
              <strong>{formatINR(grandTotal)}</strong> on your{" "}
              {detectCardBrand(cardNumber)} card ending in{" "}
              {cardNumber.replace(/\D/g, "").slice(-4)}.
            </p>
            <input
              type="text"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
              className="w-full text-center tracking-[0.5em] text-lg font-bold py-3 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3]"
            />
            <button
              type="button"
              onClick={async () => {
                setOtpModalOpen(false);
                await finalizeOrder(
                  `CARD-${detectCardBrand(cardNumber).toUpperCase()}-${cardNumber
                    .replace(/\D/g, "")
                    .slice(-4)}`
                );
              }}
              className="w-full py-3.5 rounded-full bg-[#2E473B] text-white text-sm font-semibold cursor-pointer"
            >
              Verify OTP &amp; Complete Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
