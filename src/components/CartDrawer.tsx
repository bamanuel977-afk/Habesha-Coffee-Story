import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatMoney } from '../lib/api';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotalEtb,
    currency,
    siteContent,
  } = useApp();

  if (!cartOpen) return null;

  const freeThreshold = siteContent.freeDeliveryThresholdEtb || 3500;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotalEtb);
  const progressPct = Math.min(100, Math.round((cartSubtotalEtb / freeThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="fixed inset-0 bg-[#21170F]/65 transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] text-[#21170F] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3D8C7] px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#21170F]">Your Coffee Bag</h2>
            <p className="text-xs text-[#593C29]">
              Prices verified on checkout · Addis Ababa & nationwide dispatch
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#593C29] hover:text-[#21170F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="border-b border-[#E3D8C7] bg-[#F4EFE5] px-6 py-3.5">
          <p className="text-xs text-[#3D281B]">
            {remainingForFree === 0
              ? 'Complimentary Addis Ababa courier delivery unlocked.'
              : `Add ${formatMoney(remainingForFree, currency)} more for complimentary Addis Ababa delivery.`}
          </p>
          <div className="mt-2 h-1 w-full bg-[#E3D8C7]">
            <div
              className="h-full bg-[#334536] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[#C4A06B]" />
              <p className="mt-4 font-serif text-xl text-[#21170F]">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#593C29]">
                Explore fresh Ethiopian single-origin beans, handcrafted clay jebena sets, or build a custom gift.
              </p>
              <Link
                to="/coffee"
                onClick={() => setCartOpen(false)}
                className="mt-6 bg-[#21170F] px-6 py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B]"
              >
                Explore Our Coffee
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E3D8C7]">
              {cart.map((item) => (
                <li key={item.localKey} className="flex gap-4 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#E3D8C7]">
                    {item.itemImage ? (
                      <img
                        src={item.itemImage}
                        alt={item.itemTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#3D281B] text-xs text-[#D7B98A]">
                        Buna
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#21170F]">
                          {item.itemTitle}
                        </h3>
                        <p className="text-xs text-[#593C29]">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.localKey)}
                        aria-label={`Remove ${item.itemTitle}`}
                        className="text-[#593C29]/70 hover:text-[#21170F] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#CFC0A8]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.localKey, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-[#21170F] hover:bg-[#E3D8C7] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.localKey, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-[#21170F] hover:bg-[#E3D8C7] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium tabular-nums text-[#21170F]">
                        {formatMoney(item.unitPriceEtb * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="border-t border-[#E3D8C7] bg-[#F4EFE5] px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#593C29]">Subtotal</span>
              <span className="font-mono text-base font-semibold tabular-nums text-[#21170F]">
                {formatMoney(cartSubtotalEtb, currency)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#593C29]">
              Discounts and delivery fees calculated at checkout.
            </p>
            <Link
              to="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-4 block w-full bg-[#21170F] py-3.5 text-center text-sm font-semibold text-[#F4EFE5] transition-colors hover:bg-[#3D281B]"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};
