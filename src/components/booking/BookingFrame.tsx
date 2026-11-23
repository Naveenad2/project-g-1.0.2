'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { BOOKING_URL } from '@/lib/booking';
import s from './Booking.module.css';

const noSubscribe = () => () => {};

/** True once the page runs in the browser (false while it is rendered ahead of time and while it hydrates). */
const useInBrowser = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/** After this long without the calendar, offer it in a new tab as well. */
const SLOW_MS = 9000;

/**
 * The CRM's booking calendar in a frame, with a quiet loading state until it has drawn. The frame is created in
 * the browser only, so its load is always heard (a frame that finished before the page woke up would otherwise
 * leave the loading state up for good).
 */
export function BookingFrame({ className }: { className?: string }) {
  const inBrowser = useInBrowser();
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!inBrowser || loaded) return;
    const t = window.setTimeout(() => setSlow(true), SLOW_MS);
    return () => window.clearTimeout(t);
  }, [inBrowser, loaded]);

  return (
    <div className={[s.frame, className].filter(Boolean).join(' ')} data-loaded={loaded || undefined}>
      {!loaded && (
        <div className={s.loading} role="status">
          <span className={s.spinner} aria-hidden="true" />
          Loading the calendar…
          {slow && (
            <a className={s.slow} href={BOOKING_URL} target="_blank" rel="noopener">
              Open it in a new tab
            </a>
          )}
        </div>
      )}
      {inBrowser && <iframe src={BOOKING_URL} title="Book a demo with Gieom" onLoad={() => setLoaded(true)} allow="payment" />}
    </div>
  );
}
