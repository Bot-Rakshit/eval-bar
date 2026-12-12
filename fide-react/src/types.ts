export type WDL = [number, number, number]; // White win, draw, Black win — integers summing to 100
export interface Player { name: string; short: string; fed: string; rating: number }
export type StoryTag = 'BLUNDER' | 'TURNAROUND' | 'SHARP' | 'WINNING';
export interface Story { tag: StoryTag; text: string; side: 'white' | 'black' }
export interface Board { id: number; white: string; black: string; fen: string; wdl: WDL; result: '1–0' | '0–1' | '½–½' | null }
export interface StandingRow { name: string; fed: string; pts: number; delta: 'up' | 'down' | null; featured: boolean }
export interface TournamentStatsData { decisivePct: number; whiteScorePct: number; avgMoves: number; longest: number; upsets: number; shortWins: number }
export type MomentTag = 'BLUNDER' | 'WIN' | 'DRAW' | 'TURNAROUND' | 'SHARP';
export interface Moment { id: string; tag: MomentTag; who: string; side: 'white' | 'black' | 'both'; second?: string; board: number; fact: string }
export interface StatusItem { key: string; label: string; text: string; right: string }
