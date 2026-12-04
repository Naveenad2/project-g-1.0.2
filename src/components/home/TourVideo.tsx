'use client';

import { useEffect, useRef, useState } from 'react';
import s from './TourVideo.module.css';

/** Safari's older names for full screen (iPhone only has the video player's own). */
type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type WebkitDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

/**
 * The tour video: plays on its own, muted and looping, while it is on screen, and pauses when it is not.
 * Browsers only autoplay muted video, so the sound button turns the audio on (a tap is what allows it) and off.
 * The full screen button fills the screen with the player, buttons and all; on iPhone it opens the phone's own player.
 * (React does not write `muted` into the server HTML, and phones only autoplay muted video, so it is set here.)
 */
export function TourVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [full, setFull] = useState(false);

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
    // the phone's own player has its own sound control, so follow it
    const onVolume = () => setMuted(v.muted);
    v.addEventListener('volumechange', onVolume);
    const d = document as WebkitDocument;
    const onFull = () => setFull(!!wrapRef.current && (d.fullscreenElement ?? d.webkitFullscreenElement) === wrapRef.current);
    document.addEventListener('fullscreenchange', onFull);
    document.addEventListener('webkitfullscreenchange', onFull);
    return () => {
      io.disconnect();
      v.removeEventListener('volumechange', onVolume);
      document.removeEventListener('fullscreenchange', onFull);
      document.removeEventListener('webkitfullscreenchange', onFull);
    };
  }, []);

  const toggleFull = () => {
    const wrap = wrapRef.current as WebkitElement | null;
    const v = ref.current as WebkitVideo | null;
    const d = document as WebkitDocument;
    if (!wrap || !v) return;
    if (d.fullscreenElement ?? d.webkitFullscreenElement) {
      if (d.exitFullscreen) d.exitFullscreen().catch(() => undefined);
      else d.webkitExitFullscreen?.();
    } else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    else v.webkitEnterFullscreen?.();
  };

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
    <div ref={wrapRef} className={s.wrap}>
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
      <div className={s.controls}>
        <button
          type="button"
          className={`${s.btn} ${s.sound}`}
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
        <button type="button" className={s.btn} onClick={toggleFull} aria-label={full ? 'Exit full screen' : 'Full screen'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
          </svg>
          <span>{full ? 'Exit full screen' : 'Full screen'}</span>
        </button>
      </div>
    </div>
  );
}
