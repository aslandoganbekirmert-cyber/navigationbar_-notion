import { CITIES } from '../data/cities';
import { BRANCHES, DEPARTMENTS, FAIRS } from '../data/company';
import { COUNTRIES } from '../data/countries';
import { ARDIYE } from '../data/depots';
import { VEHICLE_BY_ID } from '../data/fleet';
import { COMMODITIES } from '../data/market';
import { VOLUMES } from '../data/modes';
import { PRODUCTS } from '../data/products';
import { ROUTE_BY_ID } from '../data/routes';
import { signedTl, tl } from '../format';
import type { EventKind, GameState, LogEntry, Shipment } from '../types';
import { DAY, MONTH_DAYS, MONTH_NAMES, YEAR_DAYS, chance, clamp, clone, dayOf, id, log, news, pick, px, rand, round100, yearDay } from './core';
import { resolveCrash, stepDepotOps, theftRisk } from './depotOps';
import { refreshOffers } from './offers';
import { checkQuests } from './quests';
import { progressRewards } from './premium';
import { depotCapacity, domesticEnd, hasDept, level, monthlyCosts, routeCountry } from './select';
import { EVENT_DELAY, routeHit } from './world';

// ---------- sevkiyatlar ----------

function holdAt(sh: Shipment, at: number, time: number): void {
  const dur = sh.arriveAt - sh.departAt;
  sh.departAt = time - at * dur;
  sh.arriveAt = sh.departAt + dur;
}

function stepCustoms(s: GameState, sh: Shipment, events: LogEntry[]): void {
  const c = sh.customs;
  if (!c) return;
  if (c.status === 'beklemede') {
    const trigger = sh.departAt + c.at * (sh.arriveAt - sh.departAt);
    if (s.clock >= trigger) {
      if (hasDept(s, 'gumruk')) {
        const fee = round100(c.fee * 0.7);
        s.cash -= fee;
        c.status = 'cozuldu';
        log(s, `${c.place}: müşavirin incelemeyi çözdü (${tl(fee)})`, events);
      } else {
        c.status = 'aktif';
        c.autoAt = s.clock + DAY;
        log(s, `${c.place}: ${PRODUCTS[sh.productId].name} incelemeye alındı`, events);
      }
    }
  }
  if (c.status === 'aktif') {
    if (c.autoAt !== undefined && s.clock >= c.autoAt) {
      // Oyuncu karar vermediyse yük kendiliğinden beklemeye alınır; oyuncu cezalandırılmaz.
      c.status = 'bekleniyor';
      c.waitUntil = c.autoAt + c.waitMs;
      holdAt(sh, c.at, c.autoAt);
    } else holdAt(sh, c.at, s.clock);
  }
  if (c.status === 'bekleniyor') {
    if (s.clock < (c.waitUntil ?? 0)) holdAt(sh, c.at, s.clock);
    else {
      holdAt(sh, c.at, c.waitUntil ?? s.clock);
      c.status = 'cozuldu';
    }
  }
}

