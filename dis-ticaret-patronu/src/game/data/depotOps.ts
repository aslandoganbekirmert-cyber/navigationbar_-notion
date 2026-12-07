/**
 * Depo işletmesi: kiralık ve kendi depolarda personel ve depo yönetim yazılımı (WMS).
 * Tutarlar bugünün fiyatıyla (px ile endekslenir); maaşlar ayrıca il ve zam çarpanıyla.
 */

export type DepotRole = 'sef' | 'operator' | 'guvenlik' | 'muhasebe';

export interface RoleDef {
  name: string;
  /** Aylık maaş (TL, px ve salaryMul öncesi). */
  salary: number;
  max: number;
  /** Oyuncuya gösterilen kısa etki. */
  desc: string;
}

export const DEPOT_ROLES: Record<DepotRole, RoleDef> = {
  sef: { name: 'Depo şefi', salary: 40_000, max: 1, desc: 'Mal kabulü düzenli: depoya inen mal %2 daha değerli; kayıp riski −%30.' },
  operator: { name: 'Forklift operatörü', salary: 25_000, max: 2, desc: 'Daha sıkı istif: her operatör kapasite +%10.' },
  guvenlik: { name: 'Güvenlikçi', salary: 20_000, max: 2, desc: 'Her güvenlikçi hırsızlık riskini −%40 azaltır.' },
  muhasebe: { name: 'Depo muhasebecisi', salary: 30_000, max: 1, desc: 'Sayım farkını önler; kira ve bakım faturasındaki hataları yakalar (−%10).' },
};

export const ROLE_IDS = Object.keys(DEPOT_ROLES) as DepotRole[];

export interface VendorDef {
  id: string;
  name: string;
  /** Tek cümlelik tanıtım. */
  pitch: string;
  /** Peşin ödeme: lisans (tek seferlik) ya da kurulum ücreti. */
  upfront: number;
  upfrontLabel: 'Lisans' | 'Kurulum';
  /** Aylık abonelik ya da bakım (0 = yok). */
  monthly: number;
  /** Kurulum süresi (gün); bu sürede yazılım çalışmaz. */
  setupDays: number;
  /** Ayda çökme olasılığı (0.05 = %5). */
  crash: number;
  /** Çökünce desteğin düzeltmesi kaç gün sürer. */
  supportDays: number;
  /** Acil müdahale ücreti; null = firma acil destek vermiyor. */
  urgentFix: number | null;
  /** Etkiler (yazılım çalışırken). */
  capacity: number;
  value: number;
  loss: number;
  /** Muhasebe modülü: sayım farkı riski −%50. */
  ledger?: boolean;
}

export const VENDORS: VendorDef[] = [
  {
    id: 'rafli',
    name: 'Raflı Yazılım',
    pitch: 'Tek seferlik lisans, aylık ödeme yok. Ara sıra takılır, destek yavaş.',
    upfront: 900_000,
    upfrontLabel: 'Lisans',
    monthly: 0,
    setupDays: 4,
    crash: 0.09,
    supportDays: 5,
    urgentFix: 120_000,
    capacity: 0.1,
    value: 0.01,
    loss: 0.3,
  },
  {
    id: 'stokpilot',
    name: 'StokPilot',
    pitch: 'Akıllı fiyat önerisi: mal depoya inerken en iyi fiyatı yakalar. Aylık abonelik.',
    upfront: 250_000,
    upfrontLabel: 'Kurulum',
    monthly: 65_000,
    setupDays: 2,
    crash: 0.04,
    supportDays: 2,
    urgentFix: 60_000,
    capacity: 0.05,
    value: 0.03,
    loss: 0.2,
  },
  {
    id: 'anadolu',
    name: 'Anadolu ERP',
    pitch: 'Kurulumu uzun ve pahalı ama sağlam; muhasebe modülü sayım farkını azaltır.',
    upfront: 2_800_000,
    upfrontLabel: 'Lisans',
    monthly: 20_000,
    setupDays: 10,
    crash: 0.02,
    supportDays: 3,
    urgentFix: 200_000,
    capacity: 0.12,
    value: 0.02,
    loss: 0.5,
    ledger: true,
  },
  {
    id: 'bulut',
    name: 'Bulut Depo',
    pitch: 'Ucuz ve hemen kurulur. Sık çöker, acil destek yok: ya beklersin ya Mühürle çözersin.',
    upfront: 60_000,
    upfrontLabel: 'Kurulum',
    monthly: 22_000,
    setupDays: 1,
    crash: 0.14,
    supportDays: 4,
    urgentFix: null,
    capacity: 0.06,
    value: 0.01,
    loss: 0.15,
  },
];

export const VENDOR_BY_ID: Record<string, VendorDef> = Object.fromEntries(VENDORS.map((v) => [v.id, v]));

/** Yazılım değiştirme: veri taşıma ücreti ve ek kurulum günü. */
export const MIGRATION = { fee: 150_000, days: 3 };
/** Kampanya ayında peşin ödeme indirimi. */
export const CAMPAIGN_DISCOUNT = 0.4;
/** Çöken yazılımı Mühürle hemen düzeltme. */
export const FIX_MUHUR = 3;
/** Muhasebecisi olmayan depoda ayda sayım farkı olasılığı ve kaybedilen değer. */
export const COUNT_LOSS = { monthly: 0.12, min: 0.05, max: 0.1 };
/** Muhasebecinin yakaladığı fatura hatası: kira/bakımın bu oranı. */
export const BILLING_SAVING = 0.1;
