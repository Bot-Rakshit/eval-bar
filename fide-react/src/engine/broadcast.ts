import type {
  Board,
  Moment,
  MomentTag,
  Player,
  StandingRow,
  StatusItem,
  Story,
  TournamentStatsData,
  WDL,
} from '../types';
import {
  BLACK,
  EVALS,
  FEATURED_RESULT,
  FENS,
  GAME_OVER_MS,
  MOVES,
  PLY_MS,
  START_PLY,
  WHITE,
} from '../data/featured';
import { BOARDS, ROUND_TICK_MS, ROUND_TICK_S, type BoardScript, type Result } from '../data/boards';
import { DELTA_MS, FEATURED_PATTERN, STANDINGS } from '../data/standings';
import { TOURNAMENT_STATS } from '../data/stats';
import { insight } from './insight';
import { resultWdl, wdl } from './wdl';

/** How long a story stays up after the last move that produced one. */
const STORY_HOLD_MS = 4600;
/** A quiet stretch this long brings a SHARP spotlight on the sharpest live board. */
const QUIET_MS = 22000;
const SPOTLIGHT_CHECK_MS = 2000;
/** Safety cap so an unconsumed queue cannot grow without bound. */
const MAX_QUEUED_MOMENTS = 12;

const POINTS: Record<Result, [number, number]> = { '1–0': [1, 0], '0–1': [0, 1], '½–½': [0.5, 0.5] };

export interface BroadcastState {
  white: Player;
  black: Player;
  /** Full FEN of the featured position (placement + side to move). */
  fen: string;
  lastMove: { from: string; to: string } | null;
  wdl: WDL;
  whiteToMove: boolean;
  story: Story | null;
  boards: Board[];
  standings: StandingRow[];
  stats: TournamentStatsData;
  /** FIFO of banners still to show; the bottom bar acks each when it has played. */
  moments: Moment[];
  status: StatusItem[];
  /** Increments on every featured BLUNDER: the win strip flashes when it changes. */
  flashKey: number;
  /** Featured game result once it has finished, otherwise null. */
  featuredResult: '1–0' | '0–1' | '½–½' | null;
}

interface LiveBoard extends BoardScript {
  evNow: number;
  done: boolean;
  /** Round time at which the game finished (-1 = finished before the broadcast). */
  fin: number;
}

interface Row {
  name: string;
  fed: string;
  pts: number;
  base: number;
  ord: number;
  o0: number;
  delta: 'up' | 'down' | null;
  deltaTimer: ReturnType<typeof setTimeout> | null;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function surname(full: string): string {
  const parts = full.split(' ');
  return parts[parts.length - 1];
}

/**
 * The whole broadcast as a small simulation: the featured game replays ply by
 * ply, the other boards drift towards their scripted results, finished games
 * feed the standings, and noteworthy events are queued as moments.
 * Framework-free; React reads it through useSyncExternalStore.
 */
export class BroadcastEngine {
  private ply = START_PLY; // next ply to play
  private shown = START_PLY; // ply on the board
  private story: Story | null = null;
  private storyHoldUntil = 0;
  private flashKey = 0;
  private featDone: Result | null = null;

  private boards: LiveBoard[] = [];
  private rt = 0; // round time, seconds
  private rows: Row[];

  private queue: Moment[] = [];
  private momentSeq = 0;
  private lastMoment = 0;

  private running = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private intervals: ReturnType<typeof setInterval>[] = [];

  private listeners = new Set<() => void>();
  private snapshot: BroadcastState;

  constructor() {
    this.rows = STANDINGS.map((s, i) => ({
      name: s.name,
      fed: s.fed,
      pts: s.pts,
      base: s.pts,
      ord: i,
      o0: i,
      delta: null,
      deltaTimer: null,
    }));
    this.initRound();
    this.layout(true);
    this.snapshot = this.build();
  }

  // ---------- React plumbing ----------

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  getSnapshot = (): BroadcastState => this.snapshot;

  private emit() {
    this.snapshot = this.build();
    this.listeners.forEach((fn) => fn());
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastMoment = now();
    this.later(() => this.step(), 0);
    this.intervals.push(setInterval(() => this.tickRound(), ROUND_TICK_MS));
    this.intervals.push(setInterval(() => this.spotlight(), SPOTLIGHT_CHECK_MS));
  }

  stop() {
    this.running = false;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.intervals.forEach(clearInterval);
    this.intervals = [];
    this.rows.forEach((r) => {
      r.deltaTimer = null;
    });
  }

