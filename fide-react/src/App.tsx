import { useEffect, useState } from 'react';
import styles from './App.module.css';
import BottomBar from './components/BottomBar';
import Camera from './components/Camera';
import FeaturedBoard from './components/FeaturedBoard';
import NameBar from './components/NameBar';
import RightPanel from './components/RightPanel';
import Stage from './components/Stage';
import WinStrip from './components/WinStrip';
import { useBroadcast } from './engine/useBroadcast';

/** How long the win strip's blunder flash stays raised. */
const FLASH_MS = 1600;
/** A player "leads" when their win chance is this many points above the other's. */
const LEAD_MARGIN = 10;

const slot = (name: string) => `${styles.slot} ${name}`;

/** True for a moment each time `key` changes (after the first render). */
function usePulse(key: number, ms: number): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (key === 0) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [key, ms]);
  return on;
}

export default function App() {
  const b = useBroadcast();
  const flash = usePulse(b.flashKey, FLASH_MS);
  const [w, , k] = b.wdl;

  return (
    <Stage>
      {/* cameras: Black on top, White below; the side to move glows */}
      <div className={slot(styles.camTop)}>
        <Camera side="black" active={!b.whiteToMove} />
      </div>
      <div className={slot(styles.camBot)}>
        <Camera side="white" active={b.whiteToMove} />
      </div>

      {/* the featured board with its name bars and win-chance strip */}
      <div className={slot(styles.nameTop)}>
        <NameBar player={b.black} side="black" active={!b.whiteToMove} winPct={k} lead={k > w + LEAD_MARGIN} story={b.story} />
      </div>
      <div className={slot(styles.strip)}>
        <WinStrip wdl={b.wdl} flash={flash} />
      </div>
      <div className={slot(styles.board)}>
        <FeaturedBoard fen={b.fen} lastMove={b.lastMove} />
      </div>
      <div className={slot(styles.nameBot)}>
        <NameBar player={b.white} side="white" active={b.whiteToMove} winPct={w} lead={w > k + LEAD_MARGIN} story={b.story} />
      </div>

      {/* standings ⇄ tournament stats */}
      <div className={slot(styles.panel)}>
        <RightPanel standings={b.standings} stats={b.stats} boards={b.boards} />
      </div>

      {/* status line and moment banners */}
      <div className={slot(styles.bottom)}>
        <BottomBar status={b.status} moments={b.moments} onMomentDone={b.ackMoment} />
      </div>
    </Stage>
  );
}
