import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CreditCard,
  Download,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Users,
  Warehouse,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type {
  Article,
  OrderRecord,
  Product,
  ReservationRecord,
  ReviewRecord,
  SiteContent,
  SubscriptionRecord,
  UserProfile,
} from '../types';

type SectionKey =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'bookings'
  | 'customers'
  | 'reviews'
  | 'journal'
  | 'promotions'
  | 'payments'
  | 'subscriptions'
  | 'messages'
  | 'cms';

interface AdminPayload {
  metrics: {
    totalSalesEtb: number;
    todayRevenueEtb: number;
    monthlyRevenueEtb: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalCustomers: number;
    pendingBookings: number;
    approvedBookings: number;
    lowStockCount: number;
    activeSubscriptions: number;
    unreadMessages: number;
  };
  revenueTrend: Array<{ date: string; revenue: number; orders: number }>;
  lowStockProducts: Product[];
  products: Product[];
  orders: OrderRecord[];
  bookings: ReservationRecord[];
  customers: UserProfile[];
  reviews: ReviewRecord[];
  articles: Article[];
  coupons: Array<{
    id: number;
    code: string;
    description: string;
    discountType: string;
    discountValue: number;
    minOrderEtb: number;
    maxUses: number;
    usedCount: number;
    isActive: boolean;
  }>;
  subscriptions: SubscriptionRecord[];
  messages: Array<{
    id: number;
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  transactions: Array<{
    id: number;
    orderId: number;
    provider: string;
    providerRef: string;
    amountEtb: number;
    status: string;
    createdAt: string;
  }>;
  stockMovements: Array<{
    id: number;
    productId: number;
    delta: number;
    reason: string;
    actorUid: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorEmail: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
  }>;
  siteContent: SiteContent;
}

const SIDEBAR_ITEMS: Array<{ key: SectionKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { key: 'products', label: 'Products & Catalog', icon: Package },
  { key: 'inventory', label: 'Inventory & Stock', icon: Warehouse },
  { key: 'orders', label: 'Orders & Delivery', icon: ShoppingCart },
  { key: 'bookings', label: 'Bookings & Ceremonies', icon: Calendar },
  { key: 'customers', label: 'Customers & Staff', icon: Users },
  { key: 'reviews', label: 'Reviews Moderation', icon: Star },
  { key: 'journal', label: 'Journal & Blog', icon: BookOpen },
  { key: 'promotions', label: 'Promotions & Coupons', icon: Tag },
  { key: 'payments', label: 'Payments & Audit', icon: CreditCard },
  { key: 'subscriptions', label: 'Subscriptions', icon: RefreshCw },
  { key: 'messages', label: 'Customer Messages', icon: MessageSquare },
  { key: 'cms', label: 'Website Content & Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    adminProfile,
    isAdminAuthenticated,
    adminAuthLoading,
    logoutAdmin,
    isAuthenticated,
    profile: customerProfile,
    refreshSettings,
    notify,
  } = useApp();
  const [section, setSection] = useState<SectionKey>('overview');
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // New Product form
  const [newProd, setNewProd] = useState({
    name: '',
    categorySlug: 'yirgacheffe',
    region: 'Yirgacheffe',
    roastLevel: 'Light-Medium',
    processingMethod: 'Washed',
    flavorNotes: '',
    description: '',
    basePriceEtb: 1450,
    stockQuantity: 25,
    isFeatured: false,
  });

  // New Article form
  const [newArt, setNewArt] = useState({
    title: '',
    category: 'Ethiopian Coffee Culture',
    author: 'Habesha Editorial',
    excerpt: '',
    content: '',
    readingMinutes: 5,
  });

  // New Coupon form
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent' as 'percent' | 'fixed',
    discountValue: 10,
    minOrderEtb: 2000,
    maxUses: 100,
  });

  // Editable CMS content
  const [cmsDraft, setCmsDraft] = useState<SiteContent | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<AdminPayload>('/api/admin/overview');
      setData(res);
      setCmsDraft(res.siteContent);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated && adminProfile) {
      loadOverview();
    } else if (!adminAuthLoading) {
      setLoading(false);
    }
  }, [isAdminAuthenticated, adminProfile, adminAuthLoading]);

  if (adminAuthLoading) {
    return <div className="p-20 text-center text-sm">Verifying Admin Portal session...</div>;
  }

  if (!isAdminAuthenticated || !adminProfile) {
    if (isAuthenticated && customerProfile) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#21170F] p-6 text-[#F4EFE5]">
          <div className="w-full max-w-md border border-[#D7B98A]/30 bg-[#2D1F15] p-8 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
              Separate Admin Portal
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold">
              Customer Accounts Cannot Access Admin
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#E3D8C7]">
              You are currently signed in with your Customer account ({customerProfile.email}).
              Customer accounts are strictly separated from the Operations Dashboard.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                to="/account"
                className="w-full bg-[#D7B98A] px-6 py-2.5 text-xs font-semibold text-[#21170F] hover:bg-[#E5CBA1]"
              >
                Go to My Customer Account
              </Link>
              <Link
                to="/admin/login"
                className="w-full border border-[#D7B98A]/50 px-6 py-2.5 text-xs font-medium text-[#F4EFE5] hover:border-[#D7B98A]"
              >
                Sign In with Admin Credentials
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <Navigate to="/admin/login" replace />;
  }

  const role = adminProfile.role;
  const canManageCatalog = ['owner', 'manager'].includes(role);
  const isOwner = role === 'owner';

  const exportOrdersCsv = () => {
    if (!data) return;
    const header = 'Reference,Customer,Email,Phone,Method,PaymentStatus,OrderStatus,TotalETB,CreatedAt';
    const rows = data.orders.map((o) =>
      [
        o.referenceNumber,
        `"${o.customerName.replace(/"/g, '""')}"`,
        o.customerEmail,
        o.customerPhone,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.totalEtb,
        o.createdAt,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habesha-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(newProd),
      });
      notify('Product added to catalog.', 'success');
      setNewProd({ ...newProd, name: '', flavorNotes: '', description: '' });
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to add product.', 'error');
    }
  };

  const handleQuickStockAdjust = async (product: Product, nextStock: number, reason: string) => {
    try {
      await apiFetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stockQuantity: Math.max(0, nextStock), stockReason: reason }),
      });
      notify(`Updated stock for ${product.name}.`, 'success');
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Stock update failed.', 'error');
    }
  };

  const handleOrderUpdate = async (
    id: number,
    payload: { orderStatus?: string; paymentStatus?: string; assignedDriver?: string }
  ) => {
    try {
      await apiFetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      notify('Order updated.', 'success');
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Order update failed.', 'error');
    }
  };

  const handleBookingStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Reservation marked ${status}.`, 'success');
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Booking update failed.', 'error');
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/articles', {
        method: 'POST',
        body: JSON.stringify(newArt),
      });
      notify('Article published to Journal.', 'success');
      setNewArt({ ...newArt, title: '', excerpt: '', content: '' });
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to publish article.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(newCoupon),
      });
      notify('Promotion code created.', 'success');
      setNewCoupon({ ...newCoupon, code: '', description: '' });
      await loadOverview();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Could not create coupon.', 'error');
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmsDraft) return;
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ content: cmsDraft }),
      });
      await refreshSettings();
      notify('Website content updated live.', 'success');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Could not save settings.', 'error');
    }
  };

  const filteredOrders = (data?.orders || []).filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.orderStatus === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.referenceNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="flex min-h-screen bg-[#F4EFE5] text-[#21170F]">
      {/* Dark Espresso Luxury Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#21170F] text-[#E3D8C7] lg:flex">
        <div>
          <div className="border-b border-[#D7B98A]/18 px-6 py-5">
            <Link to="/" className="font-serif text-lg font-semibold tracking-[0.1em] text-[#F4EFE5]">
              HABESHA HOUSE
            </Link>
            <p className="mt-1 text-[11px] uppercase tracking-[0.15em] text-[#D7B98A]">
              Operations · {role}
            </p>
          </div>

          <nav className="space-y-1 p-3">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSection(item.key)}
                  className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                    section === item.key
                      ? 'bg-[#3D281B] text-[#D7B98A]'
                      : 'text-[#E3D8C7]/80 hover:bg-[#2D1F15] hover:text-[#F4EFE5]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#D7B98A]/18 p-4">
          <button
            type="button"
            onClick={logoutAdmin}
            className="flex w-full items-center gap-2 border border-[#D7B98A]/35 px-3 py-2 text-xs font-medium text-[#F4EFE5] hover:border-[#D7B98A] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-[#D7B98A]" />
            Admin Sign Out
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-[#D7B98A] hover:text-[#F4EFE5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Website
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden">
        {/* Top Bar with Mobile Section Picker */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3D8C7] bg-[#FAF7F2] px-6 py-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#21170F]">
              {SIDEBAR_ITEMS.find((i) => i.key === section)?.label}
            </h1>
            <p className="text-xs text-[#593C29]">
              Admin Session: {adminProfile.email} ({role})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Switch dashboard module"
              value={section}
              onChange={(e) => setSection(e.target.value as SectionKey)}
              className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs lg:hidden"
            >
              {SIDEBAR_ITEMS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadOverview}
              className="border border-[#CFC0A8] px-3.5 py-2 text-xs font-medium hover:border-[#21170F] cursor-pointer"
            >
              Refresh Data
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="bg-[#21170F] px-3.5 py-2 text-xs font-medium text-[#F4EFE5] hover:bg-[#3D281B] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          {error && (
            <div className="mb-6 border border-[#8C2F1B] bg-[#FAF7F2] p-4 text-sm text-[#8C2F1B]">
              {error}
            </div>
          )}

          {loading || !data ? (
            <div className="h-64 animate-pulse bg-[#E3D8C7]/50" />
          ) : (
            <>
              {/* 1. OVERVIEW & ANALYTICS */}
              {section === 'overview' && (
                <div className="space-y-8">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: 'Total Sales', value: formatMoney(data.metrics.totalSalesEtb, 'ETB') },
                      { label: "Today's Revenue", value: formatMoney(data.metrics.todayRevenueEtb, 'ETB') },
                      { label: 'Monthly Revenue', value: formatMoney(data.metrics.monthlyRevenueEtb, 'ETB') },
                      {
                        label: 'Orders (Pending / Done)',
                        value: `${data.metrics.totalOrders} (${data.metrics.pendingOrders} / ${data.metrics.completedOrders})`,
                      },
                      { label: 'Registered Customers', value: String(data.metrics.totalCustomers) },
                      { label: 'Pending Bookings', value: String(data.metrics.pendingBookings) },
                      { label: 'Low-Stock Alerts', value: String(data.metrics.lowStockCount) },
                      { label: 'Active Subscriptions', value: String(data.metrics.activeSubscriptions) },
                    ].map((kpi) => (
                      <div key={kpi.label} className="border border-[#E3D8C7] bg-[#FAF7F2] p-5">
                        <p className="text-xs text-[#593C29]">{kpi.label}</p>
                        <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#21170F]">
                          {kpi.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 7-Day Revenue Chart */}
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-6 lg:col-span-8">
                      <h2 className="font-serif text-xl font-semibold">7-Day Sales Revenue (ETB)</h2>
                      <div className="mt-4 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={data.revenueTrend}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E3D8C7" />
                            <XAxis dataKey="date" stroke="#593C29" fontSize={12} />
                            <YAxis stroke="#593C29" fontSize={12} />
                            <Tooltip />
                            <Bar dataKey="revenue" fill="#3D281B" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-6 lg:col-span-4">
                      <h2 className="font-serif text-xl font-semibold">Low-Stock Products</h2>
                      {data.lowStockProducts.length === 0 ? (
                        <p className="mt-4 text-xs text-[#334536]">All harvests above reorder threshold.</p>
                      ) : (
                        <ul className="mt-4 divide-y divide-[#E3D8C7] text-xs">
                          {data.lowStockProducts.map((p) => (
                            <li key={p.id} className="flex items-center justify-between py-2.5">
                              <span className="truncate pr-2 font-medium">{p.name}</span>
                              <span className="font-mono font-semibold text-[#8C2F1B] tabular-nums">
                                {p.stockQuantity} left
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. PRODUCTS MANAGEMENT */}
              {section === 'products' && (
                <div className="space-y-8">
                  {canManageCatalog && (
                    <form
                      onSubmit={handleCreateProduct}
                      className="grid gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-6 md:grid-cols-3"
                    >
                      <h2 className="font-serif text-xl font-semibold md:col-span-3">
                        Add New Product to Catalog
                      </h2>
                      <input
                        required
                        placeholder="Product Name"
                        value={newProd.name}
                        onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      />
                      <select
                        value={newProd.categorySlug}
                        onChange={(e) => setNewProd({ ...newProd, categorySlug: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      >
                        <option value="yirgacheffe">Yirgacheffe</option>
                        <option value="sidama">Sidama</option>
                        <option value="guji">Guji</option>
                        <option value="harar">Harar</option>
                        <option value="limu">Limu</option>
                        <option value="ground-coffee">Ground Coffee</option>
                        <option value="jebena-finjal">Jebena & Finjal Sets</option>
                        <option value="equipment">Coffee Equipment</option>
                        <option value="gift-packages">Gift Packages</option>
                      </select>
                      <input
                        required
                        placeholder="Region (e.g. Yirgacheffe)"
                        value={newProd.region}
                        onChange={(e) => setNewProd({ ...newProd, region: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        required
                        min={100}
                        placeholder="Price (ETB)"
                        value={newProd.basePriceEtb}
                        onChange={(e) =>
                          setNewProd({ ...newProd, basePriceEtb: Number(e.target.value) })
                        }
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-xs"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="Initial Stock"
                        value={newProd.stockQuantity}
                        onChange={(e) =>
                          setNewProd({ ...newProd, stockQuantity: Number(e.target.value) })
                        }
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-xs"
                      />
                      <input
                        placeholder="Flavor Notes"
                        value={newProd.flavorNotes}
                        onChange={(e) => setNewProd({ ...newProd, flavorNotes: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      />
                      <textarea
                        rows={2}
                        placeholder="Product description"
                        value={newProd.description}
                        onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs md:col-span-2"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={newProd.isFeatured}
                            onChange={(e) =>
                              setNewProd({ ...newProd, isFeatured: e.target.checked })
                            }
                          />
                          Featured
                        </label>
                        <button
                          type="submit"
                          className="bg-[#21170F] px-5 py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                        >
                          Create Product
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5] text-[#593C29]">
                        <tr>
                          <th className="px-4 py-3">Product</th>
                          <th className="px-4 py-3">Region</th>
                          <th className="px-4 py-3">Price (ETB)</th>
                          <th className="px-4 py-3">Stock</th>
                          <th className="px-4 py-3">Status</th>
                          {canManageCatalog && <th className="px-4 py-3 text-right">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3D8C7]">
                        {data.products.map((p) => (
                          <tr key={p.id}>
                            <td className="px-4 py-3 font-medium">{p.name}</td>
                            <td className="px-4 py-3">{p.region}</td>
                            <td className="px-4 py-3 font-mono tabular-nums">
                              {p.basePriceEtb.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums">{p.stockQuantity}</td>
                            <td className="px-4 py-3">
                              {p.isPublished ? 'Published' : 'Draft'}
                              {p.isFeatured ? ' · Featured' : ''}
                            </td>
                            {canManageCatalog && (
                              <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await apiFetch(`/api/admin/products/${p.id}`, {
                                      method: 'PATCH',
                                      body: JSON.stringify({ isPublished: !p.isPublished }),
                                    });
                                    await loadOverview();
                                  }}
                                  className="border border-[#CFC0A8] px-2.5 py-1 hover:border-[#21170F] cursor-pointer"
                                >
                                  {p.isPublished ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await apiFetch(`/api/admin/products/${p.id}`, {
                                      method: 'DELETE',
                                    });
                                    notify('Product archived.', 'info');
                                    await loadOverview();
                                  }}
                                  className="text-[#8C2F1B] hover:underline cursor-pointer"
                                >
                                  <Trash2 className="inline h-3.5 w-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. INVENTORY & STOCK MOVEMENTS */}
              {section === 'inventory' && (
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2] lg:col-span-7">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5]">
                        <tr>
                          <th className="px-4 py-3">SKU / Harvest</th>
                          <th className="px-4 py-3">In Stock</th>
                          <th className="px-4 py-3">Quick Adjust</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3D8C7]">
                        {data.products.map((p) => (
                          <tr key={p.id}>
                            <td className="px-4 py-3">
                              <p className="font-medium">{p.name}</p>
                              <p className="text-[11px] text-[#593C29]">
                                Alert below {p.lowStockThreshold}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                              <span
                                className={
                                  p.stockQuantity <= p.lowStockThreshold
                                    ? 'text-[#8C2F1B]'
                                    : 'text-[#334536]'
                                }
                              >
                                {p.stockQuantity}
                              </span>
                            </td>
                            <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                disabled={!canManageCatalog}
                                onClick={() =>
                                  handleQuickStockAdjust(p, p.stockQuantity + 10, 'Fresh roast batch +10')
                                }
                                className="border border-[#CFC0A8] px-2.5 py-1 hover:border-[#21170F] disabled:opacity-40 cursor-pointer"
                              >
                                +10 Roast
                              </button>
                              <button
                                type="button"
                                disabled={!canManageCatalog}
                                onClick={() =>
                                  handleQuickStockAdjust(p, p.stockQuantity - 1, 'Manual audit -1')
                                }
                                className="border border-[#CFC0A8] px-2.5 py-1 hover:border-[#21170F] disabled:opacity-40 cursor-pointer"
                              >
                                -1
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-5 lg:col-span-5">
                    <h2 className="font-serif text-xl font-semibold">Recent Stock Movements</h2>
                    <ul className="mt-4 divide-y divide-[#E3D8C7] text-xs">
                      {data.stockMovements.slice(0, 15).map((m) => (
                        <li key={m.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <p className="font-medium">{m.reason}</p>
                            <p className="text-[11px] text-[#593C29]">
                              Product #{m.productId} · {new Date(m.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <span
                            className={`font-mono font-semibold tabular-nums ${
                              m.delta >= 0 ? 'text-[#334536]' : 'text-[#8C2F1B]'
                            }`}
                          >
                            {m.delta >= 0 ? `+${m.delta}` : m.delta}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* 4. ORDERS & DELIVERY MANAGEMENT */}
              {section === 'orders' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-3">
                      <input
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search reference or customer..."
                        className="border border-[#CFC0A8] bg-[#FAF7F2] px-3 py-2 text-xs"
                      />
                      <select
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value)}
                        className="border border-[#CFC0A8] bg-[#FAF7F2] px-3 py-2 text-xs"
                      >
                        <option value="all">All Statuses</option>
                        <option value="received">Received</option>
                        <option value="payment_pending">Payment Pending</option>
                        <option value="payment_confirmed">Payment Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready_for_delivery">Ready for Delivery</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={exportOrdersCsv}
                        className="inline-flex items-center gap-1.5 bg-[#21170F] px-4 py-2 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 border border-[#21170F] px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Print Summary
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5]">
                        <tr>
                          <th className="px-4 py-3">Reference</th>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Total (ETB)</th>
                          <th className="px-4 py-3">Payment Status</th>
                          <th className="px-4 py-3">Order Lifecycle</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3D8C7]">
                        {filteredOrders.map((o) => (
                          <tr key={o.id}>
                            <td className="px-4 py-3 font-mono font-semibold">{o.referenceNumber}</td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{o.customerName}</p>
                              <p className="text-[11px] text-[#593C29]">
                                {o.deliveryMethod} · {o.city}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums">
                              {o.totalEtb.toLocaleString()}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={o.paymentStatus}
                                onChange={(e) =>
                                  handleOrderUpdate(o.id, { paymentStatus: e.target.value })
                                }
                                className="border border-[#CFC0A8] bg-[#F4EFE5] px-2 py-1 text-xs"
                              >
                                <option value="pending">Pending</option>
                                <option value="awaiting_verification">Awaiting Verification</option>
                                <option value="verified">Verified</option>
                                <option value="failed">Failed</option>
                                <option value="refunded">Refunded</option>
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={o.orderStatus}
                                onChange={(e) =>
                                  handleOrderUpdate(o.id, { orderStatus: e.target.value })
                                }
                                className="border border-[#CFC0A8] bg-[#F4EFE5] px-2 py-1 text-xs"
                              >
                                <option value="received">Order Received</option>
                                <option value="payment_pending">Payment Pending</option>
                                <option value="payment_confirmed">Payment Confirmed</option>
                                <option value="preparing">Preparing Order</option>
                                <option value="ready_for_delivery">Ready for Delivery</option>
                                <option value="out_for_delivery">Out for Delivery</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. BOOKINGS & CEREMONIES */}
              {section === 'bookings' && (
                <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5]">
                      <tr>
                        <th className="px-4 py-3">Ref</th>
                        <th className="px-4 py-3">Guest</th>
                        <th className="px-4 py-3">Date & Time</th>
                        <th className="px-4 py-3">Type & Size</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3D8C7]">
                      {data.bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="px-4 py-3 font-mono">{b.referenceCode}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium">{b.customerName}</p>
                            <p className="text-[11px] text-[#593C29]">{b.customerPhone}</p>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {b.reservationDate} · {b.reservationTime}
                          </td>
                          <td className="px-4 py-3 capitalize">
                            {b.reservationType.replace('_', ' ')} ({b.guestCount})
                          </td>
                          <td className="px-4 py-3 font-mono uppercase">{b.status}</td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b.id, 'approved')}
                              className="bg-[#334536] px-2.5 py-1 text-[#F4EFE5] cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b.id, 'rejected')}
                              className="border border-[#8C2F1B] px-2.5 py-1 text-[#8C2F1B] cursor-pointer"
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 6. CUSTOMERS & STAFF RBAC */}
              {section === 'customers' && (
                <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5]">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Role (RBAC)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3D8C7]">
                      {data.customers.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3 font-medium">{u.fullName || '—'}</td>
                          <td className="px-4 py-3">{u.email}</td>
                          <td className="px-4 py-3">{u.phone || '—'}</td>
                          <td className="px-4 py-3">
                            {isOwner ? (
                              <select
                                value={u.role}
                                onChange={async (e) => {
                                  await apiFetch(`/api/admin/staff/${u.id}/role`, {
                                    method: 'PATCH',
                                    body: JSON.stringify({ role: e.target.value }),
                                  });
                                  notify(`Updated role for ${u.email}.`, 'success');
                                  await loadOverview();
                                }}
                                className="border border-[#CFC0A8] bg-[#F4EFE5] px-2 py-1 text-xs"
                              >
                                <option value="customer">Customer</option>
                                <option value="staff">Staff</option>
                                <option value="manager">Manager</option>
                                <option value="owner">Owner</option>
                              </select>
                            ) : (
                              <span className="font-mono uppercase">{u.role}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 7. REVIEWS MODERATION */}
              {section === 'reviews' && (
                <div className="space-y-3">
                  {data.reviews.length === 0 ? (
                    <p className="text-sm text-[#593C29]">No customer reviews submitted yet.</p>
                  ) : (
                    data.reviews.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-5 text-xs"
                      >
                        <div>
                          <p className="font-semibold">
                            {r.authorName} · {r.rating} ★{' '}
                            {r.isVerifiedPurchase ? '· Verified Purchase' : ''}
                          </p>
                          <p className="mt-1 text-sm text-[#3D281B]">{r.comment}</p>
                        </div>
                        <button
                          type="button"
                          disabled={!canManageCatalog}
                          onClick={async () => {
                            await apiFetch(`/api/admin/reviews/${r.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isApproved: !r.isApproved }),
                            });
                            await loadOverview();
                          }}
                          className={`px-3.5 py-1.5 font-semibold cursor-pointer ${
                            r.isApproved
                              ? 'border border-[#21170F] text-[#21170F]'
                              : 'bg-[#334536] text-[#F4EFE5]'
                          }`}
                        >
                          {r.isApproved ? 'Unpublish' : 'Approve Review'}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 8. JOURNAL CMS */}
              {section === 'journal' && (
                <div className="space-y-8">
                  {canManageCatalog && (
                    <form
                      onSubmit={handleCreateArticle}
                      className="space-y-3 border border-[#E3D8C7] bg-[#FAF7F2] p-6"
                    >
                      <h2 className="font-serif text-xl font-semibold">Publish New Journal Story</h2>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          required
                          placeholder="Article Headline"
                          value={newArt.title}
                          onChange={(e) => setNewArt({ ...newArt, title: e.target.value })}
                          className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs sm:col-span-2"
                        />
                        <select
                          value={newArt.category}
                          onChange={(e) => setNewArt({ ...newArt, category: e.target.value })}
                          className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                        >
                          <option>Ethiopian Coffee Culture</option>
                          <option>Coffee Origins</option>
                          <option>Coffee Preparation</option>
                          <option>Coffee Roasting</option>
                          <option>Coffee Education</option>
                        </select>
                      </div>
                      <input
                        required
                        placeholder="Short Excerpt"
                        value={newArt.excerpt}
                        onChange={(e) => setNewArt({ ...newArt, excerpt: e.target.value })}
                        className="w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      />
                      <textarea
                        required
                        rows={4}
                        placeholder="Full article body (separate paragraphs with a blank line)..."
                        value={newArt.content}
                        onChange={(e) => setNewArt({ ...newArt, content: e.target.value })}
                        className="w-full border border-[#CFC0A8] bg-[#F4EFE5] p-3 text-xs"
                      />
                      <button
                        type="submit"
                        className="bg-[#21170F] px-5 py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                      >
                        Publish Article
                      </button>
                    </form>
                  )}

                  <div className="space-y-3">
                    {data.articles.map((a) => (
                      <div
                        key={a.id}
                        className="flex flex-wrap items-center justify-between gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-sm">{a.title}</p>
                          <p className="text-[#593C29]">
                            {a.category} · {a.author} · {a.isPublished ? 'Published' : 'Draft'}
                          </p>
                        </div>
                        {canManageCatalog && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/api/admin/articles/${a.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ isPublished: !a.isPublished }),
                                });
                                await loadOverview();
                              }}
                              className="border border-[#CFC0A8] px-3 py-1 cursor-pointer"
                            >
                              {a.isPublished ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/api/admin/articles/${a.id}`, {
                                  method: 'DELETE',
                                });
                                await loadOverview();
                              }}
                              className="text-[#8C2F1B] px-2 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. PROMOTIONS & COUPONS */}
              {section === 'promotions' && (
                <div className="space-y-6">
                  {canManageCatalog && (
                    <form
                      onSubmit={handleCreateCoupon}
                      className="grid gap-3 border border-[#E3D8C7] bg-[#FAF7F2] p-6 sm:grid-cols-3"
                    >
                      <h2 className="font-serif text-xl font-semibold sm:col-span-3">
                        Create Discount Code
                      </h2>
                      <input
                        required
                        placeholder="CODE (e.g. HARVEST15)"
                        value={newCoupon.code}
                        onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-xs uppercase"
                      />
                      <select
                        value={newCoupon.discountType}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            discountType: e.target.value as 'percent' | 'fixed',
                          })
                        }
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs"
                      >
                        <option value="percent">Percentage (%)</option>
                        <option value="fixed">Fixed Amount (ETB)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min={1}
                        value={newCoupon.discountValue}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })
                        }
                        placeholder="Value"
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-xs"
                      />
                      <input
                        placeholder="Campaign Description"
                        value={newCoupon.description}
                        onChange={(e) =>
                          setNewCoupon({ ...newCoupon, description: e.target.value })
                        }
                        className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-xs sm:col-span-2"
                      />
                      <button
                        type="submit"
                        className="bg-[#21170F] px-5 py-2 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                      >
                        Save Coupon
                      </button>
                    </form>
                  )}

                  <div className="space-y-3">
                    {data.coupons.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-5 text-xs"
                      >
                        <div>
                          <p className="font-mono text-sm font-semibold">{c.code}</p>
                          <p className="text-[#593C29]">
                            {c.discountType === 'percent'
                              ? `${c.discountValue}% off`
                              : `${c.discountValue} ETB off`}{' '}
                            · Min {c.minOrderEtb.toLocaleString()} ETB · Used {c.usedCount}/
                            {c.maxUses}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!canManageCatalog}
                          onClick={async () => {
                            await apiFetch(`/api/admin/coupons/${c.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isActive: !c.isActive }),
                            });
                            await loadOverview();
                          }}
                          className="border border-[#21170F] px-3 py-1 cursor-pointer"
                        >
                          {c.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. PAYMENTS & AUDIT LOG */}
              {section === 'payments' && (
                <div className="grid gap-8 lg:grid-cols-2">
                  <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-5">
                    <h2 className="font-serif text-xl font-semibold">Payment Transactions</h2>
                    <ul className="mt-4 divide-y divide-[#E3D8C7] text-xs">
                      {data.transactions.map((t) => (
                        <li key={t.id} className="flex justify-between py-2.5">
                          <div>
                            <p className="font-mono font-semibold">{t.providerRef}</p>
                            <p className="text-[#593C29]">
                              {t.provider} · {t.status}
                            </p>
                          </div>
                          <span className="font-mono tabular-nums">
                            {t.amountEtb.toLocaleString()} ETB
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-5">
                    <h2 className="font-serif text-xl font-semibold">Security Audit Trail</h2>
                    <ul className="mt-4 divide-y divide-[#E3D8C7] text-xs">
                      {data.auditLogs.map((l) => (
                        <li key={l.id} className="py-2.5">
                          <p className="font-mono font-semibold">
                            {l.action} · {l.entityType} #{l.entityId}
                          </p>
                          <p className="text-[#593C29]">
                            {l.actorEmail} · {new Date(l.createdAt).toLocaleString()}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* 11. SUBSCRIPTIONS */}
              {section === 'subscriptions' && (
                <div className="overflow-x-auto border border-[#E3D8C7] bg-[#FAF7F2]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E3D8C7] bg-[#F4EFE5]">
                      <tr>
                        <th className="px-4 py-3">Coffee</th>
                        <th className="px-4 py-3">Cadence & Weight</th>
                        <th className="px-4 py-3">Address</th>
                        <th className="px-4 py-3">Next Dispatch</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3D8C7]">
                      {data.subscriptions.map((s) => (
                        <tr key={s.id}>
                          <td className="px-4 py-3 font-medium">{s.productName}</td>
                          <td className="px-4 py-3">
                            {s.cadence} · {s.weightLabel}
                          </td>
                          <td className="px-4 py-3">{s.deliveryAddress}</td>
                          <td className="px-4 py-3 font-mono">{s.nextDeliveryDate}</td>
                          <td className="px-4 py-3 font-mono uppercase">{s.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 12. CUSTOMER MESSAGES */}
              {section === 'messages' && (
                <div className="space-y-3">
                  {data.messages.map((m) => (
                    <div
                      key={m.id}
                      className="border border-[#E3D8C7] bg-[#FAF7F2] p-5 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-sm">{m.subject}</p>
                        <select
                          value={m.status}
                          onChange={async (e) => {
                            await apiFetch(`/api/admin/messages/${m.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadOverview();
                          }}
                          className="border border-[#CFC0A8] bg-[#F4EFE5] px-2 py-1 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="replied">Replied</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-[#593C29]">
                        {m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''}
                      </p>
                      <p className="text-sm text-[#21170F]">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 13. WEBSITE CONTENT CMS (OWNER ONLY) */}
              {section === 'cms' && cmsDraft && (
                <form
                  onSubmit={handleSaveCms}
                  className="max-w-3xl space-y-5 border border-[#E3D8C7] bg-[#FAF7F2] p-7"
                >
                  <h2 className="font-serif text-2xl font-semibold">
                    Live Website Content & Store Settings
                  </h2>
                  {!isOwner && (
                    <p className="text-xs text-[#8C2F1B]">
                      Only Owner accounts can modify global website content settings.
                    </p>
                  )}

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-medium">Homepage Hero Headline</label>
                      <input
                        value={cmsDraft.heroHeadline}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })
                        }
                        className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium">Homepage Supporting Text</label>
                      <input
                        value={cmsDraft.heroSubheadline}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })
                        }
                        className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium">Promotional Announcement Bar</label>
                      <input
                        value={cmsDraft.promoBanner}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, promoBanner: e.target.value })}
                        className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium">Brand Mission</label>
                      <textarea
                        rows={2}
                        value={cmsDraft.storyMission}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, storyMission: e.target.value })
                        }
                        className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] p-2.5 text-sm"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block font-medium">Flagship Address</label>
                        <input
                          value={cmsDraft.address}
                          onChange={(e) => setCmsDraft({ ...cmsDraft, address: e.target.value })}
                          className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block font-medium">Opening Hours</label>
                        <input
                          value={cmsDraft.openingHours}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, openingHours: e.target.value })
                          }
                          className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block font-medium">Delivery Fee (ETB)</label>
                        <input
                          type="number"
                          value={cmsDraft.deliveryFeeEtb}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, deliveryFeeEtb: Number(e.target.value) })
                          }
                          className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-sm"
                        />
                      </div>
                      <div>
                        <label className="block font-medium">Free Delivery Threshold (ETB)</label>
                        <input
                          type="number"
                          value={cmsDraft.freeDeliveryThresholdEtb}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              freeDeliveryThresholdEtb: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!isOwner}
                    className="bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5] disabled:opacity-40 cursor-pointer"
                  >
                    Publish Content Changes
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};
