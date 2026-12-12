import { useId } from 'react';
import styles from './Camera.module.css';

export interface CameraProps {
  side: 'white' | 'black';
  /** Side to move: gold inset ring, glow and bottom edge. */
  active: boolean;
}

const HEAD_PATH = (rx: number, ry: number) =>
  `M${165 - rx} 120 a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const NECK_PATH = 'M145 168 C147 188 145 202 137 214 L193 214 C185 202 183 188 185 168Z';
const BODY_PATH = 'M20 330 C30 240 90 205 165 205 C240 205 300 240 310 330Z';

export default function Camera({ side, active }: CameraProps) {
  // SVG gradient ids must be unique per tile and free of ':' from useId.
  const id = `cam${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const black = side === 'black';
  const shapes = [HEAD_PATH(black ? 62 : 60, black ? 74 : 72), NECK_PATH, BODY_PATH];

  return (
    <div
      className={`${styles.cam}${active ? ` ${styles.active}` : ''}`}
      role="img"
      aria-label={`${black ? 'Black' : 'White'} player camera`}
    >
      <div className={styles.key} />
      <svg className={styles.figure} viewBox="0 0 330 330" aria-hidden="true">
        <defs>
          {/* one light field across head, neck and shoulders */}
          <radialGradient id={`${id}-body`} gradientUnits="userSpaceOnUse" cx="165" cy="90" r="250">
            <stop offset="0" stopColor="#5b6f88" />
            <stop offset="1" stopColor="#22344b" />
          </radialGradient>
          {/* warm rim from the key light, top right */}
          <linearGradient id={`${id}-rim`} gradientUnits="userSpaceOnUse" x1="330" y1="40" x2="170" y2="160">
            <stop offset="0" stopColor="#ffe2aa" stopOpacity=".22" />
            <stop offset="1" stopColor="#ffe2aa" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill={`url(#${id}-body)`}>
          {shapes.map((d) => <path key={d} d={d} />)}
        </g>
        <g fill={`url(#${id}-rim)`}>
          {shapes.map((d) => <path key={d} d={d} />)}
        </g>
      </svg>
      <div className={styles.vignette} />
      <div className={styles.frame} />
      <div className={styles.edge} />
      <span className={`${styles.tab} ${black ? styles.tabBlack : styles.tabWhite}`} />
    </div>
  );
}
