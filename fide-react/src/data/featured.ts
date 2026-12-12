import type { Player } from '../types';

// Board 1, the featured game: Carlsen (White) vs Nakamura (Black).
// The move list is a real game (Kasparov–Topalov, Wijk aan Zee 1999) replayed
// under the broadcast's names. Index i holds the position after ply i.

export const WHITE: Player = { name: 'Magnus Carlsen', short: 'CARLSEN', fed: 'NOR', rating: 2831 };
export const BLACK: Player = { name: 'Hikaru Nakamura', short: 'NAKAMURA', fed: 'USA', rating: 2804 };

/** The broadcast joins the game at this ply and loops back to it when the game ends. */
export const START_PLY = 52;
/** Time between plies of the featured game. */
export const PLY_MS = 2500;
/** Pause on the final position before the round restarts. */
export const GAME_OVER_MS = 7000;
export const FEATURED_RESULT = '1–0' as const;

/** Piece placement after each ply (index 0 = the initial position). */
export const FENS: string[] = [
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR",
  "rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3PP3/8/PPP2PPP/RNBQKBNR",
  "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/2N5/PPP2PPP/R1BQKBNR",
  "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR",
  "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR",
  "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1BP2/PPPQ2PP/R3KBNR",
  "rnbqk2r/p3ppbp/2pp1np1/1p6/3PP3/2N1BP2/PPPQ2PP/R3KBNR", "rnbqk2r/p3ppbp/2pp1np1/1p6/3PP3/2N1BP2/PPPQN1PP/R3KB1R",
  "r1bqk2r/p2nppbp/2pp1np1/1p6/3PP3/2N1BP2/PPPQN1PP/R3KB1R", "r1bqk2r/p2nppbp/2pp1npB/1p6/3PP3/2N2P2/PPPQN1PP/R3KB1R",
  "r1bqk2r/p2npp1p/2pp1npb/1p6/3PP3/2N2P2/PPPQN1PP/R3KB1R", "r1bqk2r/p2npp1p/2pp1npQ/1p6/3PP3/2N2P2/PPP1N1PP/R3KB1R",
  "r2qk2r/pb1npp1p/2pp1npQ/1p6/3PP3/2N2P2/PPP1N1PP/R3KB1R", "r2qk2r/pb1npp1p/2pp1npQ/1p6/3PP3/P1N2P2/1PP1N1PP/R3KB1R",
  "r2qk2r/pb1n1p1p/2pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/R3KB1R", "r2qk2r/pb1n1p1p/2pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/2KR1B1R",
  "r3k2r/pb1nqp1p/2pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/2KR1B1R", "r3k2r/pb1nqp1p/2pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/1K1R1B1R",
  "r3k2r/1b1nqp1p/p1pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/1K1R1B1R", "r3k2r/1b1nqp1p/p1pp1npQ/1p2p3/3PP3/P1N2P2/1PP3PP/1KNR1B1R",
  "2kr3r/1b1nqp1p/p1pp1npQ/1p2p3/3PP3/P1N2P2/1PP3PP/1KNR1B1R", "2kr3r/1b1nqp1p/p1pp1npQ/1p2p3/3PP3/PNN2P2/1PP3PP/1K1R1B1R",
  "2kr3r/1b1nqp1p/p1pp1npQ/1p6/3pP3/PNN2P2/1PP3PP/1K1R1B1R", "2kr3r/1b1nqp1p/p1pp1npQ/1p6/3RP3/PNN2P2/1PP3PP/1K3B1R",
  "2kr3r/1b1nqp1p/p2p1npQ/1pp5/3RP3/PNN2P2/1PP3PP/1K3B1R", "2kr3r/1b1nqp1p/p2p1npQ/1pp5/4P3/PNN2P2/1PP3PP/1K1R1B1R",
  "2kr3r/1b2qp1p/pn1p1npQ/1pp5/4P3/PNN2P2/1PP3PP/1K1R1B1R", "2kr3r/1b2qp1p/pn1p1npQ/1pp5/4P3/PNN2PP1/1PP4P/1K1R1B1R",
  "1k1r3r/1b2qp1p/pn1p1npQ/1pp5/4P3/PNN2PP1/1PP4P/1K1R1B1R", "1k1r3r/1b2qp1p/pn1p1npQ/Npp5/4P3/P1N2PP1/1PP4P/1K1R1B1R",
  "bk1r3r/4qp1p/pn1p1npQ/Npp5/4P3/P1N2PP1/1PP4P/1K1R1B1R", "bk1r3r/4qp1p/pn1p1npQ/Npp5/4P3/P1N2PPB/1PP4P/1K1R3R",
  "bk1r3r/4qp1p/pn3npQ/Nppp4/4P3/P1N2PPB/1PP4P/1K1R3R", "bk1r3r/4qp1p/pn3np1/Nppp4/4PQ2/P1N2PPB/1PP4P/1K1R3R",
  "b2r3r/k3qp1p/pn3np1/Nppp4/4PQ2/P1N2PPB/1PP4P/1K1R3R", "b2r3r/k3qp1p/pn3np1/Nppp4/4PQ2/P1N2PPB/1PP4P/1K1RR3",
  "b2r3r/k3qp1p/pn3np1/Npp5/3pPQ2/P1N2PPB/1PP4P/1K1RR3", "b2r3r/k3qp1p/pn3np1/NppN4/3pPQ2/P4PPB/1PP4P/1K1RR3",
  "b2r3r/k3qp1p/p4np1/Nppn4/3pPQ2/P4PPB/1PP4P/1K1RR3", "b2r3r/k3qp1p/p4np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3",
  "b2r3r/k4p1p/p2q1np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3", "b2r3r/k4p1p/p2q1np1/NppP4/3R1Q2/P4PPB/1PP4P/1K2R3",
  "b2r3r/k4p1p/p2q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K2R3", "b2r3r/k3Rp1p/p2q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K6",
  "b2r3r/4Rp1p/pk1q1np1/Np1P4/3p1Q2/P4PPB/1PP4P/1K6", "b2r3r/4Rp1p/pk1q1np1/Np1P4/3Q4/P4PPB/1PP4P/1K6",
  "b2r3r/4Rp1p/p2q1np1/kp1P4/3Q4/P4PPB/1PP4P/1K6", "b2r3r/4Rp1p/p2q1np1/kp1P4/1P1Q4/P4PPB/2P4P/1K6",
  "b2r3r/4Rp1p/p2q1np1/1p1P4/kP1Q4/P4PPB/2P4P/1K6", "b2r3r/4Rp1p/p2q1np1/1p1P4/kP6/P1Q2PPB/2P4P/1K6",
  "b2r3r/4Rp1p/p4np1/1p1q4/kP6/P1Q2PPB/2P4P/1K6", "b2r3r/R4p1p/p4np1/1p1q4/kP6/P1Q2PPB/2P4P/1K6",
  "3r3r/Rb3p1p/p4np1/1p1q4/kP6/P1Q2PPB/2P4P/1K6", "3r3r/1R3p1p/p4np1/1p1q4/kP6/P1Q2PPB/2P4P/1K6",
  "3r3r/1R3p1p/p4np1/1p6/kPq5/P1Q2PPB/2P4P/1K6", "3r3r/1R3p1p/p4Qp1/1p6/kPq5/P4PPB/2P4P/1K6",
  "3r3r/1R3p1p/p4Qp1/1p6/1Pq5/k4PPB/2P4P/1K6", "3r3r/1R3p1p/Q5p1/1p6/1Pq5/k4PPB/2P4P/1K6",
  "3r3r/1R3p1p/Q5p1/1p6/1kq5/5PPB/2P4P/1K6", "3r3r/1R3p1p/Q5p1/1p6/1kq5/2P2PPB/7P/1K6",
  "3r3r/1R3p1p/Q5p1/1p6/2q5/2k2PPB/7P/1K6", "3r3r/1R3p1p/6p1/1p6/2q5/2k2PPB/7P/QK6",
  "3r3r/1R3p1p/6p1/1p6/2q5/5PPB/3k3P/QK6", "3r3r/1R3p1p/6p1/1p6/2q5/5PPB/1Q1k3P/1K6",
  "3r3r/1R3p1p/6p1/1p6/2q5/5PPB/1Q5P/1K1k4", "3r3r/1R3p1p/6p1/1p6/2q5/5PP1/1Q5P/1K1k1B2",
  "7r/1R3p1p/6p1/1p6/2q5/5PP1/1Q1r3P/1K1k1B2", "7r/3R1p1p/6p1/1p6/2q5/5PP1/1Q1r3P/1K1k1B2",
  "7r/3r1p1p/6p1/1p6/2q5/5PP1/1Q5P/1K1k1B2", "7r/3r1p1p/6p1/1p6/2B5/5PP1/1Q5P/1K1k4",
  "7r/3r1p1p/6p1/8/2p5/5PP1/1Q5P/1K1k4", "7Q/3r1p1p/6p1/8/2p5/5PP1/7P/1K1k4",
  "7Q/5p1p/6p1/8/2p5/3r1PP1/7P/1K1k4", "Q7/5p1p/6p1/8/2p5/3r1PP1/7P/1K1k4",
  "Q7/5p1p/6p1/8/8/2pr1PP1/7P/1K1k4", "8/5p1p/6p1/8/Q7/2pr1PP1/7P/1K1k4",
  "8/5p1p/6p1/8/Q7/2pr1PP1/7P/1K2k3", "8/5p1p/6p1/8/Q4P2/2pr2P1/7P/1K2k3",
  "8/7p/6p1/5p2/Q4P2/2pr2P1/7P/1K2k3", "8/7p/6p1/5p2/Q4P2/2pr2P1/7P/2K1k3",
  "8/7p/6p1/5p2/Q4P2/2p3P1/3r3P/2K1k3", "8/Q6p/6p1/5p2/5P2/2p3P1/3r3P/2K1k3",
];

