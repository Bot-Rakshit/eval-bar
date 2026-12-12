import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { BroadcastEngine, type BroadcastState } from './broadcast';

export type { BroadcastState } from './broadcast';

export interface Broadcast extends BroadcastState {
  /** Remove a moment from the queue once the bottom bar has shown it. */
  ackMoment: (id: string) => void;
}

/** Live broadcast state; the simulation runs while a component using this is mounted. */
export function useBroadcast(): Broadcast {
  const [engine] = useState(() => new BroadcastEngine());

  useEffect(() => {
    engine.start();
    return () => engine.stop();
  }, [engine]);

  const state = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
  const ackMoment = useCallback((id: string) => engine.ackMoment(id), [engine]);

  return { ...state, ackMoment };
}
