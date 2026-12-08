import React, { useEffect, useState } from 'react';
import { Lock, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import {
  claimLocalAdminPassword,
  getLocalAdminAuthStatus,
  verifyLocalAdminPassword,
} from '../utils/localCmsFallback.ts';

interface AdminAuthStatus {
  mode: 'env' | 'claimed' | 'unclaimed';
  configured: boolean;
  claimed: boolean;
  authenticated: boolean;
  email?: string;
}

interface AdminAuthGateProps {
  brandLogo: string;
  onAuthenticated: (token: string, email: string) => void;
  onExitToStorefront: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  brandLogo,
  onAuthenticated,
  onExitToStorefront,
}) => {
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [email, setEmail] = useState('admin@codfit.in');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/status')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return getLocalAdminAuthStatus();
        }
        return (await res.json()) as AdminAuthStatus;
      })
      .then((data: AdminAuthStatus) => {
        if (!active) return;
        setStatus(data);
        setLoadingStatus(false);
      })
      .catch(() => {
        if (!active) return;
        setStatus(getLocalAdminAuthStatus());
        setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
        const localRes = await claimLocalAdminPassword(email, password);
        if (localRes.ok === false) {
          setError(localRes.error);
          return;
        }
        onAuthenticated(localRes.token, localRes.email);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setError(data.error || 'Could not complete admin setup.');
        return;
      }
      onAuthenticated(data.token, data.email);
    } catch {
      const localRes = await claimLocalAdminPassword(email, password);
      if (localRes.ok === false) {
        setError(localRes.error);
        return;
      }
      onAuthenticated(localRes.token, localRes.email);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!password) {
      setError('Enter your administrator password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
        const localRes = await verifyLocalAdminPassword(password);
        if (localRes.ok === false) {
          setError(localRes.error);
          return;
        }
        onAuthenticated(localRes.token, localRes.email);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setError(data.error || 'Invalid administrator credentials.');
        return;
      }
      onAuthenticated(data.token, data.email || 'admin@codfit.in');
    } catch {
      const localRes = await verifyLocalAdminPassword(password);
      if (localRes.ok === false) {
        setError(localRes.error);
        return;
      }
      onAuthenticated(localRes.token, localRes.email);
    } finally {
      setSubmitting(false);
    }
  };

  const isFirstRunSetup = status?.mode === 'unclaimed';

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-between px-5 py-10">
      <div className="max-w-md w-full mx-auto my-auto bg-[#0B0B0B] border border-white/15 p-7 sm:p-9 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            {brandLogo && (
              <img
                src={brandLogo}
                alt="CODFIT"
                className="w-9 h-9 rounded-full object-cover border border-white/25"
              />
            )}
            <div>
              <div className="font-mono-tabular text-[10px] tracking-[0.22em] uppercase text-[#BDBDBD]">
                CODFIT CONTENT STUDIO
              </div>
              <h1 className="font-display-cutline text-xl uppercase tracking-[-0.02em] text-white mt-0.5">
                {isFirstRunSetup ? 'CLAIM ADMIN ACCESS' : 'ADMIN SIGN IN'}
              </h1>
            </div>
          </div>
          <Lock className="w-4 h-4 text-[#BDBDBD]" />
        </div>

        {loadingStatus ? (
          <div className="py-10 flex items-center justify-center gap-2 font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#BDBDBD]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying access status...</span>
          </div>
        ) : isFirstRunSetup ? (
          <form onSubmit={handleSetupSubmit} className="space-y-4">
            <div className="p-3 bg-[#141414] border border-white/15 text-xs text-[#E8E8E8] leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-white shrink-0 mt-0.5" />
              <span>
                First-run setup: Set your administrator password to lock and manage CODFIT website content.
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                  New Admin Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create administrator password"
                  className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 border border-white/40 bg-white/10 text-xs text-white">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#E8E8E8] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Claiming Access...' : 'Claim & Enter CMS'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <p className="text-xs text-[#BDBDBD] leading-relaxed">
              Sign in with your administrator passcode to manage Campaigns, Products, Lookbook, About, and Collections.
            </p>

            <div className="text-xs">
              <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                Administrator Password
              </label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passcode"
                className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
              />
            </div>

            {error && (
              <div className="p-3 border border-white/40 bg-white/10 text-xs text-white">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#E8E8E8] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Authenticating...' : 'Unlock CMS'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onExitToStorefront}
            className="inline-flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to CODFIT Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
};
