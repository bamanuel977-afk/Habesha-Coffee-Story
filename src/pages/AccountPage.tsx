import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LogOut, Trash2 } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type {
  Address,
  OrderRecord,
  Product,
  ReservationRecord,
  SubscriptionRecord,
  UserProfile,
} from '../types';

type TabKey = 'orders' | 'bookings' | 'favorites' | 'subscriptions' | 'addresses' | 'profile';

export const AccountPage: React.FC = () => {
  const { profile, isAuthenticated, authLoading, logout, refreshProfile, currency, notify } =
    useApp();

  const [tab, setTab] = useState<TabKey>('orders');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('Addis Ababa');

  const loadAccount = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await apiFetch<{
        user: UserProfile;
        orders: OrderRecord[];
        reservations: ReservationRecord[];
        favorites: Product[];
        subscriptions: SubscriptionRecord[];
        addresses: Address[];
      }>('/api/account/me');
      setOrders(res.orders || []);
      setReservations(res.reservations || []);
      setFavorites(res.favorites || []);
      setSubscriptions(res.subscriptions || []);
      setAddresses(res.addresses || []);
      setFullName(res.user.fullName || '');
      setPhone(res.user.phone || '');
      setNewsletterOptIn(Boolean(res.user.newsletterOptIn));
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to load account.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, [isAuthenticated]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, phone, newsletterOptIn }),
      });
      await refreshProfile();
      notify('Profile updated.', 'success');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/account/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label: addrLabel,
          fullName: addrName,
          phone: addrPhone,
          street: addrStreet,
          city: addrCity,
          isDefault: addresses.length === 0,
        }),
      });
      setAddrStreet('');
      notify('Delivery address saved.', 'success');
      await loadAccount();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Could not save address.', 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await apiFetch(`/api/account/addresses/${id}`, { method: 'DELETE' });
      notify('Address removed.', 'info');
      await loadAccount();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Could not delete address.', 'error');
    }
  };

  const handleSubAction = async (id: number, status: 'active' | 'paused' | 'cancelled') => {
    try {
      await apiFetch(`/api/subscriptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Subscription marked ${status}.`, 'info');
      await loadAccount();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to update subscription.', 'error');
    }
  };

  if (authLoading) {
    return <div className="pt-36 pb-24 text-center text-sm text-[#593C29]">Loading account...</div>;
  }

  if (!isAuthenticated || !profile) {
    return <Navigate to="/signin?redirect=/account" replace />;
  }

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-14 text-[#F4EFE5]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 sm:flex-row sm:items-end lg:px-10">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
              Customer Account Portal
            </p>
            <h1 className="mt-1 font-serif text-4xl font-semibold">
              {profile.fullName || profile.email}
            </h1>
            <p className="mt-1 text-xs text-[#E3D8C7]/80">{profile.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 border border-[#D7B98A]/45 px-5 py-2.5 text-xs text-[#F4EFE5] hover:border-[#D7B98A] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        {/* Account Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E3D8C7] pb-5">
          {(
            [
              ['orders', `Orders (${orders.length})`],
              ['bookings', `Bookings (${reservations.length})`],
              ['favorites', `Favorites (${favorites.length})`],
              ['subscriptions', `Subscriptions (${subscriptions.length})`],
              ['addresses', `Addresses (${addresses.length})`],
              ['profile', 'Profile & Preferences'],
            ] as Array<[TabKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                tab === key
                  ? 'bg-[#21170F] text-[#F4EFE5]'
                  : 'border border-[#CFC0A8] bg-[#FAF7F2] text-[#3D281B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="mt-8 text-sm text-[#593C29]">Refreshing account records...</p>}

        {/* ORDERS TAB */}
        {!loading && tab === 'orders' && (
          <div className="mt-8 space-y-5">
            {orders.length === 0 ? (
              <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-10 text-center">
                <p className="font-serif text-2xl">No orders placed yet</p>
                <Link
                  to="/coffee"
                  className="mt-4 inline-block bg-[#21170F] px-6 py-2.5 text-xs font-semibold text-[#F4EFE5]"
                >
                  Explore Our Coffee
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article key={order.id} className="border border-[#E3D8C7] bg-[#FAF7F2] p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E3D8C7] pb-4">
                    <div>
                      <p className="font-mono text-sm font-semibold">{order.referenceNumber}</p>
                      <p className="text-xs text-[#593C29]">
                        {new Date(order.createdAt).toLocaleString()} ·{' '}
                        {order.paymentMethod.replace('_', ' ')} · Payment:{' '}
                        {order.paymentStatus.replace('_', ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-base font-semibold tabular-nums">
                        {formatMoney(order.totalEtb, currency)}
                      </p>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#334536]">
                        {order.orderStatus.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                  {order.items && order.items.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#3D281B]">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>
                            {item.productName} ({item.variantLabel}) × {item.quantity}
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatMoney(item.unitPriceEtb * item.quantity, currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))
            )}
          </div>
        )}

        {/* BOOKINGS TAB */}
        {!loading && tab === 'bookings' && (
          <div className="mt-8 space-y-4">
            {reservations.length === 0 ? (
              <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-10 text-center">
                <p className="font-serif text-2xl">No table or ceremony reservations</p>
                <Link
                  to="/locations"
                  className="mt-4 inline-block bg-[#21170F] px-6 py-2.5 text-xs font-semibold text-[#F4EFE5]"
                >
                  Reserve a Coffee Ceremony
                </Link>
              </div>
            ) : (
              reservations.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-5"
                >
                  <div>
                    <p className="font-mono text-xs text-[#593C29]">{b.referenceCode}</p>
                    <p className="mt-0.5 font-serif text-xl font-semibold capitalize">
                      {b.reservationType.replace('_', ' ')} · {b.guestCount} Guests
                    </p>
                    <p className="text-xs text-[#593C29]">
                      {b.reservationDate} at {b.reservationTime}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold uppercase text-[#334536]">
                    {b.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* FAVORITES TAB */}
        {!loading && tab === 'favorites' && (
          <div className="mt-8">
            {favorites.length === 0 ? (
              <p className="text-sm text-[#593C29]">
                Tap the heart icon on any coffee in our store to save it here.
              </p>
            ) : (
              <div className="grid gap-8 md:grid-cols-3">
                {favorites.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBSCRIPTIONS TAB */}
        {!loading && tab === 'subscriptions' && (
          <div className="mt-8 space-y-4">
            {subscriptions.length === 0 ? (
              <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-10 text-center">
                <p className="font-serif text-2xl">No recurring coffee plans</p>
                <Link
                  to="/subscriptions"
                  className="mt-4 inline-block bg-[#21170F] px-6 py-2.5 text-xs font-semibold text-[#F4EFE5]"
                >
                  Start a Coffee Subscription
                </Link>
              </div>
            ) : (
              subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#E3D8C7] bg-[#FAF7F2] p-6"
                >
                  <div>
                    <p className="font-serif text-xl font-semibold">{sub.productName}</p>
                    <p className="text-xs text-[#593C29]">
                      {sub.cadence} · {sub.weightLabel} · Next Dispatch: {sub.nextDeliveryDate}
                    </p>
                    <p className="mt-1 text-xs text-[#593C29]">{sub.deliveryAddress}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {formatMoney(sub.priceEtb, currency)}
                    </span>
                    <span className="font-mono text-xs uppercase text-[#334536]">{sub.status}</span>
                    {sub.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => handleSubAction(sub.id, 'paused')}
                        className="border border-[#21170F] px-3 py-1 text-xs cursor-pointer"
                      >
                        Pause
                      </button>
                    )}
                    {sub.status === 'paused' && (
                      <button
                        type="button"
                        onClick={() => handleSubAction(sub.id, 'active')}
                        className="bg-[#21170F] px-3 py-1 text-xs text-[#F4EFE5] cursor-pointer"
                      >
                        Resume
                      </button>
                    )}
                    {sub.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleSubAction(sub.id, 'cancelled')}
                        className="border border-[#8C2F1B] px-3 py-1 text-xs text-[#8C2F1B] cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ADDRESSES TAB */}
        {!loading && tab === 'addresses' && (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              {addresses.length === 0 ? (
                <p className="text-sm text-[#593C29]">No saved delivery addresses yet.</p>
              ) : (
                addresses.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between border border-[#E3D8C7] bg-[#FAF7F2] p-5"
                  >
                    <div className="text-sm">
                      <p className="font-semibold">
                        {a.label} {a.isDefault ? '· Default' : ''}
                      </p>
                      <p className="text-xs text-[#593C29]">
                        {a.fullName} · {a.phone}
                      </p>
                      <p className="mt-1 text-xs text-[#3D281B]">
                        {a.street}, {a.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(a.id)}
                      aria-label="Delete address"
                      className="text-[#593C29] hover:text-[#8C2F1B] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="space-y-4 border border-[#E3D8C7] bg-[#FAF7F2] p-6 lg:col-span-6"
            >
              <h3 className="font-serif text-2xl font-semibold">Add Delivery Address</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (Home / Office)"
                  className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                />
                <input
                  required
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Full Name"
                  className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                />
                <input
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                />
                <input
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                placeholder="Street, sub-city, landmark"
                className="w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-[#21170F] px-6 py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {/* PROFILE TAB */}
        {!loading && tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-8 max-w-xl space-y-5 border border-[#E3D8C7] bg-[#FAF7F2] p-7"
          >
            <h2 className="font-serif text-2xl font-semibold">Profile & Preferences</h2>
            <div>
              <label htmlFor="p-name" className="block text-xs font-medium">
                Full Name
              </label>
              <input
                id="p-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="p-phone" className="block text-xs font-medium">
                Phone Number
              </label>
              <input
                id="p-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={newsletterOptIn}
                onChange={(e) => setNewsletterOptIn(e.target.checked)}
                className="accent-[#21170F]"
              />
              <span>Receive seasonal Ethiopian harvest releases & private ceremony invitations</span>
            </label>
            <button
              type="submit"
              className="bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
