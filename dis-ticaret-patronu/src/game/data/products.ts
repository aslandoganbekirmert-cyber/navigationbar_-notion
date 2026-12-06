import type { Product } from '../types';

const p = (id: string, name: string, basePrice: number, category: Product['category'], extra: Partial<Product> = {}): Product => ({ id, name, basePrice, category, ...extra });

export const PRODUCTS: Record<string, Product> = Object.fromEntries(
  [
    p('kulaklik', 'Bluetooth kulaklık', 380_000, 'elektronik'),
    p('telefonAksesuar', 'Telefon aksesuarı', 210_000, 'elektronik'),
    p('akilliSaat', 'Akıllı saat', 260_000, 'elektronik'),
    p('yedekParca', 'Otomotiv yedek parça', 140_000, 'sanayi'),
    p('makine', 'Tekstil makinesi', 520_000, 'sanayi'),
    p('beyazEsya', 'Beyaz eşya', 300_000, 'sanayi'),
    p('savunma', 'Savunma sanayi parçası', 1_400_000, 'sanayi', { tender: true }),
    p('seramik', 'Seramik karo', 280_000, 'insaat'),
    p('cimento', 'Çimento', 120_000, 'insaat'),
    p('mermer', 'Mermer plaka', 250_000, 'insaat'),
    p('findik', 'Fındık', 780_000, 'tarim', { season: [8, 9, 10] }),
    p('kayisi', 'Kuru kayısı', 360_000, 'tarim', { season: [7, 8] }),
    p('incir', 'Kuru incir', 420_000, 'tarim', { season: [9, 10] }),
    p('uzum', 'Çekirdeksiz üzüm', 300_000, 'tarim', { season: [9, 10] }),
    p('narenciye', 'Narenciye', 180_000, 'tarim', { shelfDays: 12, season: [11, 12, 1] }),
    p('zeytinyagi', 'Zeytinyağı', 520_000, 'gida', { season: [11, 12] }),
    p('fistik', 'Antep fıstığı', 900_000, 'gida', { season: [9] }),
    p('aycicek', 'Ayçiçek yağı', 260_000, 'gida'),
    p('peynir', 'Peynir', 220_000, 'gida', { shelfDays: 25 }),
    p('safran', 'Safran', 650_000, 'gida'),
    p('hazirGiyim', 'Hazır giyim', 230_000, 'tekstil'),
    p('havlu', 'Havlu ve ev tekstili', 190_000, 'tekstil'),
    p('hali', 'El halısı', 160_000, 'tekstil'),
    p('mobilya', 'Mobilya', 340_000, 'mobilya'),
  ].map((x) => [x.id, x]),
);
