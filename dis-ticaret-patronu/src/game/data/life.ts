export interface LifeItem {
  id: string;
  name: string;
  kind: 'araba' | 'konut';
  price: number;
  rep: number;
  /** Aylık kira geliri (konut). */
  income?: number;
  effect: string;
  reward?: string;
}

export const LIFE: LifeItem[] = [
  { id: 'egeo', name: 'Fiyat Egeo 1.4', kind: 'araba', price: 1_150_000, rep: 1, effect: 'Patronun ilk arabası.' },
  { id: 'pasar', name: 'Folksvagen Pasar', kind: 'araba', price: 2_400_000, rep: 2, effect: 'Banka görüşmelerinde kredi faizi −1 puan.' },
  { id: 'togu', name: 'Togu T10 · elektrikli', kind: 'araba', price: 2_900_000, rep: 3, effect: 'Yerli üretici: sanayi ihracatında +%3.' },
  { id: 'bavyera', name: 'Bavyera 520i M Sport', kind: 'araba', price: 5_800_000, rep: 4, effect: 'Fuarlarda ilk izlenim: fuar teklifleri +1.' },
  { id: 'merkans', name: 'Merkan S 580 Uzun', kind: 'araba', price: 11_500_000, rep: 6, effect: 'Büyük alıcılarla pazarlıkta +1 tur.' },
  { id: 'rengir', name: 'Rengır Vog SV', kind: 'araba', price: 14_800_000, rep: 6, effect: 'Liman ziyaretleri: gümrük beklemesi −%30.' },
  { id: 'porsa', name: 'Porşa 919 Turbo S · Altın Seri', kind: 'araba', price: 0, rep: 8, effect: 'Satılmaz: 100 kontratı zamanında teslim et.', reward: 'yuz' },
  { id: 'daire', name: 'Kadıköy’de 2+1 daire', kind: 'konut', price: 9_000_000, rep: 1, income: 45_000, effect: 'Kiraya verilir.' },
  { id: 'villa', name: 'Bodrum’da villa', kind: 'konut', price: 42_000_000, rep: 5, income: 160_000, effect: 'Yazlık kira geliri.' },
  { id: 'yali', name: 'Boğaz’da yalı', kind: 'konut', price: 400_000_000, rep: 15, income: 900_000, effect: 'Türkiye’nin konuştuğu ev.' },
];

export const LIFE_BY_ID: Record<string, LifeItem> = Object.fromEntries(LIFE.map((x) => [x.id, x]));
