import type { WDL } from '../types';

/**
 * Win / draw / loss chances (White's view) for an engine evaluation in pawns.
 * Logistic model: x = clamp(eval, ±10);
 *   win  = 1 / (1 + e^-(0.98x − 1.02))
 *   loss = 1 / (1 + e^-(−0.98x − 1.02))
 *   draw = 1 − win − loss
 * rounded with the largest-remainder method so the three integers sum to 100.
 * Evaluations of ±100 and beyond are treated as forced mates.
 */
export function wdl(evaluation: number): WDL {
  if (evaluation >= 100) return [100, 0, 0];
  if (evaluation <= -100) return [0, 0, 100];
  const x = Math.max(-10, Math.min(10, evaluation));
  const w = 1 / (1 + Math.exp(-(0.98 * x - 1.02)));
  const l = 1 / (1 + Math.exp(-(-0.98 * x - 1.02)));
  const d = 1 - w - l;
  const raw = [w * 100, d * 100, l * 100];
  const fl = raw.map(Math.floor);
  const rem = 100 - fl.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - fl[i], i] as const).sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < rem; i++) fl[order[i][1]]++;
  return [fl[0], fl[1], fl[2]];
}

/** Fixed bars for a finished game. */
export function resultWdl(result: '1–0' | '0–1' | '½–½'): WDL {
  return result === '1–0' ? [100, 0, 0] : result === '0–1' ? [0, 0, 100] : [0, 100, 0];
}
