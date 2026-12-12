import { useEffect, useRef, useState } from 'react';
import type { StatusItem } from '../types';
import styles from './StatusLine.module.css';

export interface StatusLineProps {
  items: StatusItem[];
  /** Hold the current item (e.g. while a moment banner covers the bar). */
  paused?: boolean;
}

const SWITCH_MS = 5000;
/* " – ", " — ", " - ", " beats ", " vs " — only with spaces round them, so "Vachier-Lagrave" stays whole. */
const CONNECTOR = /(\s+(?:–|—|-|beats|vs\.?)\s+)/i;

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

function Text({ text }: { text: string }) {
  const parts = text.split(CONNECTOR);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const raw = part.trim();
        const word = /[a-z]/i.test(raw);
        return (
          <span key={i}>
            {' '}
            <span className={word ? styles.word : styles.dash}>{word ? raw : '–'}</span>{' '}
          </span>
        );
      })}
    </>
  );
}

function Line({ item, leaving }: { item: StatusItem; leaving?: boolean }) {
  return (
    <div className={cx(styles.line, leaving ? styles.out : styles.in)} aria-hidden={leaving || undefined}>
      {item.label && <span className={styles.label}>{item.label}</span>}
      <span className={styles.text}>
        <Text text={item.text} />
      </span>
      {item.right && <span className={styles.right}>{item.right}</span>}
    </div>
  );
}

/** One line that switches every 5s: label chip, then the story, then the figure, staggered. */
export default function StatusLine({ items, paused = false }: StatusLineProps) {
  const [view, setView] = useState<{ idx: number; prev: StatusItem | null }>({ idx: 0, prev: null });
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  });

  const canSwitch = !paused && items.length > 1;
  useEffect(() => {
    if (!canSwitch) return;
    const t = window.setInterval(() => {
      setView((v) => {
        const list = itemsRef.current;
        if (list.length < 2) return v;
        return { idx: v.idx + 1, prev: list[v.idx % list.length] };
      });
    }, SWITCH_MS);
    return () => window.clearInterval(t);
  }, [canSwitch]);

  const cur = items.length ? items[view.idx % items.length] : null;

  return (
    <div className={styles.root}>
      {view.prev && <Line key={`p${view.idx}`} item={view.prev} leaving />}
      {cur && <Line key={`c${view.idx}:${cur.key}`} item={cur} />}
    </div>
  );
}
