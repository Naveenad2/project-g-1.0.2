'use client';

import Script from 'next/script';
import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { BOOKING_URL, FORM_SCRIPT, LEAD_FORMS, formUrl, type LeadFormName } from '@/lib/crm';
import s from './Crm.module.css';

const noSubscribe = () => () => {};

/** True once the page runs in the browser (false while it is rendered ahead of time and while it hydrates). */
const useInBrowser = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/** After this long without the frame, offer it in a new tab as well. */
const SLOW_MS = 9000;
/** The frame says it has loaded before the widget inside has drawn (the calendar still fetches its free times), so the
 * loading message stays this much longer and the visitor never sees an empty widget. */
const SETTLE_MS = 1400;

interface CrmFrameProps {
  src: string;
  title: string;
  /** What the loading line calls it ("the calendar", "the form"). */
  what: string;
  className?: string;
  style?: CSSProperties;
  /** Extra attributes for the frame (the form embed's data attributes, `allow`). */
  frame?: Record<string, string | number>;
  /** Shown above the frame, inside the card. */
  header?: ReactNode;
}

/**
 * A CRM widget in a frame, with a quiet loading line until it has drawn and a new-tab link if it is slow. The frame
 * is created in the browser only, so its load is always heard (a frame that finished before the page woke up would
 * otherwise leave the loading line up for good).
 */
function CrmFrame({ src, title, what, className, style, frame, header }: CrmFrameProps) {
  const inBrowser = useInBrowser();
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!frameLoaded) return;
    const t = window.setTimeout(() => setLoaded(true), SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [frameLoaded]);

  useEffect(() => {
    if (!inBrowser || loaded) return;
    const t = window.setTimeout(() => setSlow(true), SLOW_MS);
    return () => window.clearTimeout(t);
  }, [inBrowser, loaded]);

  return (
    <div className={[s.frame, className].filter(Boolean).join(' ')} style={style} data-loaded={loaded || undefined}>
      {header}
      <div className={s.well}>
        {!loaded && (
          <div className={s.loading} role="status">
            <span className={s.spinner} aria-hidden="true" />
            Loading {what}, please wait…
            {slow && (
              <a className={s.slow} href={src} target="_blank" rel="noopener">
                Open it in a new tab
              </a>
            )}
          </div>
        )}
        {inBrowser && <iframe src={src} title={title} onLoad={() => setFrameLoaded(true)} {...frame} />}
      </div>
    </div>
  );
}

/** The demo booking calendar. It fills the box it is given. */
export function BookingFrame({ className }: { className?: string }) {
  return (
    <CrmFrame
      src={BOOKING_URL}
      title="Book a demo with Gieom"
      what="the calendar"
      className={[s.fill, className].filter(Boolean).join(' ')}
      frame={{ allow: 'payment' }}
    />
  );
}

/**
 * One of the website forms on a white card. The CRM's embed script grows the frame to the form, so the page
 * scrolls rather than the frame.
 */
export function LeadForm({ form, className, header }: { form: LeadFormName; className?: string; header?: ReactNode }) {
  const { id, title, height } = LEAD_FORMS[form];
  const frameId = `inline-${id}`;
  return (
    <>
      <CrmFrame
        src={formUrl(id)}
        title={title}
        what="the form"
        header={header}
        className={[s.card, className].filter(Boolean).join(' ')}
        style={{ '--form-sm': `${height.phone}px`, '--form-lg': `${height.desktop}px` } as CSSProperties}
        frame={{
          id: frameId,
          'data-layout': "{'id':'INLINE'}",
          'data-trigger-type': 'alwaysShow',
          'data-trigger-value': '',
          'data-activation-type': 'alwaysActivated',
          'data-activation-value': '',
          'data-deactivation-type': 'neverDeactivate',
          'data-deactivation-value': '',
          'data-form-name': title,
          'data-height': height.desktop,
          'data-layout-iframe-id': frameId,
          'data-form-id': id,
        }}
      />
      <Script src={FORM_SCRIPT} strategy="afterInteractive" />
    </>
  );
}
