"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  ExternalLink,
  IndianRupee,
  LayoutDashboard,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, formatINR } from "@/lib/catalog";
import { CategorySlug, OrderRecord, Product } from "@/lib/types";
import { BackButton } from "./BackButton";

interface AdminOverviewData {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingPayments: number;
    totalProducts: number;
    totalCustomers: number;
  };
  orders: OrderRecord[];
  products: Product[];
  users: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    createdAt: string;
  }[];
  alerts: {
    id: string;
    orderId: string;
    timestamp: string;
    channelsAttempted: string[];
    summary: string;
  }[];
}

const IMAGE_PRESETS = [
  { label: "Organic Knit", url: "/images/prod-cloud-cardigan.jpg" },
  { label: "Plush Bunny", url: "/images/prod-plush-bunny.jpg" },
  { label: "Wooden Gym", url: "/images/prod-wooden-gym.jpg" },
  { label: "Feeding Set", url: "/images/cat-feeding.jpg" },
  { label: "Nursery Crib", url: "/images/cat-nursery.jpg" },
  { label: "Baby Stroller", url: "/images/cat-gear.jpg" },
  { label: "Bath Ritual", url: "/images/cat-bath.jpg" },
  { label: "Gift Basket", url: "/images/why-basket.jpg" },
];

const ORDER_STATUSES: OrderRecord["status"][] = [
  "Order Placed",
  "Quality Checked",
  "Packed in Keepsake Box",
  "Shipped",
  "Delivered",
];

