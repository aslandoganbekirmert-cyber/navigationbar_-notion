import type { Product } from '../types';

export const PRODUCTS: Record<string, Product> = {
  kulaklik: { id: 'kulaklik', name: 'Bluetooth kulaklık', basePrice: 380000 },
  telefonAksesuar: { id: 'telefonAksesuar', name: 'Telefon aksesuarı', basePrice: 210000 },
  yedekParca: { id: 'yedekParca', name: 'Otomotiv yedek parça', basePrice: 140000 },
  makine: { id: 'makine', name: 'Tekstil makinesi', basePrice: 520000 },
  seramik: { id: 'seramik', name: 'Seramik karo', basePrice: 280000 },
  akilliSaat: { id: 'akilliSaat', name: 'Akıllı saat', basePrice: 260000 },
  findik: { id: 'findik', name: 'Fındık', basePrice: 780000 },
  kayisi: { id: 'kayisi', name: 'Kuru kayısı', basePrice: 360000 },
  hazirGiyim: { id: 'hazirGiyim', name: 'Hazır giyim', basePrice: 230000 },
  beyazEsya: { id: 'beyazEsya', name: 'Beyaz eşya', basePrice: 300000 },
  hali: { id: 'hali', name: 'El halısı', basePrice: 160000 },
  mermer: { id: 'mermer', name: 'Mermer plaka', basePrice: 250000 },
};
