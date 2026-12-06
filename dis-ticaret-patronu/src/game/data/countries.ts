import type { Category, Currency, DocId, Region } from '../types';

export interface Culture {
  name: string;
  /** Pazarlıkta alıcının sabrı (tur). */
  patience: number;
  /** Çayın sabra etkisi. */
  tea: number;
  /** Blöfe dayanıklılık 0–1 (yüksekse blöf tutmaz). */
  bluffResist: number;
  hint: string;
}

export interface Country {
  id: string;
  name: string;
  region: Region;
  currency: Currency;
  /** Türkiye'ye ithalatta gümrük vergisi oranı. */
  importDuty: number;
  /** Bu ülkeye ihracatta karşı tarafın vergisi (fiyattan düşer). */
  exportDuty: number;
  agreement: string;
  /** Mal mukabili satışta ödememe olasılığı. */
  payRisk: number;
  culture: Culture;
  holiday?: { name: string; from: number; to: number };
  /** İhracatta istenen belgeler. */
  docs: (cat: Category) => DocId[];
}

const AB = (cat: Category): DocId[] => (cat === 'tarim' || cat === 'gida' ? ['eur1', 'bitki'] : cat === 'sanayi' || cat === 'elektronik' ? ['atr', 'ce'] : ['atr']);
const GULF = (cat: Category): DocId[] => (cat === 'gida' || cat === 'tarim' ? ['mense', 'helal'] : ['mense']);

const CUL = {
  alman: { name: 'Alman alıcı', patience: 3, tea: 0, bluffResist: 0.7, hint: 'Belge ve süre kusursuz olmalı; uzun pazarlığı sevmez.' },
  hollanda: { name: 'Hollandalı alıcı', patience: 3, tea: 0, bluffResist: 0.6, hint: 'Doğrudan konuşur, fiyatı hızlı kırar.' },
  italyan: { name: 'İtalyan alıcı', patience: 4, tea: 1, bluffResist: 0.4, hint: 'İlişkiye önem verir, sabırlıdır.' },
  cin: { name: 'Çinli tedarikçi', patience: 5, tea: 1, bluffResist: 0.5, hint: 'Uzun pazarlık eder, yüzü kızarmaz.' },
  kore: { name: 'Koreli alıcı', patience: 4, tea: 1, bluffResist: 0.6, hint: 'Kaliteye bakar, sadıktır.' },
  korfez: { name: 'Körfezli alıcı', patience: 5, tea: 2, bluffResist: 0.3, hint: 'Önce ilişki: çay ikram et, acele etme.' },
  kafkas: { name: 'Azerbaycanlı alıcı', patience: 4, tea: 2, bluffResist: 0.4, hint: 'Tanıdık gibi davranır; çay işe yarar.' },
  irak: { name: 'Iraklı alıcı', patience: 4, tea: 2, bluffResist: 0.35, hint: 'Nakit sever, ödemeyi geciktirebilir.' },
  iran: { name: 'İranlı tüccar', patience: 5, tea: 2, bluffResist: 0.5, hint: 'Usta pazarlıkçı; sabırlı ol.' },
  abd: { name: 'Amerikalı alıcı', patience: 2, tea: 0, bluffResist: 0.5, hint: 'Hızlı karar verir; büyük hacim ister.' },
  rus: { name: 'Rus alıcı', patience: 3, tea: 1, bluffResist: 0.6, hint: 'Sert pazarlık eder.' },
  tr: { name: 'Yurt içi toptancı', patience: 3, tea: 1, bluffResist: 0.4, hint: 'Piyasayı bilir; çay her zaman iyi gider.' },
} satisfies Record<string, Culture>;

