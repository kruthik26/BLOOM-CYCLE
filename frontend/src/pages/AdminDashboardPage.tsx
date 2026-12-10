import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Box,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/products';
import { EVENT_CATEGORIES } from '../data/eventDesigns';
import { EventCategoryName, ProductCategory } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    token,
    products,
    eventDesigns,
    envStats,
    portfolio,
    addProduct,
    updateProduct,
    deleteProduct,
    addEventDesign,
    updateEventDesign,
    deleteEventDesign,
    addPortfolioProject,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'designs' | 'portfolio' | 'orders' | 'auth_logs' | 'api'
  >('overview');
  const [backendHealth, setBackendHealth] = useState<string>('Not checked yet');
  const [authLogs, setAuthLogs] = useState<
    Array<{
      _id: string;
      userName?: string;
      email: string;
      role?: string;
      eventType: string;
      ipAddress?: string;
      timestamp: string;
    }>
  >([]);
  const [customers, setCustomers] = useState<
    Array<{
      _id: string;
      name: string;
      email: string;
      role: string;
      lastLoginAt?: string;
      lastLogoutAt?: string;
      createdAt: string;
    }>
  >([]);
  const [logsError, setLogsError] = useState('');
  const [adminOrders, setAdminOrders] = useState<
    Array<{
      _id: string;
      status: string;
      totalInr: number;
      shippingName: string;
      shippingEmail: string;
      shippingPhone: string;
      shippingAddress: string;
      createdAt: string;
      items: Array<{ name: string; quantity: number; unitPriceInr: number; customization?: string }>;
    }>
  >([]);
  const [adminBookings, setAdminBookings] = useState<
    Array<{
      _id: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      eventCategory: string;
      designName?: string;
      eventDate: string;
      location: string;
      guestCount: number;
      budgetInr: number;
      status: string;
      customizationNotes?: string;
    }>
  >([]);

  const loadOrdersAndBookings = async () => {
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const [ordRes, bkRes] = await Promise.all([
        fetch('/api/admin/orders', { headers }),
        fetch('/api/admin/bookings', { headers }),
      ]);
      if (ordRes.ok) setAdminOrders(await ordRes.json());
      if (bkRes.ok) setAdminBookings(await bkRes.json());
    } catch {
      // Ignore when offline
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      loadOrdersAndBookings();
      loadOverview();
    }
  };

  const loadAuthLogsAndCustomers = async () => {
    setLogsError('');
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const [logsRes, custRes] = await Promise.all([
        fetch('/api/admin/auth-logs', { headers }),
        fetch('/api/admin/customers', { headers }),
      ]);
      if (!logsRes.ok || !custRes.ok) {
        setLogsError('Unable to load MongoDB auth logs. Ensure backend is running and you are signed in as ADMIN.');
        return;
      }
      setAuthLogs(await logsRes.json());
      setCustomers(await custRes.json());
    } catch {
      setLogsError('Backend server is unreachable. Start backend with MongoDB connected.');
    }
  };

  const handleDeleteCustomer = async (customerId: string, email: string) => {
    if (!window.confirm(`Delete customer account ${email}? This cannot be undone.`)) return;
    setLogsError('');
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/admin/customers/${customerId}`, {
        method: 'DELETE',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLogsError(data.error || 'Failed to delete user.');
        return;
      }
      await Promise.all([loadAuthLogsAndCustomers(), loadOverview()]);
    } catch {
      setLogsError('Backend server is unreachable.');
    }
  };

  // Forms
  const [liveOverview, setLiveOverview] = useState<{
    ordersCount: number;
    bookingsCount: number;
    usersCount: number;
    websiteVisits: number;
    totalSalesInr: number;
    estimatedCostInr: number;
    netProfitInr: number;
  } | null>(null);

  const loadOverview = async () => {
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch('/api/admin/overview', { headers });
      if (res.ok) setLiveOverview(await res.json());
    } catch {
      // Ignore offline
    }
  };

  const handleBookingStatusChange = async (bookingId: string, status: 'CONFIRMED' | 'REJECTED' | 'COMPLETED') => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(`/api/admin/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      loadOrdersAndBookings();
      loadOverview();
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN' && token) {
      const refreshAll = () => {
        loadOverview();
        loadOrdersAndBookings();
        loadAuthLogsAndCustomers();
      };
      refreshAll();
      const timer = setInterval(refreshAll, 30000);
      return () => clearInterval(timer);
    }
  }, [user?.role, token]);

  const [catalogMsg, setCatalogMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [prodSearch, setProdSearch] = useState('');
  const [designSearch, setDesignSearch] = useState('');

  const [newProd, setNewProd] = useState({
    name: '',
    category: PRODUCT_CATEGORIES[0] as ProductCategory,
    priceInr: 399,
    stockQuantity: 25,
    flowerType: 'Temple Marigold',
    imageUrl: '/images/floral-products.png',
    description: '',
  });

  const [newPortfolio, setNewPortfolio] = useState({
    title: '',
    eventType: 'Marriage' as EventCategoryName,
    location: '',
    description: '',
    flowersReused: '',
    wasteDivertedKg: 0,
    decorationDetails: '',
  });

  const [newDesign, setNewDesign] = useState({
    name: '',
    category: 'Marriage' as EventCategoryName,
    style: 'Traditional' as 'Traditional' | 'Modern' | 'Luxury' | 'Minimalist',
    colorTheme: 'Yellow & White',
    priceMinInr: 45000,
    priceMaxInr: 85000,
    imageUrl: '/images/wedding-mandap.png',
    eventDate: '',
    location: '',
    status: 'AVAILABLE' as 'AVAILABLE' | 'FEATURED' | 'ARCHIVED',
    description: '',
  });

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="rounded-3xl border border-forest/10 bg-white p-10 shadow-soft">
          <Lock className="mx-auto h-10 w-10 text-earth-dark" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-forest">
            Protected Admin Area
          </h1>
          <p className="mt-2 text-sm text-forest/70">
            This dashboard is strictly role-protected. Please sign in with an authorized
            administrator account.
          </p>
          <Link to="/auth" className="btn-primary mt-6">
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  const totalCollectedKg = envStats.reduce((s, r) => s + r.flowersCollectedKg, 0);
  const totalReusedKg = envStats.reduce((s, r) => s + r.flowersReusedKg, 0);

  const ADMIN_TABS: Array<{
    id: typeof activeTab;
    label: string;
    icon: typeof BarChart3;
  }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Box },
    { id: 'designs', label: 'Event Designs', icon: Calendar },
    { id: 'orders', label: 'Orders & Bookings', icon: ShoppingCart },
    { id: 'portfolio', label: 'Portfolio', icon: FolderPlus },
    { id: 'auth_logs', label: 'Auth Logs (MongoDB)', icon: ShieldCheck },
    { id: 'api', label: 'Backend & API Keys', icon: Lock },
  ];

  const activeTabIdx = ADMIN_TABS.findIndex((t) => t.id === activeTab);
  const slideTab = (delta: number) => {
    const nextIdx = (activeTabIdx + delta + ADMIN_TABS.length) % ADMIN_TABS.length;
    setActiveTab(ADMIN_TABS[nextIdx].id);
  };

  return (
    <div className="admin-dashboard-shell mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-forest/10 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
            Role-Protected Operations
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest">
            Bloom Cycle Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            loadOverview();
            loadOrdersAndBookings();
            loadAuthLogsAndCustomers();
          }}
          className="btn-secondary cursor-pointer py-2 px-4 text-xs"
        >
          Refresh Live Dashboard
        </button>
      </div>

      {/* Sliding Tabs with Pointer Arrows */}
      <div className="mt-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => slideTab(-1)}
          aria-label="Previous dashboard section"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-forest/15 bg-white text-forest shadow-soft transition hover:-translate-x-0.5 hover:bg-forest hover:text-cream"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-1 items-center gap-2 overflow-x-auto py-1">
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                  activeTab === t.id
                    ? 'bg-forest text-cream shadow-card'
                    : 'border border-forest/15 bg-white text-forest hover:border-magenta/40 hover:bg-forest/5'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => slideTab(1)}
          aria-label="Next dashboard section"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-forest/15 bg-white text-forest shadow-soft transition hover:translate-x-0.5 hover:bg-forest hover:text-cream"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Overview & Analytics */}
      {activeTab === 'overview' && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Website Views (Live)', value: (liveOverview?.websiteVisits ?? 0).toLocaleString('en-IN'), targetTab: 'auth_logs' as const },
              { label: 'Live Orders + Bookings', value: `${liveOverview?.ordersCount ?? adminOrders.length} / ${liveOverview?.bookingsCount ?? adminBookings.length}`, targetTab: 'orders' as const },
              { label: 'Registered Customers', value: liveOverview?.usersCount ?? customers.length, targetTab: 'auth_logs' as const },
              { label: 'Low-Stock Alerts (≤ 15 qty)', value: products.filter((p) => p.stockQuantity <= 15).length, targetTab: 'products' as const },
              { label: 'Total Revenue (Live)', value: `₹${(liveOverview?.totalSalesInr ?? 0).toLocaleString('en-IN')}`, targetTab: 'orders' as const },
              { label: 'Est. Operating Cost', value: `₹${(liveOverview?.estimatedCostInr ?? 0).toLocaleString('en-IN')}`, targetTab: 'orders' as const },
              {
                label: (liveOverview?.netProfitInr ?? 0) >= 0 ? 'Net Profit' : 'Net Loss',
                value: `₹${Math.abs(liveOverview?.netProfitInr ?? 0).toLocaleString('en-IN')}`,
                targetTab: 'orders' as const,
              },
              { label: 'Flowers Reused (1 Yr)', value: `${totalReusedKg.toLocaleString('en-IN')} kg`, targetTab: 'designs' as const },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => setActiveTab(card.targetTab)}
                className="group cursor-pointer rounded-2xl border border-forest/10 bg-white p-5 text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-magenta/40 hover:shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-forest/65">{card.label}</p>
                  <ChevronRight className="h-3.5 w-3.5 text-magenta/60 transition-transform group-hover:translate-x-0.5 group-hover:text-magenta" />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-forest">{card.value}</p>
              </button>
            ))}
          </div>

          {/* Visual Profit/Loss & Growth Graphs */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Profit & Loss Visual Bar Graph */}
            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-2xl font-semibold text-forest">
                Profit &amp; Loss Breakdown (Live)
              </h2>
              <p className="mt-1 text-xs text-forest/65">
                Revenue vs. Estimated Operating Cost vs. Net Profit
              </p>
              {(() => {
                const rev = liveOverview?.totalSalesInr ?? 0;
                const cost = liveOverview?.estimatedCostInr ?? 0;
                const profit = liveOverview?.netProfitInr ?? 0;
                const maxVal = Math.max(1, rev, cost, Math.abs(profit));
                const bars = [
                  { label: 'Total Revenue', val: rev, color: 'bg-plum', text: 'text-plum' },
                  { label: 'Operating Cost', val: cost, color: 'bg-coral', text: 'text-coral-dark' },
                  {
                    label: profit >= 0 ? 'Net Profit' : 'Net Loss',
                    val: Math.abs(profit),
                    color: profit >= 0 ? 'bg-leaf' : 'bg-rose-600',
                    text: profit >= 0 ? 'text-leaf-dark' : 'text-rose-700',
                  },
                ];
                return (
                  <div className="mt-6 grid grid-cols-3 items-end gap-6 border-b border-forest/15 pb-3 pt-4">
                    {bars.map((b) => {
                      const h = Math.max(12, Math.round((b.val / maxVal) * 140));
                      return (
                        <div key={b.label} className="flex flex-col items-center">
                          <span className={`mb-1.5 text-xs font-bold ${b.text}`}>
                            ₹{b.val.toLocaleString('en-IN')}
                          </span>
                          <div
                            className={`w-12 rounded-t-xl transition-all duration-700 sm:w-16 ${b.color}`}
                            style={{ height: `${h}px` }}
                          />
                          <span className="mt-2 text-center text-[11px] font-semibold text-forest/75">
                            {b.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Growth & Engagement Graph */}
            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h2 className="font-display text-2xl font-semibold text-forest">
                Live Store Activity (Real Data)
              </h2>
              <p className="mt-1 text-xs text-forest/65">
                Live views ({(liveOverview?.websiteVisits ?? 0).toLocaleString('en-IN')}) · Auth events ({authLogs.length}) · Real MongoDB counts only
              </p>
              {(() => {
                const series = [
                  { label: 'Views', val: liveOverview?.websiteVisits ?? 0 },
                  { label: 'Customers', val: liveOverview?.usersCount ?? customers.length },
                  { label: 'Orders', val: liveOverview?.ordersCount ?? adminOrders.length },
                  { label: 'Auth Logs', val: authLogs.length },
                ];
                const maxP = Math.max(1, ...series.map((s) => s.val));
                const w = 440;
                const h = 155;
                const px = 48;
                const py = 26;
                const pts = series.map((s, idx) => {
                  const x = px + (idx * (w - px * 2)) / (series.length - 1);
                  const y = h - py - (s.val / maxP) * (h - py * 2);
                  return { x, y, label: s.label, val: s.val };
                });
                return (
                  <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 w-full">
                    <polyline
                      fill="none"
                      stroke="#9E1F63"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                    />
                    {pts.map((p) => (
                      <g key={p.label}>
                        <circle cx={p.x} cy={p.y} r="5.5" fill="#F06449" stroke="#fff" strokeWidth="2" />
                        <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-plum text-[10px] font-bold">
                          {p.val.toLocaleString('en-IN')}
                        </text>
                        <text x={p.x} y={h - 5} textAnchor="middle" className="fill-plum/70 text-[10px] font-semibold">
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                );
              })()}
            </div>
          </div>

          <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <h2 className="font-display text-2xl font-semibold text-forest">
              Low-Stock Inventory Alerts
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {products
                .filter((p) => p.stockQuantity <= 15)
                .slice(0, 6)
                .map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-xl bg-blush/60 p-3">
                    <span className="font-semibold text-plum">{p.name}</span>
                    <span className="font-bold text-coral-dark">{p.stockQuantity} left</span>
                  </div>
                ))}
              {products.filter((p) => p.stockQuantity <= 15).length === 0 && (
                <p className="text-forest/65">All catalogue products are well stocked.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Product Management */}
      {activeTab === 'products' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCatalogMsg(null);
              try {
                await addProduct({
                  id: `BC-ADM-${Date.now().toString().slice(-4)}`,
                  slug: newProd.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  name: newProd.name,
                  category: newProd.category,
                  description: newProd.description || 'Added via Bloom Cycle Admin Dashboard.',
                  priceInr: newProd.priceInr,
                  stockQuantity: newProd.stockQuantity,
                  ingredients: ['Upcycled Flowers', 'Natural Botanicals'],
                  flowerType: newProd.flowerType,
                  environmentalBenefit: 'Crafted from rescued floral waste.',
                  rating: 5.0,
                  reviewCount: 0,
                  customizationOptions: ['Standard Eco Pack'],
                  imageUrl: newProd.imageUrl || '/images/floral-products.png',
                  isAvailable: newProd.stockQuantity > 0,
                  isSampleCatalog: false,
                });
                setCatalogMsg({ type: 'ok', text: `Product "${newProd.name}" saved to MongoDB.` });
                setNewProd({ ...newProd, name: '', description: '' });
              } catch (err) {
                setCatalogMsg({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to save product.',
                });
              }
            }}
            className="space-y-4 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft"
          >
            <h2 className="font-display text-2xl font-semibold text-forest">Add New Product</h2>
            {catalogMsg && (
              <p
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  catalogMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {catalogMsg.text}
              </p>
            )}
            <input
              required
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="input-luxury"
            />
            <select
              value={newProd.category}
              onChange={(e) =>
                setNewProd({ ...newProd, category: e.target.value as ProductCategory })
              }
              className="input-luxury"
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                placeholder="Price INR"
                value={newProd.priceInr}
                onChange={(e) => setNewProd({ ...newProd, priceInr: Number(e.target.value) })}
                className="input-luxury"
              />
              <input
                type="number"
                required
                placeholder="Stock"
                value={newProd.stockQuantity}
                onChange={(e) =>
                  setNewProd({ ...newProd, stockQuantity: Number(e.target.value) })
                }
                className="input-luxury"
              />
            </div>
            <input
              placeholder="Flower Type Used"
              value={newProd.flowerType}
              onChange={(e) => setNewProd({ ...newProd, flowerType: e.target.value })}
              className="input-luxury"
            />
            <input
              placeholder="Image URL (e.g. /images/floral-products.png)"
              value={newProd.imageUrl}
              onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
              className="input-luxury"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={newProd.description}
              onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
              className="input-luxury"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-forest">
                Catalogue Inventory ({products.length})
              </h2>
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-forest/45" />
                <input
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search all products..."
                  className="rounded-full border border-forest/15 bg-cream py-1 pl-8 pr-3 text-xs text-forest focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1 text-xs">
              {products
                .filter((p) => {
                  if (!prodSearch.trim()) return true;
                  const q = prodSearch.toLowerCase();
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.id.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q)
                  );
                })
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream p-3"
                  >
                    <div>
                      <span className="font-mono text-forest/60">{p.id}</span> ·{' '}
                      <span className="font-semibold text-forest">{p.name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-earth-dark">
                        ₹{p.priceInr} ({p.stockQuantity} qty)
                      </span>
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stockQuantity: p.stockQuantity + 10 })}
                        className="rounded-full border border-plum/20 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-plum hover:border-magenta"
                      >
                        +10 Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-full border border-coral/30 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-coral-dark hover:bg-blush"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Event Design Management */}
      {activeTab === 'designs' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCatalogMsg(null);
              try {
                await addEventDesign({
                  id: `EVT-ADM-${Date.now().toString().slice(-4)}`,
                  name: newDesign.name,
                  category: newDesign.category,
                  imageUrl: newDesign.imageUrl || '/images/wedding-mandap.png',
                  description:
                    newDesign.description || 'Custom design added via Admin Dashboard.',
                  flowerTypes: ['Temple Marigold', 'Mogra Jasmine'],
                  recycledMaterials: ['Reclaimed teak framing', 'Handspun cotton'],
                  colorTheme: newDesign.colorTheme,
                  style: newDesign.style,
                  venueType: 'Indoor / Outdoor',
                  eventSize: 'Medium',
                  priceMinInr: newDesign.priceMinInr,
                  priceMaxInr: newDesign.priceMaxInr,
                  customizationOptions: ['Custom floral palette'],
                  setupRequirements: '5-7 hours setup',
                  eventDate: newDesign.eventDate,
                  location: newDesign.location,
                  status: newDesign.status,
                  isIllustrativeConcept: false,
                });
                setCatalogMsg({ type: 'ok', text: `Event "${newDesign.name}" saved to MongoDB.` });
                setNewDesign({ ...newDesign, name: '', description: '', eventDate: '', location: '' });
              } catch (err) {
                setCatalogMsg({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Failed to save event design.',
                });
              }
            }}
            className="space-y-4 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft"
          >
            <h2 className="font-display text-2xl font-semibold text-forest">Add Event Design</h2>
            {catalogMsg && (
              <p
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  catalogMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {catalogMsg.text}
              </p>
            )}
            <input
              required
              placeholder="Design Name"
              value={newDesign.name}
              onChange={(e) => setNewDesign({ ...newDesign, name: e.target.value })}
              className="input-luxury"
            />
            <select
              value={newDesign.category}
              onChange={(e) =>
                setNewDesign({ ...newDesign, category: e.target.value as EventCategoryName })
              }
              className="input-luxury"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newDesign.style}
                onChange={(e) =>
                  setNewDesign({
                    ...newDesign,
                    style: e.target.value as typeof newDesign.style,
                  })
                }
                className="input-luxury"
              >
                <option value="Traditional">Traditional</option>
                <option value="Modern">Modern</option>
                <option value="Luxury">Luxury</option>
                <option value="Minimalist">Minimalist</option>
              </select>
              <select
                value={newDesign.status}
                onChange={(e) =>
                  setNewDesign({
                    ...newDesign,
                    status: e.target.value as typeof newDesign.status,
                  })
                }
                className="input-luxury"
              >
                <option value="AVAILABLE">Available</option>
                <option value="FEATURED">Featured</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={newDesign.priceMinInr}
                onChange={(e) =>
                  setNewDesign({ ...newDesign, priceMinInr: Number(e.target.value) })
                }
                className="input-luxury"
                placeholder="Min INR"
              />
              <input
                type="number"
                value={newDesign.priceMaxInr}
                onChange={(e) =>
                  setNewDesign({ ...newDesign, priceMaxInr: Number(e.target.value) })
                }
                className="input-luxury"
                placeholder="Max INR"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={newDesign.eventDate}
                onChange={(e) => setNewDesign({ ...newDesign, eventDate: e.target.value })}
                className="input-luxury"
                aria-label="Event Date"
              />
              <input
                placeholder="Location (e.g. Bengaluru)"
                value={newDesign.location}
                onChange={(e) => setNewDesign({ ...newDesign, location: e.target.value })}
                className="input-luxury"
              />
            </div>
            <input
              placeholder="Image URL (e.g. /images/wedding-mandap.png)"
              value={newDesign.imageUrl}
              onChange={(e) => setNewDesign({ ...newDesign, imageUrl: e.target.value })}
              className="input-luxury"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={newDesign.description}
              onChange={(e) => setNewDesign({ ...newDesign, description: e.target.value })}
              className="input-luxury"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Add Design
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-forest">
                Event Designs ({eventDesigns.length})
              </h2>
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-forest/45" />
                <input
                  value={designSearch}
                  onChange={(e) => setDesignSearch(e.target.value)}
                  placeholder="Search all designs..."
                  className="rounded-full border border-forest/15 bg-cream py-1 pl-8 pr-3 text-xs text-forest focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1 text-xs">
              {eventDesigns
                .filter((d) => {
                  if (!designSearch.trim()) return true;
                  const q = designSearch.toLowerCase();
                  return (
                    d.name.toLowerCase().includes(q) ||
                    d.id.toLowerCase().includes(q) ||
                    d.category.toLowerCase().includes(q)
                  );
                })
                .slice(0, 60)
                .map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream p-3"
                  >
                    <div>
                      <span className="font-mono text-forest/60">{d.id}</span> ·{' '}
                      <span className="font-semibold text-forest">{d.name}</span>
                      {d.location && <span className="ml-2 text-forest/65">({d.location})</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-earth-dark">{d.category}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateEventDesign(d.id, {
                            status: d.status === 'FEATURED' ? 'AVAILABLE' : 'FEATURED',
                          })
                        }
                        className="rounded-full border border-plum/20 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-plum hover:border-magenta"
                      >
                        {d.status === 'FEATURED' ? 'Featured' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEventDesign(d.id)}
                        className="rounded-full border border-coral/30 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-coral-dark hover:bg-blush"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Management */}
      {activeTab === 'portfolio' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addPortfolioProject({
                id: `PRJ-${Date.now().toString().slice(-4)}`,
                ...newPortfolio,
                afterImageUrl: '/images/wedding-mandap.png',
                isSamplePortfolio: false,
              });
              setNewPortfolio({
                ...newPortfolio,
                title: '',
                location: '',
                description: '',
                flowersReused: '',
                decorationDetails: '',
              });
            }}
            className="space-y-4 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft"
          >
            <h2 className="font-display text-2xl font-semibold text-forest">
              Publish Completed Project
            </h2>
            <input
              required
              placeholder="Project Title"
              value={newPortfolio.title}
              onChange={(e) => setNewPortfolio({ ...newPortfolio, title: e.target.value })}
              className="input-luxury"
            />
            <select
              value={newPortfolio.eventType}
              onChange={(e) =>
                setNewPortfolio({
                  ...newPortfolio,
                  eventType: e.target.value as EventCategoryName,
                })
              }
              className="input-luxury"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="City / Venue Location"
              value={newPortfolio.location}
              onChange={(e) => setNewPortfolio({ ...newPortfolio, location: e.target.value })}
              className="input-luxury"
            />
            <input
              placeholder="Flowers Reused"
              value={newPortfolio.flowersReused}
              onChange={(e) =>
                setNewPortfolio({ ...newPortfolio, flowersReused: e.target.value })
              }
              className="input-luxury"
            />
            <input
              type="number"
              placeholder="Waste Diverted (kg)"
              value={newPortfolio.wasteDivertedKg}
              onChange={(e) =>
                setNewPortfolio({ ...newPortfolio, wasteDivertedKg: Number(e.target.value) })
              }
              className="input-luxury"
            />
            <textarea
              rows={3}
              placeholder="Project Description"
              value={newPortfolio.description}
              onChange={(e) =>
                setNewPortfolio({ ...newPortfolio, description: e.target.value })
              }
              className="input-luxury"
            />
            <button type="submit" className="btn-primary w-full">
              Publish Project
            </button>
          </form>

          <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <h2 className="font-display text-2xl font-semibold text-forest">
              Published Portfolio ({portfolio.length})
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {portfolio.map((p) => (
                <div key={p.id} className="rounded-xl bg-cream p-3">
                  <p className="font-semibold text-forest">{p.title}</p>
                  <p className="text-forest/70">
                    {p.eventType} · {p.location}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Orders & Bookings */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <div>
              <h2 className="font-display text-2xl font-semibold text-forest">
                Customer Orders &amp; Event Bookings Queue
              </h2>
              <p className="mt-1 text-xs text-forest/75">
                View exactly what each customer ordered, their contact info, shipping address, and
                update fulfillment status.
              </p>
            </div>
            <button
              type="button"
              onClick={loadOrdersAndBookings}
              className="btn-primary text-xs"
            >
              Load Live Orders &amp; Bookings
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Product Orders */}
            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h3 className="font-display text-xl font-semibold text-forest">
                Product Orders ({adminOrders.length})
              </h3>
              <div className="mt-4 max-h-96 space-y-3 overflow-y-auto text-xs">
                {adminOrders.length === 0 ? (
                  <p className="text-forest/60">
                    Click &ldquo;Load Live Orders &amp; Bookings&rdquo; to view customer product orders.
                  </p>
                ) : (
                  adminOrders.map((o) => (
                    <div key={o._id} className="rounded-xl border border-forest/10 bg-cream p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-forest">
                          #{o._id.slice(-6).toUpperCase()} · ₹{o.totalInr.toLocaleString('en-IN')}
                        </span>
                        <select
                          value={o.status}
                          onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                          className="rounded-lg border border-forest/20 bg-white px-2 py-1 text-[11px] font-semibold"
                        >
                          {['PENDING_PAYMENT', 'PAID', 'PACKED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <p className="mt-1 font-semibold text-plum">
                        {o.shippingName} · {o.shippingPhone} · {o.shippingEmail}
                      </p>
                      <p className="text-[11px] text-forest/70">{o.shippingAddress}</p>
                      <ul className="mt-2 space-y-0.5 border-t border-forest/10 pt-2 text-[11px]">
                        {(o.items || []).map((item, idx) => (
                          <li key={idx}>
                            • {item.name} × {item.quantity} (₹{item.unitPriceInr * item.quantity})
                            {item.customization ? ` — ${item.customization}` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Event Bookings */}
            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h3 className="font-display text-xl font-semibold text-forest">
                Event Decoration &amp; Bulk Requests ({adminBookings.length})
              </h3>
              <div className="mt-4 max-h-96 space-y-3 overflow-y-auto text-xs">
                {adminBookings.length === 0 ? (
                  <p className="text-forest/60">
                    Click &ldquo;Load Live Orders &amp; Bookings&rdquo; to view event booking requests.
                  </p>
                ) : (
                  adminBookings.map((b) => (
                    <div key={b._id} className="rounded-xl border border-forest/10 bg-cream p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest">
                          {b.eventCategory} {b.designName ? `(${b.designName})` : ''}
                        </span>
                        <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] font-bold text-magenta">
                          {b.status}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-plum">
                        {b.customerName} · {b.customerPhone} · {b.customerEmail}
                      </p>
                      <p className="text-[11px] text-forest/75">
                        {new Date(b.eventDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          timeZone: 'Asia/Kolkata',
                        })}{' '}
                        · {b.location} · {b.guestCount}{' '}
                        guests · Budget ₹{b.budgetInr.toLocaleString('en-IN')}
                      </p>
                      {b.customizationNotes && (
                        <p className="mt-1 text-[11px] italic text-forest/70">
                          Notes: {b.customizationNotes}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-forest/10 pt-2.5">
                        <button
                          type="button"
                          onClick={() => handleBookingStatusChange(b._id, 'CONFIRMED')}
                          className="rounded-full bg-leaf px-3 py-1 text-[11px] font-semibold text-white hover:bg-leaf-dark"
                        >
                          Accept &amp; Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingStatusChange(b._id, 'COMPLETED')}
                          className="rounded-full bg-plum px-3 py-1 text-[11px] font-semibold text-white hover:bg-magenta"
                        >
                          Mark Completed
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingStatusChange(b._id, 'REJECTED')}
                          className="rounded-full border border-coral/40 bg-white px-3 py-1 text-[11px] font-semibold text-coral-dark hover:bg-blush"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin-Only Customer Auth & Sign-In/Sign-Out Logs (MongoDB) */}
      {activeTab === 'auth_logs' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
            <div>
              <h2 className="font-display text-2xl font-semibold text-forest">
                Customer Sign-In &amp; Sign-Out Audit Logs (MongoDB)
              </h2>
              <p className="mt-1 text-xs text-forest/70">
                Strictly accessible only to authorized administrators. Passwords, hashes, and tokens
                are never stored or displayed in logs.
              </p>
            </div>
            <button
              type="button"
              onClick={loadAuthLogsAndCustomers}
              className="btn-primary text-xs"
            >
              Load Live MongoDB Records
            </button>
          </div>

          {logsError && (
            <div className="rounded-xl border border-coral/30 bg-blush p-4 text-xs text-magenta-dark">
              {logsError}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h3 className="font-display text-xl font-semibold text-forest">
                Recent Sign-In / Sign-Out Events ({authLogs.length})
              </h3>
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
                {authLogs.length === 0 ? (
                  <p className="text-forest/60">Click &ldquo;Load Live MongoDB Records&rdquo; to fetch sign-in/sign-out logs.</p>
                ) : (
                  authLogs.map((log) => (
                    <div
                      key={log._id}
                      className="flex items-center justify-between rounded-xl border border-forest/10 bg-cream p-3"
                    >
                      <div>
                        <p className="font-semibold text-forest">
                          {log.userName || log.email}{' '}
                          <span className="ml-1 rounded-full bg-forest/10 px-2 py-0.5 text-[10px]">
                            {log.eventType}
                          </span>
                        </p>
                        <p className="text-[11px] text-forest/65">
                          {log.email} · IP: {log.ipAddress || 'unknown'}
                        </p>
                      </div>
                      <span className="text-[10px] text-forest/60">
                        {new Date(log.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                          timeZone: 'Asia/Kolkata',
                        })}{' '}
                        IST
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft">
              <h3 className="font-display text-xl font-semibold text-forest">
                Registered Accounts ({customers.length})
              </h3>
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-xs">
                {customers.length === 0 ? (
                  <p className="text-forest/60">Click &ldquo;Load Live MongoDB Records&rdquo; to fetch customer directory.</p>
                ) : (
                  customers.map((c) => (
                    <div
                      key={c._id}
                      className="rounded-xl border border-forest/10 bg-cream p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-forest">{c.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-magenta/10 px-2 py-0.5 text-[10px] font-semibold text-magenta">
                            {c.role}
                          </span>
                          {c.role !== 'ADMIN' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomer(c._id, c.email)}
                              className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-rose-700"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-forest/70">{c.email}</p>
                      <p className="mt-1 text-[10px] text-forest/60">
                        Last Sign-In:{' '}
                        {c.lastLoginAt
                          ? `${new Date(c.lastLoginAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                              timeZone: 'Asia/Kolkata',
                            })} IST`
                          : '—'}{' '}
                        · Last Sign-Out:{' '}
                        {c.lastLogoutAt
                          ? `${new Date(c.lastLogoutAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                              timeZone: 'Asia/Kolkata',
                            })} IST`
                          : '—'}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backend & API Configuration */}
      {activeTab === 'api' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft space-y-4">
            <h2 className="font-display text-2xl font-semibold text-forest">
              Backend &amp; API Key Status
            </h2>
            <p className="text-xs text-forest/75">
              Logged in as Admin: <strong>{user.email}</strong>. Secret API keys and database
              credentials are stored securely in <code>backend/.env</code> and never exposed to the browser.
            </p>
            <div className="rounded-xl bg-cream p-4 text-xs space-y-2">
              <p><strong>Backend Health:</strong> {backendHealth}</p>
              <p><strong>Database:</strong> MongoDB (<code>MONGODB_URI</code>)</p>
              <p><strong>Required Backend Keys (.env):</strong> <code>MONGODB_URI</code>, <code>JWT_SECRET</code>, <code>AI_PROVIDER_API_KEY</code>, <code>RAZORPAY_KEY_ID</code>, <code>RAZORPAY_KEY_SECRET</code>, <code>RAZORPAY_WEBHOOK_SECRET</code></p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch('/api/health');
                  const data = await res.json();
                  setBackendHealth(res.ok ? `Connected (${data.service})` : 'Error');
                } catch {
                  setBackendHealth('Backend offline (run npm run dev:backend)');
                }
              }}
              className="btn-primary text-xs"
            >
              Test Backend Connection (/api/health)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