function arrive(s: GameState, sh: Shipment, events: LogEntry[]): void {
  const r = ROUTE_BY_ID[sh.routeId];
  const prod = PRODUCTS[sh.productId];
  const country = routeCountry(r);
  s.stats.delivered += 1;
  let onTime = true;
  if (sh.deadline !== undefined) {
    onTime = sh.arriveAt <= sh.deadline;
    if (onTime) s.stats.onTime += 1;
    else {
      s.stats.late += 1;
      s.rep = Math.max(0, s.rep - 2);
    }
  }
  if (sh.vehicleId) {
    const v = s.fleet.find((x) => x.id === sh.vehicleId);
    if (v) v.busyUntil = Math.min(v.busyUntil, s.clock);
  }
  // Uzun yolda bozulan ürün (frigo araç yoksa)
  let spoil = 1;
  const frigo = sh.vehicleId && VEHICLE_BY_ID[s.fleet.find((v) => v.id === sh.vehicleId)?.modelId ?? '']?.frigo;
  const days = (sh.arriveAt - sh.departAt) / DAY;
  if (prod.shelfDays && !frigo && days > prod.shelfDays) spoil = Math.max(0.5, 1 - (days - prod.shelfDays) * 0.04);

  if (sh.direction === 'ihracat') {
    let income = sh.valueFx && sh.currency ? sh.valueFx * (sh.hedgeRate ?? s.fx[sh.currency]) : sh.value;
    income = round100(income * spoil);
    if (onTime && sh.bonus) income += sh.bonus;
    const profit = income - sh.cost;
    s.stats.exportTotal += income;
    s.stats.yearExport += income;
    s.stats.monthExport += income;
    s.yearExportByCountry[country] = (s.yearExportByCountry[country] ?? 0) + income;
    s.tradeCount[country] = (s.tradeCount[country] ?? 0) + 1;
    if (sh.payment === 'mal') {
      s.receivables.push({ id: id(s, 'a'), amount: income, dueAt: s.clock + MONTH_DAYS * DAY, country, text: `${prod.name} · ${CITIES[r.to].name}` });
      log(s, `${prod.name} ${CITIES[r.to].name} alıcısına teslim edildi. ${tl(income)} 30 gün içinde ödenecek.`, events);
    } else {
      if (s.keepFx && sh.currency && sh.valueFx) s.fxHold[sh.currency] += Math.round(income / s.fx[sh.currency]);
      else s.cash += income;
      log(s, `${prod.name} ${CITIES[r.to].name} alıcısına teslim edildi. Kâr ${signedTl(profit)}${onTime && sh.bonus ? ' (kontrat primi dahil)' : ''}`, events);
    }
    s.stats.profit += profit;
    s.xp += 10 + Math.max(0, profit) / 10_000;
    if (onTime) s.rep = Math.min(100, s.rep + 0.3);
  } else {
    const city = r.to;
    const depot = (s.depots[city] ??= { kind: 'ardiye', upgrades: [], items: [] });
    const duty = sh.duty ?? 0;
    const antrepo = depot.upgrades.includes('antrepo');
    if (duty && !antrepo) s.cash -= duty;
    depot.items.push({
      id: id(s, 'd'),
      productId: sh.productId,
      volume: sh.volume,
      cost: sh.cost,
      value: round100(sh.value * spoil),
      arrivedAt: s.clock,
      pi: s.priceIndex,
      dutyDue: antrepo && duty ? duty : undefined,
    });
    s.xp += 6;
    log(s, `${prod.name} ${CITIES[city].name} deposuna indi${duty && !antrepo ? ` · gümrük vergisi ${tl(duty)}` : ''}`, events);
  }
}

function stepShipments(s: GameState, events: LogEntry[]): void {
  const remaining: Shipment[] = [];
  for (const sh of s.shipments) {
    stepCustoms(s, sh, events);
    if (s.clock >= sh.arriveAt) arrive(s, sh, events);
    else remaining.push(sh);
  }
  s.shipments = remaining;
}

// ---------- dünya olayları ----------