export function AdminClient() {
  const { user, authLoading, refreshUser, showToast } = useStore();

  // Admin Login Form
  const [loginEmail, setLoginEmail] = useState("admin@aarohakids.in");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard State
  const [activeTab, setActiveTab] = useState<
    "overview" | "orders" | "products" | "customers"
  >("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Add Product Form State
  const [pName, setPName] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pCategory, setPCategory] = useState<CategorySlug>("clothing");
  const [pPrice, setPPrice] = useState("");
  const [pCompare, setPCompare] = useState("");
  const [pImage, setPImage] = useState("/images/prod-cloud-cardigan.jpg");
  const [pSizes, setPSizes] = useState("0-6M, 6-12M, 1-2Y, 2-4Y");
  const [pFabric, setPFabric] = useState("100% GOTS Organic Cotton");
  const [pDesc, setPDesc] = useState("");
  const [addingProduct, setAddingProduct] = useState(false);

  const loadDashboard = async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadDashboard();
    }
  }, [user]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginErr(json.error || "Invalid credentials");
      } else if (json.user?.role !== "admin") {
        setLoginErr("This account is not an Admin account.");
      } else {
        await refreshUser();
        showToast("Welcome to Aaroha Business Admin!");
      }
    } catch {
      setLoginErr("Network error.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleConfirmPayment = async (orderId: string) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, paymentStatus: "paid" }),
    });
    if (res.ok) {
      showToast(`Payment confirmed for ${orderId}!`);
      loadDashboard();
    }
  };

  const handleOrderStatusChange = async (
    orderId: string,
    status: OrderRecord["status"]
  ) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status }),
    });
    if (res.ok) {
      showToast(`Order ${orderId} updated to "${status}"`);
      loadDashboard();
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) return;
    setAddingProduct(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName,
          subtitle: pSubtitle,
          category: pCategory,
          price: Number(pPrice),
          compareAtPrice: pCompare ? Number(pCompare) : undefined,
          image: pImage,
          sizesText: pSizes,
          fabric: pFabric,
          description: pDesc,
        }),
      });
      if (res.ok) {
        showToast(`Added "${pName}" to your live store!`);
        setPName("");
        setPSubtitle("");
        setPPrice("");
        setPCompare("");
        setPDesc("");
        loadDashboard();
      }
    } finally {
      setAddingProduct(false);
    }
  };

  const handleToggleStock = async (p: Product) => {
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, inStock: !p.inStock }),
    });
    if (res.ok) {
      showToast(
        `${p.name} marked ${!p.inStock ? "In Stock" : "Out of Stock"}`
      );
      loadDashboard();
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(p.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(`Removed "${p.name}" from store`);
      loadDashboard();
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#66594F]">
        Checking admin session...
      </div>
    );
  }

  // ADMIN LOGIN GATE
  if (user?.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-10 sm:py-16">
        <div className="mb-5">
          <BackButton fallbackHref="/" label="Back to Store" />
        </div>

        <div className="bg-white rounded-3xl border border-[#EFE4D6] shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#23716B] to-[#2C8A83] text-white p-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white/20 flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-semibold">
              Owner Admin Portal
            </h1>
            <p className="text-xs text-[#DDF4EE] mt-1">
              Manage products, confirm payments &amp; track orders
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Owner Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>

            {loginErr && (
              <p className="text-xs text-red-600 font-medium bg-red-50 p-2.5 rounded-xl">
                {loginErr}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-sm font-semibold transition cursor-pointer"
            >
              {loggingIn ? "Signing in..." : "Sign In to Admin Dashboard"}
            </button>

            <div className="p-3 rounded-2xl bg-[#FFF7E2] border border-[#F5E0A8] text-[11px] text-[#7A5900] space-y-0.5">
              <p className="font-bold">Default Owner Login (change via env):</p>
              <p>Email: admin@aarohakids.in</p>
              <p>Password: Aaroha@2026</p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ADMIN BUSINESS DASHBOARD
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackHref="/account" label="Account" />
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#1F4A47]">
              Aaroha Business Dashboard
            </h1>
            <p className="text-xs text-[#66594F]">
              Simple control center for products, payments, orders &amp; alerts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E7DDD1] hover:border-[#2C8A83] text-xs font-semibold self-start sm:self-center cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
          />
          Refresh Data
        </button>
      </div>

      {/* Navigation Tabs (Swipeable on Mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          {
            id: "orders",
            label: `Orders & Payments (${data?.stats.totalOrders ?? 0})`,
            icon: Package,
          },
          {
            id: "products",
            label: `Products (${data?.stats.totalProducts ?? 0})`,
            icon: ShoppingBag,
          },
          {
            id: "customers",
            label: `Customers & Alerts (${data?.stats.totalCustomers ?? 0})`,
            icon: Users,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#2C8A83] text-white shadow-sm"
                : "bg-white border border-[#EFE4D6] text-[#5C534C] hover:border-[#2C8A83]"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              {
                label: "Total Revenue",
                value: formatINR(data.stats.totalRevenue),
                bg: "bg-[#DDF4EE] text-[#17645F]",
                icon: IndianRupee,
              },
              {
                label: "Total Orders",
                value: String(data.stats.totalOrders),
                bg: "bg-[#FFF2C6] text-[#A87200]",
                icon: Package,
              },
              {
                label: "Pending Payments",
                value: String(data.stats.pendingPayments),
                bg: "bg-[#FCE5EE] text-[#C64571]",
                icon: BellRing,
              },
              {
                label: "Live Products",
                value: String(data.stats.totalProducts),
                bg: "bg-[#ECE9FC] text-[#5146B5]",
                icon: ShoppingBag,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-3xl border border-[#EFE4D6] p-4 sm:p-5 space-y-2 shadow-2xs"
              >
                <span
                  className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${kpi.bg}`}
                >
                  <kpi.icon className="w-4 h-4" />
                </span>
                <p className="text-xs text-[#66594F] font-medium">
                  {kpi.label}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#233230]">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className="p-4 rounded-2xl bg-[#EFFAF8] border border-[#C7EAE6] text-left hover:shadow-sm transition cursor-pointer"
            >
              <p className="text-sm font-bold text-[#1F6E6A]">
                + Add a New Product
              </p>
              <p className="text-xs text-[#5C534C] mt-0.5">
                Publish straight to the live store in 30 seconds
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className="p-4 rounded-2xl bg-[#FFF6EC] border border-[#F5DFC9] text-left hover:shadow-sm transition cursor-pointer"
            >
              <p className="text-sm font-bold text-[#D4623F]">
                Confirm Payments &amp; Ship
              </p>
              <p className="text-xs text-[#5C534C] mt-0.5">
                Verify NEFT UTRs, COD orders &amp; update delivery stage
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("customers")}
              className="p-4 rounded-2xl bg-[#F6F3FE] border border-[#E2DCFB] text-left hover:shadow-sm transition cursor-pointer"
            >
              <p className="text-sm font-bold text-[#5146B5]">
                View Owner Alerts &amp; Moms
              </p>
              <p className="text-xs text-[#5C534C] mt-0.5">
                See registered customers &amp; payment notifications
              </p>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS & PAYMENT CONFIRMATION */}
      {activeTab === "orders" && data && (
        <div className="space-y-4">
          {data.orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFE4D6] p-10 text-center text-sm text-[#66594F]">
              No orders yet. Once customers check out, all orders appear here
              for 1-click payment confirmation and shipping updates.
            </div>
          ) : (
            data.orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#EFE4D6] p-5 space-y-4 shadow-2xs"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE2]">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-base text-[#233230]">
                        {order.id}
                      </span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          order.paymentStatus === "paid"
                            ? "bg-[#DDF4EE] text-[#17645F]"
                            : "bg-[#FFF2C6] text-[#A87200]"
                        }`}
                      >
                        {order.paymentStatus === "paid"
                          ? "Paid & Confirmed"
                          : order.paymentStatus === "cod_confirmed"
                          ? "COD (Unpaid)"
                          : "Pending UTR Verification"}
                      </span>
                      <span className="text-[11px] uppercase px-2 py-0.5 rounded-full bg-[#F4ECE2] text-[#5C534C] font-semibold">
                        {order.paymentMethod.replace("_", " ")} ·{" "}
                        {order.paymentReference}
                      </span>
                    </div>
                    <p className="text-xs text-[#66594F] mt-1">
                      <strong>{order.shippingAddress.fullName}</strong> (+91{" "}
                      {order.shippingAddress.phone}) ·{" "}
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state} —{" "}
                      {order.shippingAddress.pincode}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-lg font-bold text-[#1F6E6A]">
                      {formatINR(order.total)}
                    </p>
                    <p className="text-[11px] text-[#66594F]">
                      {order.items.length} item(s)
                    </p>
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {order.paymentStatus !== "paid" && (
                    <button
                      type="button"
                      onClick={() => handleConfirmPayment(order.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-xs font-bold transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirm Payment (Mark Paid)
                    </button>
                  )}

                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleOrderStatusChange(
                        order.id,
                        e.target.value as OrderRecord["status"]
                      )
                    }
                    className="px-3.5 py-2 rounded-full border border-[#E7DDD1] bg-[#FDFBF7] text-xs font-semibold text-[#233230]"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>

                  <Link
                    href={`/order/${order.id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-[#E7DDD1] text-xs font-semibold hover:border-[#2C8A83]"
                  >
                    GST Invoice <ExternalLink className="w-3 h-3" />
                  </Link>

                  <a
                    href={`https://wa.me/91${order.shippingAddress.phone}?text=${encodeURIComponent(
                      `Hi ${order.shippingAddress.fullName}! Your Aaroha Order #${order.id} is currently: ${order.status}. Thank you for shopping with us!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#E8FAF0] text-[#177A43] text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: PRODUCTS MANAGER */}
      {activeTab === "products" && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Simple Add Product Form */}
          <form
            onSubmit={handleAddProduct}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-4 shadow-2xs"
          >
            <h2 className="font-display text-2xl font-semibold text-[#1F4A47] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#ED7B62]" /> Add New Product
            </h2>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="e.g. Organic Cotton Bunny Blanket"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Short Subtitle
              </label>
              <input
                type="text"
                value={pSubtitle}
                onChange={(e) => setPSubtitle(e.target.value)}
                placeholder="e.g. Soft Pastel Knit for Newborns"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Category *
                </label>
                <select
                  value={pCategory}
                  onChange={(e) =>
                    setPCategory(e.target.value as CategorySlug)
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  min={99}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="2499"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  MRP / Strikethrough (₹)
                </label>
                <input
                  type="number"
                  value={pCompare}
                  onChange={(e) => setPCompare(e.target.value)}
                  placeholder="2999"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Sizes (comma separated)
                </label>
                <input
                  type="text"
                  value={pSizes}
                  onChange={(e) => setPSizes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Product Photo (Pick Preset or Paste URL)
              </label>
              <input
                type="text"
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-xs mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPImage(preset.url)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer ${
                      pImage === preset.url
                        ? "bg-[#2C8A83] text-white border-[#2C8A83]"
                        : "bg-[#FDFBF7] border-[#E7DDD1] text-[#5C534C]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Fabric / Material
              </label>
              <input
                type="text"
                value={pFabric}
                onChange={(e) => setPFabric(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Tell moms why they'll love this piece..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={addingProduct}
              className="w-full py-3 rounded-full bg-[#ED7B62] hover:bg-[#DC674D] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              {addingProduct ? "Publishing..." : "Publish Product to Live Store"}
            </button>
          </form>

          {/* Existing Products List */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EFE4D6] p-5 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1F4A47]">
              Live Store Catalog ({data.products.length})
            </h2>
            <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {data.products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-2.5 rounded-2xl border border-[#F2E9DE] bg-[#FDFBF7]"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#233230] truncate">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-[#66594F]">
                      {p.category} · <strong>{formatINR(p.price)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStock(p)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                      p.inStock
                        ? "bg-[#DDF4EE] text-[#17645F]"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.inStock ? "In Stock" : "Out of Stock"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p)}
                    aria-label={`Delete ${p.name}`}
                    className="p-1.5 rounded-full text-[#73665C] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMERS & OWNER ALERTS */}
      {activeTab === "customers" && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1F4A47]">
              Registered Accounts ({data.users.length})
            </h2>
            <div className="space-y-2.5">
              {data.users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#FDFBF7] border border-[#F2E9DE]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#233230]">{u.name}</p>
                    <p className="text-xs text-[#66594F]">
                      {u.email} {u.phone ? `· +91 ${u.phone}` : ""}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#ECE9FC] text-[#5146B5]">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1F4A47] flex items-center gap-2">
              <BellRing className="w-5 h-5 text-[#ED7B62]" /> Recent Owner
              Payment Alerts ({data.alerts.length})
            </h2>
            {data.alerts.length === 0 ? (
              <p className="text-xs text-[#66594F]">
                No payment alerts yet. Every new order logs an instant alert
                here.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto">
                {data.alerts.map((al) => (
                  <div
                    key={al.id}
                    className="p-3.5 rounded-2xl bg-[#FFF9F2] border border-[#F5E4D0] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-[#1F4A47]">
                      <span>Order #{al.orderId}</span>
                      <span className="text-[10px] text-[#73665C]">
                        {new Date(al.timestamp).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-[11px] text-[#5C534C]">
                      {al.summary}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
