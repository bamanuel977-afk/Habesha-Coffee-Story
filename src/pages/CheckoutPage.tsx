import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { OrderRecord } from '../types';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotalEtb,
    clearCart,
    currency,
    profile,
    siteContent,
    paymentIntegrations,
    notify,
  } = useApp();

  const [customerName, setCustomerName] = useState(profile?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Addis Ababa');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'telebirr' | 'cbebirr' | 'bank_transfer' | 'cod'
  >('bank_transfer');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountEtb: number;
    description: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    order: OrderRecord;
    paymentGuidance: {
      provider: string;
      providerRef: string;
      status: string;
      merchantApiConfigured: boolean;
      bankAccount?: string;
    };
  } | null>(null);

  useEffect(() => {
    if (profile) {
      if (!customerName) setCustomerName(profile.fullName);
      if (!customerEmail) setCustomerEmail(profile.email);
      if (!customerPhone) setCustomerPhone(profile.phone);
    }
  }, [profile, customerName, customerEmail, customerPhone]);

  const discountEtb = appliedCoupon?.discountEtb || 0;
  const freeThreshold = siteContent.freeDeliveryThresholdEtb || 3500;
  const baseDeliveryFee = siteContent.deliveryFeeEtb || 250;
  const deliveryFeeEtb =
    deliveryMethod === 'pickup'
      ? 0
      : cartSubtotalEtb - discountEtb >= freeThreshold
      ? 0
      : baseDeliveryFee;
  const totalEtb = Math.max(0, cartSubtotalEtb - discountEtb + deliveryFeeEtb);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await apiFetch<{
        code: string;
        discountEtb: number;
        description: string;
      }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotalEtb: cartSubtotalEtb }),
      });
      setAppliedCoupon(res);
      notify(`Applied ${res.code} (-${formatMoney(res.discountEtb, currency)})`, 'success');
    } catch (err: unknown) {
      setAppliedCoupon(null);
      notify(err instanceof Error ? err.message : 'Coupon invalid.', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setPlacingOrder(true);
    try {
      const res = await apiFetch<{
        order: OrderRecord;
        paymentGuidance: {
          provider: string;
          providerRef: string;
          status: string;
          merchantApiConfigured: boolean;
          bankAccount?: string;
        };
      }>('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryMethod,
          deliveryAddress,
          city,
          deliveryNotes,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
          currency,
          items: cart.map((i) => ({
            productId: i.productId,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
            customMetadata: i.customMetadata,
          })),
        }),
      });
      setConfirmed(res);
      clearCart();
      notify(`Order ${res.order.referenceNumber} recorded.`, 'success');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Checkout failed.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmed) {
    return (
      <div className="bg-[#F4EFE5] pt-28 pb-24 text-[#21170F]">
        <div className="mx-auto max-w-3xl px-6">
          <div className="border border-[#334536]/40 bg-[#FAF7F2] p-8 sm:p-10">
            <div className="flex items-center gap-3 text-[#334536]">
              <CheckCircle2 className="h-6 w-6" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                Order Recorded · Server Verified Totals
              </span>
            </div>
            <h1 className="mt-3 font-serif text-4xl font-semibold">
              Order #{confirmed.order.referenceNumber}
            </h1>
            <p className="mt-2 text-sm text-[#593C29]">
              Status: <strong>{confirmed.order.orderStatus.replace(/_/g, ' ')}</strong> · Payment
              State: <strong>{confirmed.order.paymentStatus.replace(/_/g, ' ')}</strong>
            </p>

            {/* Honest Payment Verification Instructions */}
            <div className="mt-6 border border-[#D7B98A]/50 bg-[#21170F] p-6 text-[#F4EFE5]">
              <p className="text-xs uppercase tracking-[0.16em] text-[#D7B98A]">
                Payment Verification Next Step ({confirmed.paymentGuidance.provider.replace('_', ' ')})
              </p>
              <p className="mt-2 font-mono text-xs text-[#E3D8C7]">
                Payment Ref: {confirmed.paymentGuidance.providerRef}
              </p>
              {confirmed.paymentGuidance.provider === 'bank_transfer' && (
                <p className="mt-2 text-sm text-[#F4EFE5]">
                  Please transfer{' '}
                  <strong>{formatMoney(confirmed.order.totalEtb, currency)}</strong> to{' '}
                  <strong>{confirmed.paymentGuidance.bankAccount}</strong> quoting reference{' '}
                  <strong>{confirmed.order.referenceNumber}</strong>. Our treasury team will verify
                  the transfer and update your order status.
                </p>
              )}
              {confirmed.paymentGuidance.provider === 'cod' && (
                <p className="mt-2 text-sm text-[#F4EFE5]">
                  Please have{' '}
                  <strong>{formatMoney(confirmed.order.totalEtb, currency)}</strong> ready upon
                  courier delivery or Addis Ababa flagship pickup.
                </p>
              )}
              {(confirmed.paymentGuidance.provider === 'telebirr' ||
                confirmed.paymentGuidance.provider === 'cbebirr') && (
                <p className="mt-2 text-sm text-[#F4EFE5]">
                  {confirmed.paymentGuidance.merchantApiConfigured
                    ? 'A secure merchant checkout request has been initiated. Your order will automatically move to Payment Confirmed once the provider webhook verifies settlement.'
                    : `Live ${confirmed.paymentGuidance.provider.toUpperCase()} merchant API credentials are not yet configured in server environment variables. Your order is safely saved as Awaiting Verification — never marked paid prematurely — and can be verified in the Admin Dashboard once transfer receipt is confirmed.`}
                </p>
              )}
            </div>

            <div className="mt-6 border-t border-[#E3D8C7] pt-5 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#593C29]">Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(confirmed.order.subtotalEtb, currency)}
                </span>
              </div>
              {confirmed.order.discountEtb > 0 && (
                <div className="flex justify-between py-1 text-[#334536]">
                  <span>Discount ({confirmed.order.couponCode})</span>
                  <span className="font-mono tabular-nums">
                    - {formatMoney(confirmed.order.discountEtb, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-1">
                <span className="text-[#593C29]">Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {confirmed.order.deliveryFeeEtb === 0
                    ? 'Complimentary'
                    : formatMoney(confirmed.order.deliveryFeeEtb, currency)}
                </span>
              </div>
              <div className="mt-2 flex justify-between border-t border-[#E3D8C7] pt-3 text-base font-semibold">
                <span>Total Due</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(confirmed.order.totalEtb, currency)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/account"
                className="bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5]"
              >
                View Order in Account
              </Link>
              <Link
                to="/coffee"
                className="border border-[#21170F]/30 px-6 py-3 text-xs font-semibold text-[#21170F]"
              >
                Continue Exploring Coffee
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-[#F4EFE5] pt-36 pb-24 text-center text-[#21170F]">
        <h1 className="font-serif text-3xl font-semibold">Your Coffee Bag Is Empty</h1>
        <p className="mt-2 text-sm text-[#593C29]">
          Add single-origin harvests or ceremony equipment before checking out.
        </p>
        <Link
          to="/coffee"
          className="mt-6 inline-block bg-[#21170F] px-7 py-3 text-xs font-semibold text-[#F4EFE5]"
        >
          Browse Our Coffee
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-12 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">Secure Checkout</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold">Complete Your Order</h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <form onSubmit={handlePlaceOrder} className="grid gap-12 lg:grid-cols-12">
          {/* Left: Customer, Delivery & Payment */}
          <div className="space-y-8 lg:col-span-7">
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">01. Contact Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="co-name" className="block text-xs font-medium">
                    Full Name
                  </label>
                  <input
                    id="co-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs font-medium">
                    Email Address
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-medium">
                    Phone Number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+251 9..."
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">02. Fulfillment & Delivery</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`border py-3 text-xs font-semibold cursor-pointer ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                      : 'border-[#CFC0A8] bg-[#F4EFE5]'
                  }`}
                >
                  Home / Office Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`border py-3 text-xs font-semibold cursor-pointer ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                      : 'border-[#CFC0A8] bg-[#F4EFE5]'
                  }`}
                >
                  Store Pickup (Bole Flagship)
                </button>
              </div>

              {deliveryMethod === 'delivery' && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="co-addr" className="block text-xs font-medium">
                      Delivery Address
                    </label>
                    <input
                      id="co-addr"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street, sub-city, building / house number"
                      className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-city" className="block text-xs font-medium">
                      City
                    </label>
                    <input
                      id="co-city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-notes" className="block text-xs font-medium">
                      Delivery Instructions
                    </label>
                    <input
                      id="co-notes"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="Gate code, landmark, preferred window"
                      className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">03. Payment Method</h2>
                <span className="inline-flex items-center gap-1 text-xs text-[#334536]">
                  <ShieldCheck className="h-4 w-4" />
                  No PINs or passwords requested
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  {
                    id: 'bank_transfer',
                    title: 'Bank Transfer (CBE / Awash / Dashen)',
                    note: 'Receive instant order reference; verified by treasury before dispatch.',
                  },
                  {
                    id: 'telebirr',
                    title: 'Telebirr Merchant Payment',
                    note: paymentIntegrations.telebirrConfigured
                      ? 'Official Telebirr merchant API enabled.'
                      : 'Merchant API gateway awaiting credentials; creates Awaiting Verification reference safely.',
                  },
                  {
                    id: 'cbebirr',
                    title: 'CBE Birr Merchant Payment',
                    note: paymentIntegrations.cbebirrConfigured
                      ? 'Official CBE Birr merchant API enabled.'
                      : 'Merchant API gateway awaiting credentials; creates Awaiting Verification reference safely.',
                  },
                  ...(siteContent.codEnabled
                    ? [
                        {
                          id: 'cod',
                          title: 'Cash on Delivery (Addis Ababa)',
                          note: 'Pay exact order total in ETB to our uniformed courier upon arrival.',
                        },
                      ]
                    : []),
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                      paymentMethod === opt.id
                        ? 'border-[#21170F] bg-[#F4EFE5]'
                        : 'border-[#E3D8C7] bg-[#FAF7F2]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() =>
                        setPaymentMethod(
                          opt.id as 'telebirr' | 'cbebirr' | 'bank_transfer' | 'cod'
                        )
                      }
                      className="mt-1 accent-[#21170F]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#21170F]">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-[#593C29]">{opt.note}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary & Promo Code */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">Order Summary</h2>
              <ul className="mt-4 divide-y divide-[#E3D8C7]">
                {cart.map((item) => (
                  <li key={item.localKey} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#21170F]">{item.itemTitle}</p>
                      <p className="text-[#593C29]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums font-medium">
                      {formatMoney(item.unitPriceEtb * item.quantity, currency)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Coupon Input */}
              <div className="mt-5 flex border border-[#CFC0A8] bg-[#F4EFE5]">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (e.g. HABESHA10)"
                  className="w-full bg-transparent px-3 py-2 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="bg-[#21170F] px-4 text-xs font-semibold text-[#F4EFE5] cursor-pointer whitespace-nowrap"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>

              <dl className="mt-6 space-y-2 border-t border-[#E3D8C7] pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#593C29]">Subtotal</dt>
                  <dd className="font-mono tabular-nums">{formatMoney(cartSubtotalEtb, currency)}</dd>
                </div>
                {discountEtb > 0 && (
                  <div className="flex justify-between text-[#334536]">
                    <dt>Discount ({appliedCoupon?.code})</dt>
                    <dd className="font-mono tabular-nums">- {formatMoney(discountEtb, currency)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[#593C29]">Delivery</dt>
                  <dd className="font-mono tabular-nums">
                    {deliveryFeeEtb === 0 ? 'Complimentary' : formatMoney(deliveryFeeEtb, currency)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#E3D8C7] pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd className="font-mono tabular-nums">{formatMoney(totalEtb, currency)}</dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={placingOrder}
                className="mt-6 w-full bg-[#21170F] py-3.5 text-sm font-semibold text-[#F4EFE5] hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
              >
                {placingOrder ? 'Verifying Inventory & Totals...' : 'Place Order'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
