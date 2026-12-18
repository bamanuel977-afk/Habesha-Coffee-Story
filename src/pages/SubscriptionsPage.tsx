import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { Product, SubscriptionRecord } from '../types';

export const SubscriptionsPage: React.FC = () => {
  const { isAuthenticated, currency, notify } = useApp();
  const navigate = useNavigate();
  const [beans, setBeans] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [cadence, setCadence] = useState<'weekly' | 'monthly'>('monthly');
  const [weight, setWeight] = useState<'250g' | '500g' | '1kg'>('500g');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mySubscriptions, setMySubscriptions] = useState<SubscriptionRecord[]>([]);

  const loadMySubs = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await apiFetch<{ subscriptions: SubscriptionRecord[] }>('/api/account/me');
      setMySubscriptions(res.subscriptions || []);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    apiFetch<{ products: Product[] }>('/api/products')
      .then((res) => {
        const coffeeOnly = (res.products || []).filter((p) =>
          ['yirgacheffe', 'sidama', 'guji', 'harar', 'limu', 'ground-coffee'].includes(
            p.categorySlug
          )
        );
        setBeans(coffeeOnly);
        if (coffeeOnly.length > 0) setSelectedProductId(coffeeOnly[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadMySubs();
  }, [isAuthenticated]);

  const activeBean = beans.find((b) => b.id === selectedProductId) || beans[0];
  const weightMult = weight === '1kg' ? 3.4 : weight === '500g' ? 1.8 : 0.95;
  const subPriceEtb = activeBean ? Math.round(activeBean.basePriceEtb * weightMult * 0.9) : 2200;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/signin?redirect=/subscriptions');
      return;
    }
    if (!activeBean) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ subscription: SubscriptionRecord; billingNotice: string }>(
        '/api/subscriptions',
        {
          method: 'POST',
          body: JSON.stringify({
            productId: activeBean.id,
            cadence,
            weightLabel: weight,
            deliveryAddress,
          }),
        }
      );
      notify(res.billingNotice, 'success');
      setDeliveryAddress('');
      await loadMySubs();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to create subscription.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const updateSubStatus = async (id: number, status: 'active' | 'paused' | 'cancelled') => {
    try {
      await apiFetch(`/api/subscriptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Subscription ${status}.`, 'info');
      await loadMySubs();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to update subscription.', 'error');
    }
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Recurring Roastery Dispatch · 10% Member Privilege
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Ethiopian Coffee Subscriptions
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E3D8C7]">
            Receive freshly roasted single-origin Ethiopian beans on your weekly or monthly rhythm.
            Pause, switch origins, or cancel anytime from your account.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <form
            onSubmit={handleSubscribe}
            className="space-y-7 border border-[#E3D8C7] bg-[#FAF7F2] p-8 lg:col-span-7"
          >
            <div className="flex items-center gap-2 text-xs text-[#593C29]">
              <RefreshCw className="h-4 w-4 text-[#C4A06B]" />
              <span>Roasted to Order · Pause or Cancel Anytime</span>
            </div>

            <div>
              <label htmlFor="sub-product" className="block text-xs font-semibold uppercase tracking-wide">
                Select Ethiopian Coffee
              </label>
              <select
                id="sub-product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
                className="mt-2 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-4 py-3 text-sm"
              >
                {beans.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.region} ({b.roastLevel})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">Delivery Frequency</p>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {(['weekly', 'monthly'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCadence(c)}
                      className={`border py-2.5 text-xs font-semibold capitalize cursor-pointer ${
                        cadence === c
                          ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                          : 'border-[#CFC0A8] bg-[#F4EFE5]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">Bag Weight</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['250g', '500g', '1kg'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(w)}
                      className={`border py-2.5 font-mono text-xs cursor-pointer ${
                        weight === w
                          ? 'border-[#21170F] bg-[#21170F] text-[#D7B98A]'
                          : 'border-[#CFC0A8] bg-[#F4EFE5]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="sub-address" className="block text-xs font-semibold uppercase tracking-wide">
                Delivery Address
              </label>
              <input
                id="sub-address"
                type="text"
                required
                minLength={5}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Sub-city, street, apartment / office landmark, Addis Ababa"
                className="mt-2 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-4 py-3 text-sm"
              />
            </div>

            <div className="border-t border-[#E3D8C7] pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#593C29]">Per {cadence} dispatch (includes 10% savings)</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">
                  {formatMoney(subPriceEtb, currency)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#21170F] px-7 py-3.5 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
              >
                {isAuthenticated
                  ? submitting
                    ? 'Saving Plan...'
                    : 'Activate Subscription Schedule'
                  : 'Sign In to Subscribe'}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#593C29]">
              Billing transparency: Automatic recurring bank debits are only initiated once official
              merchant recurring authorization is enabled. Until then, each scheduled dispatch is
              confirmed with you prior to courier delivery.
            </p>
          </form>

          {/* Active Subscriptions Panel */}
          <div className="lg:col-span-5">
            <div className="border border-[#E3D8C7] bg-[#21170F] p-7 text-[#F4EFE5]">
              <h2 className="font-serif text-2xl font-semibold">Your Active Plans</h2>
              {!isAuthenticated ? (
                <div className="mt-4">
                  <p className="text-sm text-[#E3D8C7]">
                    Sign in to view upcoming delivery dates, pause dispatches, or modify your
                    subscription preferences.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="/signin?redirect=/subscriptions"
                      className="bg-[#D7B98A] px-5 py-2.5 text-xs font-semibold text-[#21170F] hover:bg-[#E5CBA1]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup?redirect=/subscriptions"
                      className="border border-[#D7B98A]/60 px-5 py-2.5 text-xs font-semibold text-[#F4EFE5] hover:border-[#D7B98A]"
                    >
                      Create Account
                    </Link>
                  </div>
                </div>
              ) : mySubscriptions.length === 0 ? (
                <p className="mt-4 text-sm text-[#E3D8C7]/80">
                  You have no coffee subscriptions yet. Configure your preferred Ethiopian harvest
                  on the left.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {mySubscriptions.map((sub) => (
                    <div key={sub.id} className="border border-[#D7B98A]/25 bg-[#2D1F15] p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F4EFE5]">{sub.productName}</p>
                          <p className="mt-0.5 text-xs text-[#E3D8C7]/75">
                            {sub.cadence} · {sub.weightLabel} · Next: {sub.nextDeliveryDate}
                          </p>
                        </div>
                        <span className="font-mono text-xs uppercase text-[#D7B98A]">
                          {sub.status}
                        </span>
                      </div>
                      <p className="mt-2 font-mono text-sm tabular-nums text-[#F4EFE5]">
                        {formatMoney(sub.priceEtb, currency)}
                      </p>
                      <p className="mt-1 text-xs text-[#E3D8C7]/70">{sub.deliveryAddress}</p>
                      <div className="mt-3 flex gap-2">
                        {sub.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => updateSubStatus(sub.id, 'paused')}
                            className="border border-[#D7B98A]/40 px-3 py-1 text-xs text-[#F4EFE5] hover:border-[#D7B98A] cursor-pointer"
                          >
                            Pause
                          </button>
                        )}
                        {sub.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => updateSubStatus(sub.id, 'active')}
                            className="bg-[#D7B98A] px-3 py-1 text-xs font-semibold text-[#21170F] cursor-pointer"
                          >
                            Resume
                          </button>
                        )}
                        {sub.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => updateSubStatus(sub.id, 'cancelled')}
                            className="border border-[#8C2F1B] px-3 py-1 text-xs text-[#E3D8C7] hover:bg-[#8C2F1B] cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
