import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiFetch, setAdminToken, setCustomerToken } from '../lib/api';
import type { CartItem, CurrencyCode, Product, SiteContent, UserProfile } from '../types';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  // Strictly Customer account session
  user: UserProfile | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  registerWithEmail: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;

  // Strictly separate Admin Portal session
  adminProfile: UserProfile | null;
  isAdminAuthenticated: boolean;
  adminAuthLoading: boolean;
  signInAsAdmin: (email: string, password: string) => Promise<UserProfile>;
  logoutAdmin: () => Promise<void>;

  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  siteContent: SiteContent;
  paymentIntegrations: { telebirrConfigured: boolean; cbebirrConfigured: boolean };
  refreshSettings: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'localKey'>) => void;
  updateCartQty: (localKey: string, qty: number) => void;
  removeFromCart: (localKey: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalEtb: number;
  favoriteIds: number[];
  toggleFavorite: (product: Product) => Promise<void>;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_SITE_CONTENT: SiteContent = {
  heroHeadline: 'More Than Coffee. A Taste of Ethiopia.',
  heroSubheadline:
    'Experience the warmth, heritage, and exceptional taste of Ethiopian coffee.',
  promoBanner:
    'Complimentary Addis Ababa courier delivery on orders above 3,500 ETB · Use code HABESHA10',
  promoBannerEnabled: true,
  storyMission:
    'To honor Ethiopia as the birthplace of coffee by connecting discerning coffee lovers directly with traceable highland lots and authentic ceremonial hospitality.',
  storyVision:
    'A global specialty coffee house where Ethiopian craft, farmers, and cultural ceremony stand proudly at the summit of luxury hospitality.',
  address: 'Bole Medhanialem Road, Cameroon Street, Addis Ababa, Ethiopia',
  phone: '+251 11 600 4820',
  email: 'concierge@habeshacoffeehouse.et',
  whatsappNumber: '251116004820',
  openingHours:
    'Daily 07:00 AM – 09:30 PM (Traditional Ceremony Hours: 10:00 AM, 02:30 PM, 06:00 PM)',
  deliveryFeeEtb: 250,
  freeDeliveryThresholdEtb: 3500,
  codEnabled: true,
};

const GUEST_CART_KEY = 'habesha_guest_cart_v1';
const CUSTOMER_TOKEN_KEY = 'habesha_customer_token_v1';
const ADMIN_TOKEN_KEY = 'habesha_admin_token_v1';

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
  const [adminAuthLoading, setAdminAuthLoading] = useState(true);

  const [currency, setCurrency] = useState<CurrencyCode>('ETB');
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [paymentIntegrations, setPaymentIntegrations] = useState({
    telebirrConfigured: false,
    cbebirrConfigured: false,
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(GUEST_CART_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // Ignore storage read errors
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const cartRef = useRef(cart);
  cartRef.current = cart;

  const isAuthenticated = Boolean(profile && profile.role === 'customer');
  const isAdminAuthenticated = Boolean(
    adminProfile && ['owner', 'manager', 'staff'].includes(adminProfile.role)
  );

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch<{
        content: SiteContent;
        paymentIntegrations: { telebirrConfigured: boolean; cbebirrConfigured: boolean };
      }>('/api/settings');
      if (res.content) {
        setSiteContent((prev) => ({ ...prev, ...res.content }));
      }
      if (res.paymentIntegrations) {
        setPaymentIntegrations(res.paymentIntegrations);
      }
    } catch {
      // Fall back to default brand copy gracefully
    }
  }, []);

  const syncCartToServer = useCallback(async (items: CartItem[]) => {
    try {
      const res = await apiFetch<{
        items: Array<{
          id: number;
          productId: number | null;
          itemTitle: string;
          itemImage: string;
          variantLabel: string;
          unitPriceEtb: number;
          quantity: number;
          customMetadata?: Record<string, unknown>;
        }>;
      }>('/api/cart/sync', {
        method: 'PUT',
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
            customMetadata: {
              ...(i.customMetadata || {}),
              title: i.itemTitle,
              image: i.itemImage,
              unitPriceEtb: i.unitPriceEtb,
            },
          })),
        }),
      });

      setCart(
        res.items.map((row) => ({
          id: row.id,
          localKey: `${row.productId ?? 'gift'}-${row.variantLabel}-${row.id}`,
          productId: row.productId,
          itemTitle: row.itemTitle,
          itemImage: row.itemImage,
          variantLabel: row.variantLabel,
          unitPriceEtb: row.unitPriceEtb,
          quantity: row.quantity,
          customMetadata: row.customMetadata,
        }))
      );
    } catch {
      // Keep local state if transient network error occurs
    }
  }, []);

  const mergeGuestCartWithServer = useCallback(async () => {
    try {
      const guestItems = cartRef.current;
      const serverCartRes = await apiFetch<{
        items: Array<{
          id: number;
          productId: number | null;
          itemTitle: string;
          itemImage: string;
          variantLabel: string;
          unitPriceEtb: number;
          quantity: number;
          customMetadata?: Record<string, unknown>;
        }>;
      }>('/api/cart');

      if (guestItems.length > 0) {
        const merged = [...guestItems];
        for (const sItem of serverCartRes.items) {
          const idx = merged.findIndex(
            (m) => m.productId === sItem.productId && m.variantLabel === sItem.variantLabel
          );
          if (idx === -1) {
            merged.push({
              id: sItem.id,
              localKey: `${sItem.productId ?? 'gift'}-${sItem.variantLabel}-${sItem.id}`,
              productId: sItem.productId,
              itemTitle: sItem.itemTitle,
              itemImage: sItem.itemImage,
              variantLabel: sItem.variantLabel,
              unitPriceEtb: sItem.unitPriceEtb,
              quantity: sItem.quantity,
              customMetadata: sItem.customMetadata,
            });
          }
        }
        window.localStorage.removeItem(GUEST_CART_KEY);
        await syncCartToServer(merged);
      } else if (serverCartRes.items.length > 0) {
        setCart(
          serverCartRes.items.map((row) => ({
            id: row.id,
            localKey: `${row.productId ?? 'gift'}-${row.variantLabel}-${row.id}`,
            productId: row.productId,
            itemTitle: row.itemTitle,
            itemImage: row.itemImage,
            variantLabel: row.variantLabel,
            unitPriceEtb: row.unitPriceEtb,
            quantity: row.quantity,
            customMetadata: row.customMetadata,
          }))
        );
      }
    } catch {
      // Keep current cart state if cart sync fails transiently
    }
  }, [syncCartToServer]);

  const refreshProfile = useCallback(async () => {
    try {
      const data = await apiFetch<{
        user: UserProfile;
        favorites: Product[];
      }>('/api/account/me');
      if (data.user && data.user.role === 'customer') {
        setProfile(data.user);
      }
      setFavoriteIds((data.favorites || []).map((p) => p.id));
    } catch {
      // Preserve active authenticated session on transient errors
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Restore Customer session independently
  useEffect(() => {
    let mounted = true;

    const restoreCustomerSession = async () => {
      // Clear legacy unified token key if present
      window.localStorage.removeItem('habesha_auth_token_v1');

      const savedToken = window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
      if (!savedToken) {
        if (mounted) setAuthLoading(false);
        return;
      }

      try {
        setCustomerToken(savedToken);
        const data = await apiFetch<{ user: UserProfile; favorites: Product[] }>('/api/account/me');
        if (!mounted) return;
        if (data.user.role === 'customer') {
          setProfile(data.user);
          setFavoriteIds((data.favorites || []).map((p) => p.id));
          await mergeGuestCartWithServer();
        } else {
          window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
          setCustomerToken(null);
        }
      } catch {
        window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
        setCustomerToken(null);
        if (mounted) {
          setProfile(null);
          setFavoriteIds([]);
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    restoreCustomerSession();
    return () => {
      mounted = false;
    };
  }, [mergeGuestCartWithServer]);

  // Restore Admin Portal session independently
  useEffect(() => {
    let mounted = true;

    const restoreAdminSession = async () => {
      const savedAdminToken = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      if (!savedAdminToken) {
        if (mounted) setAdminAuthLoading(false);
        return;
      }

      try {
        setAdminToken(savedAdminToken);
        const data = await apiFetch<{ user: UserProfile }>('/api/admin/auth/me');
        if (!mounted) return;
        if (['owner', 'manager', 'staff'].includes(data.user.role)) {
          setAdminProfile(data.user);
        } else {
          window.localStorage.removeItem(ADMIN_TOKEN_KEY);
          setAdminToken(null);
        }
      } catch {
        window.localStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdminToken(null);
        if (mounted) setAdminProfile(null);
      } finally {
        if (mounted) setAdminAuthLoading(false);
      }
    };

    restoreAdminSession();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist guest cart only when customer is signed out
  useEffect(() => {
    if (!isAuthenticated) {
      try {
        window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [cart, isAuthenticated]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      window.localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
      setCustomerToken(res.token);
      setProfile(res.user);
      await refreshProfile();
      await mergeGuestCartWithServer();
      notify(`Welcome back, ${res.user.fullName || res.user.email}`, 'success');
      return res.user;
    },
    [mergeGuestCartWithServer, notify, refreshProfile]
  );

  const registerWithEmail = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
    }): Promise<UserProfile> => {
      const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      window.localStorage.setItem(CUSTOMER_TOKEN_KEY, res.token);
      setCustomerToken(res.token);
      setProfile(res.user);
      await refreshProfile();
      await mergeGuestCartWithServer();
      notify(`Welcome to Habesha Coffee House, ${res.user.fullName}`, 'success');
      return res.user;
    },
    [mergeGuestCartWithServer, notify, refreshProfile]
  );

  const logout = useCallback(async () => {
    window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during logout
    }
    setCustomerToken(null);
    setProfile(null);
    setFavoriteIds([]);
    notify('Signed out of your Customer account.', 'info');
  }, [notify]);

  const signInAsAdmin = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      const res = await apiFetch<{ token: string; user: UserProfile }>('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      window.localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setAdminToken(res.token);
      setAdminProfile(res.user);
      notify(`Admin session active (${res.user.role}).`, 'success');
      return res.user;
    },
    [notify]
  );

  const logoutAdmin = useCallback(async () => {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    try {
      await apiFetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during admin logout
    }
    setAdminToken(null);
    setAdminProfile(null);
    notify('Signed out of Admin Portal.', 'info');
  }, [notify]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'localKey'>) => {
      const key = item.customMetadata?.isCustomGift
        ? `gift-${Date.now()}`
        : `${item.productId}-${item.variantLabel}`;

      setCart((prev) => {
        const existingIdx = prev.findIndex((x) => x.localKey === key);
        const next =
          existingIdx >= 0
            ? prev.map((x, idx) =>
                idx === existingIdx ? { ...x, quantity: x.quantity + item.quantity } : x
              )
            : [...prev, { ...item, localKey: key }];

        if (isAuthenticated) {
          syncCartToServer(next);
        }
        return next;
      });
      setCartOpen(true);
      notify(`Added ${item.itemTitle} to your bag.`, 'success');
    },
    [isAuthenticated, notify, syncCartToServer]
  );

  const updateCartQty = useCallback(
    (localKey: string, qty: number) => {
      setCart((prev) => {
        const next =
          qty <= 0
            ? prev.filter((i) => i.localKey !== localKey)
            : prev.map((i) => (i.localKey === localKey ? { ...i, quantity: qty } : i));
        if (isAuthenticated) {
          syncCartToServer(next);
        }
        return next;
      });
    },
    [isAuthenticated, syncCartToServer]
  );

  const removeFromCart = useCallback(
    (localKey: string) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.localKey !== localKey);
        if (isAuthenticated) {
          syncCartToServer(next);
        }
        return next;
      });
    },
    [isAuthenticated, syncCartToServer]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    window.localStorage.removeItem(GUEST_CART_KEY);
    if (isAuthenticated) {
      syncCartToServer([]);
    }
  }, [isAuthenticated, syncCartToServer]);

  const toggleFavorite = useCallback(
    async (product: Product) => {
      if (!isAuthenticated) {
        notify('Please sign in with a Customer account to save favorite roasts.', 'info');
        return;
      }
      try {
        const res = await apiFetch<{ favorited: boolean }>(
          `/api/account/favorites/${product.id}`,
          { method: 'POST' }
        );
        setFavoriteIds((prev) =>
          res.favorited
            ? Array.from(new Set([...prev, product.id]))
            : prev.filter((id) => id !== product.id)
        );
        notify(
          res.favorited ? `Saved ${product.name} to favorites.` : `Removed ${product.name}.`,
          'info'
        );
      } catch (err: unknown) {
        notify(err instanceof Error ? err.message : 'Unable to update favorites.', 'error');
      }
    },
    [isAuthenticated, notify]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotalEtb = cart.reduce((sum, i) => sum + i.unitPriceEtb * i.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        user: profile,
        profile,
        isAuthenticated,
        authLoading,
        signInWithEmail,
        registerWithEmail,
        logout,
        refreshProfile,
        adminProfile,
        isAdminAuthenticated,
        adminAuthLoading,
        signInAsAdmin,
        logoutAdmin,
        currency,
        setCurrency,
        siteContent,
        paymentIntegrations,
        refreshSettings,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotalEtb,
        favoriteIds,
        toggleFavorite,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
