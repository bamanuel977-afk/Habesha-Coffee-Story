import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { OrderRecord } from '../types';

const FAQS = [
  {
    q: 'How fresh are your Ethiopian single-origin roasts?',
    a: 'All Yirgacheffe, Sidama, Guji, Harar, and Limu lots are roasted in small batches weekly and sealed with one-way aroma valves to preserve peak aromatics.',
  },
  {
    q: 'How do Telebirr, CBE Birr, and Bank Transfer payments work?',
    a: 'Checkout never asks for your banking password or PIN. Orders placed via Telebirr, CBE Birr, or Bank Transfer receive a verified order reference and are confirmed server-side upon merchant webhook or treasury verification.',
  },
  {
    q: 'Can I book a private traditional Ethiopian coffee ceremony?',
    a: 'Yes. Visit our Locations page to check live date and time slot availability for private ceremonies (Abol, Tona, and Baraka) or corporate gatherings in Addis Ababa.',
  },
  {
    q: 'How do I care for a traditional black clay jebena?',
    a: 'Rinse your jebena solely with warm water — never use soap or detergent, as porous clay retains soap flavor. Season your vessel with a first brew of fresh coffee grounds.',
  },
];

export const ContactPage: React.FC = () => {
  const { siteContent, currency, notify } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Public Order Tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [tracking, setTracking] = useState(false);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      notify(res.message, 'success');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTracking(true);
    setTrackedOrder(null);
    try {
      const res = await apiFetch<{ order: OrderRecord }>(
        `/api/orders/track/${encodeURIComponent(trackRef.trim())}?email=${encodeURIComponent(
          trackEmail.trim()
        )}`
      );
      setTrackedOrder(res.order);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Order not found.', 'error');
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Addis Ababa Concierge & Customer Support
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Contact Us</h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleContact}
              className="space-y-5 border border-[#E3D8C7] bg-[#FAF7F2] p-8"
            >
              <h2 className="font-serif text-3xl font-semibold">Send a Message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-medium">
                    Full Name
                  </label>
                  <input
                    id="c-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs font-medium">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-medium">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="c-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-subject" className="block text-xs font-medium">
                    Subject
                  </label>
                  <input
                    id="c-subject"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Wholesale, corporate gifting, order help..."
                    className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-xs font-medium">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  required
                  minLength={10}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] p-3.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="bg-[#21170F] px-7 py-3.5 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
              >
                {sending ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          </div>

          {/* Direct Channels + Order Tracking */}
          <div className="space-y-8 lg:col-span-5">
            <div className="border border-[#E3D8C7] bg-[#21170F] p-7 text-[#F4EFE5]">
              <h2 className="font-serif text-2xl font-semibold">Direct Concierge</h2>
              <div className="mt-5 space-y-3.5 text-sm text-[#E3D8C7]">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D7B98A]" />
                  <span>{siteContent.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#D7B98A]" />
                  <span>{siteContent.phone}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#D7B98A]" />
                  <span>{siteContent.email}</span>
                </p>
              </div>

              <a
                href={`https://wa.me/${siteContent.whatsappNumber}?text=${encodeURIComponent(
                  'Hello Habesha Coffee House! I would like to place an order or ask about your coffees.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#334536] px-5 py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#263529]"
              >
                <MessageCircle className="h-4 w-4 text-[#D7B98A]" />
                Order or Chat via WhatsApp
              </a>
            </div>

            {/* Order Status Lookup */}
            <form
              onSubmit={handleTrackOrder}
              className="border border-[#E3D8C7] bg-[#FAF7F2] p-7"
            >
              <h2 className="font-serif text-2xl font-semibold">Track an Order</h2>
              <p className="mt-1 text-xs text-[#593C29]">
                Enter your reference code (e.g. HCH-...) and checkout email.
              </p>
              <div className="mt-4 space-y-3">
                <input
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder="Order Reference (HCH-...)"
                  className="w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 font-mono text-xs"
                />
                <input
                  type="email"
                  required
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder="Checkout Email Address"
                  className="w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={tracking}
                  className="w-full bg-[#21170F] py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                >
                  {tracking ? 'Looking up...' : 'Track Order'}
                </button>
              </div>

              {trackedOrder && (
                <div className="mt-5 border-t border-[#E3D8C7] pt-4 text-xs">
                  <p className="font-mono font-semibold text-[#21170F]">
                    {trackedOrder.referenceNumber} ·{' '}
                    {trackedOrder.orderStatus.replace(/_/g, ' ').toUpperCase()}
                  </p>
                  <p className="mt-1 text-[#593C29]">
                    Payment: {trackedOrder.paymentStatus.replace(/_/g, ' ')} · Total:{' '}
                    {formatMoney(trackedOrder.totalEtb, currency)}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-[#3D281B]">
                    {trackedOrder.statusHistory.map((h, idx) => (
                      <li key={idx}>
                        {new Date(h.timestamp).toLocaleString()} — {h.status.replace(/_/g, ' ')}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="mt-20 border-t border-[#E3D8C7] pt-14">
          <h2 className="font-serif text-3xl font-semibold">Frequently Asked Questions</h2>
          <div className="mt-6 divide-y divide-[#E3D8C7] border border-[#E3D8C7] bg-[#FAF7F2]">
            {FAQS.map((item, idx) => (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-semibold text-[#21170F] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#593C29] transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="px-6 pb-5 text-sm leading-relaxed text-[#593C29]">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
