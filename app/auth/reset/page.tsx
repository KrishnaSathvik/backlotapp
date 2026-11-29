import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/src/components/auth/ResetPasswordForm';
import { SiteFooter, SiteHeader } from '@/src/components/site/SiteChrome';
import { NOINDEX } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'Reset password · Backlot' },
  robots: NOINDEX,
};

/** Opened by the password-reset email after the callback stores a session. */
export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="relative flex flex-1 flex-col justify-center outline-none">
        <div className="px-4 py-10 sm:px-6 sm:py-16">
          <div className="mx-auto w-full max-w-md animate-rise">
            <div className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_30px_80px_-40px_rgba(10,20,60,0.35)] sm:p-8">
              <ResetPasswordForm />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
