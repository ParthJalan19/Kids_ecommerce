"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  Database,
  ExternalLink,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, formatINR } from "@/lib/catalog";
import { CategorySlug, OrderRecord, Product } from "@/lib/types";

interface AdminOverviewData {
  database?: {
    mode: "mongodb" | "local_fallback";
    configured: boolean;
    dbName: string;
  };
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

type AdminSection =
  | "overview"
  | "orders"
  | "add-product"
  | "products"
  | "customers"
  | "alerts";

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
  const { user, authLoading, refreshUser, logout, showToast } = useStore();

  const [loginEmail, setLoginEmail] = useState("admin@aarohakids.in");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [orderFilter, setOrderFilter] = useState<
    "all" | "pending" | "paid" | "delivered"
  >("all");
  const [productQuery, setProductQuery] = useState("");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceVal, setEditingPriceVal] = useState("");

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
      if (res.ok) setData(await res.json());
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") loadDashboard();
  }, [user]);

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    if (orderFilter === "pending")
      return data.orders.filter((o) => o.paymentStatus !== "paid");
    if (orderFilter === "paid")
      return data.orders.filter((o) => o.paymentStatus === "paid");
    if (orderFilter === "delivered")
      return data.orders.filter((o) => o.status === "Delivered");
    return data.orders;
  }, [data, orderFilter]);

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    const q = productQuery.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [data, productQuery]);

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
        setLoginErr("This account does not have Admin access.");
      } else {
        await refreshUser();
        showToast("Signed in to Admin Console");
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
      showToast(`Payment confirmed for ${orderId}`);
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
      showToast(`Order ${orderId} → ${status}`);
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
        showToast(`Published "${pName}"`);
        setPName("");
        setPSubtitle("");
        setPPrice("");
        setPCompare("");
        setPDesc("");
        await loadDashboard();
        setActiveSection("products");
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
      showToast(`${p.name}: ${!p.inStock ? "In Stock" : "Out of Stock"}`);
      loadDashboard();
    }
  };

  const handleSavePrice = async (p: Product) => {
    const num = Number(editingPriceVal);
    if (!num || num < 50) return;
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, price: num }),
    });
    if (res.ok) {
      showToast(`Updated price to ${formatINR(num)}`);
      setEditingPriceId(null);
      loadDashboard();
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(p.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(`Removed "${p.name}"`);
      loadDashboard();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Admin Console...
      </div>
    );
  }

  // CLEAN DEDICATED ADMIN LOGIN SCREEN
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 text-white px-6 py-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                AAROHA Admin Console
              </h1>
              <p className="text-xs text-slate-400">
                Authorized business owner sign-in only
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
              />
            </div>

            {loginErr && (
              <p className="text-xs text-red-700 font-medium bg-red-50 border border-red-200 p-2.5 rounded-lg">
                {loginErr}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>

            <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
              <p className="font-semibold text-slate-800">Default Owner Login:</p>
              <p>Email: admin@aarohakids.in</p>
              <p>Password: Aaroha@2026</p>
            </div>

            <div className="text-center pt-1">
              <Link
                href="/"
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                ← Return to Storefront
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "orders",
      label: "Orders & Payments",
      icon: Package,
      badge: data?.stats.pendingPayments || undefined,
    },
    { id: "add-product", label: "Add Product", icon: PlusCircle },
    {
      id: "products",
      label: "Products",
      icon: ShoppingBag,
      badge: data?.stats.totalProducts,
    },
    {
      id: "customers",
      label: "Customers",
      icon: Users,
      badge: data?.stats.totalCustomers || undefined,
    },
    {
      id: "alerts",
      label: "Owner Alerts",
      icon: BellRing,
      badge: data?.alerts.length || undefined,
    },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100">
      {/* Sidebar Brand Header */}
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide text-white leading-none">
              AAROHA ADMIN
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Business Control Panel
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Live DB Pill */}
      <div className="px-4 pt-4">
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-medium border ${
            data?.database?.mode === "mongodb"
              ? "bg-emerald-950/60 border-emerald-700/60 text-emerald-300"
              : "bg-amber-950/50 border-amber-700/50 text-amber-300"
          }`}
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {data?.database?.mode === "mongodb"
              ? `MongoDB: ${data.database.dbName}`
              : "Local Fallback Mode"}
          </span>
        </div>
      </div>

      {/* Sidebar Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                active
                  ? "bg-emerald-500 text-slate-950 font-semibold"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    active
                      ? "bg-slate-950/20 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link
          href="/"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
        >
          <Store className="w-4 h-4" /> Open Live Store ↗
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-950/50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Persistent Dark Slate Left Sidebar (Desktop) */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {SidebarContent}
      </aside>

      {/* Slide-Out Left Sidebar (Mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] h-[100dvh] shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Clean Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              {navItems.find((n) => n.id === activeSection)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSection("add-product")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add Product
            </button>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full space-y-6">
          {/* 1. OVERVIEW */}
          {activeSection === "overview" && data && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Revenue",
                    value: formatINR(data.stats.totalRevenue),
                    icon: IndianRupee,
                    accent: "text-emerald-600 bg-emerald-50",
                  },
                  {
                    label: "Total Orders",
                    value: String(data.stats.totalOrders),
                    icon: Package,
                    accent: "text-blue-600 bg-blue-50",
                  },
                  {
                    label: "Pending Payments",
                    value: String(data.stats.pendingPayments),
                    icon: BellRing,
                    accent: "text-amber-600 bg-amber-50",
                  },
                  {
                    label: "Catalog Products",
                    value: String(data.stats.totalProducts),
                    icon: ShoppingBag,
                    accent: "text-violet-600 bg-violet-50",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">
                        {kpi.label}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.accent}`}
                      >
                        <kpi.icon className="w-4 h-4" />
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveSection("orders")}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-slate-900">
                    Confirm Payments &amp; Ship
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verify UTRs, mark COD paid &amp; update delivery status
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("add-product")}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-slate-900">
                    + Add New Product
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Publish new inventory directly to MongoDB
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("customers")}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-slate-900">
                    Registered Customers ({data.stats.totalCustomers})
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    View customer accounts &amp; payment alerts
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* 2. ORDERS & PAYMENTS */}
          {activeSection === "orders" && data && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: `All (${data.orders.length})` },
                    {
                      id: "pending",
                      label: `Pending Payment (${data.stats.pendingPayments})`,
                    },
                    { id: "paid", label: "Paid" },
                    { id: "delivered", label: "Delivered" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      orderFilter === f.id
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No orders match this filter.
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {order.id}
                          </span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-md font-semibold ${
                              order.paymentStatus === "paid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {order.paymentStatus === "paid"
                              ? "Paid"
                              : order.paymentStatus === "cod_confirmed"
                              ? "COD Unpaid"
                              : "Pending UTR"}
                          </span>
                          <span className="text-[11px] uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                            {order.paymentMethod.replace("_", " ")} ·{" "}
                            {order.paymentReference}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          <strong>{order.shippingAddress.fullName}</strong> (+91{" "}
                          {order.shippingAddress.phone}) ·{" "}
                          {order.shippingAddress.city},{" "}
                          {order.shippingAddress.state} —{" "}
                          {order.shippingAddress.pincode}
                        </p>
                      </div>

                      <div className="text-left md:text-right">
                        <p className="text-lg font-bold text-slate-900">
                          {formatINR(order.total)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {order.items.length} item(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.paymentStatus !== "paid" && (
                        <button
                          type="button"
                          onClick={() => handleConfirmPayment(order.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirm Payment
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
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <Link
                        href={`/order/${order.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Invoice <ExternalLink className="w-3 h-3" />
                      </Link>

                      <a
                        href={`https://wa.me/91${order.shippingAddress.phone}?text=${encodeURIComponent(
                          `Hi ${order.shippingAddress.fullName}, your Aaroha Order #${order.id} status is: ${order.status}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. ADD PRODUCT */}
          {activeSection === "add-product" && (
            <form
              onSubmit={handleAddProduct}
              className="max-w-2xl bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Organic Cotton Bunny Blanket"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={pSubtitle}
                    onChange={(e) => setPSubtitle(e.target.value)}
                    placeholder="Short product tagline"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) =>
                      setPCategory(e.target.value as CategorySlug)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={99}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="2499"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    MRP (₹ Optional)
                  </label>
                  <input
                    type="number"
                    value={pCompare}
                    onChange={(e) => setPCompare(e.target.value)}
                    placeholder="2999"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={pSizes}
                    onChange={(e) => setPSizes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Image URL (or select preset)
                  </label>
                  <input
                    type="text"
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs mb-2"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPImage(preset.url)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                          pImage === preset.url
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Material / Fabric
                  </label>
                  <input
                    type="text"
                    value={pFabric}
                    onChange={(e) => setPFabric(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Product details..."
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingProduct}
                className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                {addingProduct ? "Saving..." : "Save & Publish Product"}
              </button>
            </form>
          )}

          {/* 4. ALL PRODUCTS */}
          {activeSection === "products" && data && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Filter products..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection("add-product")}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Add Product
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 py-3 hover:bg-slate-50/80"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500 capitalize">
                        {p.category} · {p.sku}
                      </p>
                    </div>

                    {editingPriceId === p.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={editingPriceVal}
                          onChange={(e) => setEditingPriceVal(e.target.value)}
                          className="w-20 px-2 py-1 rounded border border-slate-400 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrice(p)}
                          className="px-2 py-1 rounded bg-slate-900 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(p.id);
                          setEditingPriceVal(String(p.price));
                        }}
                        title="Click to edit price"
                        className="text-sm font-semibold text-slate-900 hover:underline cursor-pointer"
                      >
                        {formatINR(p.price)}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleStock(p)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                        p.inStock
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {p.inStock ? "In Stock" : "Out of Stock"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      aria-label={`Delete ${p.name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS */}
          {activeSection === "customers" && data && (
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
              {data.users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {u.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {u.email} {u.phone ? `· +91 ${u.phone}` : ""}
                    </p>
                  </div>
                  <span className="text-[11px] uppercase font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* 6. OWNER ALERTS */}
          {activeSection === "alerts" && data && (
            <div className="space-y-3">
              {data.alerts.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No payment alerts logged yet.
                </div>
              ) : (
                data.alerts.map((al) => (
                  <div
                    key={al.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>Order #{al.orderId}</span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(al.timestamp).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-600 bg-slate-50 p-3 rounded-lg">
                      {al.summary}
                    </pre>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
