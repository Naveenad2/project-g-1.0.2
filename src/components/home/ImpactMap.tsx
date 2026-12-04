'use client';

import { useEffect, useRef, useState } from 'react';
import { Status } from '@/components/ui/Status';
import { offsetWithin } from '@/lib/geometry';
import m from './ImpactMap.module.css';

interface Row {
  name: string;
  clause?: string;
  hit: boolean;
}

/** What CBUAE Circular 1/2026 touches (the words of Gieom's design). */
const ROWS: Row[] = [
  { name: 'BCM Policy', clause: '§ 3.2 Impact tolerances', hit: true },
  { name: 'Outsourcing Policy', clause: '§ 7.1 Critical third parties', hit: true },
  { name: 'Incident Procedure', clause: '§ 2.4 Notification timelines', hit: true },
  { name: 'AML & Sanctions Policy', hit: false },
  { name: 'Records Retention Policy', hit: false },
];

/** Linkage coverage of one policy (the product demo's figures). */
const COVERAGE = [
  { label: 'Regulatory', value: 86, n: '12 / 14', tone: 'reg' },
  { label: 'Controls', value: 100, n: '6 / 6', tone: 'ctl' },
  { label: 'Risks', value: 75, n: '3 / 4', tone: 'risk' },
] as const;

/**
 * The flow's clock (ms from the page's load), shared with the CSS: when each line draws and the readers count.
 * Cards unfold first; then the circular is read, mapped into the three policies it hits, the owners are
 * notified, the approver signs off and the readers acknowledge.
 */
const AT = {
  wires: [2400, 2550, 2700],
  wireMs: 650,
  down: 3900,
  across: 4650,
  linkMs: 450,
  count: 4900,
  countMs: 1500,
};
const READ = 1240;

interface Line {
  d: string;
  a: [number, number];
  b: [number, number];
  /** When it draws, and for how long (ms on the entrance clock). */
  at: number;
  ms: number;
  /** Its place in each cycle of light that runs along the flow afterwards (s). */
  pulse: number;
}

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="7" fill="currentColor" />
    <path d="M4.8 8.2 7 10.3l4.3-4.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Clock = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4.6V8l2.3 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const Doc = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 1.8h5.2L12 4.6v9.6H4z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M9 1.9v2.9h2.9M6 8h4M6 10.5h3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/**
 * The hero's visual: Gieom's impact map as a board of widgets laid out on one grid, with the flow drawn between
 * them. A new circular drops into the regulations feed; light runs from it into the three policies it hits on
 * the impact map; the owners are notified; the approver signs off; the readers acknowledge. Linkage coverage
 * sits under the feed. Wide boards read clockwise: feed → impact map → approval → acknowledgement; narrow ones
 * (phones) read top to bottom.
 *
 * The cards sit still on the grid, so every line stays attached; the lines are measured from the layout and
 * redrawn whenever it changes. The entrance plays once in CSS from the page's own load, and the lines and the
 * count run by script on the same clock. Text is never scaled or rotated, and touch screens get no backdrop blur.
 */
