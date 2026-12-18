import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-5 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start justify-between gap-3 border px-4 py-3 text-sm shadow-lg ${
            toast.tone === 'error'
              ? 'border-[#8C2F1B] bg-[#2D140E] text-[#FAF7F2]'
              : toast.tone === 'success'
              ? 'border-[#D7B98A]/50 bg-[#21170F] text-[#F4EFE5]'
              : 'border-[#3D281B] bg-[#2D1F15] text-[#F4EFE5]'
          }`}
        >
          <p className="leading-snug">{toast.text}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#D7B98A] hover:text-white cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
