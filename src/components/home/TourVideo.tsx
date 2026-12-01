'use client';

import { useEffect, useRef } from 'react';

/**
 * The tour video: plays on its own, muted and looping, while it is on screen, and pauses when it is not.
 * (React does not write `muted` into the server HTML, and phones only autoplay muted video, so it is set here.)
 */
export function TourVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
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
  return (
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
  );
}
