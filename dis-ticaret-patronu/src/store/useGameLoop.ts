import { useEffect } from 'react';
import { AppState } from 'react-native';

import { flushSave, useGame } from './game';

/** Oyun saatini çalıştırır; uygulama öne gelince çevrimdışı ilerlemeyi işler. */
export function useGameLoop(intervalMs = 250) {
  useEffect(() => {
    const tick = () => {
      if (useGame.persist.hasHydrated()) useGame.getState().tick(Date.now());
    };
    const id = setInterval(tick, intervalMs);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') tick();
      else flushSave();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [intervalMs]);
}
