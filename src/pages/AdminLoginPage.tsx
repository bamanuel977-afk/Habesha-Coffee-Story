import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Shield } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const AdminLoginPage: React.FC = () => {
  const { isAdminAuthenticated, adminAuthLoading, signInAsAdmin } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!adminAuthLoading && isAdminAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [adminAuthLoading, isAdminAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    try {
      await signInAsAdmin(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in to Admin Portal.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#21170F] px-6 py-14 text-[#F4EFE5]">
      <div className="w-full max-w-md border border-[#D7B98A]/30 bg-[#2A1D13] p-8 shadow-2xl sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-[#D7B98A]/45 bg-[#21170F] text-[#D7B98A]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#D7B98A]">
              Restricted Operations Portal
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#F4EFE5]">
              Admin Portal Sign In
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#E3D8C7]/85">
          This portal is strictly for authorized Coffee House Owners, Managers, and Staff.
          Customer accounts cannot sign in here.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 border border-[#D7B98A]/40 bg-[#8C2F1B]/30 px-4 py-3 text-xs text-[#F4EFE5]"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#D7B98A]">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D7B98A]/70" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@habeshacoffeehouse.et"
                className="w-full border border-[#D7B98A]/35 bg-[#21170F] py-2.5 pr-3 pl-10 text-sm text-[#F4EFE5] placeholder:text-[#E3D8C7]/40 focus:border-[#D7B98A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-[#D7B98A]">
              Admin Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D7B98A]/70" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full border border-[#D7B98A]/35 bg-[#21170F] py-2.5 pr-11 pl-10 text-sm text-[#F4EFE5] placeholder:text-[#E3D8C7]/40 focus:border-[#D7B98A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#D7B98A]/75 hover:text-[#F4EFE5] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full bg-[#D7B98A] py-3 text-xs font-semibold tracking-wide text-[#21170F] transition-colors hover:bg-[#E5CBA1] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Verifying Credentials...' : 'Sign In to Operations Dashboard'}
          </button>
        </form>

        <div className="mt-7 flex flex-col gap-2.5 border-t border-[#D7B98A]/20 pt-5 text-xs text-[#E3D8C7]/80 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#D7B98A] hover:text-[#F4EFE5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
          <Link to="/signin" className="underline underline-offset-4 hover:text-[#D7B98A]">
            Customer Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
