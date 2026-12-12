import { useState } from 'react';
import type { WDL } from '../types';
import styles from './WinStrip.module.css';

export interface WinStripProps {
  /** [White, draw, Black] win chances, summing to 100. */
  wdl: WDL;
  /** A red pulse ring plays each time this turns true. */
  flash: boolean;
}

/** Normalise to percentages that sum to 100, whatever comes in. */
function shares([w, d, b]: WDL): WDL {
  const c = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
  const cw = c(w), cd = c(d), cb = c(b);
  const total = cw + cd + cb;
  if (total === 0) return [0, 100, 0];
  return [(cw / total) * 100, (cd / total) * 100, (cb / total) * 100];
}

export default function WinStrip({ wdl, flash }: WinStripProps) {
  const [w, d, b] = shares(wdl);

  // Replay the ring on every rising edge of `flash`.
  const [prevFlash, setPrevFlash] = useState(false);
  const [pulse, setPulse] = useState(0);
  if (flash !== prevFlash) {
    setPrevFlash(flash);
    if (flash) setPulse(pulse + 1);
  }

  return (
    <div
      className={styles.strip}
      role="img"
      aria-label={`Win chances: White ${Math.round(w)}%, draw ${Math.round(d)}%, Black ${Math.round(b)}%`}
    >
      <div className={styles.track}>
        <div className={`${styles.seg} ${styles.black}`} style={{ height: `${b}%` }} />
        <div className={`${styles.seg} ${styles.draw}`} style={{ height: `${d}%` }} />
        <div className={`${styles.seg} ${styles.white}`} style={{ height: `${w}%` }} />
        <div className={styles.sheen} />
      </div>
      {pulse > 0 && <span key={pulse} className={styles.ring} aria-hidden="true" />}
    </div>
  );
}