export function ImpactMap() {
  const rootRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLElement>(null);
  const feedRowRef = useRef<HTMLLIElement>(null);
  const impactRef = useRef<HTMLElement>(null);
  const approveRef = useRef<HTMLElement>(null);
  const ackRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);
  const casingRefs = useRef<(SVGPathElement | null)[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [box, setBox] = useState({ w: 1, h: 1 });

  // The lines, measured from the layout: the circular into each policy it hits, the impact map down to the
  // approval, and the approval across to the acknowledgement.
  useEffect(() => {
    const root = rootRef.current;
    const feed = feedRef.current;
    const source = feedRowRef.current;
    const impact = impactRef.current;
    const approve = approveRef.current;
    const ack = ackRef.current;
    if (!root || !feed || !source || !impact || !approve || !ack) return;
    const measure = () => {
      const f = offsetWithin(feed, root);
      const s = offsetWithin(source, root);
      const p = offsetWithin(impact, root);
      const ap = offsetWithin(approve, root);
      const ak = offsetWithin(ack, root);
      const next: Line[] = [];
      const beside = p.x > s.x + s.w + 8;
      let k = 0;
      rowRefs.current.forEach((row, i) => {
        if (!row || !ROWS[i].hit || !row.offsetHeight) return;
        const r = offsetWithin(row, root);
        const by = r.y + r.h / 2;
        const at = AT.wires[k] ?? AT.wires[AT.wires.length - 1];
        k++;
        if (beside) {
          // wide: across the gutter, from the circular's right edge to the policy's left edge
          const ax = s.x + s.w + 3;
          const ay = s.y + s.h / 2;
          const bx = p.x - 3;
          const dx = (bx - ax) * 0.55;
          next.push({
            d: `M ${ax} ${ay} C ${ax + dx} ${ay}, ${bx - dx} ${by}, ${bx} ${by}`,
            a: [ax, ay],
            b: [bx, by],
            at,
            ms: AT.wireMs,
            pulse: (k - 1) * 0.15,
          });
        } else {
          // narrow: out of the feed's foot, down the gutter on the left, then in to the policy
          const ax = f.x + 9;
          const ay = f.y + f.h + 3;
          const bx = p.x - 3;
          const kk = (by - ay) * 0.6;
          next.push({
            d: `M ${ax} ${ay} C ${ax} ${ay + kk}, ${ax} ${by}, ${bx} ${by}`,
            a: [ax, ay],
            b: [bx, by],
            at,
            ms: AT.wireMs,
            pulse: (k - 1) * 0.15,
          });
        }
      });
      // impact map → approval: straight down into the approval's top
      const dx = Math.min(Math.max(ap.x + ap.w / 2, p.x + 24), p.x + p.w - 24);
      next.push({
        d: `M ${dx} ${p.y + p.h + 2} L ${dx} ${ap.y - 2}`,
        a: [dx, p.y + p.h + 2],
        b: [dx, ap.y - 2],
        at: AT.down,
        ms: AT.linkMs,
        pulse: 1.0,
      });
      // approval → acknowledgement: across the gutter, whichever side it is on
      const ay = Math.max(ap.y, ak.y) + Math.min(ap.h, ak.h) / 2;
      const [x1, x2] = ak.x < ap.x ? [ap.x - 2, ak.x + ak.w + 2] : [ap.x + ap.w + 2, ak.x - 2];
      next.push({ d: `M ${x1} ${ay} L ${x2} ${ay}`, a: [x1, ay], b: [x2, ay], at: AT.across, ms: AT.linkMs, pulse: 1.5 });

      const w = root.clientWidth;
      const h = root.clientHeight;
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
      setLines((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  // Draw each line once, on the entrance's own clock, so it arrives with what it links.
  useEffect(() => {
    if (!lines.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const clock = impactRef.current?.getAnimations().find((a) => a.startTime !== null);
    lines.forEach((line, i) => {
      // the line and the light casing under it draw together
      for (const path of [casingRefs.current[i], lineRefs.current[i]]) {
        if (!path || path.dataset.drawn) continue;
        path.dataset.drawn = '';
        // hidden until it starts, so no rounded end shows as a dot before the line has drawn
        const a = path.animate(
          [
            { strokeDashoffset: 1, opacity: 0 },
            { opacity: 1, offset: 0.04 },
            { strokeDashoffset: 0, opacity: 1 },
          ],
          { duration: line.ms, delay: line.at, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' },
        );
        if (clock?.startTime != null) a.startTime = clock.startTime;
      }
    });
  }, [lines]);

  // The readers count up as the ring fills, on the same clock.
  useEffect(() => {
    const el = countRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const clock = impactRef.current?.getAnimations().find((a) => a.startTime !== null);
    const t0 = clock?.startTime != null ? Number(clock.startTime) : Number(document.timeline.currentTime ?? 0);
    let raf = 0;
    const tick = () => {
      const now = Number(document.timeline.currentTime ?? 0);
      const p = Math.min(1, Math.max(0, (now - t0 - AT.count) / AT.countMs));
      el.textContent = Math.round(READ * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // With a mouse: a soft light follows the pointer across the cards (2D only, so text stays sharp).
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = rootRef.current;
    if (!root) return;
    const panes = Array.from(root.querySelectorAll<HTMLElement>(`.${m.glass}`));
    let raf = 0;
    let px = -1e4;
    let py = -1e4;
    const light = () => {
      raf = 0;
      for (const pane of panes) {
        const r = pane.getBoundingClientRect();
        pane.style.setProperty('--mx', `${px - r.left}px`);
        pane.style.setProperty('--my', `${py - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(light);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className={m.wrap}>
      <div
        ref={rootRef}
        className={m.map}
        role="img"
        aria-label="Impact map: CBUAE Circular 1/2026, mapped in 4 min. 3 policies hit: BCM Policy, Outsourcing Policy and Incident Procedure. 3 of 3 policy owners notified. Approved by Michael Torres; acknowledged by 1,240 of 1,300."
      >
        {/* light for the glass to catch */}
        <span className={m.mesh} aria-hidden="true" />
        <span className={`${m.orb} ${m.orbTeal}`} aria-hidden="true" />
        <span className={`${m.orb} ${m.orbWarm}`} aria-hidden="true" />

        {/* the flow between the cards */}
        <svg className={m.lines} viewBox={`0 0 ${box.w} ${box.h}`} width={box.w} height={box.h} aria-hidden="true">
          <defs>
            <linearGradient id="impact-wire" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ff8a24" />
              <stop offset="1" stopColor="#00b3aa" />
            </linearGradient>
          </defs>
          {/* in layers (every casing, then every wire, then the light and the end points), so where wires share a
              stretch no casing is ever drawn over a wire */}
          <g>
            {lines.map((l, i) => (
              <path key={i} ref={(el) => void (casingRefs.current[i] = el)} d={l.d} pathLength={1} className={m.casing} />
            ))}
          </g>
          {lines.map((l, i) => (
            <g key={i} className={m.lineGroup} data-kind={i < lines.length - 2 ? 'map' : 'link'}>
              <path ref={(el) => void (lineRefs.current[i] = el)} d={l.d} pathLength={1} className={m.line} />
            </g>
          ))}
          {lines.map((l, i) => (
            <g key={i} className={m.lineGroup} data-kind={i < lines.length - 2 ? 'map' : 'link'}>
              <path d={l.d} pathLength={1} className={m.pulse} style={{ animationDelay: `${6.8 + l.pulse}s` }} />
              <circle cx={l.a[0]} cy={l.a[1]} r={3.2} className={m.node} style={{ animationDelay: `${l.at / 1000}s` }} />
              <circle cx={l.b[0]} cy={l.b[1]} r={3.2} className={m.node} style={{ animationDelay: `${(l.at + l.ms) / 1000}s` }} />
            </g>
          ))}
        </svg>

        <p className={`${m.note} ${m.time}`} aria-hidden="true">
          <Clock />
          Mapped in 4 min
        </p>
        <p className={`${m.note} ${m.hits}`} aria-hidden="true">
          <Check />3 policies hit
        </p>

        <article ref={feedRef} className={`${m.glass} ${m.feed}`} aria-hidden="true">
          <header className={m.head}>
            <b className={m.title}>Regulations</b>
            <span className={m.meta}>Fri · 18:42</span>
          </header>
          <ul className={m.feedList}>
            <li ref={feedRowRef} className={`${m.feedRow} ${m.isNew}`}>
              <span className={m.newTag}>New</span>
              <span className={m.feedText}>
                <b>CBUAE Circular 1/2026</b>
                <span>Operational Resilience</span>
              </span>
              <span className={m.scan}>
                <i />
              </span>
            </li>
            <li className={m.feedRow}>
              <span className={m.ok}>
                <Check />
              </span>
              <span className={m.feedText}>
                <b>FCA · PS26/4</b>
                <span>Mapped</span>
              </span>
            </li>
            <li className={m.feedRow}>
              <span className={m.docIcon}>
                <Doc />
              </span>
              <span className={m.feedText}>
                <b>RBI · Master Direction</b>
                <span>Mapped</span>
              </span>
            </li>
          </ul>
        </article>

        <article ref={impactRef} className={`${m.glass} ${m.impact}`} aria-hidden="true">
          <header className={`${m.head} ${m.impactHead}`}>
            <span className={m.headText}>
              <b className={m.title}>Impact map</b>
              <span className={m.meta}>CBUAE Circular 1/2026</span>
            </span>
            <Status tone="primary" className={m.live}>
              Live
            </Status>
          </header>
          <ul className={m.rows}>
            {ROWS.map((r, i) => (
              <li key={r.name} ref={(el) => void (rowRefs.current[i] = el)} className={m.row} data-hit={r.hit ? '' : undefined}>
                <span className={m.rowText}>
                  <b>{r.name}</b>
                  {r.clause && <span>{r.clause}</span>}
                </span>
                <span className={r.hit ? m.update : m.none}>{r.hit ? 'Update' : 'No impact'}</span>
              </li>
            ))}
            <span className={m.beam} aria-hidden="true" />
          </ul>
          <footer className={m.foot}>
            <span className={m.bar}>
              <i />
            </span>
            <span className={m.notified}>3 of 3 policy owners notified</span>
          </footer>
        </article>

        <article className={`${m.glass} ${m.coverage}`} aria-hidden="true">
          <header className={m.head}>
            <b className={m.title}>Linkage coverage</b>
            <span className={m.meta}>AML-POL-0115</span>
          </header>
          <div className={m.bars}>
            {COVERAGE.map((c) => (
              <div key={c.label} className={m.barRow} data-tone={c.tone}>
                <span className={m.barLabel}>{c.label}</span>
                <span className={m.track}>
                  <i style={{ width: `${c.value}%` }} />
                </span>
                <b className={m.barN}>{c.n}</b>
              </div>
            ))}
          </div>
          <p className={m.warn}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 1.8 14.6 13.6H1.4z" fill="currentColor" />
              <path d="M8 6v3.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="8" cy="11.4" r="0.85" fill="#fff" />
            </svg>
            Consistency check: 2 clauses without a regulatory basis
          </p>
        </article>

        <article ref={approveRef} className={`${m.glass} ${m.approve}`} aria-hidden="true">
          <div className={m.who}>
            <span className={m.avatar}>MT</span>
            <span className={m.whoText}>
              <b>Michael Torres</b>
              <span>Approver</span>
            </span>
          </div>
          <span className={m.approved}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="7" fill="currentColor" />
              <path
                className={m.tick}
                d="M4.8 8.2 7 10.3l4.3-4.6"
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Approved
          </span>
        </article>

        <article ref={ackRef} className={`${m.glass} ${m.ack}`} aria-hidden="true">
          <b className={m.title}>Acknowledgement</b>
          <span className={m.ring}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <linearGradient id="ack-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff8a24" />
                  <stop offset="1" stopColor="#00b3aa" />
                </linearGradient>
              </defs>
              <circle className={m.ringTrack} cx="60" cy="60" r="50" />
              <circle className={m.ringArc} cx="60" cy="60" r="50" pathLength={1} />
            </svg>
            <span className={m.ringText}>
              <b ref={countRef}>1,240</b>
              <span>of 1,300</span>
            </span>
          </span>
        </article>

        <p className={m.caption} aria-hidden="true">
          <Check />
          <span>
            12 circulars this quarter. <b>12 mapped.</b>
          </span>
        </p>
      </div>
    </div>
  );
}