const EVENT_TEXT: Record<EventKind, { warn: (t?: string) => string; start: (t?: string) => string; end: string }> = {
  suveys: { warn: () => 'Süveyş Kanalı’nda bir gemi karaya oturdu; kanal kapanabilir.', start: () => 'Süveyş kapandı: Uzak Doğu ve Körfez gemileri gecikiyor, navlun %50 arttı.', end: 'Süveyş yeniden açıldı.' },
  grev: { warn: (t) => `${CITIES[t!]?.name} limanında sendika grev kararı aldı.`, start: (t) => `${CITIES[t!]?.name} limanında grev başladı: yükler bekliyor.`, end: 'Liman grevi sona erdi.' },
  navlun: { warn: () => 'Konteyner arzı daraldı; deniz navlunu yükselebilir.', start: () => 'Navlun patlaması: deniz taşıması %60 pahalı.', end: 'Deniz navlunu normale döndü.' },
  kur: { warn: () => 'Merkez Bankası toplantısı öncesi kurda gerginlik.', start: () => 'Kur şoku: dolar ve euro bir günde %8 yükseldi.', end: 'Kurda dalgalanma yatıştı.' },
  firtina: { warn: () => 'Akdeniz’de fırtına uyarısı.', start: () => 'Fırtına: gemiler limanda bekliyor.', end: 'Fırtına dindi.' },
  kapikule: { warn: () => 'Kapıkule’de bayram öncesi yoğunluk bekleniyor.', start: () => 'Kapıkule’de 20 km tır kuyruğu.', end: 'Kapıkule kuyruğu eridi.' },
  habur: { warn: () => 'Habur’da yeni belge kontrolü geliyor.', start: () => 'Habur kapısında yoğunluk: tırlar 2 gün bekliyor.', end: 'Habur normale döndü.' },
  kota: { warn: (t) => `${PRODUCTS[t!]?.name} ihracatına kota konabilir.`, start: (t) => `${PRODUCTS[t!]?.name} ihracatında kota doldu: yeni sipariş alınamıyor.`, end: 'İhracat kotası kalktı.' },
  yaptirim: { warn: (t) => `${COUNTRIES[t!]?.name} için yaptırım konuşuluyor.`, start: (t) => `${COUNTRIES[t!]?.name}’ya ambargo: ticaret durdu.`, end: 'Ambargo kaldırıldı.' },
  yakit: { warn: () => 'Petrol fiyatları tırmanıyor.', start: () => 'Mazot zammı: tır taşıması %30 pahalı.', end: 'Mazot fiyatı geriledi.' },
};

function scheduleEvent(s: GameState): void {
  const kinds: EventKind[] = ['suveys', 'grev', 'navlun', 'kur', 'firtina', 'kapikule', 'habur', 'kota', 'yaptirim', 'yakit'];
  const kind = pick(s, kinds);
  if (s.events.some((e) => e.kind === kind && e.endAt > s.clock)) return;
  let target: string | undefined;
  if (kind === 'grev') target = pick(s, ['mersin', 'izmir', 'rotterdam', 'hamburg', 'shenzhen']);
  if (kind === 'kota') target = pick(s, ['findik', 'cimento', 'narenciye', 'aycicek']);
  if (kind === 'yaptirim') target = pick(s, ['ir', 'iq', 'ru']);
  const lead = Math.round(rand(s, 3, 6)) + (s.union ? 2 : 0);
  const startAt = s.clock + lead * DAY;
  s.events.push({ id: id(s, 'e'), kind, target, announceAt: s.clock, startAt, endAt: startAt + Math.round(rand(s, 4, 12)) * DAY, announced: false, started: false });
}

function stepEvents(s: GameState, events: LogEntry[]): void {
  if (chance(s, 0.06)) scheduleEvent(s);
  for (const e of s.events) {
    const t = EVENT_TEXT[e.kind];
    if (!e.announced && s.clock >= e.announceAt) {
      e.announced = true;
      news(s, t.warn(e.target), 'kotu');
    }
    if (!e.started && s.clock >= e.startAt) {
      e.started = true;
      news(s, t.start(e.target), 'kotu');
      log(s, t.start(e.target), events);
      if (e.kind === 'kur') {
        s.fx.usd *= 1.08;
        s.fx.eur *= 1.08;
      }
      if (e.kind === 'yakit') s.fuel *= 1.3;
      const delay = EVENT_DELAY[e.kind];
      if (delay) {
        for (const sh of s.shipments) {
          if (sh.delayedBy?.includes(e.id) || !routeHit(ROUTE_BY_ID[sh.routeId], e)) continue;
          sh.arriveAt += delay * DAY;
          (sh.delayedBy ??= []).push(e.id);
        }
      }
      if (e.kind === 'yaptirim') sanction(s, e.target!, events);
    }
    if (e.started && s.clock >= e.endAt && e.endAt > s.clock - DAY) {
      news(s, t.end, 'iyi');
      if (e.kind === 'yakit') s.fuel /= 1.3;
    }
  }
  s.events = s.events.filter((e) => e.endAt > s.clock - DAY);
}

