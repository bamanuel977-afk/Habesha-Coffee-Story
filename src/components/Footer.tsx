import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch } from '../lib/api';
import type { CurrencyCode } from '../types';

export const Footer: React.FC = () => {
  const { siteContent, currency, setCurrency, isAdminAuthenticated, notify } = useApp();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (location.pathname.startsWith('/admin')) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      notify(res.message, 'success');
      setEmail('');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#21170F] text-[#E3D8C7]">
      <div className="tibeb-hairline w-full" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="font-serif text-2xl font-semibold tracking-[0.12em] text-[#F4EFE5]"
            >
              HABESHA COFFEE HOUSE
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E3D8C7]/80">
              Celebrating Ethiopia’s single-origin highland harvests, traditional black clay jebena
              hospitality, and modern specialty craft from Addis Ababa to tables worldwide.
            </p>

            <form onSubmit={handleSubscribe} className="mt-7 max-w-md">
              <label htmlFor="footer-newsletter" className="block text-xs tracking-[0.15em] uppercase text-[#D7B98A]">
                Harvest Releases & Ceremony Invitations
              </label>
              <div className="mt-2.5 flex border border-[#D7B98A]/35 bg-[#2D1F15]">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full bg-transparent px-4 py-3 text-sm text-[#F4EFE5] placeholder:text-[#E3D8C7]/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 bg-[#D7B98A] px-5 text-xs font-semibold text-[#21170F] transition-colors hover:bg-[#E5CBA1] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {submitting ? 'Joining...' : 'Subscribe'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#F4EFE5]">Coffee & Craft</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/coffee" className="hover:text-[#D7B98A] transition-colors">
                    All Ethiopian Roasts
                  </Link>
                </li>
                <li>
                  <Link to="/coffee?category=jebena-finjal" className="hover:text-[#D7B98A] transition-colors">
                    Jebena & Finjal Sets
                  </Link>
                </li>
                <li>
                  <Link to="/gifts" className="hover:text-[#D7B98A] transition-colors">
                    Custom Gift Builder
                  </Link>
                </li>
                <li>
                  <Link to="/subscriptions" className="hover:text-[#D7B98A] transition-colors">
                    Coffee Subscriptions
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold text-[#F4EFE5]">House & Heritage</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/experience" className="hover:text-[#D7B98A] transition-colors">
                    3D Coffee Ceremony
                  </Link>
                </li>
                <li>
                  <Link to="/story" className="hover:text-[#D7B98A] transition-colors">
                    Our Story & Origins
                  </Link>
                </li>
                <li>
                  <Link to="/locations" className="hover:text-[#D7B98A] transition-colors">
                    Addis Ababa Flagship
                  </Link>
                </li>
                <li>
                  <Link to="/journal" className="hover:text-[#D7B98A] transition-colors">
                    The Buna Journal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-serif text-lg font-semibold text-[#F4EFE5]">Concierge</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/account" className="hover:text-[#D7B98A] transition-colors">
                    Customer Account
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#D7B98A] transition-colors">
                    Contact & FAQ
                  </Link>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${siteContent.whatsappNumber}?text=${encodeURIComponent(
                      'Hello Habesha Coffee House, I would like assistance with an order or ceremony booking.'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#D7B98A] transition-colors"
                  >
                    WhatsApp Concierge
                  </a>
                </li>
                <li className="border-t border-[#D7B98A]/20 pt-2.5">
                  <Link
                    to={isAdminAuthenticated ? '/admin' : '/admin/login'}
                    className="text-xs text-[#D7B98A] hover:underline"
                  >
                    {isAdminAuthenticated ? 'Admin Operations Dashboard' : 'Admin Portal (Staff Only)'}
                  </Link>
                </li>
              </ul>
              <p className="mt-5 text-xs leading-relaxed text-[#E3D8C7]/65">
                {siteContent.address}
                <br />
                {siteContent.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar with Currency Selector */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#D7B98A]/18 pt-6 text-xs text-[#E3D8C7]/70 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Habesha Coffee House. Addis Ababa, Ethiopia. All rights
            reserved.
          </p>

          <div className="flex items-center gap-3">
            <span>Display Currency:</span>
            <div className="inline-flex border border-[#D7B98A]/30">
              {(['ETB', 'USD', 'EUR'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-[#D7B98A] text-[#21170F] font-semibold'
                      : 'text-[#E3D8C7] hover:text-[#F4EFE5]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
