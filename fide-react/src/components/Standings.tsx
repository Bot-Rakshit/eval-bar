import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { StandingRow } from '../types';
import styles from './Standings.module.css';

const ROW_H = 76;
const TOP = 10;
const MARK_MS = 3000;
const LIFT_MS = 1100; // a climbing row rides above the rows it passes for the length of the glide
const STEP_MS = 300;

interface Props {
  rows: StandingRow[];
  /** false while the view is hidden; turning true again replays the cascade */
  active?: boolean;
}

interface Mark { dir: 'up' | 'down'; id: number; on: boolean; lift: boolean }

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

/** 10.5 -> "10½", 0.5 -> "½", 9 -> "9" */
function formatPts(p: number) {
  const whole = Math.floor(p + 1e-9);
  if (p - whole < 0.25) return String(whole);
  return (whole === 0 ? '' : String(whole)) + '½';
}

/** points climb in half-point steps when they go up, and snap when they go down */
function Points({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (value < shown) { setShown(value); return; }
    if (value === shown) return;
    const t = setTimeout(() => {
      setShown(s => Math.min(value, s + 0.5));
      setTick(n => n + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [value, shown]);
  return (
    <span key={tick} className={`${styles.pts} ${tick ? styles.tick : ''}`}>
      {formatPts(shown)}
    </span>
  );
}

export default function Standings({ rows, active = true }: Props) {
  const armed = useArmed(active);

  // rank by points, keeping the given order for ties
  const ranked = rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.pts - a.r.pts || a.i - b.i)
    .slice(0, TOP)
    .map(x => x.r);

  // the first set of names cascades in; anyone joining the top 10 later fades in on mount
  const firstNames = useRef<Set<string> | null>(null);
  if (!firstNames.current && ranked.length) firstNames.current = new Set(ranked.map(r => r.name));

  // movement markers fire when a row's delta / points / rank combination changes
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const seen = useRef<Record<string, string>>({});
  const seq = useRef(0);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>[]>>({});
  const sig = ranked.map((r, i) => `${r.name}|${r.delta}|${r.pts}|${i}`).join(';');

  useEffect(() => {
    const fired: Record<string, Mark> = {};
    ranked.forEach((r, i) => {
      const key = `${r.delta}|${r.pts}|${i}`;
      const prev = seen.current[r.name];
      seen.current[r.name] = key;
      if (!r.delta || prev === key) return;
      const id = ++seq.current;
      const moved = prev !== undefined && prev.split('|')[2] !== String(i);
      fired[r.name] = { dir: r.delta, id, on: true, lift: moved && r.delta === 'up' };
      const patch = (p: Partial<Mark>) =>
        setMarks(m => (m[r.name]?.id === id ? { ...m, [r.name]: { ...m[r.name], ...p } } : m));
      (timers.current[r.name] ?? []).forEach(clearTimeout);
      timers.current[r.name] = [
        setTimeout(() => patch({ lift: false }), LIFT_MS),
        setTimeout(() => patch({ on: false }), MARK_MS),
      ];
    });
    if (Object.keys(fired).length) setMarks(m => ({ ...m, ...fired }));
    // `sig` captures everything in `ranked` this effect reads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  return (
    <div className={`${styles.wrap} ${armed ? styles.armed : ''}`}>
      <ol className={styles.rows} style={{ height: TOP * ROW_H }}>
        {ranked.map((r, i) => {
          const mark = marks[r.name];
          const cls = [
            styles.row,
            i === 0 ? styles.r1 : i === 1 ? styles.r2 : i === 2 ? styles.r3 : '',
            r.featured ? styles.featured : '',
            mark?.on && mark.dir === 'up' ? styles.climb : '',
            mark?.lift ? styles.lift : '',
            i === ranked.length - 1 ? styles.last : '',
            firstNames.current && !firstNames.current.has(r.name) ? styles.fresh : '',
          ].join(' ');
          return (
            <li key={r.name} className={cls} style={{ transform: `translateY(${i * ROW_H}px)`, height: ROW_H }}>
              {mark?.dir === 'up' && <span key={mark.id} className={styles.sweep} aria-hidden />}
              <div className={styles.inner} style={{ '--d': `${120 + i * 55}ms` } as CSSProperties}>
                <span className={styles.rank}>{i + 1}</span>
                <span className={styles.fed}>{r.fed}</span>
                <span className={styles.name}>{r.name}</span>
                <span
                  className={[styles.move, mark?.on ? styles.moveOn : '', mark?.dir === 'down' ? styles.down : styles.up].join(' ')}
                  aria-hidden
                >
                  {mark?.dir === 'down' ? '▼' : '▲'}
                </span>
                <Points value={r.pts} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
