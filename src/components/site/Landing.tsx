'use client';

import React, { useEffect } from 'react';
import { ArrowRight, CalendarClock, CalendarDays, Copy, Layers, Lightbulb, Plus } from 'lucide-react';
import { SlateAvatar } from '../SlateAvatar';
import { cx } from '../ui';
import { AuthButton, AuthDialogProvider } from '../auth/AuthDialog';
import { HeroShowcase } from './Showcase';
import { SiteFooter, SiteHeader } from './SiteChrome';
import { SlateConversation } from './SlateDemo';

const FEATURES: Array<{
  key: string;
  icon: React.ElementType;
  eyebrow: string;
  title: string;
  body: string;
  accent: 'electric' | 'cantaloupe';
}> = [
  {
    key: 'library',
    icon: Layers,
    eyebrow: 'Library',
    title: 'Each post keeps its files.',
    body: 'Cover, video, slides, caption, hashtags and stage live on the same post. Filter by channel or stage.',
    accent: 'electric',
  },
  {
    key: 'ideas',
    icon: Lightbulb,
    eyebrow: 'Ideas',
    title: 'Save it while you still remember it.',
    body: 'A link, a screenshot or a note. When it’s ready, turn it into a post and those come with it.',
    accent: 'electric',
  },
  {
    key: 'detail',
    icon: Copy,
    eyebrow: 'Post details',
    title: 'Copy it when you go to post.',
    body: 'Copy the caption or hashtags, download the cover and video, and add the live link once it’s up.',
    accent: 'cantaloupe',
  },
  {
    key: 'calendar',
    icon: CalendarDays,
    eyebrow: 'Calendar',
    title: 'See what’s planned and what’s posted.',
    body: 'Posts sit on their target or posted date, so a gap or a pile-up shows up before the week starts.',
    accent: 'cantaloupe',
  },
];

export interface LandingLimits {
  /** e.g. "30 MB" */
  image: string;
  video: string;
  storage: string;
}

function faq(limits: LandingLimits) {
  return [
    {
      q: 'Does Backlot post to my social accounts?',
      a: 'No. Backlot is where you prepare, organize and track your content. It doesn’t connect to YouTube, Instagram, TikTok, LinkedIn or Facebook and never publishes for you. When you’ve posted, mark the post Posted and add its live link.',
    },
    {
      q: 'What files can I upload?',
      a: `Images (JPEG, PNG, WebP, GIF, AVIF and HEIC) up to ${limits.image} each, and videos (MP4, MOV, WebM, M4V and MKV) up to ${limits.video} each. Each account currently has ${limits.storage} of storage.`,
    },
    {
      q: 'Who can see my content?',
      a: 'Only you. Your workspace is private to your account, and uploaded files are served only to the account that uploaded them.',
    },
    {
      q: 'Does it work on my phone?',
      a: 'Yes. It’s built mobile-first, and you can add it to your home screen on iPhone or Android so it opens like an app. Saving, uploading and Slate need an internet connection.',
    },
  ];
}

