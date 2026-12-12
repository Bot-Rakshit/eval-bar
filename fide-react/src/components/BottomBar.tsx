import { useEffect, useRef, useState } from 'react';
import type { Moment, StatusItem } from '../types';
import StatusLine from './StatusLine';
import MomentBanner from './MomentBanner';
import styles from './BottomBar.module.css';

export interface BottomBarProps {
  status: StatusItem[];
  /** Queue of moments; moments[0] goes on air next. Remove it when onMomentDone fires. */
  moments: Moment[];
  onMomentDone: (id: string) => void;
}

const GAP_MS = 1500; // quiet time between one banner leaving and the next arriving

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

/** The 1920 x 132 bar along the bottom of the stage: the switching status line, taken over by moment banners. */
export default function BottomBar({ status, moments, onMomentDone }: BottomBarProps) {
  // the moment on air is latched, so the queue can change underneath it without cutting it short
  const [onAir, setOnAir] = useState<Moment | null>(null);
  const [cooling, setCooling] = useState(false);
  const [taken, setTaken] = useState(false);

  const played = useRef(new Set<string>());
  const gapTimer = useRef<number | undefined>(undefined);
  const latest = useRef({ moments, onMomentDone });
  useEffect(() => {
    latest.current = { moments, onMomentDone };
  });

  useEffect(() => {
    if (onAir || cooling) return;
    const next = moments.find((m) => !played.current.has(m.id));
    if (!next) return;
    setOnAir(next);
    setTaken(true);
  }, [moments, onAir, cooling]);

  useEffect(() => () => window.clearTimeout(gapTimer.current), []);

  const finish = (id: string) => {
    // remember what has played (so a queue that keeps it can't replay it), forgetting ids no longer queued
    const queued = new Set(latest.current.moments.map((m) => m.id));
    played.current = new Set([...played.current].filter((x) => queued.has(x)));
    played.current.add(id);

    setOnAir(null);
    setTaken(false);
    setCooling(true);
    window.clearTimeout(gapTimer.current);
    gapTimer.current = window.setTimeout(() => setCooling(false), GAP_MS);
    latest.current.onMomentDone(id);
  };

  return (
    <div className={cx(styles.bar, taken && styles.taken)}>
      <div className={styles.status}>
        <StatusLine items={status} paused={taken} />
      </div>
      {onAir && (
        <MomentBanner
          moment={onAir}
          onLeave={() => setTaken(false)}
          onDone={() => finish(onAir.id)}
        />
      )}
    </div>
  );
}