  /** The bottom bar has finished showing this moment. */
  ackMoment = (id: string) => {
    const before = this.queue.length;
    this.queue = this.queue.filter((m) => m.id !== id);
    if (this.queue.length !== before) this.emit();
  };

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (this.running) fn();
    }, ms);
    this.timers.add(t);
    return t;
  }

  // ---------- featured game ----------

  private step() {
    const i = this.ply;
    this.shown = i;
    this.showInsight(i);
    this.ply++;
    if (this.ply >= FENS.length) {
      this.ply = START_PLY;
      this.award(WHITE.name, 1);
      this.layout(false);
      this.featDone = FEATURED_RESULT;
      this.emit();
      this.later(() => {
        this.resetStandings();
        this.step();
      }, GAME_OVER_MS);
    } else {
      this.emit();
      this.later(() => this.step(), PLY_MS);
    }
  }

  private showInsight(i: number) {
    const t = now();
    const r = insight(EVALS, i, surname(WHITE.name), surname(BLACK.name));
    if (!r) {
      if (t >= this.storyHoldUntil) this.story = null;
      return;
    }
    this.storyHoldUntil = t + STORY_HOLD_MS;
    if (this.story && this.story.tag === r.tag && this.story.text === r.text) return;
    this.story = { tag: r.tag, text: r.text, side: r.side };

    if (r.tag === 'BLUNDER') this.flashKey++;
    if (r.tag === 'BLUNDER' || r.tag === 'TURNAROUND') {
      this.lastMoment = t;
      const player = r.side === 'white' ? WHITE : BLACK;
      const p = wdl(EVALS[i]);
      const fact = r.drop != null ? `−${r.drop}` : `${r.side === 'white' ? p[0] : p[2]}%`;
      this.pushMoment(r.tag, player.short.toUpperCase(), r.side, 1, fact);
    }
  }

  // ---------- other boards ----------

  private initRound() {
    this.boards = BOARDS.map((b) => ({ ...b, evNow: b.ev, done: b.end === 0, fin: -1 }));
    this.rt = 0;
    this.featDone = null;
  }

  private tickRound() {
    this.rt += ROUND_TICK_S;
    for (const o of this.boards) {
      if (o.done) continue;
      const toGo = o.end - this.rt;
      const target = o.result === '1–0' ? 5 : o.result === '0–1' ? -5 : 0;
      o.evNow += toGo < 20 ? (target - o.evNow) * 0.18 : (Math.random() - 0.5) * 0.35;
      if (this.rt >= o.end) {
        o.done = true;
        o.fin = this.rt;
        this.lastMoment = now();
        if (o.result === '½–½') {
          this.pushMoment('DRAW', o.white, 'both', o.id, '½–½', o.black);
        } else {
          const whiteWon = o.result === '1–0';
          this.pushMoment('WIN', whiteWon ? o.white : o.black, whiteWon ? 'white' : 'black', o.id, o.result);
        }
        const [a, b] = POINTS[o.result];
        this.award(o.whiteFull, a);
        this.award(o.blackFull, b);
        this.layout(false);
      }
    }
    this.emit();
  }

  /** Quiet stretch: spotlight the sharpest live board. */
  private spotlight() {
    if (this.queue.length > 0 || now() - this.lastMoment < QUIET_MS) return;
    const live = this.boards.filter((o) => !o.done);
    if (!live.length) return;
    const o = live.slice().sort((a, b) => Math.abs(b.evNow) - Math.abs(a.evNow))[0];
    const p = wdl(o.evNow);
    this.lastMoment = now();
    this.pushMoment('SHARP', o.white, 'both', o.id, `${p[0]} · ${p[1]} · ${p[2]}`, o.black);
    this.emit();
  }

  private pushMoment(tag: MomentTag, who: string, side: Moment['side'], board: number, fact: string, second?: string) {
    if (this.queue.length >= MAX_QUEUED_MOMENTS) return;
    const m: Moment = { id: `m${++this.momentSeq}`, tag, who, side, board, fact };
    if (second) m.second = second;
    this.queue = [...this.queue, m];
  }

  // ---------- standings ----------

  private award(name: string, inc: number) {
    if (!inc) return;
    const last = surname(name);
    const row = this.rows.find((r) => r.name === name || r.name.split(' ').includes(last));
    if (row) row.pts += inc;
  }

  /** Re-rank by points (ties keep their previous order); movers get an up/down marker for a while. */
  private layout(quiet: boolean) {
    const was = new Map(this.rows.map((r) => [r, r.ord]));
    this.rows.sort((a, b) => b.pts - a.pts || a.ord - b.ord);
    this.rows.forEach((r, i) => {
      r.ord = i;
      const prev = was.get(r)!;
      if (!quiet && prev !== i) this.mark(r, i < prev ? 'up' : 'down');
    });
  }

  private mark(r: Row, dir: 'up' | 'down') {
    r.delta = dir;
    if (r.deltaTimer) {
      clearTimeout(r.deltaTimer);
      this.timers.delete(r.deltaTimer);
    }
    r.deltaTimer = this.later(() => {
      r.delta = null;
      r.deltaTimer = null;
      this.emit();
    }, DELTA_MS);
  }

  private resetStandings() {
    this.rows.forEach((r) => {
      r.pts = r.base;
      r.ord = r.o0;
      r.delta = null;
      if (r.deltaTimer) {
        clearTimeout(r.deltaTimer);
        this.timers.delete(r.deltaTimer);
        r.deltaTimer = null;
      }
    });
    this.layout(true);
    this.initRound();
  }

  // ---------- snapshot ----------

  private featuredWdl(): WDL {
    return wdl(EVALS[this.shown]);
  }

  private boardFen(o: LiveBoard): string {
    const n = o.fens.length;
    if (o.done) return o.fens[n - 1];
    const progress = o.end > 0 ? Math.min(1, this.rt / o.end) : 1;
    return o.fens[Math.min(n - 2, Math.floor(progress * (n - 1)))];
  }

  private build(): BroadcastState {
    const i = this.shown;
    const whiteToMove = i % 2 === 0;
    const mv = MOVES[i];
    const fw = this.featuredWdl();

    const boards: Board[] = [
      {
        id: 1,
        white: WHITE.short.toUpperCase(),
        black: BLACK.short.toUpperCase(),
        fen: FENS[i],
        wdl: this.featDone ? resultWdl(this.featDone) : fw,
        result: this.featDone,
      },
      ...this.boards
        .slice()
        .sort((a, b) => a.id - b.id)
        .map<Board>((o) => ({
          id: o.id,
          white: o.white,
          black: o.black,
          fen: this.boardFen(o),
          wdl: o.done ? resultWdl(o.result) : wdl(o.evNow),
          result: o.done ? o.result : null,
        })),
    ];

    const standings: StandingRow[] = this.rows.map((r) => ({
      name: r.name,
      fed: r.fed,
      pts: r.pts,
      delta: r.delta,
      featured: FEATURED_PATTERN.test(r.name),
    }));

    return {
      white: WHITE,
      black: BLACK,
      fen: `${FENS[i]} ${whiteToMove ? 'w' : 'b'} - - 0 1`,
      lastMove: mv ? { from: mv[0], to: mv[1] } : null,
      wdl: fw,
      whiteToMove,
      story: this.story,
      boards,
      standings,
      stats: TOURNAMENT_STATS,
      moments: this.queue,
      status: this.statusItems(fw),
      flashKey: this.flashKey,
      featuredResult: this.featDone,
    };
  }

  /** One entry per game plus the leader; the status line cycles through them. */
  private statusItems(fp: WDL): StatusItem[] {
    const wn = surname(WHITE.name);
    const bn = surname(BLACK.name);
    const items: StatusItem[] = [];
    items.push({
      key: 'b1',
      label: 'BOARD 1',
      text: `${wn.toUpperCase()} – ${bn.toUpperCase()}`,
      right: this.featDone
        ? this.featDone
        : fp[0] - fp[2] >= 30
          ? `${wn} ahead`
          : fp[2] - fp[0] >= 30
            ? `${bn} ahead`
            : 'level',
    });
    for (const o of this.boards.slice().sort((a, b) => a.id - b.id)) {
      const W = o.whiteFull;
      const K = o.blackFull;
      let text: string;
      let right: string;
      if (o.done) {
        if (o.result === '½–½') {
          text = `${W} – ${K}`;
        } else {
          text = o.result === '1–0' ? `${W.toUpperCase()} beats ${K}` : `${K.toUpperCase()} beats ${W}`;
        }
        right = o.result;
      } else {
        const p = wdl(o.evNow);
        text = `${W} – ${K}`;
        right = p[0] - p[2] >= 30 ? `${W} pressing` : p[2] - p[0] >= 30 ? `${K} pressing` : 'level';
      }
      items.push({ key: `b${o.id}`, label: `BOARD ${o.id}`, text, right });
    }
    const leader = this.rows[0];
    items.push({ key: 'leader', label: 'LEADER', text: leader.name.toUpperCase(), right: leader.pts.toFixed(1) });
    return items;
  }
}
