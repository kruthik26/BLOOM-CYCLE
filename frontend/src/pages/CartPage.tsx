import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const DISCOUNT_CODES: Record<string, number> = {
  BLOOM10: 0.1,
  GREEN15: 0.15,
};

export const CartPage: React.FC = () => {
  const { cart, cartSubtotal, updateCartQty, removeFromCart } = useApp();
  const navigate = useNavigate();
  const [promo, setPromo] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState('');

  const discountRate = appliedCode ? DISCOUNT_CODES[appliedCode] || 0 : 0;
  const discountAmount = Math.round(cartSubtotal * discountRate);
  const deliveryCharge = cartSubtotal === 0 ? 0 : cartSubtotal >= 999 ? 0 : 79;
  const finalTotal = Math.max(0, cartSubtotal - discountAmount + deliveryCharge);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promo.trim().toUpperCase();
    if (DISCOUNT_CODES[code]) {
      setAppliedCode(code);
      setPromoMsg(`Code ${code} applied (${DISCOUNT_CODES[code] * 100}% off).`);
    } else {
      setAppliedCode(null);
      setPromoMsg('Invalid code. Try BLOOM10 or GREEN15.');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest/10 text-forest">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-display text-4xl font-semibold text-forest">
          Your Cart is Empty
        </h1>
        <p className="mt-3 text-sm text-forest/70">
          Discover handcrafted soaps, soy candles, incense, and keepsakes made from rescued flowers.
        </p>
        <Link to="/shop" className="btn-primary mt-8">
          Explore the Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">
        Shopping Cart
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {cart.map((item) => (
            <div
              key={item.product.id}
              className="flex flex-col gap-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft sm:flex-row sm:items-center"
            >
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="h-24 w-28 rounded-xl object-cover"
              />
              <div className="flex-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-earth">
                  {item.product.category}
                </span>
                <Link
                  to={`/shop/${item.product.id}`}
                  className="mt-0.5 block font-display text-xl font-semibold text-forest hover:underline"
                >
                  {item.product.name}
                </Link>
                {item.customization && (
                  <p className="mt-1 text-xs text-forest/65">
                    Customization: {item.customization}
                  </p>
                )}
                <p className="mt-1 text-sm font-bold text-forest">
                  ₹{item.product.priceInr.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border border-forest/20 bg-cream">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                    className="p-2 text-forest"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold text-forest">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                    className="p-2 text-forest"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.product.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-forest/50 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl border border-forest/10 bg-white p-6 shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-forest">Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="mt-5 flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-3 h-4 w-4 text-forest/45" />
              <input
                type="text"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Promo code (e.g. BLOOM10)"
                className="input-luxury pl-9 py-2.5 text-xs"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-600"
            >
              Apply
            </button>
          </form>
          {promoMsg && <p className="mt-2 text-xs text-earth-dark">{promoMsg}</p>}

          <div className="mt-6 space-y-3 border-t border-forest/10 pt-5 text-sm">
            <div className="flex justify-between text-forest/75">
              <span>Subtotal</span>
              <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCode})</span>
                <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-forest/75">
              <span>Delivery</span>
              <span>{deliveryCharge === 0 ? 'Free (Orders ₹999+)' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-bold text-forest">
              <span>Final Total</span>
              <span>₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate('/checkout', {
                state: { appliedCode, discountAmount, deliveryCharge, finalTotal },
              })
            }
            className="btn-primary mt-6 w-full"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
