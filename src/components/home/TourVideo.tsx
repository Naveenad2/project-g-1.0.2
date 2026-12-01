'use client';

import { useEffect, useRef, useState } from 'react';
import s from './TourVideo.module.css';

/**
 * The tour video: plays on its own, muted and looping, while it is on screen, and pauses when it is not.
 * Browsers only autoplay muted video, so the sound button turns the audio on (a tap is what allows it) and off.
 * (React does not write `muted` into the server HTML, and phones only autoplay muted video, so it is set here.)
 */
export function TourVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    // turning the sound on starts the film from the top, so the voice is heard from its first words
    if (!next) {
      v.currentTime = 0;
      v.play().catch(() => undefined);
    }
  };

  return (
    <div className={s.wrap}>
      <video
        ref={ref}
        className={className}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Gieom.cloud product tour"
      />
      <button
        type="button"
        className={s.sound}
        onClick={toggle}
        aria-pressed={!muted}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          {muted ? (
            <path d="m16 9.5 5 5m0-5-5 5" />
          ) : (
            <>
              <path d="M15.5 9a4.2 4.2 0 0 1 0 6" />
              <path d="M18.2 6.5a8 8 0 0 1 0 11" />
            </>
          )}
        </svg>
        <span>{muted ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  );
}