/** Ambargo: yoldaki ihracat geri döner (hukuk departmanı varsa kurtarılır). */
function sanction(s: GameState, country: string, events: LogEntry[]): void {
  if (hasDept(s, 'hukuk')) {
    log(s, `Hukuk departmanı ${COUNTRIES[country].name} yüklerini ambargodan önce teslim ettirdi`, events);
    return;
  }
  const keep: Shipment[] = [];
  for (const sh of s.shipments) {
    const r = ROUTE_BY_ID[sh.routeId];
    if (sh.direction === 'ihracat' && routeCountry(r) === country) {
      const city = domesticEnd(r);
      const depot = (s.depots[city] ??= { kind: 'ardiye', upgrades: [], items: [] });
      depot.items.push({ id: id(s, 'd'), productId: sh.productId, volume: sh.volume, cost: sh.cost, value: round100(sh.cost * 0.95), arrivedAt: s.clock, pi: s.priceIndex });
      log(s, `Ambargo: ${PRODUCTS[sh.productId].name} geri döndü, ${CITIES[city].name} deposunda`, events);
    } else keep.push(sh);
  }
  s.shipments = keep;
}

// ---------- günlük ----------

function gauss(s: GameState): number {
  return (rand(s) + rand(s) + rand(s) - 1.5) * 1.41;
}

function stepMarkets(s: GameState): void {
  const infl = Math.max(0.008, 0.024 - Math.floor(dayOf(s.clock) / YEAR_DAYS) * 0.003);
  s.priceIndex *= 1 + infl / MONTH_DAYS;
  const drift = (infl - 0.004) / MONTH_DAYS;
  s.fx.usd *= 1 + drift + gauss(s) * 0.004;
  s.fx.eur = s.fx.eur * (1 + drift + gauss(s) * 0.004) * 0.98 + s.fx.usd * 1.163 * 0.02;
  s.fx.usdHist = [...s.fx.usdHist, Math.round(s.fx.usd * 100) / 100].slice(-60);
  s.fuel = clamp(s.fuel + (1 - s.fuel) * 0.05 + gauss(s) * 0.01, 0.8, 1.6);
  const month = Math.floor(yearDay(s.clock) / MONTH_DAYS) + 1;
  for (const c of COMMODITIES) {
    const m = s.commodities[c.id];
    const fair = c.start * s.priceIndex;
    const seasonal = (c.season as readonly number[]).includes(month) ? -0.004 : 0.001;
    m.price = Math.max(1, m.price * (1 + (fair - m.price) / fair * 0.03 + seasonal + gauss(s) * c.vol));
    m.hist = [...m.hist, Math.round(m.price)].slice(-60);
  }
}

