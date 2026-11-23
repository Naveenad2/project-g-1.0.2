'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { routes } from '@/lib/routes';
import { lockScroll } from '@/lib/scroll';
import { BookingFrame } from './BookingFrame';
import s from './Booking.module.css';

/**
 * Every link to the demo page ("Book a demo", "Contact sales"…) opens the booking calendar over the page instead
 * of leaving it. The link itself still points to the demo page, which carries the same calendar, so it keeps
 * working without script, in a new tab (cmd/ctrl-click) or when shared. The calendar loads on the first open
 * and stays, so opening it again is instant and keeps what was entered.
 */
export function BookingDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  // where the press began: a drag out of the calendar that ends on the dimmed page must not close it
  const downOnBackdrop = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname();

  // While it is open the page behind holds still. The hold is let go exactly once, however the calendar goes:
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

  const open = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    setLoaded(true);
    dialog.showModal();
    hold();
  }, [hold]);

  const shut = useCallback(() => {
    ref.current?.close();
    release();
  }, [release]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== routes.demo || url.hash) return;
      // the demo page shows the calendar itself
      if (window.location.pathname === routes.demo) return;
      // capture phase: before the router, which leaves a click alone once it is prevented
      e.preventDefault();
      open();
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
      aria-label="Book a demo"
      onClose={release}
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        // a click on the dimmed page around the calendar closes it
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
        {loaded && <BookingFrame className={s.inDialog} />}
      </div>
    </dialog>
  );
}
