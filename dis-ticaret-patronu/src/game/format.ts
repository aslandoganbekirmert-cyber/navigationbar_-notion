function group(n: number): string {
  return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function tl(n: number): string {
  return (n < 0 ? '−' : '') + '₺' + group(n);
}

export function signedTl(n: number): string {
  return (n >= 0 ? '+' : '−') + '₺' + group(n);
}

/** Oyuncuya gösterilen kalan süre: "3 gün 4 sa", "12 sa". */
export function duration(hours: number): string {
  if (hours < 1) return 'varıyor';
  const total = Math.ceil(hours);
  if (total < 24) return `${total} sa`;
  const d = Math.floor(total / 24);
  const h = total % 24;
  return h ? `${d} gün ${h} sa` : `${d} gün`;
}
