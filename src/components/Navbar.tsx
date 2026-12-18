import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const NAV_LINKS = [
  { to: '/coffee', label: 'Our Coffee' },
  { to: '/experience', label: 'Experience' },
  { to: '/story', label: 'Our Story' },
  { to: '/locations', label: 'Locations' },
  { to: '/journal', label: 'Journal' },
];

export const Navbar: React.FC = () => {
  const {
    isAuthenticated,
    cartCount,
    setCartOpen,
    siteContent,
  } = useApp();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const isHeroRoute = location.pathname === '/';
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (isAdminRoute) return null;

  const isTransparent = isHeroRoute && !scrolled && !mobileOpen;

  return (
    <div className="fixed top-0 left-0 right-0 z-40">
      {/* Slim dismissible promotional announcement strip (hidden on mobile to preserve 15% sticky height cap) */}
      {siteContent.promoBannerEnabled && siteContent.promoBanner && !bannerDismissed && !scrolled && (
        <div className="hidden h-9 items-center justify-center bg-[#334536] px-6 text-xs text-[#F4EFE5] md:flex">
          <p className="truncate">{siteContent.promoBanner}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="ml-4 text-[#D7B98A] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header
        className={`transition-colors duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#21170F]/80 to-transparent text-[#F4EFE5]'
            : 'bg-[#21170F]/96 text-[#F4EFE5] border-b border-[#D7B98A]/18'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 lg:h-[72px] lg:px-10">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-xl font-semibold tracking-[0.12em] text-[#F4EFE5] transition-colors hover:text-[#D7B98A] whitespace-nowrap shrink-0 sm:text-2xl"
          >
            HABESHA COFFEE HOUSE
          </Link>

          {/* Zone 2: Concise single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-sm font-medium lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#D7B98A] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1px] after:bg-[#D7B98A]'
                      : 'text-[#E3D8C7] hover:text-[#F4EFE5]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Cart & Account Action */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative inline-flex items-center gap-2 py-2 text-sm text-[#F4EFE5] transition-colors hover:text-[#D7B98A] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="font-mono text-xs tabular-nums text-[#D7B98A]">({cartCount})</span>
            </button>

            {isAuthenticated ? (
              <Link
                to="/account"
                className="hidden items-center gap-2 border border-[#D7B98A]/50 px-4 py-2 text-xs font-medium text-[#F4EFE5] transition-colors hover:border-[#D7B98A] hover:bg-[#3D281B] sm:inline-flex whitespace-nowrap shrink-0"
              >
                <User className="h-3.5 w-3.5 text-[#D7B98A]" />
                My Account
              </Link>
            ) : (
              <div className="hidden items-center gap-2 sm:inline-flex">
                <Link
                  to="/signin"
                  className="border border-[#D7B98A]/50 px-3.5 py-2 text-xs font-medium text-[#F4EFE5] transition-colors hover:border-[#D7B98A] hover:bg-[#3D281B] whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#D7B98A] px-4 py-2 text-xs font-semibold text-[#21170F] transition-colors hover:bg-[#E5CBA1] whitespace-nowrap shrink-0"
                >
                  Create Account
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex h-10 w-10 items-center justify-center text-[#F4EFE5] lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="border-t border-[#D7B98A]/20 bg-[#21170F] px-6 py-6 lg:hidden">
            <nav className="flex flex-col gap-3 text-base">
              <Link to="/" className="py-2 text-[#F4EFE5] hover:text-[#D7B98A]">
                Home
              </Link>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="py-2 text-[#E3D8C7] hover:text-[#D7B98A]"
                >
                  {link.label}
                </Link>
              ))}
              <Link to="/gifts" className="py-2 text-[#E3D8C7] hover:text-[#D7B98A]">
                Gift Builder
              </Link>
              <Link to="/subscriptions" className="py-2 text-[#E3D8C7] hover:text-[#D7B98A]">
                Subscriptions
              </Link>
              <Link to="/contact" className="py-2 text-[#E3D8C7] hover:text-[#D7B98A]">
                Contact
              </Link>
              <div className="mt-3 border-t border-[#D7B98A]/20 pt-4 flex flex-col gap-2.5">
                {isAuthenticated ? (
                  <Link
                    to="/account"
                    className="w-full border border-[#D7B98A]/50 px-4 py-2.5 text-center text-sm text-[#F4EFE5]"
                  >
                    My Customer Account
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      className="w-full border border-[#D7B98A]/50 px-4 py-2.5 text-center text-sm font-medium text-[#F4EFE5]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="w-full bg-[#D7B98A] px-4 py-3 text-center text-sm font-semibold text-[#21170F]"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
};
