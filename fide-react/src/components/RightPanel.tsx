import { useEffect, useState, type CSSProperties } from 'react';
import type { Board, StandingRow, TournamentStatsData } from '../types';
import Standings from './Standings';
import TournamentStats from './TournamentStats';
import AllBoards from './AllBoards';
import styles from './RightPanel.module.css';

interface Props {
  standings: StandingRow[];
  stats: TournamentStatsData;
  boards: Board[];
  /** ms each view stays up (default 12s) */
  interval?: number;
  className?: string;
  style?: CSSProperties;
}

const TITLES = ['Standings', 'Tournament', 'Boards'] as const;

export default function RightPanel({ standings, stats, boards, interval = 12000, className, style }: Props) {
  // `prev` is the view fading out; `cycle` restarts the progress pip
  const [{ view, prev, cycle }, setState] = useState({ view: 0, prev: -1, cycle: 0 });

  useEffect(() => {
    const t = setInterval(() => {
      setState(s => ({ view: (s.view + 1) % TITLES.length, prev: s.view, cycle: s.cycle + 1 }));
    }, interval);
    return () => clearInterval(t);
  }, [interval]);

  const phase = (i: number) => (i === view ? styles.on : i === prev ? styles.out : '');

  return (
    <div className={`${styles.panel} ${className ?? ''}`} style={style}>
      <header className={styles.head}>
        <div className={styles.titles}>
          {TITLES.map((t, i) => (
            <span key={t} className={`${styles.title} ${phase(i)}`} aria-hidden={i !== view}>
              {t}
            </span>
          ))}
        </div>
        <div className={styles.pips} aria-hidden>
          {TITLES.map((t, i) => (
            <i key={t} className={`${styles.pip} ${i === view ? styles.pipOn : ''}`}>
              {i === view && <b key={cycle} style={{ animationDuration: `${interval}ms` }} />}
            </i>
          ))}
        </div>
      </header>

      <div className={`${styles.layer} ${phase(0)}`} aria-hidden={view !== 0}>
        <Standings rows={standings} active={view === 0} />
      </div>
      <div className={`${styles.layer} ${phase(1)}`} aria-hidden={view !== 1}>
        <TournamentStats stats={stats} active={view === 1} />
      </div>
      <div className={`${styles.layer} ${phase(2)}`} aria-hidden={view !== 2}>
        <AllBoards boards={boards} active={view === 2} />
      </div>
    </div>
  );
}
