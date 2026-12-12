export interface StandingSeed {
  name: string;
  fed: string;
  pts: number;
}

/** Standings before the round, in rank order. */
export const STANDINGS: StandingSeed[] = [
  { name: 'Magnus Carlsen', fed: 'NOR', pts: 11 },
  { name: 'Hikaru Nakamura', fed: 'USA', pts: 10.5 },
  { name: 'Alireza Firouzja', fed: 'FRA', pts: 10.5 },
  { name: 'Arjun Erigaisi', fed: 'IND', pts: 10 },
  { name: 'Fabiano Caruana', fed: 'USA', pts: 10 },
  { name: 'Gukesh D', fed: 'IND', pts: 9.5 },
  { name: 'Nodirbek Abdusattorov', fed: 'UZB', pts: 9.5 },
  { name: 'Ian Nepomniachtchi', fed: 'FID', pts: 9.5 },
  { name: 'Wesley So', fed: 'USA', pts: 9 },
  { name: 'Anish Giri', fed: 'NED', pts: 9 },
];

/** Rows about the players of the featured game get the gold marker. */
export const FEATURED_PATTERN = /Carlsen|Nakamura/;

/** How long a climb/drop arrow stays on a row after it moves. */
export const DELTA_MS = 3000;
