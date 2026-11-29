'use client';

import React, { useEffect, useRef, useState } from 'react';
import { googleClientId, renderGoogleButton, type GoogleCredential } from '@/src/lib/google-identity';

/**
 * Backlot's full-width button, with Google's own button laid over it at the same size
 * (invisible, not scaled). A click lands on Google, so the account picker names this site.
 * If Google's script can't load, the visible button's own click is the redirect fallback.
 */
export function GoogleSignInButton({
  onCredential,
  children,
  busy = false,
  text = 'continue_with',
  className,
}: {
  onCredential: (credential: GoogleCredential) => void;
  children: React.ReactNode;
  busy?: boolean;
  text?: 'continue_with' | 'signin_with';
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    handler.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains('dark'));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const clientId = googleClientId();
    const el = target.current;
    const box = wrap.current;
    if (!clientId || !el || !box) return;
    let cancelled = false;
    let lastWidth = 0;

    const paint = () => {
      const width = Math.floor(box.clientWidth);
      if (width < 200 || Math.abs(width - lastWidth) < 2) return;
      lastWidth = width;
      renderGoogleButton(el, {
        clientId,
        dark,
        text,
        width,
        onCredential: (credential) => handler.current(credential),
        isCurrent: () => !cancelled,
      })
        .then(() => {
          if (cancelled) return;
          const frame = el.querySelector('iframe');
          if (frame instanceof HTMLIFrameElement) {
            frame.style.width = '100%';
            frame.style.height = '100%';
            frame.style.display = 'block';
          }
          setReady(true);
        })
        .catch(() => {
          if (!cancelled) setReady(false);
        });
    };

    const frameId = window.requestAnimationFrame(paint);
    const observer = new ResizeObserver(paint);
    observer.observe(box);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [dark, text]);

  const cover = ready && !busy;

  return (
    <div ref={wrap} className={`relative w-full ${className ?? ''}`} aria-busy={busy}>
      <div className={cover ? 'pointer-events-none' : undefined} aria-hidden={cover || undefined}>
        {children}
      </div>
      <div
        ref={target}
        className={`absolute inset-0 overflow-hidden rounded-2xl ${cover ? '' : 'pointer-events-none'}`}
        style={{ opacity: 0 }}
      />
    </div>
  );
}
