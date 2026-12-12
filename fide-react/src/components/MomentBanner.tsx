import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Moment, MomentTag } from '../types';
import styles from './MomentBanner.module.css';

export interface MomentBannerProps {
  moment: Moment;
  /** Time on air from the start of the wipe-in to the start of the wipe-out. */
  durationMs?: number;
  /** Called once the banner has wiped out completely. */
  onDone: () => void;
  /** Called as the wipe-out starts, so whatever sits underneath can come back. */
  onLeave?: () => void;
}

const OUT_MS = 380; // keep in step with .out in MomentBanner.module.css

const TONES: Record<MomentTag, { tone: string; wash: string }> = {
  BLUNDER: { tone: '#ff5a5f', wash: 'rgba(255, 90, 95, .2)' },
  WIN: { tone: '#e7c873', wash: 'rgba(231, 200, 115, .16)' },
  TURNAROUND: { tone: '#e7c873', wash: 'rgba(231, 200, 115, .18)' },
  DRAW: { tone: '#c3ccd6', wash: 'rgba(195, 204, 214, .12)' },
  SHARP: { tone: '#f5a524', wash: 'rgba(245, 165, 36, .16)' },
};

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

function Chip({ side }: { side: 'white' | 'black' }) {
  return <span className={cx(styles.chip, side === 'white' ? styles.chipWhite : styles.chipBlack)} />;
}

/** Takes over the bottom bar: a slanted wipe in, the tag on a tone slab, the name huge, the fact in tone. */
export default function MomentBanner(props: MomentBannerProps) {
  // a new moment always gets a fresh element, so every animation replays from the start
  return <Banner key={props.moment.id} {...props} />;
}

function Banner({ moment, durationMs = 5200, onDone, onLeave }: MomentBannerProps) {
  const [leaving, setLeaving] = useState(false);
  const cb = useRef({ onDone, onLeave });
  useEffect(() => {
    cb.current = { onDone, onLeave };
  });

  useEffect(() => {
    const out = window.setTimeout(() => {
      setLeaving(true);
      cb.current.onLeave?.();
    }, durationMs);
    const done = window.setTimeout(() => cb.current.onDone(), durationMs + OUT_MS + 20);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(done);
    };
  }, [durationMs]);

  // names that don't fit at full size step down once (before first paint), then ellipsize
  const whoRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const check = () => {
      const names = whoRef.current?.querySelectorAll<HTMLElement>('[data-name]') ?? [];
      if (Array.from(names).some((n) => n.scrollWidth > n.clientWidth + 1)) setCompact(true);
    };
    check();
    let live = true;
    document.fonts?.ready.then(() => live && check());
    return () => {
      live = false;
    };
  }, []);

  const { tone, wash } = TONES[moment.tag] ?? TONES.WIN;
  const solo = moment.side === 'both' ? null : moment.side;

  return (
    <div
      className={cx(styles.banner, leaving && styles.out)}
      style={{ '--tone': tone, '--wash': wash, '--ms': `${durationMs}ms` } as CSSProperties}
    >
      <div className={styles.slab}>
        <span className={styles.tag}>{moment.tag}</span>
      </div>

      <div ref={whoRef} className={cx(styles.who, compact && styles.compact)}>
        {solo ? (
          <>
            <Chip side={solo} />
            <span className={styles.name} data-name>{moment.who}</span>
          </>
        ) : (
          <>
            <Chip side="white" />
            <span className={styles.name} data-name>{moment.who}</span>
            {moment.second && (
              <>
                <span className={styles.vs}>–</span>
                <span className={styles.name} data-name>{moment.second}</span>
              </>
            )}
            <Chip side="black" />
          </>
        )}
      </div>

      <div className={styles.meta}>
        <span className={styles.board}>BOARD {moment.board}</span>
        <span className={styles.fact}>{moment.fact}</span>
      </div>

      <div className={styles.drain} />
      <div className={styles.edge} />
    </div>
  );
}
