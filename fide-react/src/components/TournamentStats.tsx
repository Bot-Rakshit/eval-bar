import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { TournamentStatsData } from '../types';
import styles from './TournamentStats.module.css';

interface Props {
  stats: TournamentStatsData;
  /** false while the view is hidden; turning true again replays the build-in */
  active?: boolean;
}

const RING = 188;
const R = 80;
const C = 2 * Math.PI * R;
const SPLIT_LABEL_MIN = 15; // a half narrower than this many percent shows no figure

/** true one frame after `active` turns on, so CSS transitions start from the "off" state */
function useArmed(active: boolean) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!active) { setArmed(false); return; }
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setArmed(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [active]);
  return armed;
}

/** counts from 0 each time `run` turns on, and from the current figure when `target` moves */
function useCountUp(target: number, run: boolean, duration = 1300, delay = 0) {
  const [val, setVal] = useState(0);
  const cur = useRef(0);
  const running = useRef(false);
  useEffect(() => {
    if (!run) { running.current = false; return; }
    if (!running.current) { cur.current = 0; setVal(0); }
    running.current = true;
    const from = cur.current;
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const k = Math.min(1, Math.max(0, (t - start - delay) / duration));
      const e = 1 - Math.pow(1 - k, 3);
      cur.current = from + (target - from) * e;
      setVal(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run, duration, delay]);
  return val;
}

function fmt(v: number, target: number) {
  return Number.isInteger(target) ? String(Math.round(v)) : v.toFixed(1);
}

function Card({ value, label, run, delay }: { value: number; label: string; run: boolean; delay: number }) {
  const v = useCountUp(value, run, 1200, delay);
  return (
    <div className={styles.card}>
      <div className={styles.big}>{fmt(v, value)}</div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}

export default function TournamentStats({ stats, active = true }: Props) {
  const armed = useArmed(active);
  const gid = useId().replace(/:/g, '');

  const dec = Math.max(0, Math.min(100, stats.decisivePct));
  const decShown = useCountUp(dec, armed, 1600, 250);
  const white = Math.max(0, Math.min(100, Math.round(stats.whiteScorePct)));
  const black = 100 - white;

  const arcStyle: CSSProperties = {
    strokeDasharray: C,
    strokeDashoffset: armed ? C * (1 - dec / 100) : C,
  };
  const splitW = armed ? white : 50;

  return (
    <div className={`${styles.wrap} ${armed ? styles.armed : ''}`}>
      <section className={styles.hero} style={{ '--d': '0ms' } as CSSProperties}>
        <svg className={styles.ring} viewBox={`0 0 ${RING} ${RING}`} width={RING} height={RING} aria-hidden>
          <defs>
            <linearGradient id={`${gid}-arc`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--gold2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--gold)' }} />
            </linearGradient>
          </defs>
          <circle className={styles.track} cx={RING / 2} cy={RING / 2} r={R} />
          <circle
            className={styles.arc}
            cx={RING / 2}
            cy={RING / 2}
            r={R}
            stroke={`url(#${gid}-arc)`}
            transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
            style={arcStyle}
          />
        </svg>
        <div>
          <div className={styles.hugeNum}>
            {Math.round(decShown)}
            <small>%</small>
          </div>
          <div className={styles.label}>Decisive games</div>
        </div>
      </section>

      <div className={styles.rule} style={{ '--d': '90ms' } as CSSProperties} />

      <section className={styles.splitBlock} style={{ '--d': '160ms' } as CSSProperties}>
        <div className={styles.split} role="img" aria-label={`Score with White ${white}%, with Black ${black}%`}>
          <div className={styles.w} style={{ flexBasis: `${splitW}%` }}>
            {white >= SPLIT_LABEL_MIN && <span>{white}%</span>}
          </div>
          <div className={styles.b} style={{ flexBasis: `${100 - splitW}%` }}>
            {black >= SPLIT_LABEL_MIN && <span>{black}%</span>}
          </div>
        </div>
        <div className={styles.label}>Score with White · Black</div>
      </section>

      <div className={styles.rule} style={{ '--d': '230ms' } as CSSProperties} />

      <section className={styles.cards} style={{ '--d': '300ms' } as CSSProperties}>
        <Card value={stats.avgMoves} label="Avg moves" run={armed} delay={350} />
        <Card value={stats.longest} label="Longest game" run={armed} delay={450} />
        <Card value={stats.upsets} label="Upsets" run={armed} delay={550} />
        <Card value={stats.shortWins} label="Under 25 moves" run={armed} delay={650} />
      </section>
    </div>
  );
}
