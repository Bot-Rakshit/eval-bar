import type { StoryTag } from '../types';
import { wdl } from './wdl';

export interface Insight {
  tag: StoryTag;
  text: string;
  /** The player the insight is about. */
  side: 'white' | 'black';
  /** For a BLUNDER: how many win-chance points the mover gave away. */
  drop?: number;
}

/**
 * What, if anything, the move that produced position `i` means for the game.
 * `evals[i]` is the evaluation after ply i (odd plies are White's moves).
 */
export function insight(evals: number[], i: number, whiteName: string, blackName: string): Insight | null {
  if (i <= 0) return null;
  const c = wdl(evals[i]);
  const p = wdl(evals[i - 1]);
  const whiteMoved = i % 2 === 1;
  const mover = whiteMoved ? whiteName : blackName;
  const moverSide = whiteMoved ? 'white' : 'black';
  const mp = whiteMoved ? p[0] : p[2];
  const mc = whiteMoved ? c[0] : c[2];
  const lead = c[0] - c[2];
  const plead = p[0] - p[2];

  if (mp - mc >= 20) {
    return { tag: 'BLUNDER', text: `${mover} drops ${mp - mc} points`, side: moverSide, drop: mp - mc };
  }
  if (Math.sign(lead) !== Math.sign(plead) && Math.abs(lead) >= 15 && Math.abs(plead) >= 8) {
    return lead > 0
      ? { tag: 'TURNAROUND', text: `${whiteName} takes over`, side: 'white' }
      : { tag: 'TURNAROUND', text: `${blackName} takes over`, side: 'black' };
  }
  if (c[0] >= 70) return { tag: 'WINNING', text: `${whiteName} closing in`, side: 'white' };
  if (c[2] >= 70) return { tag: 'WINNING', text: `${blackName} closing in`, side: 'black' };
  if (Math.abs(evals[i] - evals[i - 1]) >= 0.8 || c[1] < 38) {
    return { tag: 'SHARP', text: `Draw chance down to ${c[1]}%`, side: moverSide };
  }
  return null;
}