function stepDepots(s: GameState, events: LogEntry[]): void {
  for (const [city, d] of Object.entries(s.depots)) {
    const cap = depotCapacity(s, city);
    let used = 0;
    let fee = 0;
    const keep = [];
    for (const it of d.items) {
      const teu = VOLUMES[it.volume]?.teu ?? 1;
      used += teu;
      const stored = (s.clock - it.arrivedAt) / DAY;
      if (used > cap && stored > ARDIYE.freeDays) {
        const extra = stored - ARDIYE.freeDays;
        fee += px(s, ARDIYE.perTeuDay) * teu * Math.pow(ARDIYE.growth, Math.min(20, extra));
      }
      const prod = PRODUCTS[it.productId];
      if (prod.shelfDays && stored > prod.shelfDays && !d.upgrades.includes('soguk')) it.value = round100(it.value * 0.96);
      // Satış departmanı küçük partileri bekletmez
      if (hasDept(s, 'satis') && stored > 3 && it.value * s.priceIndex / it.pi < px(s, 700_000)) {
        const v = round100((it.value * s.priceIndex) / it.pi * 0.95 - (it.dutyDue ?? 0));
        s.cash += v;
        s.stats.profit += v - it.cost;
        log(s, `Satış departmanı ${prod.name} partisini sattı: ${tl(v)}`, events);
        continue;
      }
      keep.push(it);
    }
    d.items = keep;
    if (fee > 0) s.cash -= round100(fee);
    if (d.items.length && chance(s, theftRisk(d, s.clock))) {
      const lost = pick(s, d.items);
      d.items = d.items.filter((x) => x !== lost);
      log(s, `${CITIES[city]?.name} deposunda kayıp: ${PRODUCTS[lost.productId].name} partisi bulunamadı`, events);
      news(s, `${CITIES[city]?.name} deposunda hırsızlık. Güvenlik sistemi riski azaltır.`, 'kotu');
    }
    if (d.kind === 'kira' && d.leaseUntil !== undefined && s.clock >= d.leaseUntil) {
      const up = rand(s, 1.2, 1.4);
      d.rent = round100((d.rent ?? 0) * up);
      d.leaseUntil = s.clock + 6 * MONTH_DAYS * DAY;
      log(s, `${CITIES[city]?.name} depo sözleşmesi 6 ay uzadı, kira %${Math.round((up - 1) * 100)} arttı`, events);
    }
  }
}

function stepMoney(s: GameState, events: LogEntry[]): void {
  const keep = [];
  for (const r of s.receivables) {
    if (s.clock < r.dueAt) {
      keep.push(r);
      continue;
    }
    if (chance(s, COUNTRIES[r.country].payRisk)) {
      log(s, `Alıcı ödemedi: ${r.text} (${tl(r.amount)} zarar)`, events);
      news(s, `${COUNTRIES[r.country].name}’daki alıcın ödeme yapmadı. Akreditif ya da faktoring riski kaldırır.`, 'kotu');
      s.stats.profit -= r.amount;
      s.rep = Math.max(0, s.rep - 1);
    } else {
      s.cash += r.amount;
      log(s, `Alacak tahsil edildi: ${r.text} ${tl(r.amount)}`, events);
    }
  }
  s.receivables = keep;
  const fw = [];
  for (const f of s.forwards) {
    if (s.clock < f.settleAt) {
      fw.push(f);
      continue;
    }
    const pnl = Math.round((s.commodities[f.commodity].price - f.price) * f.qty);
    s.cash += pnl;
    log(s, `Vadeli işlem kapandı: ${signedTl(pnl)}`, events);
  }
  s.forwards = fw;
  const back = s.containers.away.filter((c) => c.backAt <= s.clock);
  s.containers.away = s.containers.away.filter((c) => c.backAt > s.clock);
  for (const c of back) s.containers.owned += c.n;
}

function stepDecisions(s: GameState, events: LogEntry[]): void {
  for (const d of [...s.decisions]) if (s.clock >= d.autoAt) applyDecision(s, d.id, defaultChoice[d.kind], events);
  if (level(s) >= 2 && !s.decisions.some((d) => d.kind === 'kacak') && chance(s, 0.01)) {
    s.decisions.push({ id: id(s, 'k'), kind: 'kacak', createdAt: s.clock, autoAt: s.clock + 3 * DAY, amount: px(s, 400_000 * level(s)) });
  }
  for (const sh of s.shipments) {
    const mode = ROUTE_BY_ID[sh.routeId].mode;
    if ((mode === 'tir' || mode === 'gemi') && chance(s, 0.006)) {
      if (sh.insured) {
        log(s, `${PRODUCTS[sh.productId].name} taşıyan araç kaza yaptı; sigorta tamiri karşıladı`, events);
      } else if (!s.decisions.some((d) => d.shipmentId === sh.id)) {
        s.decisions.push({ id: id(s, 'k'), kind: 'kaza', createdAt: s.clock, autoAt: s.clock + 2 * DAY, amount: round100(sh.cost * 0.05), shipmentId: sh.id });
      }
    }
  }
}

