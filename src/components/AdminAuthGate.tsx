import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import type { SiteSettings } from '../types';

interface AdminAuthGateProps {
  settings: SiteSettings;
  onAuthenticated: (token: string, email: string) => void;
  onBackHome: () => void;
}

export function AdminAuthGate({ settings, onAuthenticated, onBackHome }: AdminAuthGateProps) {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);
  const [email, setEmail] = useState(settings.email);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [offlineMode, setOfflineMode] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => {
        if (!res.ok) throw new Error('status unavailable');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setNeedsSetup(Boolean(data?.needsSetup));
        setEnvManaged(Boolean(data?.envManaged));
        if (data?.email) setEmail(String(data.email));
      })
      .catch(() => {
        if (active) {
          setOfflineMode(true);
          setNeedsSetup(false);
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (password.length < 6) {
        setError('Please choose a passcode of at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passcodes do not match.');
        return;
      }
    }

    if (offlineMode) {
      if (!email.trim().includes('@') || password.length < 6) {
        setError('Enter a valid email and passcode (6+ characters) for local preview mode.');
        return;
      }
      onAuthenticated(`preview-session-${Date.now()}`, email.trim());
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Sign-in failed. Please verify your details.');
        return;
      }
      if (data?.token) {
        onAuthenticated(String(data.token), String(data.email || email));
      }
    } catch {
      setError('Network error while signing in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-bronze focus:bg-white focus:outline-none';

  return (
    <main className="flex min-h-screen items-center justify-center bg-espresso-dark px-5 py-24 text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-8 text-charcoal shadow-2xl sm:p-10"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-bronze">
            {needsSetup ? <ShieldCheck className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {needsSetup ? 'First-Time Setup' : 'Private Admin Portal'}
          </span>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-charcoal cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Site
          </button>
        </div>

        <h1 className="mt-3 font-heading text-4xl font-medium text-charcoal">
          {settings.businessName}
        </h1>
        <p className="mt-2 text-sm font-light leading-relaxed text-muted">
          {needsSetup
            ? 'Create your admin passcode once to protect the CMS, media library, and CRM.'
            : 'Private unlinked portal (/admin-portal · noindex) to manage listings, walkthrough reels, micro-markets, journal notes, and leads.'}
        </p>

        {checking ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-bronze" />
            Checking portal status...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted"
              >
                {needsSetup ? 'Create Passcode' : 'Admin Passcode'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'Minimum 6 characters' : 'Enter your passcode'}
                className={inputClass}
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted"
                >
                  Confirm Passcode
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter passcode"
                  className={inputClass}
                />
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-hover disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {needsSetup ? 'Save Passcode & Enter CMS' : 'Sign In to Admin CMS'}
            </button>

            <p className="border-t border-hairline pt-4 text-[11px] leading-relaxed text-muted">
              {offlineMode
                ? 'Static preview mode active (localStorage store). Connect Supabase env vars for production Auth, PostgreSQL & RLS.'
                : envManaged
                ? 'Passcode verification is managed securely via your server environment settings.'
                : needsSetup
                ? 'Your passcode is stored as a salted hash on the server. Ready to connect Supabase Auth when deployed.'
                : 'Your session is verified server-side and cleared when you sign out. Data layer is ready for Supabase PostgreSQL + Storage.'}
            </p>
          </form>
        )}
      </motion.div>
    </main>
  );
}
