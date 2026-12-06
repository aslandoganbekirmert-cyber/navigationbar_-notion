import type { DepotSize, DepotUpgrade } from '../types';

export const DEPOT_SIZES: Record<DepotSize, { name: string; teu: number; rent: number; price: number; upkeep: number }> = {
  kucuk: { name: 'Küçük · 500 m²', teu: 20, rent: 85_000, price: 6_500_000, upkeep: 9_000 },
  orta: { name: 'Orta · 2.000 m²', teu: 80, rent: 300_000, price: 24_000_000, upkeep: 30_000 },
  buyuk: { name: 'Lojistik merkezi · 10.000 m²', teu: 400, rent: 1_300_000, price: 110_000_000, upkeep: 120_000 },
};

export const DEPOT_UPGRADES: Record<DepotUpgrade, { name: string; desc: string; cost: number }> = {
  raf: { name: 'Raf sistemi', desc: 'Kapasite +%40', cost: 3_500_000 },
  soguk: { name: 'Soğuk oda', desc: 'Narenciye ve peynir bozulmaz', cost: 9_000_000 },
  antrepo: { name: 'Antrepo lisansı', desc: 'Gümrük vergisini satana kadar ödemezsin; transit satış açılır', cost: 15_000_000 },
  forklift: { name: 'Forklift ve 2 operatör', desc: 'Sayım farkı ve kayıp riski yok', cost: 1_800_000 },
  guvenlik: { name: 'Güvenlik ve kamera', desc: 'Hırsızlık riski −%80', cost: 650_000 },
  gunes: { name: 'Çatıya güneş paneli', desc: 'Depo gideri −%60', cost: 4_200_000 },
  kiraya: { name: 'Boş alanı kiraya ver', desc: 'Boş kapasite her ay pasif gelir getirir', cost: 0 },
};

/** Liman ardiyesi: TEU başına günlük ücret; ilk 5 gün ucuz, sonra katlanır. */
export const ARDIYE = { perTeuDay: 900, freeDays: 5, growth: 1.25 };
export const LEASE_MONTHS = [3, 6, 12] as const;
