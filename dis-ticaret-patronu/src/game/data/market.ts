export const COMMODITIES = [
  { id: 'findik', name: 'Fındık', unit: 'ton', start: 4_200, vol: 0.025, season: [8, 9] },
  { id: 'pamuk', name: 'Pamuk', unit: 'ton', start: 2_900, vol: 0.02, season: [10, 11] },
  { id: 'demir', name: 'İnşaat demiri', unit: 'ton', start: 1_350, vol: 0.018, season: [] },
  { id: 'bugday', name: 'Buğday', unit: 'ton', start: 520, vol: 0.02, season: [6, 7] },
  { id: 'altin', name: 'Altın', unit: 'gram', start: 5_400, vol: 0.01, season: [] },
] as const;

export const BANK = {
  /** Aylık oranlar. */
  ticari: 0.038,
  ihracat: 0.022,
  kmh: 0.06,
  deposit: 0.028,
  factoring: 0.06,
  lcFee: 0.015,
  hedgeFee: 0.01,
  fxSpread: 0.006,
  insurance: 0.008,
};
