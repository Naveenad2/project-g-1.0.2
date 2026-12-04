'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import s from './TrustedBrands.module.css';

type Brand = { file: string; name: string; w: number; h: number; weight: number; color: string };

/**
 * The brands, in the order gieom.com shows them. Each logo is trimmed to its artwork (`/public/brands`); the sizes
 * are the trimmed images', `weight` evens out logos set on a solid block (they read heavier than a wordmark), and
 * `color` is the brand's own colour, which its glow takes when pointed at.
 */
const BRANDS: Brand[] = (
  [
    ['al-salam-bank', 'Al Salam Bank', 191, 60, 1, '#e66847'],
    ['bank-dhofar', 'Bank Dhofar', 219, 79, 1, '#64ae50'],
    ['cbi', 'CBI', 188, 120, 0.8, '#193248'],
    ['dabur', 'Dabur', 151, 134, 0.9, '#33763b'],
    ['dubai-islamic-bank', 'Dubai Islamic Bank', 246, 83, 1, '#1d895a'],
    ['eurobank', 'Eurobank Cyprus', 276, 73, 1, '#d6262e'],
    ['gulf-bank', 'Gulf Bank', 237, 46, 1, '#184073'],
    ['housing-bank', 'Housing Bank', 169, 53, 1, '#17507e'],
    ['india-post-payments-bank', 'India Post Payments Bank', 467, 174, 1, '#c0132d'],
    ['kib', 'KIB', 189, 78, 1, '#195096'],
    ['mcb', 'MCB', 215, 91, 1, '#bf1431'],
    ['mufg', 'MUFG', 222, 56, 1, '#e02027'],
    ['nic', 'NIC', 138, 87, 1, '#2d7bb4'],
    ['oman-housing-bank', 'Oman Housing Bank', 183, 132, 0.92, '#ac8e4b'],
    ['punjab-national-bank', 'Punjab National Bank', 281, 55, 0.92, '#a52348'],
    ['reserve-bank-of-india', 'Reserve Bank of India', 276, 80, 1, '#b39250'],
    ['saptagiri-grameena-bank', 'Saptagiri Grameena Bank', 133, 133, 0.82, '#2e457b'],
    ['sbm-bank', 'SBM Bank', 241, 89, 0.86, '#36687d'],
    ['sipem', 'Sipem', 243, 83, 1, '#087f35'],
    ['suryoday', 'Suryoday', 268, 64, 1, '#ee8329'],
    ['yes-bank', 'Yes Bank', 242, 45, 1, '#394e9a'],
    ['abk', 'ABK', 210, 101, 1, '#277bb8'],
    ['al-masraf', 'Al Masraf', 242, 75, 1, '#222957'],
    ['kfh', 'KFH', 498, 161, 1, '#46af2d'],
    ['tamil-nadu-grama-bank', 'Tamil Nadu Grama Bank', 295, 125, 0.84, '#1d6d35'],
  ] as [string, string, number, number, number, string][]
).map(([file, name, w, h, weight, color]) => ({ file, name, w, h, weight, color }));

/** Logos of every shape carry about the same weight: wide wordmarks sit lower, compact marks a little taller. */
const scaleOf = (b: Brand) => Math.min(0.9, Math.max(0.4, 0.95 * Math.pow(b.w / b.h, -0.45) * b.weight));

/*
 * The wall at each width. Row lengths alternate between odd and even, so every row sits half a step from the
 * next, like brickwork: 8-9-8 on wide screens, 5-6-5-6-3, 5-4-5-4-5-2 on tablets, 3-2 on phones. Every logo is on
 * the wall at every width.
 */
const LAYOUTS = {
  xl: [8, 9, 8],
  lg: [5, 6, 5, 6, 3],
  md: [5, 4, 5, 4, 5, 2],
  sm: [3, 2, 3, 2, 3, 2, 3, 2, 3, 2],
} as const;
type Size = keyof typeof LAYOUTS;
const SIZES = Object.keys(LAYOUTS) as Size[];

