import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SITE_CONFIG } from '../data/siteConfig';
import { lookupIndianPincode } from '../utils/pincodeLookup';

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function buildUpiParams(orderId: string, amountInr: number): string {
  const params = new URLSearchParams({
    pa: SITE_CONFIG.upiId,
    pn: SITE_CONFIG.brandName,
    am: amountInr.toFixed(2),
    cu: 'INR',
    tn: `Bloom Cycle Order ${orderId}`,
  });
  return params.toString();
}

function buildUpiUri(orderId: string, amountInr: number): string {
  return `upi://pay?${buildUpiParams(orderId, amountInr)}`;
}

function buildMobileUpiDeepLink(
  method: 'GPAY' | 'PHONEPE' | 'PAYTM',
  orderId: string,
  amountInr: number
): string {
  const qs = buildUpiParams(orderId, amountInr);
  if (method === 'GPAY') return `tez://upi/pay?${qs}`;
  if (method === 'PHONEPE') return `phonepe://pay?${qs}`;
  if (method === 'PAYTM') return `paytmmp://pay?${qs}`;
  return `upi://pay?${qs}`;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, token, clearCart, refreshImpactFromBackend } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as {
    appliedCode?: string | null;
    discountAmount?: number;
    pointsToRedeem?: number;
    pointsDiscount?: number;
    deliveryCharge?: number;
    finalTotal?: number;
  }) || {};

  const [availablePoints, setAvailablePoints] = useState(0);
  const [useBloomPoints, setUseBloomPoints] = useState(Boolean(state.pointsToRedeem && state.pointsToRedeem > 0));
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  useEffect(() => {
    if (!token) {
      setAvailablePoints(0);
      return;
    }
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.sustainability?.rewardPoints !== undefined) {
          setAvailablePoints(Number(d.sustainability.rewardPoints) || 0);
        }
      })
      .catch(() => {});
  }, [token]);

  const discountAmount = state.discountAmount || 0;
  const maxRedeemableRupees = Math.min(
    Math.floor(availablePoints / 10),
    Math.floor(cartSubtotal * 0.25)
  );
  const pointsToRedeem = useBloomPoints ? maxRedeemableRupees * 10 : 0;
  const pointsDiscount = useBloomPoints ? maxRedeemableRupees : 0; // 10 Bloom Points = ₹1
  const deliveryCharge = state.deliveryCharge ?? (cartSubtotal >= 999 ? 0 : 79);
  const actualTotal = Math.max(1, cartSubtotal - discountAmount + deliveryCharge);
  const finalTotal = Math.max(1, actualTotal - pointsDiscount);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    sameBilling: true,
    billingAddress: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'GPAY' | 'PHONEPE' | 'PAYTM' | 'RAZORPAY' | 'COD'>('GPAY');
  const [orderResult, setOrderResult] = useState<{
    orderId: string;
    status: string;
    razorpayOrderId?: string;
    razorpayKeyId?: string;
    whatsappNotifyUrl?: string;
    upiUri?: string;
    upiDeepLink?: string;
    qrDataUrl?: string;
    isMobile?: boolean;
    paidAmount?: number;
    methodLabel?: string;
    message: string;
  } | null>(null);
  const [qrSecondsLeft, setQrSecondsLeft] = useState(59);
  const [paymentOutcome, setPaymentOutcome] = useState<
    'PENDING' | 'SUCCESS' | 'FAILED' | 'UNCONFIRMED' | 'ABANDONED'
  >('PENDING');
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [error, setError] = useState('');

  const isUpiPaymentFlow = Boolean(orderResult && (orderResult.qrDataUrl || orderResult.upiDeepLink));

  useEffect(() => {
    if (!isUpiPaymentFlow || !orderResult || paymentOutcome !== 'PENDING') return;

    setQrSecondsLeft(59);
    const timer = window.setInterval(() => {
      setQrSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPaymentOutcome('FAILED');
          setOrderResult((curr) =>
            curr
              ? {
                  ...curr,
                  status: 'CANCELLED',
                  message: 'QR code expired after 1 minute. Transaction Failed — order remains unpaid.',
                }
              : curr
          );
          void fetch(`/api/orders/${orderResult.orderId}/upi-status`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ action: 'ABANDON' }),
          }).catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isUpiPaymentFlow, orderResult?.orderId, paymentOutcome, token]);

  const handleConfirmUpiPayment = async () => {
    if (
      !orderResult ||
      confirmingPayment ||
      (paymentOutcome !== 'PENDING' && paymentOutcome !== 'UNCONFIRMED')
    ) {
      return;
    }
    setConfirmingPayment(true);
    try {
      const res = await fetch(`/api/orders/${orderResult.orderId}/upi-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action: 'CHECK' }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.verified === true && data.status === 'PAID') {
        await refreshImpactFromBackend();
        setPaymentOutcome('SUCCESS');
        setOrderResult((curr) =>
          curr
            ? {
                ...curr,
                status: 'PAID',
                message: 'Payment confirmed with provider! Redirecting you to My Orders...',
              }
            : curr
        );
        window.setTimeout(() => {
          navigate('/account?tab=orders');
        }, 2000);
        return;
      }

      if (data.paymentStatus === 'FAILED') {
        setPaymentOutcome('FAILED');
        setOrderResult((curr) =>
          curr
            ? {
                ...curr,
                status: data.status || 'PENDING_PAYMENT',
                message:
                  data.message ||
                  'Payment failed at the payment provider. Your order remains unpaid.',
              }
            : curr
        );
        return;
      }

      setPaymentOutcome('UNCONFIRMED');
      setOrderResult((curr) =>
        curr
          ? {
              ...curr,
              status: data.status || 'PENDING_PAYMENT',
              message:
                data.message ||
                'Payment is still pending or unconfirmed. Your order remains unpaid (PENDING_PAYMENT).',
            }
          : curr
      );
    } catch {
      setPaymentOutcome('UNCONFIRMED');
      setOrderResult((curr) =>
        curr
          ? {
              ...curr,
              status: 'PENDING_PAYMENT',
              message:
                'Unable to reach backend to confirm payment. Your order remains unpaid until verified.',
            }
          : curr
      );
    } finally {
      setConfirmingPayment(false);
    }
  };

  if (cart.length === 0 && !orderResult) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-forest">Your cart is empty</h1>
        <Link to="/shop" className="btn-primary mt-6">
          Return to Shop
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.product.id,
            name: i.product.name,
            quantity: i.quantity,
            unitPriceInr: i.product.priceInr,
            reuseWeightKg:
              (i.product.flowersRecycledGrams && i.product.flowersRecycledGrams > 0
                ? i.product.flowersRecycledGrams
                : 250) / 1000,
            customization: i.customization,
          })),
          shippingAddress: form,
          discountCode: state.appliedCode || null,
          pointsToRedeem,
          subtotalInr: cartSubtotal,
          deliveryInr: deliveryCharge,
          totalInr: finalTotal,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to create checkout order.');
      }

      // Cash on Delivery (COD) confirmation
      if (paymentMethod === 'COD') {
        setQrSecondsLeft(59);
        setPaymentOutcome('PENDING');
        clearCart();
        setOrderResult({
          orderId: data.orderId,
          status: data.status || 'PROCESSING',
          whatsappNotifyUrl: data.whatsappNotifyUrl,
          message:
            data.message ||
            'Cash on Delivery order confirmed! Please pay via cash or UPI when your order arrives.',
        });
        setSubmitting(false);
        return;
      }

      // If Razorpay keys are configured on backend, open official Razorpay Checkout modal
      if (paymentMethod === 'GPAY' || paymentMethod === 'PHONEPE' || paymentMethod === 'PAYTM') {
        const upiUri = buildUpiUri(data.orderId, finalTotal);
        const upiDeepLink = buildMobileUpiDeepLink(paymentMethod, data.orderId, finalTotal);
        const mobile = isMobileDevice();
        const qrDataUrl = await QRCode.toDataURL(upiUri, { width: 260, margin: 2 }).catch(() => '');
        const methodLabel =
          paymentMethod === 'GPAY'
            ? 'Google Pay (GPay)'
            : paymentMethod === 'PHONEPE'
            ? 'PhonePe'
            : 'Paytm';

        setQrSecondsLeft(59);
        setPaymentOutcome('PENDING');
        clearCart();
        await refreshImpactFromBackend();
        setOrderResult({
          orderId: data.orderId,
          status: data.status || 'PENDING_PAYMENT',
          razorpayOrderId: data.razorpayOrderId,
          razorpayKeyId: data.razorpayKeyId,
          whatsappNotifyUrl: data.whatsappNotifyUrl,
          upiUri,
          upiDeepLink,
          qrDataUrl,
          isMobile: mobile,
          paidAmount: finalTotal,
          methodLabel,
          message: mobile
            ? `Redirecting you to ${methodLabel} UPI on your phone to complete ₹${finalTotal.toLocaleString('en-IN')} payment.`
            : `Scan the UPI QR code below from ${methodLabel} on your phone to pay ₹${finalTotal.toLocaleString('en-IN')}, then send the order alert to Admin.`,
        });

        if (mobile) {
          window.location.href = upiDeepLink;
        }
        setSubmitting(false);
        return;
      }

      if (data.razorpayOrderId && data.razorpayKeyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error('Failed to load Razorpay Checkout SDK.');
        }

        const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
        const rzp = new RazorpayCtor({
          key: data.razorpayKeyId,
          amount: finalTotal * 100,
          currency: 'INR',
          name: 'Bloom Cycle',
          description: `Sustainable Floral Order (${cart.length} item${cart.length > 1 ? 's' : ''})`,
          order_id: data.razorpayOrderId,
          prefill: {
            name: form.fullName,
            email: form.email,
            contact: form.phone,
            ...(paymentMethod !== 'RAZORPAY' ? { method: 'upi' } : {}),
          },
          config:
            paymentMethod === 'RAZORPAY'
              ? undefined
              : {
                  display: {
                    blocks: {
                      upi: {
                        name:
                          paymentMethod === 'GPAY'
                            ? 'Pay with Google Pay (UPI)'
                            : paymentMethod === 'PHONEPE'
                            ? 'Pay with PhonePe (UPI)'
                            : 'Pay with Paytm (UPI)',
                        instruments: [{ method: 'upi' }],
                      },
                    },
                    sequence: ['block.upi'],
                    preferences: {
                      show_default_blocks: false,
                    },
                  },
                },
          theme: {
            color: '#3B1237',
          },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verifyRes = await fetch('/api/orders/verify-payment', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                  orderId: data.orderId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok || !verifyData.verified) {
                setError(verifyData.error || 'Razorpay signature verification failed.');
                return;
              }
              setPaymentOutcome('SUCCESS');
              clearCart();
              await refreshImpactFromBackend();
              setOrderResult({
                orderId: data.orderId,
                status: 'PAID',
                razorpayOrderId: data.razorpayOrderId,
                whatsappNotifyUrl: data.whatsappNotifyUrl,
                message: 'Payment verified via Razorpay! Your sustainable order is confirmed.',
              });
            } catch {
              setError('Payment completed in modal, awaiting backend/webhook verification.');
            }
          },
          modal: {
            ondismiss: () => {
              setPaymentOutcome('ABANDONED');
              setOrderResult({
                orderId: data.orderId,
                status: 'PENDING_PAYMENT',
                razorpayOrderId: data.razorpayOrderId,
                message:
                  'Payment was abandoned before completion. Order remains unpaid in PENDING_PAYMENT.',
              });
            },
          },
        });
        rzp.open();
        setSubmitting(false);
        return;
      }

      // Never simulate successful payment: keep order in PENDING_PAYMENT until Razorpay verifies
      setOrderResult({
        orderId: data.orderId,
        status: data.status || 'PENDING_PAYMENT',
        razorpayOrderId: data.razorpayOrderId,
        message:
          data.message ||
          'Order created in PENDING_PAYMENT state. Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in backend/.env to launch Razorpay Checkout.',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Ensure backend server & Razorpay keys are configured for live payment.)`
          : 'Checkout request failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    const isFailed =
      paymentOutcome === 'FAILED' ||
      orderResult.status === 'FAILED' ||
      orderResult.status === 'CANCELLED';
    const isAbandoned = paymentOutcome === 'ABANDONED';
    const isUnconfirmed = paymentOutcome === 'UNCONFIRMED';
    const isSuccess = paymentOutcome === 'SUCCESS' || orderResult.status === 'PAID';
    const formattedCountdown = `0.${String(qrSecondsLeft).padStart(2, '0')}`;

    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div
          className={`rounded-3xl border bg-white p-8 text-center shadow-soft ${
            isFailed || isAbandoned
              ? 'border-red-300'
              : isSuccess
              ? 'border-leaf/40'
              : 'border-gold/40'
          }`}
        >
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
              isFailed || isAbandoned
                ? 'bg-red-100 text-red-700'
                : isSuccess
                ? 'bg-leaf/15 text-leaf-dark'
                : 'bg-gold/20 text-earth-dark'
            }`}
          >
            {isFailed || isAbandoned ? (
              <XCircle className="h-7 w-7" />
            ) : (
              <CheckCircle2 className="h-7 w-7" />
            )}
          </div>
          <span
            className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              isFailed || isAbandoned
                ? 'bg-red-100 text-red-800'
                : isSuccess
                ? 'bg-leaf/15 text-leaf-dark'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            Status:{' '}
            {isFailed
              ? 'TRANSACTION FAILED'
              : isAbandoned
              ? 'PAYMENT ABANDONED (UNPAID)'
              : isUnconfirmed
              ? 'UNPAID — PENDING VERIFICATION'
              : isSuccess
              ? 'PAYMENT SUCCESSFUL'
              : orderResult.status}
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold text-forest">
            {isFailed
              ? 'Transaction Failed'
              : isAbandoned
              ? 'Payment Abandoned'
              : isUnconfirmed
              ? 'Payment Pending / Unconfirmed'
              : isSuccess
              ? 'Payment Successful'
              : 'Order Created — Awaiting Payment Verification'}
          </h1>
          <p className="mt-2 text-sm text-forest/75">{orderResult.message}</p>
          <div className="mt-6 rounded-2xl bg-cream p-4 text-left text-xs text-forest/80">
            <p>
              <strong>Order Reference:</strong> {orderResult.orderId}
            </p>
            {orderResult.razorpayOrderId && (
              <p className="mt-1">
                <strong>Razorpay Order ID:</strong> {orderResult.razorpayOrderId}
              </p>
            )}
            <p className="mt-1">
              <strong>Payable Total:</strong> ₹{(orderResult.paidAmount ?? finalTotal).toLocaleString('en-IN')}
            </p>
          </div>

          {!isFailed && !isAbandoned && !isSuccess && orderResult.qrDataUrl && !orderResult.isMobile && (
            <div className="mt-6 rounded-2xl border border-plum/15 bg-cream p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-magenta">
                  <QrCode className="h-4 w-4" />
                  Scan &amp; Pay via {orderResult.methodLabel || 'UPI'}
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                  <Clock className="h-3.5 w-3.5" />
                  QR Valid: {formattedCountdown}
                </div>
              </div>
              <div className="mt-3 flex justify-center">
                <img
                  src={orderResult.qrDataUrl}
                  alt={`UPI QR Code for Order ${orderResult.orderId}`}
                  className="h-52 w-52 rounded-xl border border-plum/15 bg-white p-2 shadow-soft"
                />
              </div>
              <p className="mt-3 text-xs text-forest/75">
                Admin UPI ID: <strong>{SITE_CONFIG.upiId}</strong> · Amount:{' '}
                <strong>₹{(orderResult.paidAmount ?? finalTotal).toLocaleString('en-IN')}</strong>
              </p>
              <button
                type="button"
                onClick={handleConfirmUpiPayment}
                disabled={confirmingPayment}
                className="btn-primary mt-4 w-full sm:w-auto"
              >
                <CheckCircle2 className="h-4 w-4" />
                {confirmingPayment ? 'Confirming...' : 'I Have Completed Payment'}
              </button>
            </div>
          )}

          {!isFailed && !isAbandoned && !isSuccess && orderResult.isMobile && orderResult.upiDeepLink && (
            <div className="mt-5 space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                <Clock className="h-3.5 w-3.5" />
                Payment Link Valid: {formattedCountdown}
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <a
                  href={orderResult.upiDeepLink}
                  className="btn-primary inline-flex items-center gap-2 text-xs"
                >
                  <Smartphone className="h-4 w-4" />
                  Open {orderResult.methodLabel || 'UPI'} App
                </a>
                {orderResult.upiUri && (
                  <a
                    href={orderResult.upiUri}
                    className="btn-secondary inline-flex items-center gap-2 text-xs"
                  >
                    Choose Any UPI App
                  </a>
                )}
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleConfirmUpiPayment}
                  disabled={confirmingPayment}
                  className="btn-gold text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {confirmingPayment ? 'Confirming...' : 'I Have Completed Payment'}
                </button>
              </div>
            </div>
          )}

          {(isFailed || isAbandoned) && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
              {isAbandoned
                ? 'Checkout was closed before payment completed. Your order remains unpaid.'
                : 'Payment failed or the 1-minute QR timer expired (0.00). No payment was recorded — please try again.'}
            </div>
          )}

          {isUnconfirmed && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
              Your order is saved as <strong>PENDING_PAYMENT (Unpaid)</strong> until payment is confirmed by the payment provider.
            </div>
          )}

          {isSuccess && (
            <div className="mt-6 rounded-2xl border border-leaf/30 bg-leaf/10 p-4 text-xs font-medium text-leaf-dark">
              Payment received! Returning you to <strong>My Orders</strong>...
            </div>
          )}

          <p className="mt-4 text-xs text-forest/60">
            Order summary has been sent to <strong>{SITE_CONFIG.businessEmail}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isSuccess ? (
              <Link to="/account?tab=orders" className="btn-primary">
                Go to My Orders
              </Link>
            ) : (
              <>
                {orderResult.whatsappNotifyUrl && !isFailed && (
                  <a
                    href={orderResult.whatsappNotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-leaf px-6 py-3 text-xs font-semibold text-white shadow-soft hover:bg-leaf-dark"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Order Alert on WhatsApp ({SITE_CONFIG.phone})
                  </a>
                )}
                <Link to="/shop" className="btn-primary">
                  {isFailed ? 'Try Again in Shop' : 'Continue Exploring'}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">Checkout</h1>

      {/* Step 1: Confirm Order & Optional Bloom Points Discount (Shown BEFORE Address & Payment) */}
      <div className="mt-8 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-magenta">
              Step 1 of 3
            </span>
            <h2 className="font-display text-2xl font-semibold text-forest">
              Confirm Order &amp; Bloom Points
            </h2>
          </div>
          {orderConfirmed && (
            <button
              type="button"
              onClick={() => setOrderConfirmed(false)}
              className="rounded-full border border-plum/20 px-3.5 py-1 text-xs font-semibold text-plum hover:border-magenta hover:text-magenta"
            >
              Edit Order / Points
            </button>
          )}
        </div>

        <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto pr-1 text-xs">
          {cart.map((item) => (
            <div key={item.product.id} className="flex justify-between gap-2 border-b border-forest/5 pb-2">
              <span className="text-forest/80">
                {item.product.name} × {item.quantity}
              </span>
              <span className="font-semibold text-forest">
                ₹{(item.product.priceInr * item.quantity).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-forest/10 pt-4 text-sm">
          <div className="flex justify-between text-forest/75">
            <span>Subtotal</span>
            <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Promo Discount</span>
              <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-forest/75">
            <span>Delivery</span>
            <span>{deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}</span>
          </div>
          <div className="flex justify-between text-forest/80 font-medium">
            <span>Actual Order Amount</span>
            <span>₹{actualTotal.toLocaleString('en-IN')}</span>
          </div>

          {availablePoints >= 10 && !orderConfirmed && (
            <div className="rounded-xl border border-amber-300/60 bg-amber-50/70 p-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-forest">
                  <Award className="h-4 w-4 text-amber-600" />
                  Use Bloom Points ({availablePoints.toLocaleString('en-IN')} pts avail. · 10 pts = ₹1)
                </span>
                <input
                  type="checkbox"
                  checked={useBloomPoints}
                  onChange={(e) => setUseBloomPoints(e.target.checked)}
                  className="h-4 w-4 accent-magenta"
                />
              </label>
              {pointsDiscount > 0 && (
                <p className="mt-1 text-[11px] font-medium text-amber-800">
                  Saving ₹{pointsDiscount.toLocaleString('en-IN')} using {pointsToRedeem} Bloom Points
                </p>
              )}
            </div>
          )}

          {pointsDiscount > 0 && (
            <div className="flex justify-between text-amber-700 font-medium">
              <span>Bloom Points Discount ({pointsToRedeem} pts)</span>
              <span>-₹{pointsDiscount.toLocaleString('en-IN')}</span>
            </div>
          )}

          <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-bold text-forest">
            <span>Payable Amount</span>
            <span>₹{finalTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {!orderConfirmed && (
          <button
            type="button"
            onClick={() => setOrderConfirmed(true)}
            className="btn-primary mt-5 w-full sm:w-auto"
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirm Order &amp; Continue to Address
          </button>
        )}
      </div>

      {/* Step 2 & 3: Shipping Address & Payment (Shown after Confirm Order) */}
      {orderConfirmed && (
      <form onSubmit={handleCheckout} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft lg:col-span-2 sm:p-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-magenta">
              Step 2 &amp; 3
            </span>
            <h2 className="font-display text-2xl font-semibold text-forest">
              Shipping Address &amp; Payment
            </h2>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-forest">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">Email Address *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">Phone Number *</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">PIN Code *</label>
              <input
                required
                maxLength={6}
                placeholder="6-digit PIN (e.g. 560019)"
                value={form.pincode}
                onChange={(e) => {
                  const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setForm((prev) => ({ ...prev, pincode: pin }));
                  if (pin.length === 6) {
                    void lookupIndianPincode(pin).then((loc) => {
                      if (!loc) return;
                      setForm((prev) => ({
                        ...prev,
                        city: loc.city || prev.city,
                        state: loc.state || prev.state,
                      }));
                    });
                  }
                }}
                className="input-luxury mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-forest">Street Address *</label>
              <input
                required
                value={form.addressLine1}
                onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">State *</label>
              <input
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-forest">
            <input
              type="checkbox"
              checked={form.sameBilling}
              onChange={(e) => setForm({ ...form, sameBilling: e.target.checked })}
              className="rounded accent-forest"
            />
            Billing address is the same as shipping address
          </label>

          {!form.sameBilling && (
            <div>
              <label className="text-xs font-semibold text-forest">Billing Address *</label>
              <textarea
                required
                rows={2}
                value={form.billingAddress}
                onChange={(e) => setForm({ ...form, billingAddress: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
          )}

          <div className="rounded-2xl border border-forest/10 bg-cream p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
              <CreditCard className="h-4 w-4 text-gold-dark" />
              Select Payment Method
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { id: 'GPAY', label: 'Google Pay (GPay)', sub: 'Instant UPI via Razorpay' },
                { id: 'PHONEPE', label: 'PhonePe', sub: 'Instant UPI via Razorpay' },
                { id: 'PAYTM', label: 'Paytm', sub: 'UPI / Wallet via Razorpay' },
                { id: 'RAZORPAY', label: 'Cards / Netbanking', sub: 'All Banks via Razorpay' },
                { id: 'COD', label: 'Cash on Delivery (COD)', sub: 'Pay Cash / UPI on arrival' },
              ].map((m) => {
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-magenta bg-blush/60 shadow-sm ring-2 ring-magenta/20'
                        : 'border-forest/15 bg-white hover:border-magenta/40'
                    }`}
                  >
                    <p className="text-xs font-bold text-plum">{m.label}</p>
                    <p className="mt-0.5 text-[10px] text-plum/65">{m.sub}</p>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-forest/70">
              Online payments (GPay, PhonePe, Paytm, Cards) are verified via Razorpay signature on
              our backend.
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl border border-forest/10 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-forest">Order Summary</h2>
          <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1 text-xs">
            {cart.map((item) => (
              <div key={item.product.id} className="flex justify-between gap-2">
                <span className="text-forest/80">
                  {item.product.name} × {item.quantity}
                </span>
                <span className="font-semibold text-forest">
                  ₹{(item.product.priceInr * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-forest/10 pt-4 text-sm">
            <div className="flex justify-between text-forest/75">
              <span>Subtotal</span>
              <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between text-amber-700 font-medium">
                <span>Bloom Points ({pointsToRedeem} pts)</span>
                <span>-₹{pointsDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-forest/75">
              <span>Delivery</span>
              <span>{deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-bold text-forest">
              <span>Total</span>
              <span>₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
            <Lock className="h-4 w-4" />
            {submitting ? 'Creating Order...' : 'Make Payment'}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-forest/60">
            <ShieldCheck className="h-3.5 w-3.5 text-forest" />
            256-bit TLS &amp; Backend Signature Verification
          </p>
        </div>
      </form>
      )}
    </div>
  );
};
