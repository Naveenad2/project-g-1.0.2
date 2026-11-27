import type { CSSProperties } from 'react';
import { StandardsStage } from './StandardsStage';
import s from './Standards.module.css';

/** The three certifications; each seal's engraving waves as many times round as its standard's first number. */
const ISO = [
  { num: '9001', lobes: 9 },
  { num: '22301', lobes: 22 },
  { num: '27001', lobes: 27 },
];

const AWARDS = [
  'Global FinTech Innovation Awards 2024',
  'IT Edge Recognition One of the Best Tech Brands of India, 2023',
  'Financial Innovation in Practice, 2018',
  'Software Product Innovation Award. Top 50, 2018',
];

const vars = (v: Record<string, number | string>) => v as CSSProperties;
const f = (n: number) => n.toFixed(1);

/* ── Seal engraving (drawn here, on the server, so the browser never recomputes it) ── */
const C = 120;

/** One strand of a guilloche band: a circle whose radius waves `lobes` times round. */
function strand(r: number, amp: number, lobes: number) {
  const steps = lobes * 10;
  let d = '';
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + amp * Math.sin(lobes * t);
    d += `${i ? 'L' : 'M'}${f(C + rr * Math.cos(t))} ${f(C + rr * Math.sin(t))}`;
  }
  return `${d}Z`;
}

/** Fine ticks round a circle, like a watch's chapter ring. */
function ticks(r1: number, r2: number, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const long = i % 5 === 0 ? 1.6 : 0;
    d += `M${f(C + (r1 - long) * Math.cos(t))} ${f(C + (r1 - long) * Math.sin(t))}L${f(C + r2 * Math.cos(t))} ${f(C + r2 * Math.sin(t))}`;
  }
  return d;
}

function Seal({ num, lobes }: { num: string; lobes: number }) {
  const id = `iso-${num}`;
  const OUTER = 10;
  const INNER = 6;
  // the inner band waves half as often again as the outer one: finer, but never so dense it closes up
  const innerLobes = Math.round(lobes * 1.5);
  const gradient = (gid: string) => (
    <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="28" y1="18" x2="212" y2="222">
      <stop offset="0" className={s.stopA} />
      <stop offset="0.55" className={s.stopB} />
      <stop offset="1" className={s.stopC} />
    </linearGradient>
  );
  return (
    <div className={s.disc} aria-hidden="true">
      <span className={s.halo} />
      <div className={`${s.ring} ${s.ringOuter}`}>
        <svg viewBox="0 0 240 240" className={s.spin} focusable="false">
          <defs>
            {gradient(`${id}-go`)}
            <path id={`${id}-o`} d={strand(106, 7.5, lobes)} pathLength={1} />
          </defs>
          <g fill="none" stroke={`url(#${id}-go)`}>
            <circle cx={C} cy={C} r={117.5} pathLength={1} className={`${s.trace} ${s.edge}`} />
            {Array.from({ length: OUTER }, (_, j) => (
              <use
                key={j}
                href={`#${id}-o`}
                transform={`rotate(${((360 / (OUTER * lobes)) * j).toFixed(3)} ${C} ${C})`}
                className={s.trace}
                style={vars({ '--j': j })}
              />
            ))}
            <circle cx={C} cy={C} r={95.5} pathLength={1} className={`${s.trace} ${s.edge}`} />
          </g>
        </svg>
      </div>
      <div className={`${s.ring} ${s.ringInner}`}>
        <svg viewBox="0 0 240 240" className={s.spin} focusable="false">
          <defs>
            {gradient(`${id}-gi`)}
            <path id={`${id}-i`} d={strand(84.5, 4.4, innerLobes)} pathLength={1} />
          </defs>
          <g fill="none" stroke={`url(#${id}-gi)`}>
            {Array.from({ length: INNER }, (_, j) => (
              <use
                key={j}
                href={`#${id}-i`}
                transform={`rotate(${((360 / (INNER * innerLobes)) * j).toFixed(3)} ${C} ${C})`}
                className={`${s.trace} ${s.fine}`}
                style={vars({ '--j': j + 3 })}
              />
            ))}
            <path d={ticks(75.5, 72.5, 120)} className={s.ticks} />
            <circle cx={C} cy={C} r={70.5} pathLength={1} className={`${s.trace} ${s.edge}`} />
          </g>
        </svg>
      </div>
      <span className={s.sheen} />
    </div>
  );
}

/* ── Laurel (the awards' mark) ── */
const LC = { x: 50, y: 31, r: 25 };
const at = (deg: number) => {
  const t = (deg * Math.PI) / 180;
  return { x: LC.x + LC.r * Math.cos(t), y: LC.y + LC.r * Math.sin(t) };
};

