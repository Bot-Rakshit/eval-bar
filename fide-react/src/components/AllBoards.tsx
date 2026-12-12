import { memo, useEffect, useState, type CSSProperties } from 'react';
import { ChessiroCanvas } from 'chessiro-canvas';
import type { Board, WDL } from '../types';
import styles from './AllBoards.module.css';

interface Props {
  boards: Board[];
  /** false while the view is hidden; turning true again replays the build-in */
  active?: boolean;
}

const MAX = 6; // 2 columns x 3 rows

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

/** "Magnus Carlsen" -> "Carlsen", "Carlsen, Magnus" -> "Carlsen", "Gukesh D" -> "Gukesh" */
function surname(full: string) {
  const s = full.trim();
  if (s.includes(',')) return s.split(',')[0].trim();
  const parts = s.split(/\s+/);
  if (parts.length === 1) return s;
  const last = parts[parts.length - 1];
  return last.replace(/\./g, '').length === 1 ? parts[0] : last;
}

function barFor(b: Board): WDL {
  if (b.result === '1–0') return [100, 0, 0];
  if (b.result === '0–1') return [0, 0, 100];
  if (b.result === '½–½') return [0, 100, 0];
  return b.wdl;
}

const MiniBoard = memo(function MiniBoard({ fen }: { fen: string }) {
  return (
    <ChessiroCanvas
      position={fen}
      interactive={false}
      showNotation={false}
      showMargin={false}
      moveAnimation="elegant"
    />
  );
});

export default function AllBoards({ boards, active = true }: Props) {
  const armed = useArmed(active);
  const shown = boards.slice(0, MAX);

  // the sharpest live game: the smallest draw share
  let sharpest: number | null = null;
  let low = Infinity;
  for (const b of shown) {
    if (!b.result && b.wdl[1] < low) { low = b.wdl[1]; sharpest = b.id; }
  }

  return (
    <div className={`${styles.grid} ${armed ? styles.armed : ''}`}>
      {shown.map((b, i) => {
        const [w, d, k] = barFor(b);
        const wWon = b.result === '1–0';
        const bWon = b.result === '0–1';
        const done = b.result !== null;
        return (
          <div
            key={b.id}
            className={`${styles.cell} ${done ? styles.done : ''}`}
            style={{ '--d': `${80 + i * 70}ms` } as CSSProperties}
          >
            <div className={styles.names}>
              <span className={`${styles.side} ${bWon ? styles.lost : ''} ${wWon ? styles.won : ''}`}>
                <i className={`${styles.dot} ${styles.dotW}`} />
                <span className={styles.nm}>{surname(b.white)}</span>
              </span>
              <span className={`${styles.side} ${styles.right} ${wWon ? styles.lost : ''} ${bWon ? styles.won : ''}`}>
                <span className={styles.nm}>{surname(b.black)}</span>
                <i className={`${styles.dot} ${styles.dotB}`} />
              </span>
            </div>

            <div className={`${styles.boardBox} ${sharpest === b.id ? styles.sharp : ''}`}>
              <div className={styles.board}>
                <MiniBoard fen={b.fen} />
              </div>
              {b.result && (
                <span key={b.result} className={`${styles.chip} ${b.result === '½–½' ? styles.draw : ''}`}>
                  {b.result}
                </span>
              )}
            </div>

            <div className={styles.bar} aria-label={`White ${w}%, draw ${d}%, Black ${k}%`} role="img">
              <div className={styles.bw} style={{ flexBasis: `${w}%` }} />
              <div className={styles.bd} style={{ flexBasis: `${d}%` }} />
              <div className={styles.bb} style={{ flexBasis: `${k}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