/** Where each logo sits in a layout: its row, its first half-column (each logo spans two) and whether it starts its row. */
function place(rows: readonly number[]) {
  const widest = Math.max(...rows);
  const spots: { row: number; col: number; first: boolean }[] = [];
  rows.forEach((n, r) => {
    for (let j = 0; j < n; j++) spots.push({ row: r + 1, col: widest - n + 1 + 2 * j, first: j === 0 });
  });
  return spots;
}
const SPOTS = Object.fromEntries(SIZES.map((k) => [k, place(LAYOUTS[k])])) as Record<Size, ReturnType<typeof place>>;
const MAX_LINES = Math.max(...SIZES.map((k) => LAYOUTS[k].length)) - 1;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * "Trusted by Leading Brands": the clients' logos, all of them, in their own colours, on a woven wall of hairlines.
 * The wall arrives once, from its middle outwards, and then holds still. Pointing at a logo lifts it into a soft glow
 * of its own brand colour while the others step back a little, and the hairlines catch the light around the
 * pointer. In the dark theme the wall sits on a glowing light-table, so every logo keeps its true colours.
 */
export function TrustedBrands() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** Waiting below the screen, hidden, to arrive. */
  const [armed, setArmed] = useState(false);
  /** Has come into view. */
  const [seen, setSeen] = useState(false);

  // Arrival: a wall still below the screen waits (hidden) and plays when it comes into view; one already on screen,
  // or one shown without script or with reduced motion, is simply there.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: '0px 0px -18% 0px' },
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

  // The hairlines catch the light around the pointer (mouse and pen only).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      raf = 0;
      stage.style.setProperty('--px', `${x.toFixed(1)}px`);
      stage.style.setProperty('--py', `${y.toFixed(1)}px`);
    };
    let brand = '';
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = stage.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      stage.dataset.lit = '';
      // the lines glow in the colour of the brand under the pointer
      const cell = e.target instanceof Element ? e.target.closest('li') : null;
      const c = cell ? cell.style.getPropertyValue('--brand') : '';
      if (c && c !== brand) {
        brand = c;
        stage.style.setProperty('--lit-c', c);
      }
      if (!raf) raf = requestAnimationFrame(write);
    };
    const onLeave = () => delete stage.dataset.lit;
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const lines = Array.from({ length: MAX_LINES }, (_, k) => (
    <i key={k} className={s.h} data-k={k + 1} style={{ '--k': k + 1 } as CSSProperties} />
  ));

  return (
    // a region rather than a <section>: the page's alternating section backgrounds count <section>s, and adding
    // one here would flip those of every section after it
    <div
      ref={rootRef}
      role="region"
      className={`section ${s.brands}`}
      aria-labelledby="brands-title"
      data-armed={armed || undefined}
      data-in={seen || undefined}
    >
      <div className="container">
        <h2 id="brands-title" className={s.title} data-split="">
          Trusted by Leading Brands
        </h2>
        <div ref={stageRef} className={s.stage}>
          <span className={s.surface} aria-hidden="true" />
          {/* the hairlines between the rows: a faint set, and a bright set seen only around the pointer */}
          <span className={s.lines} aria-hidden="true">
            {lines}
          </span>
          <span className={`${s.lines} ${s.linesLit}`} aria-hidden="true">
            {lines}
          </span>
          <ul className={s.wall}>
            {BRANDS.map((b, i) => {
              const at: Record<string, string | number> = {
                '--s': scaleOf(b).toFixed(3),
                '--brand': b.color,
                '--o': Math.abs(i - 12),
              };
              for (const k of SIZES) {
                at[`--r-${k}`] = SPOTS[k][i].row;
                at[`--c-${k}`] = SPOTS[k][i].col;
              }
              const first = SIZES.filter((k) => SPOTS[k][i].first).join(' ');
              return (
                <li key={b.file} className={s.cell} style={at as CSSProperties} data-first={first || undefined}>
                  <Image className={s.logo} src={`/brands/${b.file}.webp`} alt={b.name} width={b.w} height={b.h} draggable={false} />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
