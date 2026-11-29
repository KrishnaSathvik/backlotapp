'use client';

import React, { useState } from 'react';
import type { AuthUser } from '@/src/lib/supabase/browser';
import { cx, inputStyles, labelStyles, Sheet, SheetCloseButton, buttonStyles, sizes } from './ui';

const CONFIRM = 'DELETE';

function matchesDelete(value: string): boolean {
  return value.trim().toUpperCase() === CONFIRM;
}

async function postDeletion(token: string) {
  const res = await fetch('/api/account/deletion', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirm: CONFIRM }),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data: data as { error?: string; code?: string; deletion?: { statusToken: string } } };
}

/**
 * Confirmation after Delete account. The creator types DELETE, then clicks Delete.
 * Nothing is removed until that click. A signed-in session is required.
 */
export function AccountSettingsSheet({
  user,
  getToken,
  intent,
  onClose,
  onDeletionStarted,
}: {
  user: AuthUser;
  getToken: () => Promise<string | null>;
  intent: 'reauthed' | 'reauth_mismatch' | null;
  onClose: () => void;
  onDeletionStarted: (statusToken: string) => void;
}) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    intent === 'reauth_mismatch' ? 'You came back signed in with a different Google account, so nothing was deleted.' : null
  );
  const ready = matchesDelete(typed);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Your session ended. Sign in again. Your account was not deleted.');
      const { res, data } = await postDeletion(token);
      if (!res.ok || !data.deletion?.statusToken) {
        throw new Error(data.error || 'Couldn’t delete your account. Nothing was deleted. Try again.');
      }
      onDeletionStarted(data.deletion.statusToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Your account was not deleted.');
      setBusy(false);
    }
  };

  return (
    <Sheet onClose={busy ? () => undefined : onClose} label="Confirm deletion" size="md">
      <form onSubmit={submit} className="overflow-y-auto p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">Confirm deletion</h2>
          <SheetCloseButton onClick={busy ? () => undefined : onClose} />
        </div>

        <p className="mt-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          This permanently deletes the Backlot account for <span className="font-semibold text-text">{user.email}</span> and everything in
          it. It can’t be undone.
        </p>

        <div className="mt-6">
          <label htmlFor="confirm-delete" className={labelStyles}>
            Type <span className="font-mono font-semibold">{CONFIRM}</span> to confirm
          </label>
          <input
            id="confirm-delete"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            disabled={busy}
            autoFocus
            placeholder={CONFIRM}
            className={cx(inputStyles, 'h-11 font-mono')}
          />
        </div>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button type="submit" disabled={busy || !ready} className={cx(buttonStyles.danger, sizes.md, 'sm:min-w-36')}>
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : null}
            {busy ? 'Deleting…' : 'Delete account'}
          </button>
          <button type="button" onClick={onClose} disabled={busy} className={cx(buttonStyles.secondary, sizes.md, 'sm:min-w-28')}>
            Cancel
          </button>
        </div>
      </form>
    </Sheet>
  );
}