export const defaultChoice: Record<string, string> = { kacak: 'red', vergi: 'bekle', zam: 'ver', kalite: 'denetim', kaza: 'bekle', distributor: 'kabul', yazilim: 'bekle' };

export function applyDecision(s: GameState, decisionId: string, choice: string, events?: LogEntry[]): boolean {
  const d = s.decisions.find((x) => x.id === decisionId);
  if (!d) return false;
  const amount = d.amount ?? 0;
  const sh = d.shipmentId ? s.shipments.find((x) => x.id === d.shipmentId) : undefined;
  switch (d.kind) {
    case 'kacak':
      if (choice === 'kabul') {
        s.cash += amount;
        if (chance(s, 0.35)) {
          s.cash -= amount * 3;
          s.rep = Math.max(0, s.rep - 25);
          s.licenseUntil = s.clock + 10 * DAY;
          s.offers = [];
          log(s, `Kaçak yük yakalandı: ${tl(amount * 3)} ceza, lisans 10 gün askıda`, events);
          news(s, 'Bir dış ticaret firması kaçakçılıktan ceza aldı. İtibarı yerle bir oldu.', 'kotu');
        } else log(s, `Kaçak yük teslim edildi: ${tl(amount)}. Kimse fark etmedi… şimdilik.`, events);
      } else {
        s.rep = Math.min(100, s.rep + 2);
        log(s, 'Kaçak yük teklifini reddettin. İtibar +2', events);
      }
      break;
    case 'vergi':
      if (choice === 'musavir') {
        s.cash -= amount;
        log(s, `Vergi denetimi: mali müşavir hazırlandı, sorun çıkmadı (${tl(amount)})`, events);
      } else if (chance(s, 0.6)) {
        const fine = Math.max(px(s, 100_000), round100(Math.max(0, s.stats.profit) * 0.04));
        s.cash -= fine;
        log(s, `Vergi denetimi: eksik bulundu, ceza ${tl(fine)}`, events);
      } else log(s, 'Vergi denetimi temiz çıktı', events);
      break;
    case 'zam':
      if (choice === 'ver') {
        s.staff.raiseMul *= 1.25;
        s.staff.morale = Math.min(100, s.staff.morale + 20);
        log(s, 'Asgari ücret zammı: personel maaşları %25 arttı, memnuniyet yükseldi', events);
      } else {
        s.staff.morale = Math.max(0, s.staff.morale - 25);
        log(s, 'Zam verilmedi: personel memnuniyeti düştü', events);
      }
      break;
    case 'kalite':
      if (choice === 'denetim') {
        s.cash -= amount;
        log(s, `Kalite kontrol firması yükü yüklemeden önce denetledi (${tl(amount)})`, events);
      } else if (sh && chance(s, 0.4)) {
        sh.value = round100(sh.value * 0.7);
        log(s, `Tedarikçi eksik ve kusurlu mal yolladı: ${PRODUCTS[sh.productId].name} değeri %30 düştü`, events);
      }
      break;
    case 'kaza':
      if (sh && choice === 'tamir') {
        s.cash -= amount;
        log(s, `Kaza: anında tamir ettirdin (${tl(amount)})`, events);
      } else if (sh) {
        sh.arriveAt += 3 * DAY;
        log(s, 'Kaza: araç serviste, sevkiyat 3 gün gecikecek', events);
      }
      break;
    case 'distributor': {
      const b = BRANCHES.find((x) => x.country === d.country);
      if (b && choice === 'kabul' && s.branches[b.id]) {
        s.branches[b.id].distributorUntil = s.clock + 6 * MONTH_DAYS * DAY;
        log(s, `${b.name}: 6 aylık distribütörlük kontratı imzalandı`, events);
      }
      break;
    }
    case 'yazilim':
      if (d.city) resolveCrash(s, d.city, choice, d, events);
      break;
  }
  s.decisions = s.decisions.filter((x) => x.id !== decisionId);
  return true;
}

