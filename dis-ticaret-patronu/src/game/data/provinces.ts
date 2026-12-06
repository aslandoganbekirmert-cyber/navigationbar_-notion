import type { Category, CityClass, Mode, Region, Via } from '../types';

export interface ProvinceMods {
  /** Teklif sayısı çarpanı. */
  offers?: number;
  rent?: number;
  salary?: number;
  /** Bu ürünler/kategoriler ihracatta daha değerli. */
  sellBonus?: { products?: string[]; categories?: Category[]; regions?: Region[]; pct: number };
  /** Bu ürünleri üreticiden daha ucuza alırsın. */
  buyDiscount?: { products?: string[]; categories?: Category[]; pct: number };
  freightDisc?: { modes?: Mode[]; regions?: Region[]; pct: number };
  /** Yıllık kredi faizi farkı (puan). */
  loanRate?: number;
  /** Bu geçişte gümrük olasılığı yarıya iner. */
  priority?: Via;
  /** Yalnız bu ilde açılan devlet ihaleleri. */
  tenders?: boolean;
  /** Serbest bölge: bu ile ithalatta gümrük vergisi yok. */
  freeZone?: boolean;
  /** Kış aylarında (12–2) bu ilden çıkan tır seferleri gecikir. */
  winterDelay?: boolean;
}

export interface Province {
  id: string;
  name: string;
  cls: CityClass;
  gate: string;
  specialty: string;
  incentive: number;
  plus: string;
  minus: string;
  /** Küçük ilden başlayana başlangıç desteği. */
  support: number;
  mods: ProvinceMods;
}

export const PROVINCES: Province[] = [
  { id: 'istanbul', name: 'İstanbul', cls: 'A', gate: 'Ambarlı limanı, İstanbul Havalimanı', specialty: 'Tekstil, elektronik ithalatı', incentive: 1, plus: 'En çok kontrat (×2); gemi, tır, uçak hepsi hazır', minus: 'Kira ×2,5, rakip çok, teşvik yok', support: 0, mods: { offers: 2, rent: 2.5, salary: 1.2 } },
  { id: 'izmir', name: 'İzmir', cls: 'B', gate: 'Alsancak ve Aliağa limanları', specialty: 'Kuru incir, üzüm, zeytinyağı', incentive: 1, plus: 'Tarım ihracatında +%15 kâr, AB alıcıları', minus: 'Kira ×1,6', support: 0, mods: { rent: 1.6, sellBonus: { categories: ['tarim', 'gida'], pct: 0.15 } } },
  { id: 'mersin', name: 'Mersin', cls: 'C', gate: 'Mersin limanı, serbest bölge', specialty: 'Narenciye', incentive: 2, plus: 'Ortadoğu ve Kuzey Afrika gemi navlunu −%20, serbest bölgede gümrük vergisi yok', minus: 'Avrupa’ya uzak', support: 0.1, mods: { freightDisc: { modes: ['gemi'], regions: ['ortadogu', 'korfez'], pct: 0.2 }, freeZone: true, sellBonus: { products: ['narenciye'], pct: 0.1 } } },
  { id: 'kocaeli', name: 'Kocaeli', cls: 'B', gate: 'Körfez limanları', specialty: 'Otomotiv yan sanayi', incentive: 1, plus: 'Sanayi ürününü üreticiden −%10 alırsın', minus: 'Kira yüksek, tarım ürünü yok', support: 0, mods: { rent: 1.5, buyDiscount: { categories: ['sanayi'], pct: 0.1 } } },
  { id: 'gaziantep', name: 'Gaziantep', cls: 'C', gate: 'Kara yolu, Irak’a yakın', specialty: 'Halı, fıstık, gıda', incentive: 3, plus: 'Irak’a tır seferi kısa, Ortadoğu kontratı +%25', minus: 'Limanı yok', support: 0.2, mods: { sellBonus: { regions: ['ortadogu'], pct: 0.25 } } },
  { id: 'edirne', name: 'Edirne', cls: 'D', gate: 'Kapıkule sınır kapısı', specialty: 'Ayçiçeği', incentive: 2, plus: 'Avrupa’ya tırla en hızlı yol, AB tır navlunu −%20', minus: 'İç pazar küçük', support: 0.3, mods: { offers: 0.8, freightDisc: { modes: ['tir'], regions: ['ab'], pct: 0.2 }, priority: 'kapikule' } },
  { id: 'trabzon', name: 'Trabzon', cls: 'C', gate: 'Trabzon limanı', specialty: 'Fındık', incentive: 3, plus: 'Fındık ihracatında rakipsiz, Kafkasya yolu', minus: 'Kışın dağ yollarında gecikme', support: 0.25, mods: { sellBonus: { products: ['findik'], pct: 0.2 }, winterDelay: true } },
  { id: 'ankara', name: 'Ankara', cls: 'B', gate: 'Esenboğa kargo', specialty: 'Savunma, makine', incentive: 1, plus: 'Devlet ihaleleri yalnız burada, kredi faizi −%1', minus: 'Deniz yok', support: 0, mods: { rent: 1.4, tenders: true, loanRate: -1 } },
  { id: 'kayseri', name: 'Kayseri', cls: 'C', gate: 'Kara yolu, ülkenin ortası', specialty: 'Mobilya', incentive: 2, plus: 'Her yöne eşit uzak, mobilyayı imalatçıdan alırsın', minus: 'Liman ve sınır uzak', support: 0.2, mods: { buyDiscount: { products: ['mobilya'], pct: 0.15 }, sellBonus: { products: ['mobilya'], pct: 0.1 } } },
  { id: 'denizli', name: 'Denizli', cls: 'C', gate: 'Kara yolu', specialty: 'Havlu, ev tekstili', incentive: 2, plus: 'Ev tekstilinde −%15 alış', minus: 'İzmir limanına 3 saat', support: 0.2, mods: { buyDiscount: { products: ['havlu', 'hazirGiyim'], pct: 0.15 } } },
  { id: 'van', name: 'Van', cls: 'D', gate: 'Kapıköy sınır kapısı (İran)', specialty: 'Hayvancılık ürünleri', incentive: 6, plus: 'Personel maaşı −%40 (teşvik), İran ticareti', minus: 'Kur oynak, kontrat az', support: 0.3, mods: { offers: 0.7, salary: 0.6, rent: 0.6, sellBonus: { regions: ['iran'], pct: 0.15 } } },
  { id: 'sirnak', name: 'Şırnak', cls: 'D', gate: 'Habur sınır kapısı (Irak)', specialty: 'Transit taşımacılık', incentive: 6, plus: 'Habur kuyruğunda öncelik, maaş −%40', minus: 'Merkezlere uzak, belge yükü fazla', support: 0.3, mods: { offers: 0.7, salary: 0.6, rent: 0.6, priority: 'habur' } },
];

export const PROVINCE_BY_ID: Record<string, Province> = Object.fromEntries(PROVINCES.map((p) => [p.id, p]));

export const CITY_CLASS: Record<CityClass, { name: string; open: number; rent: number; manager: number; level: number; rep: number }> = {
  A: { name: 'Metropol', open: 45_000_000, rent: 420_000, manager: 95_000, level: 5, rep: 40 },
  B: { name: 'Büyükşehir', open: 22_000_000, rent: 180_000, manager: 70_000, level: 4, rep: 25 },
  C: { name: 'Bölge merkezi', open: 9_000_000, rent: 70_000, manager: 55_000, level: 3, rep: 0 },
  D: { name: 'Diğer il', open: 4_000_000, rent: 30_000, manager: 45_000, level: 3, rep: 0 },
};
