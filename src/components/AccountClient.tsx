"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR, INDIAN_STATES } from "@/lib/catalog";
import { OrderRecord } from "@/lib/types";
import { BackButton } from "./BackButton";

export function AccountClient() {
  const { user, authLoading, refreshUser, logout, wishlist, showToast } =
    useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Profile & saved address form
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [pincode, setPincode] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name || "");
    setProfilePhone(user.phone || "");
    setAddrLine(user.savedAddress?.addressLine1 || "");
    setCity(user.savedAddress?.city || "");
    setStateName(user.savedAddress?.state || "Maharashtra");
    setPincode(user.savedAddress?.pincode || "");

    fetch(`/api/orders?email=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.orders)) setMyOrders(d.orders);
      })
      .catch(() => {});
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setSubmitting(false);
        return;
      }
      await refreshUser();
      showToast(
        mode === "login"
          ? `Welcome back, ${data.user.name}!`
          : `Welcome to Aaroha, ${data.user.name}!`
      );
      setPassword("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          savedAddress: addrLine
            ? {
                addressLine1: addrLine,
                city,
                state: stateName,
                pincode,
              }
            : undefined,
        }),
      });
      if (res.ok) {
        await refreshUser();
        showToast("Profile & saved address updated!");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#66594F]">
        Loading your Aaroha account...
      </div>
    );
  }

  // LOGGED OUT: Clean Login / Register Card
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 sm:py-14">
        <div className="mb-5">
          <BackButton fallbackHref="/" label="Back to Home" />
        </div>

        <div className="bg-white rounded-3xl border border-[#EFE4D6] shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-[#E3F5F2] via-[#FFF5EC] to-[#FCEBF1] p-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white text-[#2C8A83] flex items-center justify-center shadow-xs mb-3">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#1F4A47]">
              {mode === "login" ? "Welcome Back" : "Join the Aaroha Family"}
            </h1>
            <p className="text-xs text-[#66594F] mt-1">
              {mode === "login"
                ? "Sign in to view your orders, wishlist & fast checkout."
                : "Create your personal account for faster 1-tap ordering."}
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 p-2 bg-[#F8F4EE] mx-6 mt-5 rounded-full text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2 rounded-full transition cursor-pointer ${
                mode === "login"
                  ? "bg-[#2C8A83] text-white shadow-xs"
                  : "text-[#66594F]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`py-2 rounded-full transition cursor-pointer ${
                mode === "register"
                  ? "bg-[#ED7B62] text-white shadow-xs"
                  : "text-[#66594F]"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#233230] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm focus:outline-none focus:border-[#2C8A83]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#233230] mb-1">
                    Mobile Number (+91)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="9829044112"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm focus:outline-none focus:border-[#2C8A83]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#233230] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm focus:outline-none focus:border-[#2C8A83]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#233230] mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm focus:outline-none focus:border-[#2C8A83]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#2C8A83] hover:bg-[#23716B] disabled:opacity-60 text-white text-sm font-semibold transition shadow-md cursor-pointer"
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create My Account"}
            </button>

            <div className="pt-2 text-center border-t border-[#F4ECE2]">
              <Link
                href="/admin"
                className="text-xs font-semibold text-[#7A6FD6] hover:underline"
              >
                Store Owner? Go to Admin Dashboard →
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // LOGGED IN: Personal Account Dashboard
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-7">
      <div className="flex items-center justify-between gap-3">
        <BackButton fallbackHref="/" label="Back to Home" />
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-[#E7DDD1] hover:border-red-300 hover:text-red-600 text-xs font-semibold text-[#5C534C] transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-[#E3F5F2] via-[#FFF6EC] to-[#FCEBF1] border border-[#E5EDE9] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#2C8A83] text-white font-display text-2xl font-bold flex items-center justify-center shadow-sm">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F4A47]">
                Hi, {user.name}
              </h1>
              <span className="text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-[#2C8A83] font-bold">
                {user.role === "admin" ? "Store Owner" : "Aaroha Member"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#66594F]">{user.email}</p>
          </div>
        </div>

        {user.role === "admin" && (
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 bg-[#7A6FD6] hover:bg-[#655AC2] text-white px-5 py-3 rounded-full text-xs sm:text-sm font-semibold shadow-md transition"
          >
            <ShieldCheck className="w-4 h-4" />
            Open Admin Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Profile & Address (Auto-fills Checkout!) */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-6 bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-[#F4ECE2]">
            <MapPin className="w-4 h-4 text-[#ED7B62]" />
            <h2 className="font-display text-2xl font-semibold text-[#1F4A47]">
              Profile &amp; Saved Address
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Mobile (+91)
              </label>
              <input
                type="tel"
                maxLength={10}
                value={profilePhone}
                onChange={(e) =>
                  setProfilePhone(e.target.value.replace(/\D/g, ""))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder="Flat / House No., Area"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai / Jaipur"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">State</label>
              <select
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pincode</label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) =>
                  setPincode(e.target.value.replace(/\D/g, ""))
                }
                placeholder="400050"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {savingProfile ? "Saving..." : "Save for Fast Checkout"}
          </button>
        </form>

        {/* Personal Orders & Wishlist */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#F4ECE2]">
              <h2 className="font-display text-2xl font-semibold text-[#1F4A47] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#2C8A83]" /> My Orders (
                {myOrders.length})
              </h2>
              <Link
                href="/orders"
                className="text-xs font-bold text-[#2C8A83] hover:underline"
              >
                Track All →
              </Link>
            </div>

            {myOrders.length === 0 ? (
              <p className="text-xs text-[#66594F] py-4">
                No orders linked to {user.email} yet. Start exploring our
                organic collection!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {myOrders.map((o) => (
                  <Link
                    key={o.id}
                    href={`/order/${o.id}`}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FDFBF7] border border-[#EFE4D6] hover:border-[#2C8A83] transition"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#233230]">{o.id}</p>
                      <p className="text-[11px] text-[#66594F]">
                        {o.status} · {o.paymentMethod.toUpperCase()}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#1F6E6A]">
                      {formatINR(o.total)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/shop?filter=wishlist"
            className="flex items-center justify-between bg-[#FFF3F6] border border-[#FADCE6] rounded-3xl p-5 hover:shadow-md transition"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-white text-[#EC5C87] flex items-center justify-center shadow-2xs">
                <Heart className="w-5 h-5 fill-[#EC5C87]" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#233230]">
                  Saved Wishlist ({wishlist.length})
                </p>
                <p className="text-xs text-[#66594F]">
                  View items you saved for your little ones
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#EC5C87]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
