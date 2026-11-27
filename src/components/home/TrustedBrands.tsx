'use client';

import Image from 'next/image';
import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import s from './TrustedBrands.module.css';

type Brand = { file: string; name: string; w: number; h: number; weight: number };

/**
 * The brands, in the order gieom.com shows them. Each logo is trimmed to its artwork (`/public/brands`); the sizes are
 * the trimmed images', and `weight` evens out logos set on a solid block, which read heavier than a wordmark.
 */
const BRANDS: Brand[] = (
  [
    ['al-salam-bank', 'Al Salam Bank', 191, 60],
    ['bank-dhofar', 'Bank Dhofar', 219, 79],
    ['cbi', 'CBI', 188, 120, 0.8],
    ['dabur', 'Dabur', 151, 134, 0.9],
    ['dubai-islamic-bank', 'Dubai Islamic Bank', 246, 83],
    ['eurobank', 'Eurobank Cyprus', 276, 73],
    ['gulf-bank', 'Gulf Bank', 237, 46],
    ['housing-bank', 'Housing Bank', 169, 53],
    ['india-post-payments-bank', 'India Post Payments Bank', 467, 174],
    ['kib', 'KIB', 189, 78],
    ['mcb', 'MCB', 215, 91],
    ['mufg', 'MUFG', 222, 56],
    ['nic', 'NIC', 138, 87],
    ['oman-housing-bank', 'Oman Housing Bank', 183, 132, 0.92],
    ['punjab-national-bank', 'Punjab National Bank', 281, 55, 0.92],
    ['reserve-bank-of-india', 'Reserve Bank of India', 276, 80],
    ['saptagiri-grameena-bank', 'Saptagiri Grameena Bank', 133, 133, 0.82],
    ['sbm-bank', 'SBM Bank', 241, 89, 0.86],
    ['sipem', 'Sipem', 243, 83],
    ['suryoday', 'Suryoday', 268, 64],
    ['yes-bank', 'Yes Bank', 242, 45],
    ['abk', 'ABK', 210, 101],
    ['al-masraf', 'Al Masraf', 242, 75],
    ['kfh', 'KFH', 498, 161],
    ['tamil-nadu-grama-bank', 'Tamil Nadu Grama Bank', 295, 125, 0.84],
  ] as [string, string, number, number, number?][]
).map(([file, name, w, h, weight = 1]) => ({ file, name, w, h, weight }));

const src = (b: Brand) => `/brands/${b.file}.webp`;

/** Logos of every shape carry about the same weight: wide wordmarks sit lower, compact marks a little taller. */
const scaleOf = (b: Brand) => Math.min(0.88, Math.max(0.4, 0.95 * Math.pow(b.w / b.h, -0.45) * b.weight));

/* ── The board's size follows the width: 6×3 on wide screens, 5×3, 4×3, then 3×4 on phones ── */
const SIZES = [
  { key: 'xl', query: '(min-width: 1180px)', cols: 6, rows: 3 },
  { key: 'lg', query: '(min-width: 900px)', cols: 5, rows: 3 },
  { key: 'md', query: '(min-width: 600px)', cols: 4, rows: 3 },
  { key: 'sm', query: '', cols: 3, rows: 4 },
] as const;