/**
 * Two branches, each a stem from the foot curving up towards the top with leaves alternating out and in. The
 * branch is worked out on the left and drawn twice, the second time mirrored (its arc then turns the other way).
 */
const LAUREL = (() => {
  const FROM = 100;
  const TO = 236;
  const COUNT = 7;
  const stems: string[] = [];
  const leaves: string[] = [];
  for (const side of [1, -1]) {
    const X = (x: number) => f(side === 1 ? x : 100 - x);
    const a = at(FROM);
    const b = at(TO);
    stems.push(`M${X(a.x)} ${f(a.y)}A${LC.r} ${LC.r} 0 0 ${side === 1 ? 1 : 0} ${X(b.x)} ${f(b.y)}`);
    for (let i = 0; i < COUNT; i++) {
      const deg = 114 + (i * (TO - 114)) / (COUNT - 1);
      const t = (deg * Math.PI) / 180;
      const base = at(deg);
      const tangent = { x: -Math.sin(t), y: Math.cos(t) };
      const out = { x: Math.cos(t), y: Math.sin(t) };
      const outer = i % 2 === 0;
      const tilt = ((outer ? 40 : -34) * Math.PI) / 180;
      const len = (outer ? 12.5 : 10) * (1 - i * 0.045);
      const w = outer ? 3.7 : 3.1;
      const dx = tangent.x * Math.cos(tilt) + out.x * Math.sin(tilt);
      const dy = tangent.y * Math.cos(tilt) + out.y * Math.sin(tilt);
      const n = Math.hypot(dx, dy);
      const dir = { x: dx / n, y: dy / n };
      const perp = { x: -dir.y, y: dir.x };
      const tip = { x: base.x + dir.x * len, y: base.y + dir.y * len };
      const mid = { x: base.x + (dir.x * len) / 2, y: base.y + (dir.y * len) / 2 };
      leaves.push(
        `M${X(base.x)} ${f(base.y)}Q${X(mid.x + perp.x * w)} ${f(mid.y + perp.y * w)} ${X(tip.x)} ${f(tip.y)}` +
          `Q${X(mid.x - perp.x * w)} ${f(mid.y - perp.y * w)} ${X(base.x)} ${f(base.y)}Z`,
      );
    }
  }
  return { stems, leaves };
})();

function Laurel({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 100 64" className={s.laurel} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="12" y1="6" x2="88" y2="60">
          <stop offset="0" className={s.stopA} />
          <stop offset="1" className={s.stopC} />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`} stroke={`url(#${id})`}>
        {LAUREL.stems.map((d) => (
          <path key={d} d={d} pathLength={1} className={s.stem} />
        ))}
        {LAUREL.leaves.map((d, k) => (
          <path key={k} d={d} className={s.leaf} style={vars({ '--k': k % 7 })} />
        ))}
        <circle cx="50" cy="57.5" r="1.6" className={s.knot} />
      </g>
    </svg>
  );
}

/**
 * "Build on globally recognised standards": the three ISO certifications as engraved seals, and the awards on a
 * thread, each marked with a laurel. The seals engrave themselves as they arrive and then drift very slowly; with
 * a mouse they turn like dials as it moves, and a sheen follows it. The thread draws across and each laurel grows
 * its leaves as the thread reaches it.
 */
export function Standards() {
  return (
    <StandardsStage className={`section ${s.standards}`} labelledBy="standards-title">
      <div className={`container ${s.wrap}`}>
        <div className={s.top}>
          <div className={s.head}>
            <h2 id="standards-title" className={s.title} data-split="">
              Build on globally <br className={s.br} />
              recognised standards
            </h2>
            <p className={`lede ${s.lede}`}>
              Our ISO certifications underline a strong foundation of resilience, quality, and information security.
            </p>
          </div>
          <ul className={s.seals}>
            {ISO.map((iso, i) => (
              <li key={iso.num} className={s.seal} data-seal="" style={vars({ '--i': i })}>
                <Seal num={iso.num} lobes={iso.lobes} />
                <p className={s.sealText}>
                  <span className={s.iso}>ISO</span> <b className={s.num}>{iso.num}</b> <span className={s.cert}>Certified</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
        <ul className={s.awards}>
          {AWARDS.map((a, i) => (
            <li key={a} className={s.award} style={vars({ '--i': i })}>
              <Laurel id={`laurel-${i}`} />
              <p>{a}</p>
            </li>
          ))}
        </ul>
      </div>
    </StandardsStage>
  );
}
