import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Heart,
  Leaf,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { lookupIndianPincode } from '../utils/pincodeLookup';

interface BackendOrder {
  _id: string;
  status: string;
  totalInr: number;
  subtotalInr: number;
  deliveryInr: number;
  discountInr: number;
  shippingName: string;
  shippingAddress: string;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unitPriceInr: number;
    reuseWeightKg?: number;
    customization?: string;
  }>;
  returnRequest?: {
    reason: string;
    status: string;
    requestedAt: string;
  };
}

interface BackendBooking {
  _id: string;
  eventCategory: string;
  designName?: string;
  eventDate: string;
  location: string;
  guestCount: number;
  budgetInr: number;
  collectionWeightKg?: number;
  status: string;
  quotation?: {
    quotedAmountInr: number;
    breakdownNotes: string;
    validUntil: string;
  };
  createdAt: string;
}

interface SavedAddress {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

type AccountTab =
  | 'sustainability'
  | 'orders'
  | 'events'
  | 'custom'
  | 'wishlist'
  | 'addresses'
  | 'profile';

function getOrderTrackingStepIndex(status: string): number {
  if (status === 'DELIVERED') return 4;
  if (status === 'OUT_FOR_DELIVERY') return 3;
  if (status === 'SHIPPED') return 2;
  if (status === 'PACKED' || status === 'PROCESSING') return 1;
  return 0;
}

export const AccountPage: React.FC = () => {
  const { user, token, logout, wishlist, products, savedAiDesigns, addToCart, toggleWishlist } =
    useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') as AccountTab | null;

  const [activeTab, setActiveTab] = useState<AccountTab>(
    initialTab && ['sustainability', 'orders', 'events', 'custom', 'wishlist', 'addresses', 'profile'].includes(initialTab)
      ? initialTab
      : 'sustainability'
  );
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [bookings, setBookings] = useState<BackendBooking[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [sustainability, setSustainability] = useState({
    personalReusedKg: 0,
    personalCollectedKg: 0,
    rewardPoints: 0,
  });
  const [loading, setLoading] = useState(false);

  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [newAddr, setNewAddr] = useState<SavedAddress>({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const loadDashboard = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const loadedOrders: BackendOrder[] = data.orders || [];
        const loadedBookings: BackendBooking[] = data.bookings || [];
        setOrders(loadedOrders);
        setBookings(loadedBookings);
        setAddresses(data.user?.addresses || []);

        const activeOrders = loadedOrders.filter(
          (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED'
        );
        const fallbackReusedKg = Number(
          activeOrders
            .reduce(
              (sum, o) =>
                sum +
                (o.items || []).reduce((s, i) => {
                  const matchedProduct = products.find((p) => p.id === i.productId);
                  const grams = matchedProduct?.flowersRecycledGrams ?? 0;
                  const productKg = grams > 0 ? grams / 1000 : 0.25;
                  const unitKg =
                    Number(i.reuseWeightKg) > 0 ? Number(i.reuseWeightKg) : productKg;
                  return s + unitKg * (Number(i.quantity) || 1);
                }, 0),
              0
            )
            .toFixed(2)
        );
        const fallbackCollectedKg = Number(
          (
            loadedBookings
              .filter((b) => b.status !== 'REJECTED')
              .reduce((sum, b) => sum + (Number(b.collectionWeightKg) || 0), 0) +
            fallbackReusedKg * 1.4
          ).toFixed(2)
        );
        const fallbackPoints =
          activeOrders.reduce(
            (sum, o) => sum + Math.max(10, Math.floor((Number(o.totalInr) || 0) / 10)),
            0
          ) +
          loadedBookings.filter((b) => b.status !== 'REJECTED').length * 100;

        setSustainability({
          personalReusedKg:
            data.sustainability?.personalReusedKg > 0
              ? data.sustainability.personalReusedKg
              : fallbackReusedKg,
          personalCollectedKg:
            data.sustainability?.personalCollectedKg > 0
              ? data.sustainability.personalCollectedKg
              : fallbackCollectedKg,
          rewardPoints:
            data.sustainability?.rewardPoints > 0
              ? data.sustainability.rewardPoints
              : fallbackPoints,
        });
      }
    } catch {
      // Offline fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-plum">Please Sign In</h1>
        <p className="mt-2 text-sm text-plum/70">
          Sign in to access your Personal Sustainability Dashboard, orders, wishlist, and saved addresses.
        </p>
        <Link to="/auth" className="btn-primary mt-6">
          Go to Login
        </Link>
      </div>
    );
  }

  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  // Recently purchased products derived from order items
  const recentlyPurchasedIds = Array.from(
    new Set(orders.flatMap((o) => (o.items || []).map((i) => i.productId)))
  );
  const recentlyPurchasedProducts = products.filter((p) => recentlyPurchasedIds.includes(p.id));

  const handleDownloadInvoice = (order: BackendOrder) => {
    const rows = (order.items || [])
      .map(
        (i) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:8px;border-bottom:1px solid #eee">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee">₹${i.unitPriceInr}</td><td style="padding:8px;border-bottom:1px solid #eee">₹${i.unitPriceInr * i.quantity}</td></tr>`
      )
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Bloom Cycle Invoice ${order._id}</title></head><body style="font-family:sans-serif;max-width:720px;margin:40px auto;color:#3B1237">
      <h1>Bloom Cycle — Tax Invoice</h1>
      <p><strong>Order ID:</strong> ${order._id}<br/><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })} IST<br/><strong>Status:</strong> ${order.status}<br/><strong>Ship To:</strong> ${order.shippingName}, ${order.shippingAddress}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:20px">
        <thead><tr style="background:#FDF2F4;text-align:left"><th style="padding:8px">Item</th><th style="padding:8px">Qty</th><th style="padding:8px">Price</th><th style="padding:8px">Total</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:20px;text-align:right"><strong>Subtotal:</strong> ₹${order.subtotalInr}<br/><strong>Delivery:</strong> ₹${order.deliveryInr}<br/><strong>Discount:</strong> -₹${order.discountInr}<br/><strong style="font-size:18px">Grand Total: ₹${order.totalInr}</strong></p>
      <p style="margin-top:30px;font-size:12px;color:#666">Thank you for choosing recycled floral products. Giving Flowers a Second Life.</p>
    </body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bloom-cycle-invoice-${order._id.slice(-6)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderId || !token) return;
    try {
      const res = await fetch(`/api/orders/${returnOrderId}/return-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason: returnReason }),
      });
      if (res.ok) {
        setStatusMsg('Return & refund request submitted. Our team will review it shortly.');
        setReturnOrderId(null);
        setReturnReason('');
        loadDashboard();
      }
    } catch {
      setStatusMsg('Unable to submit return request while offline.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await fetch('/api/auth/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAddr),
      });
      if (res.ok) {
        const data = await res.json();
        setAddresses(data.addresses || []);
        setNewAddr({
          label: 'Home',
          fullName: user.name,
          phone: user.phone || '',
          line1: '',
          city: '',
          state: '',
          pincode: '',
          isDefault: false,
        });
        setStatusMsg('Saved new address.');
      }
    } catch {
      setStatusMsg('Could not save address.');
    }
  };

  const handleDeleteAddress = async (addressId?: string) => {
    if (!addressId || !token) return;
    const res = await fetch(`/api/auth/addresses/${addressId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses || []);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-plum/10 pb-7 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-plum to-magenta text-white shadow-soft">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-plum sm:text-4xl">
              {user.name}&rsquo;s Dashboard
            </h1>
            <p className="text-xs text-plum/70">
              {user.email} · {user.role} ·{' '}
              {user.emailVerified ? 'Verified Account' : 'Verification Pending'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-blush px-4 py-2 text-xs font-bold text-magenta">
            <Award className="h-4 w-4 text-coral" />
            {sustainability.rewardPoints.toLocaleString('en-IN')} Bloom Reward Points
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="btn-secondary py-2 px-4 text-xs"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-leaf/30 bg-leaf/10 px-4 py-2.5 text-xs font-medium text-leaf-dark">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg('')} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'sustainability', label: 'Sustainability Contribution', icon: Leaf },
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'events', label: `Event Bookings (${bookings.length})`, icon: Calendar },
          { id: 'custom', label: `Customized Orders (${savedAiDesigns.length})`, icon: Sparkles },
          { id: 'wishlist', label: `Wishlist (${wishedProducts.length})`, icon: Heart },
          { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: 'profile', label: 'My Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AccountTab)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-plum text-white shadow-sm'
                  : 'border border-plum/15 bg-white text-plum hover:border-magenta hover:text-magenta'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PERSONAL SUSTAINABILITY DASHBOARD */}
      {activeTab === 'sustainability' && (
        <div className="mt-8 space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-plum to-magenta p-8 text-white shadow-luxury">
            <span className="text-xs font-semibold uppercase tracking-widest text-coral-light">
              Personal Sustainability Contribution
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Your Eco-Impact Through Bloom Cycle
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Every upcycled soap, candle, agarbatti, and foam-free event decoration you choose
              keeps sacred and celebration flowers out of landfills.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/80">
                  Flowers Reused (Your Orders)
                </p>
                <p className="mt-1 font-display text-3xl font-bold">
                  {sustainability.personalReusedKg} kg
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/80">
                  Event Waste Collected
                </p>
                <p className="mt-1 font-display text-3xl font-bold">
                  {sustainability.personalCollectedKg} kg
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/80">
                  Bloom Reward Points
                </p>
                <p className="mt-1 font-display text-3xl font-bold">
                  {sustainability.rewardPoints}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/80">
                  Orders &amp; Events
                </p>
                <p className="mt-1 font-display text-3xl font-bold">
                  {orders.length + bookings.length}
                </p>
              </div>
            </div>
          </div>

          {/* Recently Purchased Products */}
          <div className="rounded-2xl border border-plum/10 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-plum">
              <RefreshCw className="h-5 w-5 text-magenta" />
              Recently Purchased Products
            </h3>
            {recentlyPurchasedProducts.length === 0 ? (
              <p className="mt-3 text-xs text-plum/65">
                No verified purchases yet. Explore our recycled-flower Shop to start earning Bloom
                Reward Points!
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyPurchasedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-xl border border-plum/10 bg-ivory p-4 text-xs"
                  >
                    <div>
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-28 w-full rounded-lg object-cover"
                      />
                      <p className="mt-2.5 font-semibold text-plum">{p.name}</p>
                      <p className="text-[11px] text-plum/65">₹{p.priceInr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      className="btn-primary mt-3 py-2 text-[11px]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Reorder
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY ORDERS, TRACKING, INVOICES & RETURNS */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-5">
          {loading && <p className="text-xs text-plum/65">Loading your orders...</p>}
          {orders.length === 0 && !loading ? (
            <div className="rounded-2xl border border-plum/10 bg-white p-10 text-center shadow-soft">
              <Package className="mx-auto h-10 w-10 text-magenta" />
              <h2 className="mt-3 font-display text-2xl font-semibold text-plum">No Orders Yet</h2>
              <p className="mt-1 text-xs text-plum/65">
                Browse our recycled-flower soaps, candles, agarbatti, and gift hampers.
              </p>
              <Link to="/shop" className="btn-primary mt-5">
                Shop Sustainable Products
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = getOrderTrackingStepIndex(order.status);
              return (
                <div
                  key={order._id}
                  className="rounded-2xl border border-plum/10 bg-white p-6 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-plum/10 pb-4">
                    <div>
                      <p className="text-xs font-semibold text-plum/60">
                        Order #{order._id.slice(-8).toUpperCase()} ·{' '}
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                          timeZone: 'Asia/Kolkata',
                        })}{' '}
                        IST
                      </p>
                      <p className="mt-0.5 font-display text-xl font-semibold text-plum">
                        ₹{order.totalInr.toLocaleString('en-IN')} · {order.items.length} item(s)
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          order.status === 'PENDING_PAYMENT'
                            ? 'bg-amber-100 text-amber-900'
                            : order.status === 'CANCELLED' || order.status === 'REFUNDED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blush text-magenta'
                        }`}
                      >
                        {order.status === 'PENDING_PAYMENT'
                          ? 'UNPAID (PENDING_PAYMENT)'
                          : order.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-plum/20 px-3.5 py-1.5 text-xs font-semibold text-plum hover:border-magenta hover:text-magenta"
                      >
                        <Download className="h-3.5 w-3.5" /> Invoice
                      </button>
                      {!order.returnRequest && order.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => setReturnOrderId(order._id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 px-3.5 py-1.5 text-xs font-semibold text-coral-dark hover:bg-blush"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Return / Refund
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step-by-Step Order Tracking Dashboard */}
                  {order.status !== 'CANCELLED' && order.status !== 'REFUNDED' && (
                    <div className="mt-5 rounded-2xl border border-plum/10 bg-gradient-to-br from-ivory via-white to-blush/30 p-4 sm:p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-plum">
                          <Truck className="h-4 w-4 text-leaf" />
                          Step-by-Step Order Tracking
                        </p>
                        <button
                          type="button"
                          onClick={loadDashboard}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-magenta hover:underline"
                        >
                          <RefreshCw className="h-3 w-3" /> Refresh Status
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-5">
                        {[
                          { key: 'ORDERED', title: '1. Ordered', sub: 'Order received & confirmed' },
                          { key: 'PACKED', title: '2. Packed', sub: 'Handcrafted & eco-packed' },
                          { key: 'SHIPPED', title: '3. Shipped', sub: 'Dispatched from atelier' },
                          { key: 'OUT_FOR_DELIVERY', title: '4. Out for Delivery', sub: 'Arriving soon' },
                          { key: 'DELIVERED', title: '5. Delivered', sub: 'Delivered to you' },
                        ].map((step, idx) => {
                          const completed = idx < stepIdx || (idx === stepIdx && order.status === 'DELIVERED');
                          const current = idx === stepIdx && order.status !== 'DELIVERED';
                          return (
                            <div
                              key={step.key}
                              className={`relative rounded-xl border p-3 transition ${
                                completed
                                  ? 'border-leaf/40 bg-emerald-50/70'
                                  : current
                                  ? 'border-magenta bg-blush/60 shadow-sm ring-2 ring-magenta/20'
                                  : 'border-plum/10 bg-white/70 opacity-65'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                    completed
                                      ? 'bg-leaf text-white'
                                      : current
                                      ? 'bg-magenta text-white'
                                      : 'bg-plum/10 text-plum/60'
                                  }`}
                                >
                                  {completed ? '✓' : idx + 1}
                                </span>
                                <p className="text-[11px] font-bold text-plum leading-tight">
                                  {step.title.replace(/^\d+\.\s*/, '')}
                                </p>
                              </div>
                              <p className="mt-1.5 text-[10px] text-plum/70">{step.sub}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {order.returnRequest && (
                    <div className="mt-4 rounded-xl bg-blush/60 p-3 text-xs text-magenta-dark">
                      <strong>Return Request ({order.returnRequest.status}):</strong>{' '}
                      {order.returnRequest.reason}
                    </div>
                  )}

                  <div className="mt-4 space-y-1.5 text-xs text-plum/80">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span>
                          {item.name} × {item.quantity}
                          {item.customization ? ` (${item.customization})` : ''}
                        </span>
                        <span className="font-semibold">
                          ₹{(item.unitPriceInr * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Return Request Modal/Form */}
          {returnOrderId && (
            <form
              onSubmit={handleReturnSubmit}
              className="rounded-2xl border border-coral/30 bg-white p-6 shadow-card"
            >
              <h3 className="font-display text-xl font-semibold text-plum">
                Request Return / Refund for Order #{returnOrderId.slice(-8).toUpperCase()}
              </h3>
              <textarea
                required
                rows={3}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Please describe the reason for return or refund..."
                className="input-luxury mt-3"
              />
              <div className="mt-3 flex gap-2">
                <button type="submit" className="btn-primary py-2 px-5 text-xs">
                  Submit Request
                </button>
                <button
                  type="button"
                  onClick={() => setReturnOrderId(null)}
                  className="btn-secondary py-2 px-5 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: EVENT BOOKINGS & QUOTATIONS */}
      {activeTab === 'events' && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-plum">
              Your Event Bookings &amp; Quotations
            </h2>
            <Link to="/booking" className="btn-primary py-2 px-5 text-xs">
              + Book Event / Bulk Order
            </Link>
          </div>
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-plum/10 bg-white p-8 text-center text-xs text-plum/65">
              No event bookings or bulk orders yet. Request a Wedding, Birthday, Haldi, or
              Corporate Gifting package!
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b._id}
                className="rounded-2xl border border-plum/10 bg-white p-6 shadow-soft"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-xl font-semibold text-plum">
                      {b.eventCategory} {b.designName ? `— ${b.designName}` : ''}
                    </p>
                    <p className="text-xs text-plum/70">
                      {new Date(b.eventDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        timeZone: 'Asia/Kolkata',
                      })}{' '}
                      · {b.location} · {b.guestCount}{' '}
                      guests · Budget ₹{b.budgetInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="rounded-full bg-blush px-3 py-1 text-xs font-bold text-magenta">
                    {b.status}
                  </span>
                </div>
                {b.quotation && (
                  <div className="mt-4 rounded-xl bg-ivory p-4 text-xs text-plum">
                    <p className="font-semibold text-leaf-dark">
                      Admin Quotation: ₹{b.quotation.quotedAmountInr.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1">{b.quotation.breakdownNotes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: CUSTOMIZED ORDERS */}
      {activeTab === 'custom' && (
        <div className="mt-8 rounded-2xl border border-plum/10 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-plum">
              Saved Custom Decoration Designs ({savedAiDesigns.length})
            </h2>
            <Link to="/custom-design" className="btn-gold py-2 px-5 text-xs">
              Create New Custom Design
            </Link>
          </div>
          {savedAiDesigns.length === 0 ? (
            <p className="mt-4 text-xs text-plum/65">
              No saved custom designs yet. Visit PetalCraft Studio to craft your own decor plan.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {savedAiDesigns.map((d) => (
                <div key={d.id} className="rounded-xl border border-plum/10 bg-ivory p-4 text-xs">
                  <p className="font-semibold text-plum">
                    {d.eventType} · {d.style}
                  </p>
                  <p className="mt-1 text-plum/75">{d.planSummary}</p>
                  <p className="mt-2 font-semibold text-magenta">
                    Est. ₹{d.estimatedCostInr.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="mt-8 rounded-2xl border border-plum/10 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-plum">
            Saved Wishlist ({wishedProducts.length})
          </h2>
          {wishedProducts.length === 0 ? (
            <p className="mt-3 text-xs text-plum/65">Your wishlist is empty.</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishedProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-xl border border-plum/10 bg-ivory p-4 text-xs"
                >
                  <Link to={`/shop/${p.id}`} className="font-semibold text-plum hover:text-magenta">
                    {p.name}
                  </Link>
                  <p className="mt-1 font-bold text-magenta">₹{p.priceInr.toLocaleString('en-IN')}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      className="btn-primary flex-1 py-2 text-[11px]"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id)}
                      className="rounded-full border border-plum/20 p-2 text-plum/60 hover:text-coral-dark"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: SAVED ADDRESSES */}
      {activeTab === 'addresses' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-plum">Saved Addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-xs text-plum/65">No saved addresses yet.</p>
            ) : (
              addresses.map((a, idx) => (
                <div
                  key={a._id || idx}
                  className="flex items-start justify-between rounded-2xl border border-plum/10 bg-white p-4 text-xs shadow-soft"
                >
                  <div>
                    <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] font-bold text-magenta">
                      {a.label}
                    </span>
                    <p className="mt-1.5 font-semibold text-plum">{a.fullName}</p>
                    <p className="text-plum/75">
                      {a.line1}, {a.city}, {a.state} - {a.pincode}
                    </p>
                    <p className="text-plum/65">Phone: {a.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a._id)}
                    className="rounded-full p-1.5 text-plum/50 hover:bg-blush hover:text-coral-dark"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="space-y-3 rounded-2xl border border-plum/10 bg-white p-6 shadow-soft"
          >
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-plum">
              <Plus className="h-4 w-4 text-magenta" /> Add New Address
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Label (Home / Office)"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="input-luxury"
              />
              <input
                required
                placeholder="Full Name"
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                className="input-luxury"
              />
              <input
                required
                placeholder="Phone Number"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="input-luxury"
              />
              <input
                required
                maxLength={6}
                placeholder="Pincode (auto-fills City & State)"
                value={newAddr.pincode}
                onChange={(e) => {
                  const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setNewAddr((prev) => ({ ...prev, pincode: pin }));
                  if (pin.length === 6) {
                    void lookupIndianPincode(pin).then((loc) => {
                      if (!loc) return;
                      setNewAddr((prev) => ({
                        ...prev,
                        city: loc.city || prev.city,
                        state: loc.state || prev.state,
                      }));
                    });
                  }
                }}
                className="input-luxury"
              />
            </div>
            <input
              required
              placeholder="Street / House / Landmark"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              className="input-luxury"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="input-luxury"
              />
              <input
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="input-luxury"
              />
            </div>
            <button type="submit" className="btn-primary text-xs">
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* TAB 7: MY PROFILE */}
      {activeTab === 'profile' && (
        <div className="mt-8 max-w-xl rounded-2xl border border-plum/10 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-plum">My Profile</h2>
          <div className="mt-4 space-y-3 text-sm text-plum/85">
            <div className="flex justify-between border-b border-plum/10 pb-2">
              <span className="text-plum/60">Full Name</span>
              <span className="font-semibold">{user.name}</span>
            </div>
            <div className="flex justify-between border-b border-plum/10 pb-2">
              <span className="text-plum/60">Email</span>
              <span className="font-semibold">{user.email}</span>
            </div>
            <div className="flex justify-between border-b border-plum/10 pb-2">
              <span className="text-plum/60">Phone</span>
              <span className="font-semibold">{user.phone || 'Not provided'}</span>
            </div>
            <div className="flex justify-between border-b border-plum/10 pb-2">
              <span className="text-plum/60">Account Role</span>
              <span className="font-semibold">{user.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-plum/60">Eco Contribution</span>
              <span className="inline-flex items-center gap-1 font-semibold text-leaf">
                <CheckCircle2 className="h-4 w-4" /> {sustainability.personalReusedKg} kg reused
              </span>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <Link to="/booking" className="btn-primary py-2 px-5 text-xs">
              <FileText className="h-3.5 w-3.5" /> Request Event Quote
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