function stepRivals(s: GameState): void {
  for (const r of s.rivals) {
    const v = r.power * s.priceIndex * rand(s, 0.4, 1.6);
    r.month += v;
    r.year += v;
    r.power *= 1.002;
  }
}

function monthEnd(s: GameState, events: LogEntry[]): void {
  const rows = monthlyCosts(s);
  const total = rows.reduce((a, r) => a + r.amount, 0);
  s.cash -= total;
  for (const loan of s.bank.loans) {
    const interest = loan.principal * loan.rate;
    loan.principal = Math.max(0, loan.principal - (loan.payment - interest));
    loan.monthsLeft -= 1;
  }
  s.bank.loans = s.bank.loans.filter((l) => l.monthsLeft > 0 && l.principal > 1);
  s.bank.deposit = Math.round(s.bank.deposit);
  log(s, `Ay sonu: giderler ve gelirler ${signedTl(-total)}`, events);
  if (s.cash < 0) {
    const interest = round100(-s.cash * 0.06);
    s.cash -= interest;
    s.bank.score = Math.max(300, s.bank.score - 60);
    s.bank.missed += 1;
    log(s, `Hesap ekside: KMH faizi ${tl(interest)}, kredi notu düştü`, events);
    news(s, 'Kasan ekside. Krediyle ya da stok satarak nakit bul.', 'kotu');
  } else {
    s.bank.score = Math.min(1900, s.bank.score + 8);
  }
  // Vergi denetimi
  if (s.stats.profit > 0 && chance(s, hasDept(s, 'finans') ? 0.012 : 0.06)) {
    s.decisions.push({ id: id(s, 'k'), kind: 'vergi', createdAt: s.clock, autoAt: s.clock + 4 * DAY, amount: Math.max(px(s, 40_000), round100(s.stats.profit * 0.01)) });
    news(s, 'Vergi müfettişleri firmana geliyor.', 'kotu');
  }
  // Lig: aylık sıralama
  const table = [...s.rivals.map((r) => r.month), s.stats.monthExport].sort((a, b) => b - a);
  const rank = table.indexOf(s.stats.monthExport) + 1;
  if (s.stats.monthExport > 0) {
    log(s, `Ay sonu lig sıralaman: ${rank}. sıra`, events);
    if (rank <= 3) {
      s.rep = Math.min(100, s.rep + (4 - rank));
      s.muhur += [0, 8, 5, 3][rank];
      const m = Math.floor(dayOf(s.clock) / MONTH_DAYS);
      s.awards.push(`${MONTH_NAMES[(m - 1 + 12) % 12]} · ${Math.ceil(m / 12)}. yıl: ligde ${rank}.`);
    }
    if (rank <= 10 && !s.fleet.some((v) => v.modelId === 'skandar') && s.awards.filter((a) => a.includes('ligde')).length >= 3) {
      s.fleet.push({ id: id(s, 'v'), modelId: 'skandar', condition: 100, busyUntil: 0, trips: 0 });
      news(s, 'Lig ödülü: Skandar R 770 V8 Altın Seri filona katıldı!', 'iyi');
    }
  }
  for (const r of s.rivals) r.month = 0;
  s.stats.monthExport = 0;
  // Memnuniyet
  if (s.staff.morale < 20 && s.departments.length && chance(s, 0.5)) {
    const quit = pick(s, s.departments);
    s.departments = s.departments.filter((x) => x !== quit);
    log(s, `${DEPARTMENTS.find((x) => x.id === quit)?.name} ekibi rakibe geçti. Memnuniyeti yükselt.`, events);
  }
}

