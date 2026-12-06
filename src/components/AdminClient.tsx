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
import { BackButton } from "./BackButton";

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

  // Admin Login Form
  const [loginEmail, setLoginEmail] = useState("admin@aarohakids.in");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard Layout & Data
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Search & Filter states
  const [orderFilter, setOrderFilter] = useState<
    "all" | "pending" | "paid" | "delivered"
  >("all");
  const [productQuery, setProductQuery] = useState("");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceVal, setEditingPriceVal] = useState("");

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
        showToast(`Published "${pName}" to your live store!`);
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
      showToast(
        `${p.name} marked ${!p.inStock ? "In Stock" : "Out of Stock"}`
      );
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
      showToast(`Updated price for "${p.name}" to ${formatINR(num)}`);
      setEditingPriceId(null);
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
              <p className="font-bold">Default Owner Login:</p>
              <p>Email: admin@aarohakids.in</p>
              <p>Password: Aaroha@2026</p>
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
      label: "All Products",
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
    <div className="flex flex-col h-full">
      {/* Sidebar Top Brand & DB Status */}
      <div className="p-5 border-b border-[#EFE4D6] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2C8A83] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-[#1F4A47] leading-none">
                Aaroha Admin
              </p>
              <p className="text-[10px] text-[#66594F] mt-0.5">
                Business Control
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-full hover:bg-[#F4EBE0]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live MongoDB Status Indicator */}
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold ${
            data?.database?.mode === "mongodb"
              ? "bg-[#DDF4EE] text-[#17645F]"
              : "bg-[#FFF4D6] text-[#9A6B00]"
          }`}
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {data?.database?.mode === "mongodb"
              ? `MongoDB: ${data.database.dbName}`
              : "Local Store (Add MONGODB_URI)"}
          </span>
        </div>
      </div>

      {/* Left Sidebar Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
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
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#2C8A83] text-white shadow-sm"
                  : "text-[#4A433D] hover:bg-[#F5EFE6]"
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
                      ? "bg-white/25 text-white"
                      : "bg-[#F4ECE2] text-[#233230]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Quick Actions */}
      <div className="p-3 border-t border-[#EFE4D6] space-y-1.5">
        <Link
          href="/"
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#1F6E6A] hover:bg-[#EFFAF8] transition"
        >
          <Store className="w-4 h-4" /> View Live Store
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF7F2]">
      <div className="max-w-[1440px] mx-auto flex items-stretch">
        {/* Desktop Persistent Left Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#EFE4D6] min-h-[calc(100vh-80px)] sticky top-20 self-start">
          {SidebarContent}
        </aside>

        {/* Mobile Slide-Out Left Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-[85] lg:hidden">
            <div
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] h-[100dvh] bg-white shadow-2xl">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace Panel */}
        <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3 bg-white rounded-2xl border border-[#EFE4D6] px-4 py-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-1 rounded-xl bg-[#EFFAF8] text-[#1F6E6A]"
                aria-label="Open admin menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1F4A47] leading-tight">
                  {navItems.find((n) => n.id === activeSection)?.label}
                </h1>
                <p className="text-[11px] text-[#66594F] hidden sm:block">
                  Signed in as {user.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSection("add-product")}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ED7B62] hover:bg-[#DC674D] text-white text-xs font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Add Product
              </button>
              <button
                type="button"
                onClick={loadDashboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FDFBF7] border border-[#E7DDD1] hover:border-[#2C8A83] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: OVERVIEW */}
          {activeSection === "overview" && data && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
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
                    <p className="text-xl sm:text-3xl font-bold text-[#233230]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* MongoDB Setup Helper Notice if not yet connected */}
              {data.database?.mode !== "mongodb" && (
                <div className="bg-[#FFF8E6] border border-[#F5DFAA] rounded-2xl p-4 text-xs text-[#7A5900] flex items-start gap-3">
                  <Database className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      Running in Local Fallback Mode — Connect MongoDB Atlas for
                      Permanent Cloud Storage
                    </p>
                    <p className="mt-0.5">
                      Add <code className="font-mono font-bold">MONGODB_URI</code>{" "}
                      in Netlify Environment Variables (and redeploy) so all
                      registered users, products, orders &amp; alerts persist in
                      MongoDB Atlas.
                    </p>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSection("add-product")}
                  className="p-4 rounded-2xl bg-[#EFFAF8] border border-[#C7EAE6] text-left hover:shadow-sm transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#1F6E6A]">
                    + Add a New Product
                  </p>
                  <p className="text-xs text-[#5C534C] mt-0.5">
                    Publish directly to MongoDB &amp; your live store
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("orders")}
                  className="p-4 rounded-2xl bg-[#FFF6EC] border border-[#F5DFC9] text-left hover:shadow-sm transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#D4623F]">
                    Confirm Payments &amp; Ship
                  </p>
                  <p className="text-xs text-[#5C534C] mt-0.5">
                    Verify NEFT UTRs, COD orders &amp; update tracking
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection("alerts")}
                  className="p-4 rounded-2xl bg-[#F6F3FE] border border-[#E2DCFB] text-left hover:shadow-sm transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#5146B5]">
                    View Owner Payment Alerts
                  </p>
                  <p className="text-xs text-[#5C534C] mt-0.5">
                    See all incoming order &amp; payment notifications
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* SECTION 2: ORDERS & PAYMENT CONFIRMATION */}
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
                    { id: "paid", label: "Paid & Confirmed" },
                    { id: "delivered", label: "Delivered" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      orderFilter === f.id
                        ? "bg-[#2C8A83] text-white"
                        : "bg-white border border-[#EFE4D6] text-[#5C534C]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#EFE4D6] p-10 text-center text-sm text-[#66594F]">
                  No orders in this filter yet.
                </div>
              ) : (
                filteredOrders.map((order) => (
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
                          `Hi ${order.shippingAddress.fullName}! Your Aaroha Order #${order.id} status is now: ${order.status}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#E8FAF0] text-[#177A43] text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SECTION 3: ADD NEW PRODUCT */}
          {activeSection === "add-product" && (
            <form
              onSubmit={handleAddProduct}
              className="max-w-2xl bg-white rounded-3xl border border-[#EFE4D6] p-6 sm:p-7 space-y-4 shadow-2xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Organic Cotton Bunny Blanket"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Short Subtitle
                  </label>
                  <input
                    type="text"
                    value={pSubtitle}
                    onChange={(e) => setPSubtitle(e.target.value)}
                    placeholder="e.g. Soft Pastel Knit for Newborns"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) =>
                      setPCategory(e.target.value as CategorySlug)
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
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
                    Selling Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={99}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="2499"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    MRP / Strikethrough (₹)
                  </label>
                  <input
                    type="number"
                    value={pCompare}
                    onChange={(e) => setPCompare(e.target.value)}
                    placeholder="2999"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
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
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Product Photo (Pick Preset or Paste URL)
                  </label>
                  <input
                    type="text"
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-xs mb-2"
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

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Fabric / Material
                  </label>
                  <input
                    type="text"
                    value={pFabric}
                    onChange={(e) => setPFabric(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Tell moms why they'll love this piece..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E7DDD1] bg-[#FDFBF7] text-base sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingProduct}
                className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#ED7B62] hover:bg-[#DC674D] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                {addingProduct
                  ? "Publishing..."
                  : "Publish Product to Live Store"}
              </button>
            </form>
          )}

          {/* SECTION 4: ALL PRODUCTS */}
          {activeSection === "products" && data && (
            <div className="bg-white rounded-3xl border border-[#EFE4D6] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#73665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-9 pr-4 py-2 rounded-full border border-[#E7DDD1] bg-[#FDFBF7] text-xs sm:text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection("add-product")}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#ED7B62] text-white text-xs font-bold cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Add Product
                </button>
              </div>

              <div className="space-y-2.5">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 rounded-2xl border border-[#F2E9DE] bg-[#FDFBF7]"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#233230] truncate">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-[#66594F] capitalize">
                        {p.category}
                      </p>
                    </div>

                    {/* Inline Price Edit */}
                    {editingPriceId === p.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={editingPriceVal}
                          onChange={(e) => setEditingPriceVal(e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg border border-[#2C8A83] text-xs font-bold bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrice(p)}
                          className="px-2.5 py-1 rounded-lg bg-[#2C8A83] text-white text-[10px] font-bold cursor-pointer"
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
                        className="text-xs sm:text-sm font-bold text-[#1F6E6A] hover:underline cursor-pointer"
                      >
                        {formatINR(p.price)}
                      </button>
                    )}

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
          )}

          {/* SECTION 5: CUSTOMERS */}
          {activeSection === "customers" && data && (
            <div className="bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-3">
              <div className="space-y-2.5">
                {data.users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#F2E9DE]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#233230]">
                        {u.name}
                      </p>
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
          )}

          {/* SECTION 6: OWNER ALERTS */}
          {activeSection === "alerts" && data && (
            <div className="bg-white rounded-3xl border border-[#EFE4D6] p-6 space-y-3">
              {data.alerts.length === 0 ? (
                <p className="text-sm text-[#66594F] py-6 text-center">
                  No payment alerts yet. Every new order logs an instant alert
                  here.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.alerts.map((al) => (
                    <div
                      key={al.id}
                      className="p-4 rounded-2xl bg-[#FFF9F2] border border-[#F5E4D0] text-xs space-y-1"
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
          )}
        </div>
      </div>
    </div>
  );
}
