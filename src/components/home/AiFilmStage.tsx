'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import s from './AiFilm.module.css';

/** How long the preview plays when there is no video yet. */
const PREVIEW_MS = 5600;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The frame around the AI video's scene (drawn on the server) and what it does:
 * - it arrives once as it comes into view (unless it was already on screen, or motion is reduced);
 * - its slow loops (the light, the turning aperture) run only while it is on screen;
 * - play opens the aperture into the video, or, with no video yet, into a short preview; the video pauses when it
 *   leaves the screen and the scene comes back when it ends.
 */
export function AiFilmStage({ src, poster, children }: { src: string; poster?: string; children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'idle' | 'preview' | 'video'>('idle');
  const [armed, setArmed] = useState(false);
  const [seen, setSeen] = useState(false);
  const [live, setLive] = useState(false);

  // arrival, and whether it is on screen at all
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === 'undefined') return;
    const arrive = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        arrive.disconnect();
      },
      { rootMargin: '0px 0px -16% 0px' },
    );
    const onScreen = new IntersectionObserver(([e]) => {
      setLive(e.isIntersecting);
      if (!e.isIntersecting) videoRef.current?.pause();
    });
    const t = window.setTimeout(() => {
      if (frame.getBoundingClientRect().top > window.innerHeight * 0.92 && !reducedMotion()) setArmed(true);
      arrive.observe(frame);
      onScreen.observe(frame);
    }, 0);
    return () => {
      window.clearTimeout(t);
      arrive.disconnect();
      onScreen.disconnect();
    };
  }, []);

  // the preview ends by itself
  useEffect(() => {
    if (state !== 'preview') return;
    const t = window.setTimeout(() => setState('idle'), reducedMotion() ? 1600 : PREVIEW_MS);
    return () => window.clearTimeout(t);
  }, [state]);

  // the video starts once its element is in the page
  useEffect(() => {
    if (state !== 'video') return;
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {
      /* blocked autoplay: the controls are there to start it */
    });
    video.focus({ preventScroll: true });
  }, [state]);

  const play = () => {
    if (state === 'preview') setState('idle');
    else setState(src ? 'video' : 'preview');
  };

  return (
    <div
      ref={frameRef}
      className={s.frame}
      data-state={state}
      data-armed={armed || undefined}
      data-in={seen || undefined}
      data-live={live || undefined}
    >
      <div className={s.scene} aria-hidden="true">
        {children}
      </div>
      {src && state === 'video' && (
        <video
          ref={videoRef}
          className={s.video}
          src={src}
          poster={poster || undefined}
          controls
          playsInline
          preload="auto"
          onEnded={() => setState('idle')}
        />
      )}
      {state !== 'video' && (
        <span className={s.control}>
          <span className={s.ripple} aria-hidden="true" />
          <span className={`${s.ripple} ${s.rippleLate}`} aria-hidden="true" />
          <button
            type="button"
            className={s.play}
            onClick={play}
            aria-label={state === 'preview' ? 'Stop' : 'Play the Gieom.cloud AI video'}
            aria-pressed={state === 'preview' || undefined}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {state === 'preview' ? (
                <path d="M8 6.5v11M16 6.5v11" />
              ) : (
                <path d="M9.2 6.6c0-1 1.1-1.6 2-1.1l7.7 4.9c.8.5.8 1.7 0 2.2l-7.7 4.9c-.9.5-2-.1-2-1.1V6.6Z" />
              )}
            </svg>
          </button>
        </span>
      )}
    </div>
  );
}
