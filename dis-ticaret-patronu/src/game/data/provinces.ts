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
  { id: 'bursa', name: 'Bursa', cls: 'B', gate: 'Gemlik limanı (Ro-Ro), kara yolu', specialty: 'Otomotiv, dokuma kumaş', incentive: 1, plus: 'Otomobil, araç parçası ve kumaşı üreticiden −%12 alırsın; Gemlik’ten Ro-Ro', minus: 'Kira yüksek, sanayi rakibi çok', support: 0, mods: { rent: 1.5, buyDiscount: { products: ['otomobil', 'evParca', 'kumas', 'yedekParca'], pct: 0.12 } } },
  { id: 'konya', name: 'Konya', cls: 'C', gate: 'Kara yolu, lojistik merkezi', specialty: 'Tarım makinesi, un, makarna', incentive: 2, plus: 'Traktör, un ve makarnayı imalatçıdan −%15 alırsın', minus: 'Limana 4 saat, deniz yok', support: 0.2, mods: { buyDiscount: { products: ['traktor', 'un', 'makarna'], pct: 0.15 } } },
  { id: 'adana', name: 'Adana', cls: 'C', gate: 'Kara yolu, Mersin limanına 1 saat', specialty: 'Pamuk, narenciye', incentive: 3, plus: 'Pamuk, iplik ve narenciye ihracatında +%12', minus: 'Kendi limanı yok, yaz sıcağında tır yavaş', support: 0.2, mods: { sellBonus: { products: ['pamuk', 'pamukIplik', 'narenciye'], pct: 0.12 } } },
  { id: 'hatay', name: 'Hatay', cls: 'C', gate: 'İskenderun limanı, Cilvegözü', specialty: 'Çelik, liman', incentive: 5, plus: 'Çelik sac ve inşaat demirini fabrikadan −%12 alırsın; deprem teşviki ile maaş −%15', minus: 'Deprem sonrası şehir yeniden kuruluyor, kontrat az', support: 0.25, mods: { offers: 0.85, salary: 0.85, rent: 0.8, buyDiscount: { products: ['celikSac', 'insaatDemiri'], pct: 0.12 } } },
  { id: 'antalya', name: 'Antalya', cls: 'B', gate: 'Antalya limanı, havalimanı kargo', specialty: 'Sera ürünleri, narenciye', incentive: 1, plus: 'Sera domatesi ve narenciye ihracatında +%15, Rusya’ya hızlı uçak', minus: 'Turizm yüzünden kira ×1,4', support: 0, mods: { rent: 1.4, sellBonus: { products: ['domates', 'narenciye', 'kiraz'], pct: 0.15 } } },
  { id: 'samsun', name: 'Samsun', cls: 'C', gate: 'Samsun limanı (Ro-Ro)', specialty: 'Karadeniz limanı, tarım', incentive: 3, plus: 'Karadeniz gemi ve Ro-Ro navlunu −%20', minus: 'Avrupa’ya ve Körfez’e uzak', support: 0.2, mods: { freightDisc: { modes: ['gemi', 'roro'], regions: ['karadeniz', 'ab'], pct: 0.2 } } },
  { id: 'manisa', name: 'Manisa', cls: 'C', gate: 'Kara yolu, İzmir limanına 40 km', specialty: 'Beyaz eşya, üzüm', incentive: 2, plus: 'Beyaz eşyayı fabrikadan −%12 alırsın', minus: 'Kendi limanı yok', support: 0.15, mods: { buyDiscount: { products: ['beyazEsya', 'uzum', 'kiraz'], pct: 0.12 } } },
  { id: 'tekirdag', name: 'Tekirdağ', cls: 'C', gate: 'Asyaport ve Ro-Ro iskelesi', specialty: 'Tekstil, gıda, Ro-Ro', incentive: 1, plus: 'Avrupa Ro-Ro navlunu −%15, Kapıkule’ye 2 saat', minus: 'Organize sanayi kalabalık, maaş yüksek', support: 0.1, mods: { salary: 1.1, freightDisc: { modes: ['roro', 'tir'], regions: ['ab'], pct: 0.15 } } },
  { id: 'eskisehir', name: 'Eskişehir', cls: 'C', gate: 'Demiryolu kavşağı, Hasanbey lojistik', specialty: 'Raylı sistem, beyaz eşya', incentive: 2, plus: 'Tren navlunu −%25 (demiryolu merkezi)', minus: 'Deniz yok, tır seferi az', support: 0.2, mods: { freightDisc: { modes: ['tren'], pct: 0.25 } } },
  { id: 'malatya', name: 'Malatya', cls: 'D', gate: 'Kara yolu', specialty: 'Kuru kayısı', incentive: 5, plus: 'Kayısıda dünya lideri (+%20), deprem teşviki: maaş −%30', minus: 'Limana uzak, kontrat az', support: 0.3, mods: { offers: 0.75, salary: 0.7, rent: 0.6, sellBonus: { products: ['kayisi'], pct: 0.2 } } },
  { id: 'kahramanmaras', name: 'Kahramanmaraş', cls: 'D', gate: 'Kara yolu, İskenderun’a 2 saat', specialty: 'İplik, tekstil', incentive: 5, plus: 'İplik ve kumaşı fabrikadan −%15, deprem teşviki: maaş −%30', minus: 'Kontrat az, altyapı yeniden kuruluyor', support: 0.3, mods: { offers: 0.75, salary: 0.7, rent: 0.6, buyDiscount: { products: ['pamukIplik', 'kumas', 'hazirGiyim'], pct: 0.15 } } },
  { id: 'rize', name: 'Rize', cls: 'D', gate: 'Rize-Artvin havalimanı, Sarp’a yakın', specialty: 'Çay', incentive: 4, plus: 'Çay ihracatında +%20, Kafkasya’ya kısa yol', minus: 'Kışın gecikme, iç pazar küçük', support: 0.3, mods: { offers: 0.75, salary: 0.75, rent: 0.6, sellBonus: { products: ['cay'], pct: 0.2 }, winterDelay: true } },
  { id: 'kars', name: 'Kars', cls: 'D', gate: 'Bakü-Tiflis-Kars demiryolu', specialty: 'Peynir, transit demiryolu', incentive: 6, plus: 'Kafkas geçişinde öncelik, BTK tren navlunu −%15, maaş −%40', minus: 'Kış çok sert, kontrat az', support: 0.3, mods: { offers: 0.7, salary: 0.6, rent: 0.6, priority: 'kafkas', freightDisc: { modes: ['tren'], regions: ['kafkas', 'uzakdogu'], pct: 0.15 }, winterDelay: true } },
];

export const PROVINCE_BY_ID: Record<string, Province> = Object.fromEntries(PROVINCES.map((p) => [p.id, p]));

export const CITY_CLASS: Record<CityClass, { name: string; open: number; rent: number; manager: number; level: number; rep: number }> = {
  A: { name: 'Metropol', open: 45_000_000, rent: 420_000, manager: 95_000, level: 5, rep: 40 },
  B: { name: 'Büyükşehir', open: 22_000_000, rent: 180_000, manager: 70_000, level: 4, rep: 25 },
  C: { name: 'Bölge merkezi', open: 9_000_000, rent: 70_000, manager: 55_000, level: 3, rep: 0 },
  D: { name: 'Diğer il', open: 4_000_000, rent: 30_000, manager: 45_000, level: 3, rep: 0 },
};
