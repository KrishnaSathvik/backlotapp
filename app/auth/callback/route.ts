import { createServerClient } from '@supabase/ssr';
import type { EmailOtpType } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { supabasePublicConfig } from '@/src/lib/supabase/config.ts';
import { safeNextPath } from '@/src/lib/supabase/redirect.ts';
import { errorKind, opsEvent } from '@/src/lib/ops-log.ts';

/**
 * Last step of sign-in.
 * Google's redirect, the email confirmation link, and the password-reset link all land here.
 * A `code` is the PKCE exchange (the verifier cookie was set when the email was requested).
 * A `token_hash` works on any device. The session is written as cookies, then the browser
 * goes to `next` (a path on this site only). A failed reset link returns to the new-password page.
 *
 * Must be in Supabase → Authentication → URL Configuration → Redirect URLs.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get('next'));
  const fail = (reason: string) => {
    const reset = next.startsWith('/auth/reset');
    const url = new URL(reset ? '/auth/reset' : '/app', origin);
    url.searchParams.set(reset ? 'error' : 'auth_error', reason);
    return NextResponse.redirect(url, { headers: { 'Cache-Control': 'no-store' } });
  };

  // The person cancelled at Google, or Supabase refused the request.
  if (searchParams.get('error')) {
    opsEvent('auth.callback_error', { reason: (searchParams.get('error_code') || searchParams.get('error') || '').slice(0, 64) }, 'NOTICE');
    return fail(searchParams.get('error') === 'access_denied' ? 'cancelled' : 'failed');
  }
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const otpType = searchParams.get('type');
  const config = supabasePublicConfig();
  if ((!code && !tokenHash) || !config) return fail('failed');

  const response = NextResponse.redirect(new URL(next, origin), { headers: { 'Cache-Control': 'no-store' } });
  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
    },
  });
  const { error } = tokenHash
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpTypeOf(otpType) })
    : await supabase.auth.exchangeCodeForSession(code!);
  if (error) {
    opsEvent('auth.callback_error', { reason: errorKind(error) }, 'NOTICE');
    return fail('failed');
  }
  return response;
}

function otpTypeOf(raw: string | null): EmailOtpType {
  if (raw === 'signup' || raw === 'invite' || raw === 'magiclink' || raw === 'recovery' || raw === 'email_change' || raw === 'email') {
    return raw;
  }
  return 'signup';
}
