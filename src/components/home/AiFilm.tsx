import type { CSSProperties, ReactNode } from 'react';
import { AI_VIDEO } from '@/lib/media';
import { AiFilmStage } from './AiFilmStage';
import s from './AiFilm.module.css';

const vars = (v: Record<string, number | string>) => v as CSSProperties;
const f = (n: number) => n.toFixed(1);

/* ── The scene, drawn here on the server (the browser never recomputes it) ──
   Its own space is 1600 × 900, the frame's shape; the aperture sits at its centre. */
const W = 1600;
const H = 900;
const CX = W / 2;
const CY = H / 2;
/** Where the threads meet the aperture's outer band. */
const MEET = 172;

/** The light threads: from the frame's edges into the aperture. [start x, start y, angle they arrive at (deg)] */
const THREADS: [number, number, number][] = [
  [-60, 120, 208],
  [-60, 350, 186],
  [-60, 600, 162],
  [-60, 840, 140],
  [1660, 190, -28],
  [1660, 500, 4],
  [1660, 800, 34],
];

const cubic = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3;

/** Each thread leaves its edge level and arrives at the aperture along its radius; a node sits along the way. */
const PATHS = THREADS.map(([sx, sy, deg], i) => {
  const t = (deg * Math.PI) / 180;
  const ex = CX + MEET * Math.cos(t);
  const ey = CY + MEET * Math.sin(t);
  const c1x = sx + (ex - sx) * 0.5;
  const c1y = sy;
  const c2x = ex + Math.cos(t) * 170;
  const c2y = ey + Math.sin(t) * 170;
  const at = 0.5 + (i % 3) * 0.06;
  return {
    d: `M${f(sx)} ${f(sy)}C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
    node: { x: cubic(sx, c1x, c2x, ex, at), y: cubic(sy, c1y, c2y, ey, at) },
    left: sx < CX,
  };
});

/* ── The aperture: two engraved bands (as on the ISO seals), each its own layer so it can turn ── */
const R = 120;

/** One strand of a guilloche band: a circle whose radius waves `lobes` times round. */
function strand(r: number, amp: number, lobes: number) {
  const steps = lobes * 10;
  let d = '';
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + amp * Math.sin(lobes * t);
    d += `${i ? 'L' : 'M'}${f(R + rr * Math.cos(t))} ${f(R + rr * Math.sin(t))}`;
  }
  return `${d}Z`;
}

function ticks(r1: number, r2: number, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    d += `M${f(R + r1 * Math.cos(t))} ${f(R + r1 * Math.sin(t))}L${f(R + r2 * Math.cos(t))} ${f(R + r2 * Math.sin(t))}`;
  }
  return d;
}

function Band({
  id,
  r,
  amp,
  lobes,
  copies,
  edges,
  tick,
  className,
}: {
  id: string;
  r: number;
  amp: number;
  lobes: number;
  copies: number;
  edges: number[];
  tick?: [number, number, number];
  className: string;
}) {
  return (
    <svg viewBox="0 0 240 240" className={className} focusable="false">
      <defs>
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="220" y2="230">
          <stop offset="0" stopColor="#ffa04a" />
          <stop offset="0.5" stopColor="#ffd9b0" />
          <stop offset="1" stopColor="#3fd0c6" />
        </linearGradient>
        <path id={`${id}-s`} d={strand(r, amp, lobes)} pathLength={1} />
      </defs>
      <g fill="none" stroke={`url(#${id}-g)`}>
        {edges.map((e) => (
          <circle key={e} cx={R} cy={R} r={e} pathLength={1} className={`${s.trace} ${s.edge}`} />
        ))}
        {Array.from({ length: copies }, (_, j) => (
          <use
            key={j}
            href={`#${id}-s`}
            transform={`rotate(${((360 / (copies * lobes)) * j).toFixed(3)} ${R} ${R})`}
            className={s.trace}
            style={vars({ '--j': j })}
          />
        ))}
        {tick && <path d={ticks(...tick)} className={s.ticks} />}
      </g>
    </svg>
  );
}

/**
 * The AI video, just above the week story: its heading and a sentence beside the film (the film on the left from
 * 1024px, under the copy below that). Until there is a video, its thumbnail is a scene: light threads flow in from
 * the edges of a deep field into an engraved aperture with the play button at its heart. Pressing play opens the
 * aperture: with a video it fades into the film; without one, light races along the threads into it and it closes
 * again. Set the video in `src/lib/media.ts`.
 */
export function AiFilm({ title, lede }: { title: ReactNode; lede: ReactNode }) {
  return (
    // a region rather than a <section>: the page's alternating section backgrounds count <section>s
    <div role="region" aria-labelledby="film-title" className={`section section--tight ${s.film}`}>
      <div className={`container ${s.layout}`}>
        <div className={`section-head reveal ${s.copy}`}>
          <h2 id="film-title">{title}</h2>
          <p className="lede">{lede}</p>
        </div>
        <AiFilmStage src={AI_VIDEO.src} poster={AI_VIDEO.poster}>
          <span className={s.aurora} />
          <span className={`${s.aurora} ${s.auroraWarm}`} />
          <span className={s.grid} />
          <svg className={s.threads} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
            <defs>
              <linearGradient id="film-l" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={CX} y2="0">
                <stop offset="0" stopColor="#ff8a24" stopOpacity="0" />
                <stop offset="0.45" stopColor="#ff8a24" stopOpacity="0.75" />
                <stop offset="1" stopColor="#ffe2c4" />
              </linearGradient>
              <linearGradient id="film-r" gradientUnits="userSpaceOnUse" x1={W} y1="0" x2={CX} y2="0">
                <stop offset="0" stopColor="#00b3aa" stopOpacity="0" />
                <stop offset="0.45" stopColor="#3fd0c6" stopOpacity="0.8" />
                <stop offset="1" stopColor="#d7fbf6" />
              </linearGradient>
              <radialGradient id="film-node">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="0.35" stopColor="#ffd9b0" stopOpacity="0.35" />
                <stop offset="1" stopColor="#3fd0c6" stopOpacity="0" />
              </radialGradient>
            </defs>
            {PATHS.map((p, i) => (
              <g key={i} className={s.thread} style={vars({ '--i': i })}>
                <path d={p.d} pathLength={1} className={s.glow} stroke={`url(#${p.left ? 'film-l' : 'film-r'})`} />
                <path d={p.d} pathLength={1} className={s.line} stroke={`url(#${p.left ? 'film-l' : 'film-r'})`} />
                <path d={p.d} pathLength={1} className={s.pulse} />
                <path d={p.d} pathLength={1} className={`${s.pulse} ${s.pulseLate}`} />
                <circle cx={f(p.node.x)} cy={f(p.node.y)} r="16" fill="url(#film-node)" className={s.halo} />
                <circle cx={f(p.node.x)} cy={f(p.node.y)} r="3.6" className={s.node} />
              </g>
            ))}
          </svg>
          <span className={s.aperture}>
            <span className={`${s.ring} ${s.ringOuter}`}>
              <Band id="film-a" r={104} amp={6} lobes={16} copies={12} edges={[117.5, 92]} className={s.spin} />
            </span>
            <span className={`${s.ring} ${s.ringInner}`}>
              <Band id="film-b" r={80} amp={4} lobes={24} copies={8} edges={[62]} tick={[69, 66, 96]} className={s.spin} />
            </span>
            <span className={s.bloom} />
          </span>
        </AiFilmStage>
      </div>
    </div>
  );
}
