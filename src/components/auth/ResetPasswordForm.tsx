'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { MIN_PASSWORD_LENGTH, supabaseBrowser, updatePassword } from '@/src/lib/supabase/browser';
import { LogoMark } from '../site/Logo';

type Phase = 'checking' | 'ready' | 'missing';

/**
 * The page a password-reset link opens. The callback has already turned the link into a session.
 * This form replaces the password, then sends the person into the app.
 */
export function ResetPasswordForm() {
  const [phase, setPhase] = useState<Phase>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error')) {
      setPhase('missing');
      return;
    }
    let active = true;
    supabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (!active) return;
        setPhase(data.session ? 'ready' : 'missing');
      })
      .catch(() => {
        if (active) setPhase('missing');
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (password !== confirm) {
      setFormError('The passwords don’t match.');
      return;
    }
    setSubmitting(true);
    try {
      await updatePassword(password);
      window.location.assign('/app');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Couldn’t update your password. Try again.');
      setSubmitting(false);
    }
  };

  const field =
    'h-12 w-full min-w-0 rounded-2xl border border-border bg-surface-2 px-4 text-base text-text lg:text-[15px] outline-none transition-colors placeholder:text-faint focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60';

  if (phase === 'checking') {
    return (
      <div>
        <LogoMark className="h-11 w-11" />
        <h1 className="mt-5 text-[28px] font-extrabold leading-[1.08] tracking-tight sm:text-[34px]">Choose a new password</h1>
        <p className="mt-2 text-[15px] text-zinc-600 dark:text-zinc-400">Checking the reset link…</p>
      </div>
    );
  }

  if (phase === 'missing') {
    return (
      <div>
        <LogoMark className="h-11 w-11" />
        <h1 className="mt-5 text-[28px] font-extrabold leading-[1.08] tracking-tight text-balance sm:text-[34px]">This link has expired</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          Request a new reset link from the sign-in screen.
        </p>
        <Link
          href="/app"
          className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-electric-600 text-[15px] font-semibold text-white shadow-lg shadow-electric-600/20 transition-colors hover:bg-electric-500"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <LogoMark className="h-11 w-11" />
      <h1 className="mt-5 text-[28px] font-extrabold leading-[1.08] tracking-tight text-balance sm:text-[34px]">Choose a new password</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
        This replaces the password on your Backlot account.
      </p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-3.5" aria-describedby={formError ? 'reset-form-error' : undefined}>
        <div>
          <label htmlFor="reset-password" className="mb-1.5 block text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
            New password
          </label>
          <div className="relative">
            <input
              id="reset-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
              minLength={MIN_PASSWORD_LENGTH}
              aria-describedby="reset-password-hint"
              className={`${field} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
          <p id="reset-password-hint" className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            At least {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>
        <div>
          <label htmlFor="reset-confirm" className="mb-1.5 block text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
            Confirm password
          </label>
          <input
            id="reset-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={submitting}
            required
            className={field}
          />
        </div>
        {formError ? (
          <p id="reset-form-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
            {formError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitting || !password || !confirm}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-electric-600 text-[15px] font-semibold text-white shadow-lg shadow-electric-600/20 transition-colors hover:bg-electric-500 disabled:pointer-events-none disabled:opacity-50"
        >
          {submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : null}
          {submitting ? 'Saving…' : 'Save password'}
        </button>
      </form>
    </div>
  );
}