/** The move that produced FENS[i], as [from, to]; null for the initial position. */
export const MOVES: ([string, string] | null)[] = [
  null, ["e2", "e4"], ["d7", "d6"], ["d2", "d4"], ["g8", "f6"], ["b1", "c3"], ["g7", "g6"], ["c1", "e3"],
  ["f8", "g7"], ["d1", "d2"], ["c7", "c6"], ["f2", "f3"], ["b7", "b5"], ["g1", "e2"], ["b8", "d7"], ["e3", "h6"],
  ["g7", "h6"], ["d2", "h6"], ["c8", "b7"], ["a2", "a3"], ["e7", "e5"], ["e1", "c1"], ["d8", "e7"], ["c1", "b1"],
  ["a7", "a6"], ["e2", "c1"], ["e8", "c8"], ["c1", "b3"], ["e5", "d4"], ["d1", "d4"], ["c6", "c5"], ["d4", "d1"],
  ["d7", "b6"], ["g2", "g3"], ["c8", "b8"], ["b3", "a5"], ["b7", "a8"], ["f1", "h3"], ["d6", "d5"], ["h6", "f4"],
  ["b8", "a7"], ["h1", "e1"], ["d5", "d4"], ["c3", "d5"], ["b6", "d5"], ["e4", "d5"], ["e7", "d6"], ["d1", "d4"],
  ["c5", "d4"], ["e1", "e7"], ["a7", "b6"], ["f4", "d4"], ["b6", "a5"], ["b2", "b4"], ["a5", "a4"], ["d4", "c3"],
  ["d6", "d5"], ["e7", "a7"], ["a8", "b7"], ["a7", "b7"], ["d5", "c4"], ["c3", "f6"], ["a4", "a3"], ["f6", "a6"],
  ["a3", "b4"], ["c2", "c3"], ["b4", "c3"], ["a6", "a1"], ["c3", "d2"], ["a1", "b2"], ["d2", "d1"], ["h3", "f1"],
  ["d8", "d2"], ["b7", "d7"], ["d2", "d7"], ["f1", "c4"], ["b5", "c4"], ["b2", "h8"], ["d7", "d3"], ["h8", "a8"],
  ["c4", "c3"], ["a8", "a4"], ["d1", "e1"], ["f3", "f4"], ["f7", "f5"], ["b1", "c1"], ["d3", "d2"], ["a4", "a7"],
];

/** Engine evaluation (pawns, White's view) of FENS[i]. */
export const EVALS: number[] = [
  0.31, 0.32, 0.51, 0.46, 0.46, 0.61, 0.7, 0.71, 0.64, 0.65, 0.65, 0.52,
  0.46, 0.4, 0.35, 0.31, 0.3, 0.3, 0.57, 0.27, 0.44, 0.23, 0.29, 0.27,
  0.57, 0.37, 0.59, 0.07, 0.11, 0.2, 0.21, 0.21, 0.21, -0.17, 0.14, -0.1,
  -0.02, -0.41, -0.41, -0.43, -0.49, -0.49, -0.49, -0.54, -0.54, -0.54, -0.54, -0.47,
  1.93, 0.0, 1.57, 1.4, 2.0, 1.1, 1.92, 1.45, 0.73, 0.73, 0.75, 0.72,
  0.72, 0.74, 0.74, 0.79, 0.79, -4.68, 0.21, 0.0, 0.5, 2.24, 2.14, 2.67,
  2.67, 2.67, 2.65, 2.58, 2.55, 2.47, 2.46, 2.55, 3.26, 3.45, 3.61, 2.77,
  3.02, 4.18, 5.0, 5.24,
];
