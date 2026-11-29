'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabasePublicConfig } from './config.ts';

/**
 * The browser's Supabase Auth client. @supabase/ssr keeps the session in cookies (PKCE flow), so
 * the server sees the same session, and refreshes the access token before it expires.
 * Only `.auth` is used: data goes through Backlot's own API routes.
 */
let client: SupabaseClient | null = null;

/** The signed-in person, from the Supabase session (the server re-verifies every request). */
export interface AuthUser {
  uid: string;
  email: string;
  /** Has a linked Google identity (else email-link only): decides how "sign in again" works. */
  hasGoogle: boolean;
}

/**
 * Marks a "sign in again to delete" round trip (the full-page Google redirect), so the app
 * reopens Delete account on return. Expires after 15 minutes.
 */
const REAUTH_DELETE_KEY = 'cv_reauth_delete';
const REAUTH_TTL_MS = 15 * 60 * 1000;

export function setReauthIntent(uid: string) {
  try {
    window.localStorage.setItem(REAUTH_DELETE_KEY, JSON.stringify({ uid, at: Date.now() }));
  } catch {
    // Storage unavailable: they'll land on the app and can open Delete account again.
  }
}

/** Returns (and clears) the uid that started a re-sign-in, if recent. */
export function takeReauthIntent(): string | null {
  try {
    const raw = window.localStorage.getItem(REAUTH_DELETE_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(REAUTH_DELETE_KEY);
    const v = JSON.parse(raw) as { uid?: unknown; at?: unknown };
    return typeof v.uid === 'string' && typeof v.at === 'number' && Date.now() - v.at < REAUTH_TTL_MS ? v.uid : null;
  } catch {
    return null;
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Backlot's minimum for new passwords (Supabase's own minimum may be lower; this is checked first). */
export const MIN_PASSWORD_LENGTH = 8;

/** Where a password-reset link lands after the callback creates a session. */
export const RESET_PASSWORD_PATH = '/auth/reset';

/** Rejects a new password before it is sent to Supabase. */
export function checkNewPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
  if (password.length > 72) throw new Error('Use 72 characters or fewer for your password.');
}

/** Messages for email/password sign-up and sign-in. They never say whether an account exists. */
function passwordAuthError(error: { status?: number; code?: string; message?: string }, mode: 'signup' | 'signin'): Error {
  const code = error.code ?? '';
  if (error.status === 429 || code.startsWith('over_')) return new Error('Too many attempts. Wait a few minutes, then try again.');
  if (code === 'weak_password') return new Error(error.message?.trim() || 'Choose a stronger password.');
  if (code === 'email_address_invalid' || code === 'validation_failed') return new Error('Enter a valid email address.');
  if (mode === 'signup' && (code === 'user_already_exists' || code === 'email_exists')) {
    return new Error('Couldn’t create an account with that email. If you already have one, sign in instead.');
  }
  if (mode === 'signin' && (code === 'invalid_credentials' || error.status === 400)) return new Error('Email or password is incorrect.');
  return new Error(mode === 'signup' ? 'Couldn’t create your account. Try again.' : 'Couldn’t sign you in. Try again.');
}

function checkEmail(email: string): string {
  const address = email.trim();
  if (!EMAIL.test(address) || address.length > 254) throw new Error('Enter a valid email address.');
  return address;
}

/** Thrown when the password is right but the address has not been confirmed yet. */
export class EmailNotConfirmedError extends Error {
  constructor() {
    super('Confirm your email before signing in.');
    this.name = 'EmailNotConfirmedError';
  }
}

/**
 * What sign-up should do next.
 * `signed_in`: confirmation is off, or this address was already confirmed, and a session exists.
 * `confirm_email`: Supabase created the account and emailed a link; there is no session yet.
 * `taken`: the address is already registered (Supabase returns a user with no identities).
 */
export type SignUpResult = 'signed_in' | 'confirm_email' | 'taken';

export function signupResult(data: {
  session: unknown;
  user: { identities?: unknown[] | null } | null;
}): SignUpResult {
  if (data.session) return 'signed_in';
  const identities = data.user?.identities;
  if (Array.isArray(identities) && identities.length === 0) return 'taken';
  return 'confirm_email';
}

/**
 * Creates an account with email and password. When Supabase requires confirmation, no session
 * comes back and the person must open the link in the email before they can sign in.
 */
export async function signUpWithPassword(email: string, password: string): Promise<SignUpResult> {
  const address = checkEmail(email);
  checkNewPassword(password);
  const { data, error } = await supabaseBrowser().auth.signUp({
    email: address,
    password,
    options: { emailRedirectTo: oauthRedirectTo('/app') },
  });
  if (error) throw passwordAuthError(error, 'signup');
  const result = signupResult(data);
  if (result === 'taken') throw new Error('Couldn’t create an account with that email. If you already have one, sign in instead.');
  return result;
}

/** Sends the sign-up confirmation email again. */
export async function resendSignupEmail(email: string): Promise<void> {
  const address = checkEmail(email);
  const { error } = await supabaseBrowser().auth.resend({
    type: 'signup',
    email: address,
    options: { emailRedirectTo: oauthRedirectTo('/app') },
  });
  if (!error) return;
  if (error.status === 429 || (error.code ?? '').startsWith('over_')) {
    throw new Error('Too many emails. Wait a few minutes, then try again.');
  }
  throw new Error('Couldn’t resend the email. Try again.');
}

/**
 * Emails a link that signs the person in and opens the new-password page.
 * An unknown address is treated the same as a sent email.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const address = checkEmail(email);
  const { error } = await supabaseBrowser().auth.resetPasswordForEmail(address, {
    redirectTo: oauthRedirectTo(RESET_PASSWORD_PATH),
  });
  if (!error || error.code === 'user_not_found') return;
  if (error.status === 429 || (error.code ?? '').startsWith('over_')) {
    throw new Error('Too many emails. Wait a few minutes, then try again.');
  }
  throw new Error('Couldn’t send the reset email. Try again.');
}

/** Sets a new password for the current session (the reset link creates that session). */
export async function updatePassword(password: string): Promise<void> {
  checkNewPassword(password);
  const { error } = await supabaseBrowser().auth.updateUser({ password });
  if (!error) return;
  const code = error.code ?? '';
  if (error.status === 429 || code.startsWith('over_')) throw new Error('Too many attempts. Wait a few minutes, then try again.');
  if (code === 'same_password') throw new Error('Choose a password you haven’t used here before.');
  if (code === 'weak_password') throw new Error(error.message?.trim() || 'Choose a stronger password.');
  if (code === 'session_not_found' || code === 'session_expired' || error.status === 401) {
    throw new Error('This reset link has expired. Request a new one.');
  }
  throw new Error('Couldn’t update your password. Try again.');
}

/** Signs in with email and password. */
export async function signInWithPassword(email: string, password: string): Promise<void> {
  const address = checkEmail(email);
  if (!password) throw new Error('Enter your password.');
  const { error } = await supabaseBrowser().auth.signInWithPassword({ email: address, password });
  if (error?.code === 'email_not_confirmed') throw new EmailNotConfirmedError();
  if (error) throw passwordAuthError(error, 'signin');
}

export function supabaseBrowser(): SupabaseClient {
  if (client) return client;
  const config = supabasePublicConfig();
  if (!config) throw new Error('Sign-in is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).');
  client = createBrowserClient(config.url, config.publishableKey);
  return client;
}

/** Where Google sends the browser back to: our callback, then `next` (a same-site path). */
export function oauthRedirectTo(next: string): string {
  const url = new URL('/auth/callback', window.location.origin);
  url.searchParams.set('next', next);
  return url.toString();
}

/** Starts Google sign-in. The page navigates away to Google; it doesn't resolve on success. */
export async function signInWithGoogle(next: string, opts: { selectAccount?: boolean } = {}): Promise<void> {
  const { error } = await supabaseBrowser().auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: oauthRedirectTo(next),
      ...(opts.selectAccount ? { queryParams: { prompt: 'select_account' } } : {}),
    },
  });
  if (error) throw error;
}

/**
 * Signs in with a Google ID token from Google's own button (src/lib/google-identity.ts).
 * Supabase verifies the token's signature, audience (an allowed Google client id) and nonce.
 */
export async function signInWithGoogleIdToken(credential: { idToken: string; nonce: string }) {
  const { data, error } = await supabaseBrowser().auth.signInWithIdToken({
    provider: 'google',
    token: credential.idToken,
    nonce: credential.nonce,
  });
  if (error) throw error;
  return data;
}

/** The Google account id (`sub`) linked to the current Supabase user, if any. */
export async function currentGoogleAccountId(): Promise<string | null> {
  const { data } = await supabaseBrowser().auth.getSession();
  const google = data.session?.user.identities?.find((i) => i.provider === 'google');
  const sub = google?.identity_data?.sub ?? google?.identity_data?.provider_id ?? google?.id;
  return typeof sub === 'string' ? sub : null;
}
