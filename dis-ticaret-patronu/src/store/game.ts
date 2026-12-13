import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { advance, claimDaily, createInitialState, negoStep, startNego, type ActionError, type ActionResult, type Nego, type NegoMove, type NegoTarget } from '@/game/engine';
import type { GameState, LogEntry } from '@/game/types';

/** Bu süreden uzun bir boşluk "uygulama kapalıydı" sayılır ve rapor gösterilir. */
const OFFLINE_THRESHOLD = 60_000;
/** Çevrimdışı ilerleme en fazla 1 saat (60 oyun günü) sayılır: dönen oyuncu batmış bulmasın. */
export const OFFLINE_CAP = 60 * 60_000;
export const SPEEDS = [0, 1, 2, 4] as const;
export type Speed = (typeof SPEEDS)[number];

interface GameStore {
  game: GameState;
  lastReal: number;
  speed: Speed;
  selectedId?: string;
  nego: Nego | null;
  offlineReport: { minutes: number; events: LogEntry[] } | null;
  settings: { sound: boolean; haptics: boolean };
  /** Bu oturumda açılış ekranı geçildi mi (kaydedilmez). */
  entered: boolean;
  /** Açılış ekranını geçer; firma varsa günlük ödülü verir. */
  enter: (dateKey: string) => void;
  /** Patron › Ayarlar'a doğrudan gitmek için. */
  wantSettings: boolean;
  setWantSettings: (on: boolean) => void;
  tick: (now: number) => void;
  /** Motor eylemini çalıştırır; hata varsa durumu değiştirmez. */
  run: (action: (g: GameState) => ActionResult) => ActionError | undefined;
  openNego: (target: NegoTarget) => boolean;
  negoMove: (move: NegoMove) => ActionError | undefined;
  closeNego: () => void;
  select: (id?: string) => void;
  setSpeed: (speed: Speed) => void;
  setSetting: (key: 'sound' | 'haptics', on: boolean) => void;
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

interface Persisted {
  game: GameState;
  lastReal: number;
  speed: Speed;
  settings: GameStore['settings'];
}

/**
 * Eski kayıtları yeni sürüme taşır. v1 ekonomisi tamamen değişti; v3'te oyun günü 2 dakikadan
 * 1 dakikaya indi (kayıttaki tüm zamanlar bu birime bağlı): v3 öncesi kayıtta yeni oyun başlar.
 */
export function migrateSave(persisted: unknown, version: number): Persisted {
  const p = (persisted ?? {}) as Partial<Persisted>;
  if (version < 3 || p.game?.version !== 3) {
    return { game: fresh(), lastReal: Date.now(), speed: 1, settings: { sound: true, haptics: true } };
  }
  return { game: p.game, lastReal: p.lastReal ?? Date.now(), speed: p.speed ?? 1, settings: p.settings ?? { sound: true, haptics: true } };
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      game: fresh(),
      lastReal: Date.now(),
      speed: 1,
      nego: null,
      offlineReport: null,
      settings: { sound: true, haptics: true },
      entered: false,
      wantSettings: false,
      enter: (dateKey) => {
        const r = claimDaily(get().game, dateKey);
        set({ entered: true, lastReal: Date.now(), ...(r.error ? {} : { game: r.state }) });
      },
      setWantSettings: (on) => set({ wantSettings: on }),

      tick: (now) => {
        const { game, lastReal, speed, nego } = get();
        const real = now - lastReal;
        if (real <= 0) return;
        // Duraklatıldıysa ya da pazarlık masasındaysa oyun saati durur.
        if (speed === 0 || nego) {
          set({ lastReal: now });
          return;
        }
        if (real > OFFLINE_THRESHOLD) {
          const dt = Math.min(real, OFFLINE_CAP);
          const { state, events } = advance(game, dt);
          set({ game: state, lastReal: now, offlineReport: game.profile.started ? { minutes: Math.round(dt / 60_000), events } : null });
          return;
        }
        set({ game: advance(game, real * speed).state, lastReal: now });
      },

      run: (action) => {
        const { state, error } = action(get().game);
        if (!error) set({ game: state });
        return error;
      },

      openNego: (target) => {
        const { state, nego } = startNego(get().game, target);
        if (!nego) return false;
        set({ game: state, nego });
        return true;
      },
      negoMove: (move) => {
        const n = get().nego;
        if (!n) return 'yok';
        const r = negoStep(get().game, n, move);
        set({ game: r.state, nego: r.nego });
        return r.error;
      },
      closeNego: () => set({ nego: null, lastReal: Date.now() }),

      select: (id) => set({ selectedId: id }),
      setSpeed: (speed) => set({ speed }),
      setSetting: (key, on) => set({ settings: { ...get().settings, [key]: on } }),
      dismissReport: () => set({ offlineReport: null }),
      reset: () => set({ game: fresh(), lastReal: Date.now(), selectedId: undefined, offlineReport: null, nego: null, speed: 1 }),
    }),
    {
      name: 'dtp-kayit',
      version: 3,
      storage: createJSONStorage(() => throttledStorage),
      partialize: (s): Persisted => ({ game: s.game, lastReal: s.lastReal, speed: s.speed, settings: s.settings }),
      migrate: (p, v) => migrateSave(p, v) as unknown as GameStore,
    },
  ),
);

export const errorText: Record<ActionError, string> = {
  nakit: 'Nakit yetmiyor.',
  yuva: 'Tüm sefer yuvaları dolu. Ofisi büyüt ya da bir seferin varmasını bekle.',
  yok: 'Bu artık geçerli değil.',
  seviye: 'Seviyen henüz yetmiyor.',
  itibar: 'İtibarın henüz yetmiyor.',
  kapasite: 'Depoda yer yok.',
  limit: 'Banka bu tutarı vermiyor; kredi limitini aşıyor.',
  lisans: 'Lisansın askıda.',
  mesgul: 'Araç şu an yolda.',
  var: 'Bu zaten var.',
  muhur: 'Mühür yetmiyor. Görev, seviye ve günlük girişle kazanabilirsin.',
};