export const COUNTRIES: Record<string, Country> = {
  tr: { id: 'tr', name: 'Türkiye', region: 'tr', currency: 'usd', importDuty: 0, exportDuty: 0, agreement: '—', payRisk: 0.03, culture: CUL.tr, docs: () => [] },
  de: { id: 'de', name: 'Almanya', region: 'ab', currency: 'eur', importDuty: 0.02, exportDuty: 0, agreement: 'AB Gümrük Birliği', payRisk: 0.02, culture: CUL.alman, holiday: { name: 'Noel tatili', from: 352, to: 360 }, docs: AB },
  nl: { id: 'nl', name: 'Hollanda', region: 'ab', currency: 'eur', importDuty: 0.02, exportDuty: 0, agreement: 'AB Gümrük Birliği', payRisk: 0.02, culture: CUL.hollanda, holiday: { name: 'Noel tatili', from: 352, to: 360 }, docs: AB },
  it: { id: 'it', name: 'İtalya', region: 'ab', currency: 'eur', importDuty: 0.02, exportDuty: 0, agreement: 'AB Gümrük Birliği', payRisk: 0.04, culture: CUL.italyan, holiday: { name: 'Noel tatili', from: 352, to: 360 }, docs: AB },
  cn: { id: 'cn', name: 'Çin', region: 'uzakdogu', currency: 'usd', importDuty: 0.2, exportDuty: 0.1, agreement: 'Anlaşma yok, ek vergi var', payRisk: 0.05, culture: CUL.cin, holiday: { name: 'Çin Yeni Yılı', from: 30, to: 50 }, docs: () => ['mense'] },
  kr: { id: 'kr', name: 'Güney Kore', region: 'uzakdogu', currency: 'usd', importDuty: 0, exportDuty: 0, agreement: 'Serbest Ticaret Anlaşması', payRisk: 0.02, culture: CUL.kore, docs: () => ['eur1'] },
  ae: { id: 'ae', name: 'BAE', region: 'korfez', currency: 'usd', importDuty: 0, exportDuty: 0, agreement: 'Kapsamlı Ekonomik Ortaklık', payRisk: 0.04, culture: CUL.korfez, holiday: { name: 'Ramazan', from: 60, to: 89 }, docs: GULF },
  az: { id: 'az', name: 'Azerbaycan', region: 'kafkas', currency: 'usd', importDuty: 0.03, exportDuty: 0.03, agreement: 'Tercihli Ticaret Anlaşması', payRisk: 0.07, culture: CUL.kafkas, docs: () => ['mense'] },
  iq: { id: 'iq', name: 'Irak', region: 'ortadogu', currency: 'usd', importDuty: 0.05, exportDuty: 0.05, agreement: 'Anlaşma yok', payRisk: 0.14, culture: CUL.irak, holiday: { name: 'Ramazan', from: 60, to: 89 }, docs: GULF },
  ir: { id: 'ir', name: 'İran', region: 'iran', currency: 'usd', importDuty: 0.1, exportDuty: 0.08, agreement: 'Tercihli Ticaret Anlaşması', payRisk: 0.12, culture: CUL.iran, holiday: { name: 'Nevruz', from: 79, to: 92 }, docs: GULF },
  us: { id: 'us', name: 'ABD', region: 'amerika', currency: 'usd', importDuty: 0.04, exportDuty: 0.1, agreement: 'Anlaşma yok, vergi değişken', payRisk: 0.03, culture: CUL.abd, holiday: { name: 'Bayram haftası', from: 355, to: 360 }, docs: (cat) => (cat === 'gida' || cat === 'tarim' ? ['mense', 'bitki'] : ['mense']) },
  ru: { id: 'ru', name: 'Rusya', region: 'karadeniz', currency: 'usd', importDuty: 0.05, exportDuty: 0.05, agreement: 'Anlaşma yok', payRisk: 0.09, culture: CUL.rus, docs: (cat) => (cat === 'tarim' ? ['mense', 'bitki'] : ['mense']) },
};

export const DOCS: Record<string, { name: string; cost: number; desc: string }> = {
  mense: { name: 'Menşe şahadetnamesi', cost: 2_500, desc: 'Malın Türk malı olduğunu gösterir.' },
  eur1: { name: 'EUR.1 dolaşım belgesi', cost: 3_000, desc: 'Anlaşmalı ülkede vergi indirimi sağlar.' },
  atr: { name: 'A.TR belgesi', cost: 3_000, desc: 'AB Gümrük Birliği’nde sanayi malı vergisiz geçer.' },
  ce: { name: 'CE uygunluk belgesi', cost: 12_000, desc: 'AB’de sanayi ürünleri için zorunlu.' },
  helal: { name: 'Helal sertifikası', cost: 6_000, desc: 'Körfez ve Irak’ta gıda için istenir.' },
  bitki: { name: 'Bitki sağlık sertifikası', cost: 4_000, desc: 'Tarım ürünlerinde zorunlu.' },
};
