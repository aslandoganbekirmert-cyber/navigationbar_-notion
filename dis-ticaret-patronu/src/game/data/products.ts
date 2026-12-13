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
    // Sanayi ve metal
    p('celikSac', 'Çelik sac', 240_000, 'sanayi'),
    p('hurda', 'Hurda demir', 95_000, 'sanayi'),
    p('bakir', 'Bakır katot', 640_000, 'sanayi'),
    p('granul', 'Plastik granül', 150_000, 'sanayi'),
    p('otomobil', 'Binek otomobil', 620_000, 'sanayi'),
    p('evParca', 'Elektrikli araç parçası', 390_000, 'sanayi'),
    p('traktor', 'Traktör ve tarım makinesi', 430_000, 'sanayi'),
    p('ilac', 'İlaç', 950_000, 'sanayi'),
    p('hijyenKagit', 'Hijyen kağıdı', 90_000, 'sanayi'),
    // Elektronik
    p('gunesPaneli', 'Güneş paneli', 240_000, 'elektronik'),
    p('batarya', 'Lityum batarya', 420_000, 'elektronik'),
    p('tibbiCihaz', 'Tıbbi cihaz', 720_000, 'elektronik'),
    // İnşaat
    p('insaatDemiri', 'İnşaat demiri', 190_000, 'insaat'),
    p('duzCam', 'Düz cam', 170_000, 'insaat'),
    p('kereste', 'Kereste', 115_000, 'insaat'),
    // Tarım
    p('cay', 'Kuru çay', 400_000, 'tarim', { season: [5, 6, 7, 8, 9] }),
    p('pamuk', 'Ham pamuk', 230_000, 'tarim', { season: [9, 10, 11] }),
    p('bugday', 'Buğday', 90_000, 'tarim', { season: [6, 7, 8] }),
    p('soya', 'Soya fasulyesi', 125_000, 'tarim', { season: [3, 4, 5] }),
    p('kahve', 'Çiğ kahve çekirdeği', 380_000, 'tarim', { season: [5, 6, 7, 8] }),
    p('domates', 'Sera domatesi', 120_000, 'tarim', { shelfDays: 10, season: [12, 1, 2, 3, 4] }),
    p('kiraz', 'Taze kiraz', 350_000, 'tarim', { shelfDays: 7, season: [6, 7] }),
    // Gıda
    p('makarna', 'Makarna', 150_000, 'gida'),
    p('un', 'Buğday unu', 110_000, 'gida'),
    p('lokum', 'Lokum ve şekerleme', 280_000, 'gida'),
    p('cikolata', 'Çikolata ve bisküvi', 260_000, 'gida'),
    p('tavuk', 'Dondurulmuş tavuk eti', 230_000, 'gida', { shelfDays: 30 }),
    p('balik', 'Taze levrek ve çipura', 450_000, 'gida', { shelfDays: 8 }),
    // Tekstil
    p('pamukIplik', 'Pamuk ipliği', 210_000, 'tekstil'),
    p('kumas', 'Dokuma kumaş', 200_000, 'tekstil'),
    p('ayakkabi', 'Deri ayakkabı', 330_000, 'tekstil'),
    // Ev eşyası
    p('porselen', 'Porselen sofra takımı', 240_000, 'mobilya'),
  ].map((x) => [x.id, x]),
);