function yearEnd(s: GameState, events: LogEntry[]): void {
  const prov = s.profile.province;
  const local = s.rivals.filter((r) => r.province === prov).map((r) => r.year);
  const all = s.rivals.map((r) => r.year);
  if (s.stats.yearExport > Math.max(0, ...all)) {
    s.cash += px(s, 5_000_000);
    s.rep = Math.min(100, s.rep + 12);
    s.awards.push(`${Math.floor(dayOf(s.clock) / YEAR_DAYS)}. yıl Türkiye ihracat şampiyonu`);
    news(s, `${s.profile.firm} yılın Türkiye ihracat şampiyonu seçildi!`, 'iyi');
  } else if (s.stats.yearExport > Math.max(0, ...local)) {
    s.cash += px(s, 1_000_000);
    s.rep = Math.min(100, s.rep + 5);
    s.awards.push(`${Math.floor(dayOf(s.clock) / YEAR_DAYS)}. yıl il ihracat şampiyonu`);
    news(s, `${s.profile.firm} ilinin ihracat şampiyonu oldu.`, 'iyi');
  }
  for (const r of s.rivals) r.year = 0;
  s.stats.yearExport = 0;
  s.yearExportByCountry = {};
  if (s.union) {
    s.cash -= px(s, 60_000);
    log(s, 'İhracatçılar Birliği yıllık aidatı ödendi', events);
  }
  if (s.departments.length || s.office.tier >= 2) {
    s.decisions.push({ id: id(s, 'k'), kind: 'zam', createdAt: s.clock, autoAt: s.clock + 3 * DAY });
  }
}

function daily(s: GameState, events: LogEntry[]): void {
  s.day += 1;
  stepMarkets(s);
  stepEvents(s, events);
  stepDepots(s, events);
  stepDepotOps(s, events);
  stepMoney(s, events);
  stepDecisions(s, events);
  stepRivals(s);
  s.staff.morale = clamp(s.staff.morale - (hasDept(s, 'ik') ? 0.05 : 0.12) + (s.staff.trainedUntil > s.clock ? 0.15 : 0), 0, 100);
  const yd = yearDay(s.clock);
  for (const f of FAIRS) if (yd === f.day - 5) news(s, `${f.name} 5 gün sonra başlıyor. Katılırsan özel teklifler ve şube indirimi.`, 'iyi');
  for (const c of Object.values(COUNTRIES)) if (c.holiday && yd === c.holiday.from) news(s, `${c.name}: ${c.holiday.name} başladı, bu ülkeyle ticaret yavaşladı.`);
  if (s.day % MONTH_DAYS === 0) monthEnd(s, events);
  if (s.day % YEAR_DAYS === 0) yearEnd(s, events);
  for (const t of checkQuests(s)) {
    log(s, `Görev tamamlandı: ${t}`, events);
    news(s, `Görev tamamlandı: ${t}`, 'iyi');
  }
  progressRewards(s, events);
}

/**
 * Oyun saatini dtMs kadar ilerletir. Büyük dt (çevrimdışı dönüş) gün gün işlenir.
 */
export function advance(state: GameState, dtMs: number): { state: GameState; events: LogEntry[] } {
  if (dtMs <= 0 || !state.profile.started) return { state, events: [] };
  const s = clone(state);
  const events: LogEntry[] = [];
  const target = s.clock + dtMs;
  while (s.clock < target) {
    const next = Math.min(target, s.nextDayAt);
    s.clock = next;
    stepShipments(s, events);
    if (s.clock >= s.nextDayAt) {
      daily(s, events);
      s.nextDayAt += DAY;
    }
  }
  refreshOffers(s);
  return { state: s, events };
}

