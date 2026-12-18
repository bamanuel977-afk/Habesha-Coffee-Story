import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

const MEMBER_PERKS = [
  'Track single-origin Ethiopian roast orders and delivery updates',
  'Manage traditional coffee ceremony and table reservations',
  'Save favorite highland harvests and recurring subscriptions',
  'Store Addis Ababa and international delivery addresses',
];

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { isAuthenticated, profile, authLoading, signInWithEmail, registerWithEmail } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectParam = searchParams.get('redirect');
  const safeRedirect =
    redirectParam &&
    redirectParam.startsWith('/') &&
    !redirectParam.startsWith('//') &&
    !redirectParam.startsWith('/admin')
      ? redirectParam
      : null;

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage('');
  }, [initialMode]);

  useEffect(() => {
    if (!authLoading && isAuthenticated && profile) {
      navigate(safeRedirect || '/account', { replace: true });
    }
  }, [authLoading, isAuthenticated, profile, navigate, safeRedirect]);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrorMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setErrorMessage('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match. Please re-enter them.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password);
      } else {
        await registerWithEmail({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
      }
      navigate(safeRedirect || '/account', { replace: true });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to complete authentication. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10">
        <div className="grid overflow-hidden border border-[#E3D8C7] bg-[#FAF7F2] shadow-sm lg:grid-cols-12">
          {/* Left Editorial Heritage Showcase */}
          <div className="relative flex flex-col justify-between bg-[#21170F] p-8 text-[#F4EFE5] sm:p-10 lg:col-span-5">
            <img
              src="/src/assets/images/coffee_house_interior_1796641370561.jpg"
              alt="Habesha Coffee House lounge in Addis Ababa"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#21170F] via-[#21170F]/80 to-[#21170F]/65"
            />

            <div className="relative z-10">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#D7B98A]">
                Customer Account · Member Sanctuary
              </p>
              <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                {mode === 'login'
                  ? 'Welcome Back to Habesha Coffee House'
                  : 'Begin Your Ethiopian Coffee Journey'}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#E3D8C7]">
                Sign in or create your personal member account stored securely in our coffee house
                database for effortless ordering, ceremony bookings, and roast subscriptions.
              </p>
            </div>

            <div className="relative z-10 mt-10 space-y-3 border-t border-[#D7B98A]/25 pt-6">
              <p className="text-xs tracking-[0.18em] uppercase text-[#D7B98A]">Member Privileges</p>
              <ul className="space-y-2.5 text-xs leading-relaxed text-[#E3D8C7]">
                {MEMBER_PERKS.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D7B98A]" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-8 sm:p-12 lg:col-span-7">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 border border-[#CFC0A8] bg-[#F4EFE5] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#21170F] text-[#F4EFE5]'
                    : 'text-[#593C29] hover:text-[#21170F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#21170F] text-[#F4EFE5]'
                    : 'text-[#593C29] hover:text-[#21170F]'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mt-7">
              <h2 className="font-serif text-3xl font-semibold text-[#21170F]">
                {mode === 'login' ? 'Customer Sign In' : 'Create Customer Account'}
              </h2>
              <p className="mt-1.5 text-sm text-[#593C29]">
                {mode === 'login'
                  ? 'Enter your email address and password to access your orders, bookings, and saved roasts.'
                  : 'Register with your email and password to join Habesha Coffee House.'}
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 border border-[#8C2F1B]/35 bg-[#8C2F1B]/10 px-4 py-3 text-xs font-medium text-[#8C2F1B]"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-semibold text-[#3D281B]">
                      Full Name
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Selamawit Bekele"
                        className="w-full border border-[#CFC0A8] bg-[#F4EFE5] py-2.5 pr-3 pl-10 text-sm text-[#21170F] focus:border-[#21170F] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-phone" className="block text-xs font-semibold text-[#3D281B]">
                      Phone Number <span className="font-normal text-[#593C29]">(Optional)</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
                      <input
                        id="auth-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+251 911 000 000"
                        className="w-full border border-[#CFC0A8] bg-[#F4EFE5] py-2.5 pr-3 pl-10 text-sm text-[#21170F] focus:border-[#21170F] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#3D281B]">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#CFC0A8] bg-[#F4EFE5] py-2.5 pr-3 pl-10 text-sm text-[#21170F] focus:border-[#21170F] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#3D281B]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                    className="w-full border border-[#CFC0A8] bg-[#F4EFE5] py-2.5 pr-11 pl-10 text-sm text-[#21170F] focus:border-[#21170F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#593C29] hover:text-[#21170F] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-semibold text-[#3D281B]"
                  >
                    Confirm Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full border border-[#CFC0A8] bg-[#F4EFE5] py-2.5 pr-3 pl-10 text-sm text-[#21170F] focus:border-[#21170F] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-[#21170F] py-3.5 text-sm font-semibold text-[#F4EFE5] transition-colors hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {submitting
                    ? mode === 'login'
                      ? 'Signing In...'
                      : 'Creating Account...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </span>
                {!submitting && <ArrowRight className="h-4 w-4 text-[#D7B98A]" />}
              </button>
            </form>

            <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-[#E3D8C7] pt-5 text-xs text-[#593C29] sm:flex-row">
              {mode === 'login' ? (
                <p>
                  New to Habesha Coffee House?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-[#21170F] underline underline-offset-4 hover:text-[#593C29] cursor-pointer"
                  >
                    Create an account
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#21170F] underline underline-offset-4 hover:text-[#593C29] cursor-pointer"
                  >
                    Sign in here
                  </button>
                </p>
              )}

              <div className="flex items-center gap-4">
                <Link to="/" className="text-[#593C29] hover:text-[#21170F] underline underline-offset-4">
                  Back to Storefront
                </Link>
                <span aria-hidden="true" className="text-[#CFC0A8]">|</span>
                <Link to="/admin/login" className="text-[#593C29] hover:text-[#21170F] underline underline-offset-4">
                  Admin Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
