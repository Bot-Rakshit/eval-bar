import { useLayoutEffect, useState, type ReactNode } from 'react';
import styles from '../App.module.css';

export const STAGE_W = 1920;
export const STAGE_H = 1080;

interface Fit {
  scale: number;
  left: number;
  top: number;
}

function fit(): Fit {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const scale = Math.min(w / STAGE_W, h / STAGE_H);
  return { scale, left: (w - STAGE_W * scale) / 2, top: (h - STAGE_H * scale) / 2 };
}

/**
 * A fixed 1920×1080 design canvas, scaled to fit the window and centred with
 * letterbox bars. Children are laid out in stage pixels.
 */
export default function Stage({ children }: { children: ReactNode }) {
  const [f, setF] = useState<Fit>(fit);

  useLayoutEffect(() => {
    const onResize = () => setF(fit());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className={styles.viewport}>
      <div
        className={styles.stage}
        style={{ width: STAGE_W, height: STAGE_H, transform: `translate(${f.left}px, ${f.top}px) scale(${f.scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
