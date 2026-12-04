'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { routes } from '@/lib/routes';
import { lockScroll } from '@/lib/scroll';
import { TRIAL_DAYS } from '@/lib/trial';
import { BookingFrame, LeadForm } from './CrmFrame';
import s from './Crm.module.css';

type Kind = 'demo' | 'trial';

const KINDS: Record<Kind, { path: string; label: string }> = {
  demo: { path: routes.demo, label: 'Book a demo' },
  trial: { path: routes.trial, label: 'Start your free trial' },
};

const kindOf = (pathname: string) => (Object.keys(KINDS) as Kind[]).find((k) => KINDS[k].path === pathname);

/**
 * Every link to the demo page ("Book a demo") opens the booking calendar over the page, and every link to the trial
 * page ("Start free trial") opens the trial form, instead of leaving the page. The links still point to those pages,
 * which carry the same widgets, so they keep working without script, in a new tab (cmd/ctrl-click) or when shared.
 * Each widget loads on its first open and stays, so opening it again is instant and keeps what was entered.
 */
export function CrmDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  // where the press began: a drag out of the widget that ends on the dimmed page must not close it
  const downOnBackdrop = useRef(false);
  const [kind, setKind] = useState<Kind>('demo');
  const [opened, setOpened] = useState<Record<Kind, boolean>>({ demo: false, trial: false });
  const pathname = usePathname();

  // While it is open the page behind holds still. The hold is let go exactly once, however the dialog goes:
  // closed here, closed with Escape, or taken away with the page (the back button to a page outside the site).
  const holding = useRef(false);
  const hold = useCallback(() => {
    if (holding.current) return;
    holding.current = true;
    document.documentElement.classList.add('booking-open');
    lockScroll(true);
  }, []);
  const release = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    document.documentElement.classList.remove('booking-open');
    lockScroll(false);
  }, []);
  useEffect(() => release, [release]);

  const open = useCallback(
    (k: Kind) => {
      const dialog = ref.current;
      if (!dialog || dialog.open) return;
      setKind(k);
      setOpened((o) => (o[k] ? o : { ...o, [k]: true }));
      dialog.showModal();
      hold();
    },
    [hold],
  );

  const shut = useCallback(() => {
    ref.current?.close();
    release();
  }, [release]);

  // A hover, focus or touch on a demo or trial link starts loading its widget out of sight, so it is ready or nearly
  // ready by the time the click opens it.
  useEffect(() => {
    const warm = (e: Event) => {
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href, window.location.href);
      const k = kindOf(url.pathname);
      if (!k || url.origin !== window.location.origin || url.hash || window.location.pathname === KINDS[k].path) return;
      setOpened((o) => (o[k] ? o : { ...o, [k]: true }));
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener('pointerover', warm, opts);
    window.addEventListener('focusin', warm, opts);
    window.addEventListener('touchstart', warm, opts);
    return () => {
      window.removeEventListener('pointerover', warm, opts);
      window.removeEventListener('focusin', warm, opts);
      window.removeEventListener('touchstart', warm, opts);
    };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      const k = kindOf(url.pathname);
      if (!k || url.origin !== window.location.origin || url.hash) return;
      // the demo and trial pages show their widget themselves
      if (window.location.pathname === KINDS[k].path) return;
      // capture phase: before the router, which leaves a click alone once it is prevented
      e.preventDefault();
      open(k);
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [open]);

  // Moving to another page closes it.
  useEffect(() => {
    if (ref.current?.open) shut();
  }, [pathname, shut]);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label={KINDS[kind].label}
      data-kind={kind}
      onClose={release}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        // a click on the dimmed page around the sheet closes it
        if (e.target === ref.current && downOnBackdrop.current) shut();
        downOnBackdrop.current = false;
      }}
      data-lenis-prevent=""
    >
      <div className={s.sheet}>
        <button type="button" className={s.close} onClick={shut} aria-label="Close">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <div className={s.body}>
          {opened.demo && (
            <div className={s.pane} hidden={kind !== 'demo'}>
              <BookingFrame className={s.inDialog} />
            </div>
          )}
          {opened.trial && (
            <div className={s.pane} hidden={kind !== 'trial'}>
              <LeadForm
                form="trial"
                className={s.dialogForm}
                header={
                  <div className={s.head}>
                    <h2>Start your free trial</h2>
                    <p>Free for {TRIAL_DAYS} days. Work email only. No card.</p>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