function subscribeSizes(cb: () => void) {
  const lists = SIZES.filter((z) => z.query).map((z) => window.matchMedia(z.query));
  lists.forEach((l) => l.addEventListener('change', cb));
  return () => lists.forEach((l) => l.removeEventListener('change', cb));
}
const sizeKey = () => SIZES.find((z) => !z.query || window.matchMedia(z.query).matches)!.key;
/** Server rendering and the first paint use the widest board; the CSS lays it out the same way at every width. */
function useBoardSize() {
  const key = useSyncExternalStore(subscribeSizes, sizeKey, () => 'xl');
  return SIZES.find((z) => z.key === key)!;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The most cells, columns and rows any width uses (the CSS shows each width's share). */
const MAX = 18;
const MAX_COLS = 6;
const MAX_ROWS = 4;

/**
 * "Trusted by Leading Brands": the clients' logos on a light board. The board draws its hairlines and the logos
 * arrive in a wave of colour that settles to a calm grey; one logo rolls over to the next every couple of seconds
 * (so all of them are shown in turn), and a soft beam of light passes over it now and then. With a mouse, a light
 * follows the pointer and the logos near it bloom into colour; on touch, a tap lights the logos around it.
 * Screen readers get the plain list of names.
 */
export function TrustedBrands() {
  const size = useBoardSize();
  const rootRef = useRef<HTMLDivElement>(null);
  /** Waiting below the screen, hidden, to arrive. */
  const [armed, setArmed] = useState(false);
  /** Has come into view. */
  const [seen, setSeen] = useState(false);

  // Arrival: a board still below the screen waits (hidden) and plays when it comes into view; one already on
  // screen, or one shown without script or with reduced motion, is simply there.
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

  // all the logos are fetched as the board comes near, so a logo rolling in is always ready
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        for (const b of BRANDS) {
          const img = new window.Image();
          img.decoding = 'async';
          img.src = src(b);
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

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
        <ul className="sr-only">
          {BRANDS.map((b) => (
            <li key={b.file}>{b.name}</li>
          ))}
        </ul>
        <Board key={size.key} cols={size.cols} rows={size.rows} live={seen} />
      </div>
    </div>
  );
}

interface Cell {
  /** The brand shown. */
  logo: number;
  /** The brand rolling out, until its exit finishes. */
  prev: number;
  /** Counts the roll-overs, so each one plays afresh. */
  n: number;
}

function Board({ cols, rows, live }: { cols: number; rows: number; live: boolean }) {
  /** Cells in use at this width (the CSS shows these and hides the rest, so the first paint is already right). */
  const count = cols * rows;
  const [cells, setCells] = useState<Cell[]>(() => Array.from({ length: MAX }, (_, i) => ({ logo: i % BRANDS.length, prev: -1, n: 0 })));
  const boardRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const beamRef = useRef<HTMLSpanElement>(null);
  /** How lit each cell is now (0–1): a logo under the light is not rolled over. */
  const lit = useRef<Float32Array>(new Float32Array(MAX));
  /** Starts the beam (set by the light engine). */
  const sweep = useRef<() => void>(() => {});
  const cellsRef = useRef(cells);
  useEffect(() => {
    cellsRef.current = cells;
  }, [cells]);

  /* ── The light: pointer, tap, beam and the arrival wave, written straight to CSS variables ── */
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const reduced = reducedMotion();
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let W = 1;
    let H = 1;
    let centers: { x: number; y: number }[] = [];
    const measure = () => {
      W = board.clientWidth || 1;
      H = board.clientHeight || 1;
      centers = cellRefs.current
        .slice(0, count)
        .map((c) => (c ? { x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 } : { x: -1e5, y: -1e5 }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(board);

    const values = lit.current;
    let px = W / 2;
    let py = H / 2;
    let tx = px;
    let ty = py;
    let glow = 0;
    let glowTo = 0;
    let beamAt = -1;
    let waveAt = -1;
    let tapTimer = 0;
    let raf = 0;
    const BEAM_MS = 2100;
    const radius = () => Math.max(150, Math.min(250, W * 0.21));
    const smooth = (x: number) => x * x * (3 - 2 * x);

    const frame = (now: number) => {
      raf = 0;
      const k = reduced ? 1 : 0.18;
      px += (tx - px) * k;
      py += (ty - py) * k;
      glow += (glowTo - glow) * (reduced ? 1 : 0.12);
      if (Math.abs(glowTo - glow) < 0.004) glow = glowTo;

      // the beam: a soft band of light crossing the board from left to right
      let beamX = -1e5;
      const beamOn = beamAt >= 0 && now - beamAt < BEAM_MS;
      if (beamOn) {
        const p = (now - beamAt) / BEAM_MS;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        beamX = -0.2 * W + e * 1.4 * W;
        if (beamRef.current) {
          beamRef.current.style.transform = `translate3d(${beamX.toFixed(1)}px, 0, 0)`;
          beamRef.current.style.opacity = String(Math.sin(Math.PI * p));
        }
      } else if (beamAt >= 0) {
        beamAt = -1;
        if (beamRef.current) beamRef.current.style.opacity = '0';
      }

      // the arrival: each logo lights up as it lands, in a diagonal wave, then settles
      const waveOn = waveAt >= 0 && now - waveAt < 3200;
      const R = radius();
      const band = Math.max(110, W * 0.11);
      for (let i = 0; i < count; i++) {
        const c = centers[i];
        if (!c) continue;
        let v = 0;
        if (glow > 0.002) {
          const d = Math.hypot(c.x - px, c.y - py) / R;
          if (d < 1) v = glow * smooth(1 - d);
        }
        if (beamOn) {
          const d = Math.abs(c.x - beamX) / band;
          if (d < 1) v = Math.max(v, 0.92 * smooth(1 - d));
        }
        if (waveOn) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const t = (now - waveAt - (col + row) * 85 - 260) / 1300;
          if (t > 0 && t < 1) v = Math.max(v, t < 0.18 ? t / 0.18 : 1 - smooth((t - 0.18) / 0.82));
        }
        if (Math.abs(v - values[i]) > 0.004 || (v === 0 && values[i] !== 0)) {
          values[i] = v;
          cellRefs.current[i]?.style.setProperty('--lit', v.toFixed(3));
        }
      }
      board.style.setProperty('--px', `${px.toFixed(1)}px`);
      board.style.setProperty('--py', `${py.toFixed(1)}px`);
      board.style.setProperty('--glow', glow.toFixed(3));

      const moving = Math.abs(tx - px) > 0.4 || Math.abs(ty - py) > 0.4 || glow !== glowTo;
      if (moving || beamOn || waveOn || beamAt >= 0) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const local = (e: PointerEvent) => {
      const r = board.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const p = local(e);
      if (glow < 0.05) {
        px = p.x;
        py = p.y;
      }
      tx = p.x;
      ty = p.y;
      glowTo = 1;
      kick();
    };
    const onLeave = () => {
      glowTo = 0;
      kick();
    };
    // touch: a tap lights the logos around it for a moment
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const p = local(e);
      px = tx = p.x;
      py = ty = p.y;
      glowTo = 1;
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(() => {
        glowTo = 0;
        kick();
      }, 1100);
      kick();
    };
    if (fine) {
      board.addEventListener('pointermove', onMove);
      board.addEventListener('pointerleave', onLeave);
    }
    board.addEventListener('pointerdown', onDown);

    sweep.current = () => {
      if (reduced || glowTo > 0.5) return;
      beamAt = performance.now();
      kick();
    };
    if (live && !reduced) {
      waveAt = performance.now();
      kick();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tapTimer);
      ro.disconnect();
      board.removeEventListener('pointermove', onMove);
      board.removeEventListener('pointerleave', onLeave);
      board.removeEventListener('pointerdown', onDown);
      sweep.current = () => {};
    };
  }, [cols, count, live]);

  /* ── Roll-overs and the beam, while the board is on screen ── */
  useEffect(() => {
    const board = boardRef.current;
    if (!board || !live || reducedMotion()) return;
    let onScreen = true;
    let flipTimer = 0;
    let beamTimer = 0;
    const lastShown = new Float64Array(BRANDS.length);
    const recent: number[] = [];
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(board);

    const flip = () => {
      flipTimer = window.setTimeout(flip, 1900 + Math.random() * 900);
      if (!onScreen || document.hidden) return;
      const current = cellsRef.current.slice(0, count);
      const shown = new Set(current.map((c) => c.logo));
      const waiting = BRANDS.map((_, i) => i).filter((i) => !shown.has(i));
      if (!waiting.length) return;
      // the brand off the board the longest comes in
      const next = waiting.reduce((a, b) => (lastShown[b] < lastShown[a] ? b : a));
      // …in a cell that is not lit and has not just changed
      const free = current.map((_, i) => i).filter((i) => lit.current[i] < 0.12 && !recent.includes(i));
      if (!free.length) return;
      const at = free[Math.floor(Math.random() * free.length)];
      recent.push(at);
      if (recent.length > Math.min(5, Math.floor(count / 3))) recent.shift();
      lastShown[current[at].logo] = performance.now();
      setCells((cs) => cs.map((c, i) => (i === at ? { logo: next, prev: c.logo, n: c.n + 1 } : c)));
    };
    const beam = () => {
      beamTimer = window.setTimeout(beam, 7400);
      if (onScreen && !document.hidden) sweep.current();
    };
    flipTimer = window.setTimeout(flip, 2600);
    beamTimer = window.setTimeout(beam, 4200);
    return () => {
      window.clearTimeout(flipTimer);
      window.clearTimeout(beamTimer);
      io.disconnect();
    };
  }, [count, live]);

  // a roll-over re-renders only its own cell
  const rolledOut = useCallback(
    (i: number, n: number) => setCells((cs) => cs.map((x, j) => (j === i && x.n === n ? { ...x, prev: -1 } : x))),
    [],
  );
  const refs = useMemo(() => Array.from({ length: MAX }, (_, i) => (el: HTMLDivElement | null) => void (cellRefs.current[i] = el)), []);

  return (
    <div ref={boardRef} className={s.board} aria-hidden="true">
      <span className={s.glow} />
      <span className={s.beam} ref={beamRef} />
      <BoardLines cols={cols} rows={rows} />
      {cells.map((c, i) => (
        <BoardCell key={i} index={i} cell={c} diagonal={(i % cols) + Math.floor(i / cols)} cellRef={refs[i]} onRolledOut={rolledOut} />
      ))}
    </div>
  );
}

/** The hairlines: a faint set, and a bright set seen only around the light. */
const BoardLines = memo(function BoardLines({ cols, rows }: { cols: number; rows: number }) {
  return [s.lines, `${s.lines} ${s.linesLit}`].map((cls) => (
    <span key={cls} className={cls}>
      {Array.from({ length: MAX_COLS - 1 }, (_, k) => (
        <i key={`v${k}`} className={s.v} data-k={k + 1} style={{ '--k': k + 1, '--d': Math.abs(k + 1 - cols / 2) } as CSSProperties} />
      ))}
      {Array.from({ length: MAX_ROWS - 1 }, (_, j) => (
        <i key={`h${j}`} className={s.h} data-k={j + 1} style={{ '--k': j + 1, '--d': Math.abs(j + 1 - rows / 2) } as CSSProperties} />
      ))}
      {Array.from({ length: (MAX_COLS - 1) * (MAX_ROWS - 1) }, (_, n) => {
        const kx = (n % (MAX_COLS - 1)) + 1;
        const ky = Math.floor(n / (MAX_COLS - 1)) + 1;
        return <i key={`x${n}`} className={s.x} data-kx={kx} data-ky={ky} style={{ '--kx': kx, '--ky': ky } as CSSProperties} />;
      })}
    </span>
  ));
});

interface BoardCellProps {
  index: number;
  cell: Cell;
  /** Its diagonal, which sets its turn in the arrival wave. */
  diagonal: number;
  cellRef: (el: HTMLDivElement | null) => void;
  onRolledOut: (index: number, n: number) => void;
}

const BoardCell = memo(function BoardCell({ index, cell, diagonal, cellRef, onRolledOut }: BoardCellProps) {
  return (
    <div ref={cellRef} className={s.cell} style={{ '--d': diagonal } as CSSProperties}>
      {cell.prev >= 0 && <Logo brand={BRANDS[cell.prev]} roll="out" onEnd={() => onRolledOut(index, cell.n)} />}
      <span key={cell.n} className={s.slot}>
        <Logo brand={BRANDS[cell.logo]} roll={cell.n ? 'in' : undefined} />
      </span>
      {cell.n > 0 && <span key={`g${cell.n}`} className={s.glint} />}
    </div>
  );
});

/** A logo twice over: the calm grey shown at rest, and its own colours, which the light brings up. */
function Logo({ brand, roll, onEnd }: { brand: Brand; roll?: 'in' | 'out'; onEnd?: () => void }) {
  return (
    <span className={s.logo} data-roll={roll} style={{ '--s': scaleOf(brand).toFixed(3) } as CSSProperties} onAnimationEnd={onEnd}>
      <Image className={s.mono} src={src(brand)} alt="" width={brand.w} height={brand.h} draggable={false} />
      <Image className={s.color} src={src(brand)} alt="" width={brand.w} height={brand.h} draggable={false} />
    </span>
  );
}
