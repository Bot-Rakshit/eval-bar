import { useState } from 'react';
import type { Player, Story, StoryTag } from '../types';
import styles from './NameBar.module.css';

export interface NameBarProps {
  player: Player;
  side: 'white' | 'black';
  /** Side to move: gold wash, gold outline and a pulsing dot. */
  active: boolean;
  /** This player's win chance, 0–100. */
  winPct: number;
  /** This player is ahead: the figure turns gold. */
  lead: boolean;
  /** A story about this player; shown as a compact tag before the figure. */
  story?: Story | null;
}

const TAG_CLASS: Record<StoryTag, string> = {
  BLUNDER: styles.blunder,
  TURNAROUND: styles.turnaround,
  SHARP: styles.sharp,
  WINNING: styles.winning,
};

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

const sameStory = (a: Story | null, b: Story | null) =>
  a === b || (!!a && !!b && a.tag === b.tag && a.text === b.text && a.side === b.side);

function surname(p: Player): string {
  if (p.short) return p.short;
  const parts = p.name.trim().split(/\s+/);
  return parts[parts.length - 1] ?? p.name;
}

export default function NameBar({ player, side, active, winPct, lead, story = null }: NameBarProps) {
  // Only a story about this side belongs in this bar.
  const mine = story && story.side === side ? story : null;

  // Keep the last story rendered so it can fade out instead of vanishing.
  const [shown, setShown] = useState<Story | null>(mine);
  if (mine && !sameStory(mine, shown)) setShown(mine);

  const pct = Math.round(Math.min(100, Math.max(0, Number.isFinite(winPct) ? winPct : 0)));

  return (
    <div
      className={cx(styles.bar, side === 'white' ? styles.white : styles.black, active && styles.active, lead && styles.lead)}
      data-side={side}
    >
      <span className={styles.edge} aria-hidden="true" />
      <span className={styles.name}>{surname(player)}</span>
      {player.fed && <span className={styles.fed}>{player.fed}</span>}
      {player.rating > 0 && <span className={styles.rating}>{player.rating}</span>}
      <i className={styles.dot} aria-hidden="true" />

      <div className={styles.right}>
        {shown && (
          <span
            key={`${shown.tag}|${shown.text}`}
            className={cx(styles.tag, TAG_CLASS[shown.tag], !mine && styles.tagOff)}
            title={shown.text}
            aria-hidden={!mine}
          >
            {shown.tag}
          </span>
        )}
        <span className={styles.pct} aria-label={`${pct}% win chance`}>
          {pct}
          <small>%</small>
        </span>
      </div>
    </div>
  );
}