export function Landing({ limits }: { limits: LandingLimits }) {
  // Scroll-reveal for every [data-reveal] element on the page.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.setAttribute('data-shown', ''));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-shown', '');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <AuthDialogProvider>
    <div className="relative min-h-dvh overflow-x-clip">
      <SiteHeader />

      <main id="main" tabIndex={-1} className="outline-none">
        {/* ---------------- Hero ---------------- */}
        <section className="relative">
          <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 text-center sm:px-6 sm:pt-16">
            <a
              href="/slate"
              className="group inline-flex animate-rise items-center gap-2 rounded-full border border-zinc-200 bg-white/70 py-1 pl-1 pr-3 text-[12.5px] font-medium text-zinc-600 shadow-xs backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300"
            >
              <span className="rounded-full bg-cantaloupe-500 px-2 py-0.5 text-[11px] font-bold text-white">New</span>
              Slate writes from your posts
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>

            <h1 className="font-display mx-auto mt-7 max-w-4xl animate-rise text-[44px] font-extrabold leading-[0.98] tracking-[-0.04em] text-balance [animation-delay:80ms] sm:text-7xl lg:text-[80px]">
              Every video, reel & caption.{' '}
              <span className="relative inline-block whitespace-nowrap text-electric-600 dark:text-electric-400">
                One backlot.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 20"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4"
                >
                  <path
                    d="M3 14 C 60 4, 120 4, 170 10 S 260 16, 297 6"
                    fill="none"
                    stroke="var(--color-cantaloupe-400)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1"
                    className="animate-draw [animation-delay:700ms]"
                  />
                </svg>
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl animate-rise text-base leading-relaxed text-zinc-600 [animation-delay:160ms] sm:text-lg dark:text-zinc-400">
              Backlot is the private workspace for creators. Keep covers, cuts, slides, captions and ideas together, and track every
              post from first idea to posted.
            </p>

            <div className="mt-9 flex animate-rise flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
              <a
                href="/app?autostart=1"
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-electric-600 px-6 text-[15px] font-semibold text-white shadow-lg shadow-electric-600/30 transition-all hover:-translate-y-0.5 hover:bg-electric-500 hover:shadow-xl hover:shadow-electric-600/30 sm:w-auto"
              >
                Try the live demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <AuthButton
                mode="signup"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-6 text-[15px] font-semibold text-zinc-900 transition-all hover:-translate-y-0.5 hover:border-zinc-400 sm:w-auto dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:hover:border-zinc-500"
              >
                Get started
              </AuthButton>
            </div>

            <div className="mt-12 animate-rise [animation-delay:380ms] sm:mt-14">
              <HeroShowcase />
            </div>
          </div>
        </section>

        {/* ---------------- Features (real screens) ---------------- */}
        <section id="features" className="scroll-mt-20 py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Features"
              title="No spreadsheets. No notes app."
              body="One place for the files, the words and the status of every post."
            />

            <div className="mt-14 grid gap-4 sm:mt-20 sm:gap-5 md:grid-cols-2">
              {FEATURES.map((f, i) => (
                <FeatureCard key={f.key} feature={f} delay={i * 80} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Slate spotlight (light in light mode, midnight in dark) ---------------- */}
        <section id="studio" className="scroll-mt-20 px-4 sm:px-6">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] px-6 py-16 sm:px-14 sm:py-20 grain bg-gradient-to-br from-white via-zinc-50 to-electric-50/60 text-zinc-950 ring-1 ring-zinc-200/80 shadow-[0_30px_80px_-40px_rgba(10,20,60,0.25)] dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-950 dark:text-white dark:ring-white/10 dark:shadow-none">
            <div aria-hidden="true" className="absolute -right-32 -top-32 h-96 w-96 animate-glow rounded-full bg-cantaloupe-300/30 blur-3xl dark:bg-cantaloupe-500/30" />
            <div aria-hidden="true" className="absolute -bottom-40 -left-24 h-96 w-96 animate-glow rounded-full bg-electric-300/30 blur-3xl [animation-delay:-3s] dark:bg-electric-600/40" />
            <div className="relative grid items-center gap-12 lg:grid-cols-2">
              <div data-reveal>
                <div className="flex items-center gap-4">
                  <SlateAvatar size={72} className="animate-float" />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cantaloupe-600 dark:text-cantaloupe-400">Meet Slate</p>
                </div>
                <h2 className="font-display mt-4 text-4xl font-bold leading-[1.02] sm:text-5xl">Slate writes from the posts you already saved.</h2>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  It uses your posts, ideas and preferences, so you don’t paste context into a chat. When it suggests a change, nothing
                  happens until you approve it.
                </p>
                <a
                  href="/slate"
                  className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-electric-700 underline-offset-4 hover:underline dark:text-electric-400"
                >
                  How Slate works
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div data-reveal style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
                <SlateConversation />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section id="faq" className="scroll-mt-20 py-24 sm:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
            <SectionHeading eyebrow="FAQ" title="Limits, privacy, and posting." align="left" />
            <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {faq(limits).map((f) => (
                <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg font-display text-lg font-semibold tracking-tight">
                    {f.q}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 transition-all duration-300 group-open:rotate-45 group-open:border-electric-500 group-open:bg-electric-500 group-open:text-white dark:border-zinc-800">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="mt-3 max-w-xl animate-fade-in text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- CTA ---------------- */}
        <section className="px-4 pb-24 sm:px-6">
          <div
            data-reveal
            className="grain relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-electric-600 px-6 py-16 text-center text-white sm:py-24"
          >
            <div aria-hidden="true" className="absolute -bottom-24 left-1/2 h-64 w-[640px] -translate-x-1/2 rounded-full bg-electric-300/40 blur-3xl" />
            <div className="relative">
              <CalendarClock className="mx-auto h-10 w-10 text-cantaloupe-200" aria-hidden="true" />
              <h2 className="font-display mx-auto mt-5 max-w-2xl text-4xl font-extrabold leading-[1.02] text-balance sm:text-6xl">
                Stop losing captions in your notes app.
              </h2>
              <p className="mx-auto mt-5 max-w-md text-[15px] text-electric-100">
                It’s already full of sample posts. Create your account when you’re ready to keep your own.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="/app?autostart=1"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-zinc-950 transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
                >
                  Try the live demo
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
                <AuthButton
                  mode="signup"
                  className="flex h-12 w-full items-center justify-center rounded-full border border-white/40 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
                >
                  Create your account
                </AuthButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
    </AuthDialogProvider>
  );
}

function SectionHeading({
  eyebrow,
  title,
  body,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div data-reveal className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric-600 dark:text-electric-400">{eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl font-bold leading-[1.04] text-balance sm:text-5xl">{title}</h2>
      {body ? <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">{body}</p> : null}
    </div>
  );
}

function FeatureCard({ feature: f, delay }: { feature: (typeof FEATURES)[number]; delay: number }) {
  const electric = f.accent === 'electric';
  return (
    <div
      data-reveal
      style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
      className="group relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 transition-shadow hover:shadow-xl hover:shadow-zinc-950/5 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/50"
    >
      <div
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl transition-opacity group-hover:opacity-100',
          electric ? 'bg-electric-400/15 dark:bg-electric-600/15' : 'bg-cantaloupe-300/20 dark:bg-cantaloupe-500/10'
        )}
      />
      <div
        className={cx(
          'flex h-11 w-11 items-center justify-center rounded-2xl',
          electric ? 'bg-electric-50 text-electric-600 dark:bg-electric-950/60 dark:text-electric-400' : 'bg-cantaloupe-50 text-cantaloupe-600 dark:bg-cantaloupe-950/60 dark:text-cantaloupe-400'
        )}
      >
        <f.icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p
        className={cx(
          'mt-5 text-xs font-semibold uppercase tracking-[0.18em]',
          electric ? 'text-electric-600 dark:text-electric-400' : 'text-cantaloupe-600 dark:text-cantaloupe-400'
        )}
      >
        {f.eyebrow}
      </p>
      <h3 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-balance sm:text-[26px]">{f.title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{f.body}</p>
    </div>
  );
}
