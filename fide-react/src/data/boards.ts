export type Result = '1–0' | '0–1' | '½–½';

export interface BoardScript {
  /** Board number in the round (the featured game is board 1). */
  id: number;
  /** Short names as shown on tiles and banners. */
  white: string;
  black: string;
  /** Full surnames, used in the status line and to credit the standings. */
  whiteFull: string;
  blackFull: string;
  /** Starting evaluation (pawns, White's view). */
  ev: number;
  /** Round time (seconds) at which the game ends; 0 = already finished when the broadcast starts. */
  end: number;
  result: Result;
  /** Positions from a real game with the same result, in move order; the last one is final. */
  fens: string[];
}

export const BOARDS: BoardScript[] = [
  {
    id: 2, white: "FIROUZJA", black: "ERIGAISI", whiteFull: "Firouzja", blackFull: "Erigaisi", ev: 0.2, end: 12, result: "0–1",
    // Byrne–Fischer, New York 1956
    fens: [
      "rnbq1rk1/ppp1ppbp/5np1/3p4/2PP1B2/2N2N2/PP2PPPP/R2QKB1R",
      "r2q1rk1/pp2ppbp/1np2np1/2Q5/3PPBb1/2N2N2/PP3PPP/3RKB1R",
      "r4rk1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3RK2R",
      "r3r1k1/pp3pbp/1Bp3p1/8/2bn4/Q4N2/P4PPP/3R2KR",
      "4r1k1/1p3pbp/1Qp3p1/8/r1b5/5N1P/P4PP1/3n2KR",
      "3Q1bk1/1p3p1p/2p3p1/3b4/8/5N1P/r4nPK/8",
      "1Q6/5pk1/2p3p1/1pbbN2p/7P/6n1/r5P1/5K2",
      "1Q6/5pk1/2p3p1/1p2N2p/1b5P/1bn5/2r3P1/2K5",
    ],
  },
  {
    id: 3, white: "CARUANA", black: "GUKESH", whiteFull: "Caruana", blackFull: "Gukesh", ev: -0.1, end: 30, result: "0–1",
    // Rotlewi–Rubinstein, Lodz 1907
    fens: [
      "r1bqkb1r/pp3ppp/2n1pn2/2pp4/2PP4/2N1PN2/PP3PPP/R1BQKB1R",
      "r1bqk2r/1p3ppp/p1nbpn2/3p4/1PP5/P1N1PN2/5PPP/R1BQKB1R",
      "r1b2rk1/1p2qppp/p1nbpn2/3p4/1PP5/P1NBPN2/1B1Q1PPP/R3K2R",
      "r1br2k1/4qppp/p1nbpn2/1p6/1P6/P1NBPN2/1B2QPPP/R3K2R",
      "r2r2k1/1b2qppp/p3pn2/1p2b3/1P3P2/P1NBP3/1B2Q1PP/R4RK1",
      "2rr2k1/1b2qppp/pb2pn2/1p2P3/1P3P2/P1NB4/1B2Q1PP/R4R1K",
      "3r2k1/1b3ppp/pb2p3/1p2P3/1P2BPnq/P1r3P1/1B2Q2P/R4R1K",
      "6k1/5ppp/pb2p3/1p2P3/1P2bPnP/P6r/1B4QP/R4R1K",
    ],
  },
  {
    id: 4, white: "ABDUSATTOROV", black: "NEPOMNIACHTCHI", whiteFull: "Abdusattorov", blackFull: "Nepomniachtchi", ev: 0.1, end: 66, result: "½–½",
    // a Queen's Gambit Declined, Tartakower line
    fens: [
      "rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR",
      "rnb2rk1/p1p1qpp1/1p5p/3p4/3P4/4PN2/PP3PPP/R2QKB1R",
      "rnr3k1/4qpp1/p3b2p/1Bpp4/8/Q3PN2/PP3PPP/2R1K2R",
      "2r2qk1/r2n2p1/p3p2p/2p5/3pP3/Q7/PP2BPPP/2R2RK1",
      "1r3n1k/r3q1p1/4p2p/p1p1PP2/2Bp4/1P5Q/P5PP/2R2RK1",
      "3q3k/1r2r1pn/4P2p/p1p2R2/2Bp3P/1P4Q1/P5P1/5RK1",
      "3q3k/2r1r1pn/4P2p/p1p1QR2/P2p3P/1P1B1R2/6P1/6K1",
      "4q2k/2r1r3/4PR1p/p1p5/P1Bp1Q1P/1P6/6P1/6K1",
    ],
  },
  {
    id: 5, white: "SO", black: "GIRI", whiteFull: "So", blackFull: "Giri", ev: 0.4, end: 48, result: "1–0",
    // Morphy's Opera Game, Paris 1858
    fens: [
      "rn1qkbnr/ppp2ppp/8/4p3/4P3/5Q2/PPP2PPP/RNB1KB1R",
      "rn1qkb1r/ppp2ppp/5n2/4p3/2B1P3/1Q6/PPP2PPP/RNB1K2R",
      "rn2kb1r/pp2qppp/2p2n2/4p1B1/2B1P3/1QN5/PPP2PPP/R3K2R",
      "rn2kb1r/p3qppp/5n2/1p2p1B1/2B1P3/1Q6/PPP2PPP/R3K2R",
      "r3kb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R",
      "4kb1r/p2rqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2K4R",
      "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4",
      "1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5",
    ],
  },
  {
    id: 6, white: "DUDA", black: "PRAGG", whiteFull: "Duda", blackFull: "Praggnanandhaa", ev: 0, end: 0, result: "½–½",
    // a Berlin endgame
    fens: [
      "r1bqkb1r/pppp1ppp/2nn4/1B2p3/3P4/5N2/PPP2PPP/RNBQ1RK1",
      "r3k3/ppp1bpp1/2p1b2r/4PnNp/5B2/2N4P/PPP2PP1/3R1RK1",
      "4k3/ppp5/2p1bpr1/7p/5B1n/5PP1/PPP2K2/3N1R2",
      "3k3R/ppp5/4bpr1/2p1n3/5BP1/5PN1/1PP2K2/8",
      "8/p1pk4/1p5r/2p1R3/4N3/1P6/2P1K3/8",
      "8/2p1R3/ppk5/2p5/8/1P2N3/1KP4r/8",
      "8/1kp5/pp2R3/2p5/7r/1PK5/2P2N2/8",
      "8/1kp5/pp1RK3/2p4r/8/1P1N4/2P5/8",
    ],
  },
  {
    id: 7, white: "MVL", black: "ARONIAN", whiteFull: "Vachier-Lagrave", blackFull: "Aronian", ev: 0, end: 0, result: "1–0",
    // Anderssen–Kieseritzky, London 1851
    fens: [
      "rnb1kb1r/p1pp1ppp/5n2/1B6/4Pp1q/8/PPPP2PP/RNBQ1KNR",
      "rnb1kb1r/p1pp1ppp/7q/1B5n/4Pp1N/3P4/PPP3PP/RNBQ1K1R",
      "rnb1kb1r/p2p1ppp/2p2n2/1B3Nq1/4PpP1/3P4/PPP4P/RNBQ1K1R",
      "rnb1kb1r/p2p1ppp/5nq1/1p3N1P/4PpP1/3P4/PPP5/RNBQ1KR1",
      "rnb1kbnr/p2p1ppp/5q2/1p3N1P/4PBP1/3P1Q2/PPP5/RN3KR1",
      "rnb1k1nr/p2p1ppp/3B4/1pbN1N1P/4P1P1/3P1Q2/PqP5/R4KR1",
      "r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1",
      "r1bk3r/p2pBpNp/n4n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1",
    ],
  },
];

/** Seconds of round time that pass per board tick. */
export const ROUND_TICK_S = 2.5;
export const ROUND_TICK_MS = 2500;
