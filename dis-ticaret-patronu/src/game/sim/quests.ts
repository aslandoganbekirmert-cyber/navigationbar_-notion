import type { GameState } from '../types';
import { px } from './core';
import { level, reputation } from './select';

export interface Quest {
  id: string;
  title: string;
  desc: string;
  reward: string;
  done: (s: GameState) => boolean;
  give: (s: GameState) => void;
}

const cash = (n: number) => (s: GameState) => {
  s.cash += px(s, n);
};

export const QUESTS: Quest[] = [
  { id: 'ilk', title: 'İlk teslimat', desc: 'Bir sevkiyatı yerine ulaştır.', reward: '+50.000 ₺', done: (s) => s.stats.delivered >= 1, give: cash(50_000) },
  { id: 'ihracat', title: 'İlk ihracat', desc: 'Yurt dışına bir parti mal sat.', reward: '+100.000 ₺, itibar +2', done: (s) => s.stats.exportTotal > 0, give: (s) => { s.cash += px(s, 100_000); s.rep += 2; } },
  { id: 'pazarlik', title: 'Masaya otur', desc: 'Pazarlık masasında 1 satış yap.', reward: 'İtibar +2', done: (s) => s.stats.negotiations >= 1, give: (s) => { s.rep += 2; } },
  { id: 'bes', title: 'Beş kontrat', desc: '5 sevkiyat tamamla.', reward: '+250.000 ₺', done: (s) => s.stats.delivered >= 5, give: cash(250_000) },
  { id: 'depo', title: 'Kendi deposu', desc: 'Bir depo kirala ya da satın al.', reward: '+150.000 ₺', done: (s) => Object.values(s.depots).some((d) => d.kind !== 'ardiye'), give: cash(150_000) },
  { id: 'ofis2', title: 'Plazaya taşın', desc: 'Merkez ofisi 2. kademeye çıkar.', reward: 'İtibar +5', done: (s) => s.office.tier >= 2, give: (s) => { s.rep += 5; } },
  { id: 'arac', title: 'İlk kendi aracın', desc: 'Filona bir araç al.', reward: '+300.000 ₺', done: (s) => s.fleet.length >= 1, give: cash(300_000) },
  { id: 'kontrat10', title: 'Sözünün eri', desc: '10 süreli kontratı zamanında teslim et.', reward: 'İtibar +5', done: (s) => s.stats.onTime >= 10, give: (s) => { s.rep += 5; } },
  { id: 'sehir', title: 'İkinci şehir', desc: 'Başka bir ilde ofis aç.', reward: '+1.000.000 ₺', done: (s) => s.cityOffices.length >= 1, give: cash(1_000_000) },
  { id: 'fuar', title: 'Fuarcı', desc: 'Bir uluslararası fuara katıl.', reward: '+500.000 ₺', done: (s) => Object.keys(s.fairs).length >= 1, give: cash(500_000) },
  { id: 'lv5', title: 'Orta ölçekli firma', desc: '5. seviyeye ulaş.', reward: 'İtibar +5', done: (s) => level(s) >= 5, give: (s) => { s.rep += 5; } },
  { id: 'milyon', title: '1 milyon dolar ihracat', desc: 'Toplam ihracatın 1 milyon doları geçsin.', reward: '+5.000.000 ₺, itibar +10', done: (s) => s.stats.exportTotal / s.fx.usd >= 1_000_000, give: (s) => { s.cash += px(s, 5_000_000); s.rep += 10; } },
  { id: 'sube', title: 'Yurt dışına açıl', desc: 'Bir yurt dışı şube aç.', reward: 'İtibar +10', done: (s) => Object.keys(s.branches).length >= 1, give: (s) => { s.rep += 10; } },
  { id: 'itibar60', title: 'Sektörün tanınan adı', desc: 'İtibarını 60’a çıkar.', reward: '+10.000.000 ₺', done: (s) => reputation(s) >= 60, give: cash(10_000_000) },
  { id: 'yuz', title: 'Yüz kontrat', desc: '100 kontratı zamanında teslim et.', reward: 'Porşa 919 Turbo S · Altın Seri', done: (s) => s.stats.onTime >= 100, give: (s) => { if (!s.life.includes('porsa')) s.life.push('porsa'); } },
];

/** Tamamlanan görevlerin ödülünü verir; yeni tamamlananların başlıklarını döner. */
export function checkQuests(s: GameState): string[] {
  const done: string[] = [];
  for (const q of QUESTS) {
    if (s.quests.includes(q.id) || !q.done(s)) continue;
    s.quests.push(q.id);
    q.give(s);
    s.muhur += 3;
    done.push(q.title);
  }
  return done;
}
