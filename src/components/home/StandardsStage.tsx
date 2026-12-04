'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The motion around the standards section (its content is drawn on the server). A section still below the screen
 * waits and plays its arrival when it comes into view; one already on screen, or shown without script or with
 * reduced motion, is simply there. With a mouse, each seal turns towards the pointer like a dial (its two rings in
 * opposite directions) and a sheen follows the pointer across it.
 */
export function StandardsStage({ className, labelledBy, children }: { className: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    const t = window.setTimeout(() => {
      if (root.getBoundingClientRect().top > window.innerHeight * 0.92 && !reducedMotion()) setArmed(true);
      io.observe(root);
    }, 0);
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, []);

  // the seals follow the mouse
  useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const seals = Array.from(root.querySelectorAll<HTMLElement>('[data-seal]'));
    const st = seals.map(() => ({ turn: 0, to: 0, sheen: 0, sheenTo: 0 }));
    let raf = 0;
    const frame = () => {
      raf = 0;
      let moving = false;
      seals.forEach((el, i) => {
        const v = st[i];
        v.turn += (v.to - v.turn) * 0.07;
        v.sheen += (v.sheenTo - v.sheen) * 0.12;
        if (Math.abs(v.to - v.turn) > 0.03 || Math.abs(v.sheenTo - v.sheen) > 0.004) moving = true;
        else {
          v.turn = v.to;
          v.sheen = v.sheenTo;
        }
        el.style.setProperty('--turn', `${v.turn.toFixed(2)}deg`);
        el.style.setProperty('--sheen', v.sheen.toFixed(3));
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const span = Math.max(600, root.clientWidth);
      seals.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.width / 2;
        st[i].to = Math.max(-32, Math.min(32, ((e.clientX - cx) / span) * 80));
        const d = Math.hypot(e.clientX - cx, e.clientY - cy) / (r.width * 0.95);
        st[i].sheenTo = d < 1 ? 1 - d * d : 0;
        el.style.setProperty('--sx', `${(e.clientX - r.left).toFixed(1)}px`);
        el.style.setProperty('--sy', `${(e.clientY - r.top).toFixed(1)}px`);
      });
      kick();
    };
    const onLeave = () => {
      st.forEach((v) => {
        v.to = 0;
        v.sheenTo = 0;
      });
      kick();
    };
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // a region rather than a <section>: the page's alternating section backgrounds count <section>s, and adding one
  // here would flip those of the sections after it
  return (
    <div
      ref={ref}
      role="region"
      className={className}
      aria-labelledby={labelledBy}
      data-armed={armed || undefined}
      data-in={seen || undefined}
    >
      {children}
    </div>
  );
}
