import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { advance, buyOffer, createInitialState, resolveCustoms, sellStock, type ActionError } from '@/game/engine';
import type { GameState, LogEntry } from '@/game/types';

/** Bu süreden uzun bir boşluk "uygulama kapalıydı" sayılır ve rapor gösterilir. */
const OFFLINE_THRESHOLD = 60_000;
/** Çevrimdışı ilerleme en fazla bu kadar sayılır. */
const OFFLINE_CAP = 12 * 60 * 60_000;

interface GameStore {
  game: GameState;
  lastReal: number;
  speed: number;
  selectedId?: string;
  offlineReport: { minutes: number; events: LogEntry[] } | null;
  tick: (now: number) => void;
  buy: (offerId: string) => ActionError | undefined;
  sell: (depotId: string, itemId: string) => void;
  customs: (shipmentId: string, choice: 'ode' | 'bekle') => ActionError | undefined;
  select: (id?: string) => void;
  setSpeed: (speed: number) => void;
  dismissReport: () => void;
  reset: () => void;
}

/** Kayıt her tikte değil, en fazla 2 saniyede bir diske yazılır. */
let pending: [string, string] | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
export function flushSave(): void {
  if (timer) clearTimeout(timer);
  timer = null;
  if (pending) void AsyncStorage.setItem(...pending);
  pending = null;
}
const throttledStorage: StateStorage = {
  getItem: (k) => AsyncStorage.getItem(k),
  setItem: (k, v) => {
    pending = [k, v];
    timer ??= setTimeout(flushSave, 2000);
  },
  removeItem: (k) => AsyncStorage.removeItem(k),
};

const fresh = () => createInitialState(Math.floor(Math.random() * 2 ** 31));

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      game: fresh(),
      lastReal: Date.now(),
      speed: 1,
      offlineReport: null,

      tick: (now) => {
        const { game, lastReal, speed } = get();
        const real = now - lastReal;
        if (real <= 0) return;
        if (real > OFFLINE_THRESHOLD) {
          const dt = Math.min(real, OFFLINE_CAP);
          const { state, events } = advance(game, dt);
          set({ game: state, lastReal: now, offlineReport: { minutes: Math.round(dt / 60_000), events } });
          return;
        }
        set({ game: advance(game, real * speed).state, lastReal: now });
      },

      buy: (offerId) => {
        const { state, error } = buyOffer(get().game, offerId);
        if (!error) set({ game: state, selectedId: state.shipments[state.shipments.length - 1]?.id });
        return error;
      },

      sell: (depotId, itemId) => set({ game: sellStock(get().game, depotId, itemId).state }),

      customs: (shipmentId, choice) => {
        const { state, error } = resolveCustoms(get().game, shipmentId, choice);
        if (!error) set({ game: state });
        return error;
      },

      select: (id) => set({ selectedId: id }),
      setSpeed: (speed) => set({ speed }),
      dismissReport: () => set({ offlineReport: null }),
      reset: () => set({ game: fresh(), lastReal: Date.now(), selectedId: undefined, offlineReport: null }),
    }),
    {
      name: 'dtp-kayit',
      version: 1,
      storage: createJSONStorage(() => throttledStorage),
      partialize: (s) => ({ game: s.game, lastReal: s.lastReal }),
    },
  ),
);

export const errorText: Record<ActionError, string> = {
  nakit: 'Nakit yetmiyor.',
  yuva: 'Tüm sefer yuvaları dolu. Bir seferin varmasını bekle.',
  yok: 'Bu teklif artık geçerli değil.',
};
