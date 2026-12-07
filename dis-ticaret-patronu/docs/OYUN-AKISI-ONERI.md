# Oyun akışı önerisi: büyüme, tempo ve Mühür

Tarih: 2026-12-06 · Kaynak: oyun sahibinin oyun testi geri bildirimi ve mevcut motorun (`src/game/`) incelenmesi.
Bu belge karar değil, öneridir. Kabul edilen maddeler `docs/KARARLAR.md`'ye taşınır.

Hesaplarda kullanılan motor değerleri: 1 oyun günü = gerçek 2 dakika (`sim/core.ts DAY`), teklif ömrü 15 gün,
teklif yenileme 2 günde bir, başlangıç sermayesi 600.000 ₺ × (1 + il desteği), ilk ofiste 2 sefer yuvası,
seviye eşikleri `LEVELS = [0, 120, 400, 900, 1.900, 3.800, 7.500, 14.000, 26.000, 50.000]`,
ihracat başına XP = 10 + kâr/20.000, ithalat başına 6 XP. 4. seviyeye kadar yalnız en küçük hacim (parsiyel, 20').

---

## 1. Teşhis: yeni bir oyuncu bugün ne yaşıyor?

Örnek: Kayseri'den başlayan oyuncu (oyun sahibinin "hep mobilya" şikâyeti buradan). Kayseri'nin yalnız iki rotası var
(`kayseri-erbil` 3 gün, `kayseri-baku` 4 gün) ve ikisi de yalnız **mobilya** taşıyor (`data/routes.ts`).
İl seçimine göre deneyim çok farklı: İstanbul'da 6 rota ve 1 günlük uçak seferi var; Kayseri, Van, Şırnak, Edirne,
Denizli, Trabzon'da 2 rota ve 1–3 ürün var.

Tipik bir Kayseri ihracatı (parsiyel mobilya → Erbil): mal ~144.500 ₺, navlun ~14.000 ₺, belge+banka+sigorta ~15.000 ₺,
aracı komisyonu %10. **Kâr ≈ 30.000 ₺, süre 3 gün = 6 gerçek dakika, ~11,5 XP.** İki yuvayla saatte ~20 sefer:
**~600.000 ₺ ve ~230 XP/saat.**

### İlk 5 dakika
- İyi: il seçimi, harita, ilk sipariş, kamyonun yola çıkması. Teklif ekranındaki kâr hesabı anlaşılır.
- Sorun: 2 sipariş verdikten sonra **yuva dolu; 6 dakika yapacak iş yok**. 4× hız düğmesi tek çare.
- Sorun: 8 sekme (Banka, Borsa, Filo, Ofis…) ilk dakikadan açık ama hepsi ya boş ya kilitli. Oyuncu "neye bakmalıyım" diye kalıyor.
- Sorun: "Sıradaki hedef" yok. Görevler Patron sekmesinin içinde; seviye çubuğu var ama seviyenin ne açtığı görünmüyor.
- Başlık ekranı yok: uygulama doğrudan haritaya ya da il seçimine düşüyor, "oyun" hissi zayıf.

### İlk 30 dakika
- ~10 teslimatla "İlk teslimat", "İlk ihracat", "Beş kontrat" görevleri biter: +400.000 ₺. Kasa ~1,3–1,5 milyon ₺.
- 2. seviye ~30. dakikada gelir ve **hiçbir şey açmaz** (ilk araç 3,4 milyon ₺ ister; parsiyel sınırı sürer).
- Paranın gideceği yer yok: tek anlamlı harcama gümrük müşaviri (350.000 ₺). Depo kiralama görevi aslında bedava para
  (aylık 85.000 ₺ kira, ödül 150.000 ₺).
- Kararlar önemsiz: varsayılan seçenekler (belge var, akreditif, sigorta) neredeyse her zaman en iyisi. Gerçek beceri
  yalnız pazarlık masasında. Aynı rota + aynı ürün tekrarı → "hep mobilya".
- Haber bandı 22 piksellik tek satır, 6 saniyede bir değişiyor; kriz haberini kaçırmak kolay ve haberle oyuncunun
  yapacağı bir şey arasında bağ kurulmuyor.

### İlk 3 saat
- 3. seviye ~1 saat 45 dakikada; Plaza ofisi (2,5 milyon ₺, itibar 10) ~2–3. saatte. **İlk gerçek "büyüdüm" anı 2–3 saat sonra**:
  mobil için çok geç (hedef: ilk 10–15 dakika).
- 4. seviye (Komple tır, 40' konteyner, ilk şube) ~4. saatte. Bu, bugünkü oyunun en büyük duvarı.
- Ofis görünümü 3. kademeye kadar değişmiyor; dekor yalnız 3. kademede açılıyor (`buyDecor`: `tier < 3` → hata).
  Bu yüzden ofis "salaş ve sıradan" hissettiriyor.

### 7. gün
- Çevrimdışı ilerleme 2 saatle sınırlı ama **yalnız yoldaki seferleri** bitiriyor. Oyuncu dönünce 2 teslimat ve
  boş yuvalar görüyor: gelmenin ödülü küçük.
- Orta oyun içeriği (şube, departman, fuar, filo, banka, borsa) zengin ama hepsi aynı anda ve sırasız. Bir hedef zinciri yok.
- Enflasyon (ayda %2,4) ve aylık giderler uzun vadede baskı yaratıyor ama oyuncu bunu "bakım masrafı" diye hissetmiyor:
  ay sonu tek satır kayıt.
- Rakipler yalnız bir sayı (`Rival.power`); kimse senin müşterini çalmıyor, lig dışında görünmüyorlar.

**Özet:** Saat (2 dk/gün) doğru; yavaş olan **ilerleme** ve **karar yoğunluğu**. Erken oyunda yuva, hacim ve ürün
çeşidi kısıtlı; harcanacak yer yok; hedef görünmüyor; çevrimdışı dönüş ödülsüz.

---

## 2. Hedef akış

### 2.1 Unvan merdiveni (seviyenin üstüne "firma unvanı")
Seviye (XP) kalır; üstüne oyuncunun gördüğü **unvan** gelir. Unvan net değer (nakit + varlık + stok − kredi) ve itibar
ister. Her unvan büyük bir "terfi" ekranı, ofis görünümü değişimi ve Mühür ödülü getirir.

| Unvan | Seviye | Net değer | İtibar | Açılanlar | Hedef süre |
|---|---|---|---|---|---|
| 1. Esnaf | 1 | — | — | 3 yuva, komisyoncu teklifleri; 2. seviyede komple tır/40' | 0 |
| 2. Tüccar | 3 | 2 milyon ₺ | 10 | İlk araç, kendi depo, Plaza ofisi, günlük görevler, uçak kargo | 20–30 dk |
| 3. İhracatçı | 5 | 15 milyon ₺ | 25 | 2. şehir ofisi, departmanlar, fuar, **çerçeve anlaşmalar** | 1,5–2,5 saat |
| 4. Dış Ticaret Şirketi | 7 | 100 milyon ₺ | 45 | Yurt dışı şube, **devlet ihaleleri**, müdürler, uçak | 2.–3. gün |
| 5. Grup | 8 | 500 milyon ₺ | 60 | Gemi, büyük depo, rakip satın alma, sigorta poliçeleri | 5.–7. gün |
| 6. Holding | 10 | 2 milyar ₺ | 75 | Yan şirket (fabrika), liman terminali, yıllık şampiyonluk | 3.–4. hafta |

Önerilen yeni seviye eşikleri (erken seviyeleri sıkıştırır, geç seviyeleri korur):
`LEVELS = [0, 60, 200, 450, 1.000, 2.200, 4.800, 10.000, 20.000, 40.000]`.
XP: ihracat = 10 + kâr/10.000 (tavan 60); ithalat = 8; zamanında kontrat +5; görev ve günlük görev XP verir.
Bu değerlerle Kayseri oyuncusu (3 yuva, 2. seviyeden komple tır): 2. seviye ~8 dk, 3. seviye ~25 dk, 4. seviye ~55 dk, 5. seviye ~2 saat.

### 2.2 Tempo ayarları (motorla uyumlu somut sayılar)
| Ayar | Bugün | Öneri | Dosya |
|---|---|---|---|
| Oyun günü | 2 dk | **2 dk kalsın** (sahibin önceki "çok hızlı" şikâyeti saatle ilgiliydi) | `sim/core.ts` |
| 1. kademe yuva | 2 | 3 (Plaza 5, Levent 8, Operasyon 12) | `data/company.ts OFFICE_TIERS` |
| Büyük hacim | 4. seviye | 2. seviye (Tüccar'dan önceki ilk ödül) | `sim/offers.ts makeOffer` |
| Teklif sayısı | 7 (İstanbul 14) | 9 + yerel; az rotalı illerde komisyoncu teklifleri ile en az 6 farklı ürün | `refreshOffers` |
| Tır seferi | 1–5 gün (2–10 dk) | aynı | `data/routes.ts` |
| Gemi seferi | 3–32 gün (6–64 dk) | aynı; uzun seferlerde kalkışta "yolda" ara olayı | — |
| Uçak | 1 gün (2 dk) | aynı; Tüccar'dan sonra her ile açık (en yakın havalimanından) | — |
| Dekor | 3. kademe | 1. kademeden (ucuz dekor seti) | `actions.ts buyDecor` |
| Çevrimdışı | 2 saat, yalnız yoldaki seferler | 2 saat kalsın; çerçeve anlaşmalar ve müdürler çevrimdışında da sefer başlatsın | `sim/time.ts advance` |

### 2.3 Oturum hissi
**5 dakikalık oturum (otobüste):** Aç → "Sabah gazetesi" (çevrimdışı özet) + günlük giriş ödülü → biten seferlerin
parası → 3 yeni sipariş (tek dokunuşla "aynısını tekrarla") → 1 günlük görev ilerler → kapat. Her açılışta en az bir
"para geldi / bir şey açıldı" anı.

**30 dakikalık oturum (akşam):** Bir unvan hedefine doğru 2–3 orta karar (araç mı, depo mu, şehir ofisi mi?),
1 pazarlık, 1 kriz (haber → karar → sonuç), 1 ihale ya da anlaşma teklifi, ay sonu bilançosu (giderler, vergi, lig sırası).
30 dakikada oyun ~15 gün ilerler: ortalama 1 dünya olayı, 1 ay sonu, 5–8 teslimat dalgası.

### 2.4 "Sıradaki hedef" kartı
Haritanın sağ üstünde sabit kart: "Tüccar olmak için: net değer 1,4 / 2 milyon ₺ · itibar 8 / 10". Dokununca ne yapılması
gerektiği (örnek: "Zamanında teslim itibar verir"). `sim/select.ts`'e `nextGoal(s)` seçicisi.

---

## 3. Özellik önerileri (eğlence etkisi ÷ geliştirme maliyeti sırasıyla)

Maliyet: S = 1–3 gün, M = 1 hafta, L = 2+ hafta. "Sonra" = sunucu ister.

1. **Komisyoncu teklifleri (il çeşitliliği) · S.** Az rotalı illerde, en yakın liman/kapıdan çıkan rotalar
   "yurt içi nakliye" ekiyle (+1–2 gün, +%8 maliyet) teklif olarak gelir. Kayseri oyuncusu Mersin'den narenciye,
   Ankara'dan uçak kargo görür. *Neden eğlenceli:* ilk saatte çeşit ve seçim. *Bağlantı:* `availableRoutes` +
   `Province`'a `hubs: string[]`; `Offer`'a `inland?: { from, days, fee }`; `quote()` ek gün/ücret.
2. **Unvan merdiveni + Sıradaki hedef kartı + terfi ekranı · S.** Bölüm 2.1. *Bağlantı:* `data/company.ts`'e `TITLES`,
   `select.ts`'e `netWorth()`, `title()`, `nextGoal()`; `GameState.title` (terfi anını yakalamak için).
3. **Sevkiyat hızlandırma · S.** İki yol: (a) **Mühürle anında** (bölüm 4 formülü); (b) **TL ile ekspres**: kalan
   sürenin yarısını kısaltır, ücret = kalan gün × günlük navlun × TEU × 2,5. *Neden:* beklemeyi seçime çevirir.
   *Bağlantı:* `actions.ts speedUp(shipmentId, 'muhur' | 'tl')`; `holdAt` mantığıyla `arriveAt` güncellenir, gümrük
   olayı varsa önce o çözülür.
4. **Manşet haberi · S.** Oyuncuyu etkileyen olay başladığında ekranın ortasında 3 saniyelik gazete manşeti
   ("SÜVEYŞ KAPANDI — 2 gemin gecikecek") ve eylem düğmesi ("Rotaları gör", "Kuru sabitle"). Haber bandı 32 px, renkli,
   dokununca son 30 haber. *Bağlantı:* `News`'e `headline?: boolean`, `action?: string`; `stepEvents` işaretler;
   `ui/NewsTicker.tsx` + yeni `ui/Headline.tsx`.
5. **Başlık ekranı · S.** Logo, gece limanı görseli, "Devam et / Yeni firma / Ayarlar", firma adı + unvan + net değer,
   günlük ödül rozeti. *Bağlantı:* `src/app/index` öncesi yeni `src/app/giris.tsx`; oyun mantığı değişmez.
6. **Günlük görevler + giriş serisi · M.** Her gün 3 görev ("2 ihracat yap", "Pazarlıkta %5 kazan", "Irak'a teslim et"),
   üçü bitince sandık. 7 günlük giriş serisi. Gün gerçek takvim günüdür (oyun saatinden bağımsız; tek istisna, cihaz
   saatine bağlı). *Bağlantı:* `sim/quests.ts` yanına `sim/daily.ts`; `GameState.daily: { date, tasks[], streak, claimed }`;
   ilerleme `stats` farkından hesaplanır.
7. **Çerçeve ticari anlaşmalar (uzun vadeli kontrat) · M.** Alıcı teklif eder: "60 gün boyunca her 10 günde 1 parti
   fındık, sabit dolar fiyatı, toplam 6 sefer". Kabul edilirse sefer zamanı gelince sipariş kendiliğinden verilir
   (nakit yetiyorsa), çevrimdışında da. Kaçırılan parti ceza + itibar −3; tamamlanan anlaşma itibar +5 ve yenileme
   teklifi. *Neden:* planlama, kur riski (sabit fiyat + enflasyon), çevrimdışı gelir. *Bağlantı:* `GameState.agreements[]`;
   `time.ts daily()` içinde `stepAgreements`; mevcut `buyOffer` yeniden kullanılır; `Offer.tag` 'kontrat' ile uyumlu.
8. **Devlet ihaleleri · M.** Ankara'daki ofis ve Hukuk departmanıyla açılan mevcut `tender` ürünleri, gerçek bir ihale
   masasına dönüşür: ilan (5 gün) → teminat mektubu (bedelin %3'ü, banka limitinden) → kapalı zarf teklif → 3 rakip
   firma ile karşılaştırma → kazanırsan 3–5 seferlik devlet işi (Irak'a çimento, Azerbaycan'a savunma parçası,
   BM için gıda yardımı). Geç teslimde teminat yanar. *Neden:* büyük para, gerilim, rakiplerle doğrudan rekabet.
   *Bağlantı:* `GameState.tenders[]`; teklif fiyatına göre kazanma `rng` + itibar + `Rival.power`; ödül anlaşma
   (madde 7) olarak çalışır.
9. **Bakım ve amortisman · S/M.** Araç durumu zaten var (`Vehicle.condition`); 40'ın altında arıza olayı, 15'in
   altında sefere çıkamaz. Ofis ve depoya da "yıpranma" (yılda %10 değer kaybı, `assetsValue`'da); yıllık bakım
   yapılmazsa itibar ve hırsızlık riski etkilenir. Ay sonu ekranında "Bakım masrafları" ayrı kalem.
   *Bağlantı:* `select.ts monthlyCosts`, `assetsValue`; `time.ts stepDecisions`'a 'ariza' kararı.
10. **Vergiler · S.** Yıl sonunda kurumlar vergisi %25 (ihracat kazancına %5 indirim), aylık KDV yerine ihracatta
    KDV iadesi (30 gün sonra gelen alacak). Yatırım indirimi: yıl içinde alınan araç/depo bedelinin %30'u vergiden düşer.
    *Neden:* yıl sonuna doğru "vergiden önce yatırım yap" kararı. *Bağlantı:* `yearEnd`; `receivables` yeniden kullanılır.
11. **Olay zincirleri · M.** 2–4 adımlı küçük hikâyeler: "Erbil'li alıcı ödemeyi geciktiriyor → avukat mı, indirim mi
    → 30 gün sonra yeni sipariş ya da kara liste"; "kaçak yük reddi → müfettiş takdiri → devlet ihalesine davet".
    *Bağlantı:* `Decision`'a `chain?: { id, step }`; `applyDecision` sonraki adımı planlar; zincirler `data/chains.ts`'te veri.
12. **Rakip firmalarla rekabet · M.** 12 yapay firmadan 3'ü "baş rakip" olur: senin rotana fiyat kırar (teklif marjı
    −%5), iyi teklifleri kapar (teklif "rakip aldı" diye düşer), ihalede karşına çıkar. Rakibin zayıf anında hisselerini
    alabilirsin (Grup unvanı). *Bağlantı:* `Rival`'a `route?`, `aggression`; `refreshOffers` ve ihale hesabı.
13. **Sigorta poliçeleri · S.** Sefer başı kargo sigortasına ek olarak yıllık poliçeler: filo kasko (kaza kararı çıkmaz),
    alacak sigortası (Türk Eximbank benzeri; mal mukabilinde ödememe riskini %90 karşılar, prim %1,2), kur koruması
    paketi. *Bağlantı:* `GameState.policies`; `stepMoney`, `stepDecisions`.
14. **Ofis sahnesi ve dekor · M (çizim ağırlıklı).** Her kademe için ayrı çizilmiş oda (han odası: çaycı, eski telefon,
    dosya dolabı, duvarda harita; plaza; Levent manzarası; operasyon merkezi ekranları). Dekor 1. kademeden: Türk
    bayrağı, semaver, kadife sandalye, eski gemi fotoğrafları. Bir kısmı Mühürle (yalnız görünüm), bir kısmı TL ile
    (itibar etkili). *Bağlantı:* `data/company.ts DECOR`'a `tier`, `slot`, `price: { tl?, muhur? }`; `ui/ofis/Merkez.tsx`.
15. **Sezonluk etkinlikler · M.** 3–4 haftalık dönemler: Fındık Hasadı (Ağustos), Ramazan Körfez Talebi, Kanton Fuarı
    Haftası, Yılbaşı Avrupa Sezonu. Etkinlik görevleri, özel teklifler, sınırlı dekor. Takvim zaten var
    (`Product.season`, `FAIRS`, ülke tatilleri); etkinlik verisi `data/seasons.ts`.
16. **Müdürler (otomasyon) · M/L.** Yol haritasında. Rota müdürü bir rotada "kâr ≥ X ise otomatik al" kuralı işletir;
    maaşlı, memnuniyete bağlı. Anlaşmalarla birlikte çevrimdışı oyunun ana kaynağı.
17. **Yan şirketler (Holding) · L, sonra.** Fabrika ya da tarla satın al (fındık bahçesi, mobilya atölyesi): o üründe
    alış −%20, ama bakım ve işçi gideri. Liman terminali: diğer firmalardan ardiye geliri.
18. **Gerçek lig, dernekler, ortak ihaleler · L, sonra (sunucu).**

Önerilmeyenler: enerji/bekleme sayacı (zaten saatle sınırlı), Mühürle doğrudan nakit satışı (bölüm 4), ödüllü reklam
zorunluluğu.

---

## 4. Mühür ekonomisi

**Mühür** firmanın resmî mührü: oyun içinde kazanılan ve gerçek parayla da alınabilen premium birim.
`GameState.muhur: number` + `muhurLog` (son 50 hareket). Satın alma altyapısı kurulur ama KARARLAR gereği ilk mağaza
sürümünde kapalı başlar; kazanma ve harcama ilk sürümde açık olabilir.

### 4.1 Kazanma (ücretsiz oyuncu, günde ~1 saat oynayan)
| Kaynak | Miktar | Günlük ort. |
|---|---|---|
| Giriş serisi (7 gün) | 2, 2, 3, 3, 4, 4, 12 (haftada 30) | ~4 |
| Günlük görevler | görev başı 2, üçü bitince sandık +4 | 10 |
| Seviye atlama | 5 × yeni seviye (2→10; toplam 270) | erken günlerde ~15 |
| Unvan terfisi | 20 / 30 / 50 / 80 / 120 | — |
| Kariyer görevleri (`QUESTS`) | 5–20 (mevcut ödüllere ek) | — |
| Aylık lig | 1.: 15, 2.: 10, 3.: 6, ilk 10: 2 | ~2 |
| Yıllık şampiyonluk | il 25, Türkiye 60 | — |
| Etkinlik görevleri | etkinlik başına 40–60 | — |
**İlk hafta toplam ≈ 200–250 Mühür; sonrası haftada ≈ 100–120.**

### 4.2 Harcama
| Kalem | Mühür fiyatı | TL alternatifi |
|---|---|---|
| Sevkiyatı anında bitir | `max(1, tavan(kalanDk^0,8 / 2))` → 2 dk: 1 · 10 dk: 4 · 30 dk: 8 · 1 saat: 14 · 2 saat: 23 | Ekspres: yalnız yarısını kısaltır, kalan gün × günlük navlun × TEU × 2,5 |
| Gümrüğü anında çöz | 3 + bekleme günü başına 1 | Mevcut "öde" seçeneği (ceza ücreti) |
| Teklifleri yenile (2 günü beklemeden) | 3 (günde 3 kez) | Kalan süre × 1,5 kat ücretli "komisyoncu" (`px(60.000)`) |
| Ek sefer yuvası (kalıcı, en fazla +3) | 60 / 90 / 120 | `mühürTL × fiyat × 2` |
| Ek depo bölmesi (+10 TEU) | 40 | Mevcut raf yükseltmesi |
| Pazarlıkta +1 çay | 2 | — |
| Kozmetik dekor, firma rengi, tır boyası | 20–150 | Yok (yalnız görünüm) |
| Müdür işe alım süresini atla | 10 | Bekle |

**TL karşılığı:** her Mühür kalemi için TL fiyatı `mühürTL(s) × mühür × 2` olur; `mühürTL(s) = px(s, 20.000 × 1,55^(seviye−1))`
(1. seviye 20.000 ₺, 5. seviye ~115.000 ₺, 10. seviye ~1,1 milyon ₺). Bu, oyuncunun saatlik kârına göre Mühür'ü ~2 kat
"pahalı" yapar (hedef aralık 1,5–2,5×). Kozmetik ürünlerin TL karşılığı yoktur; güç veren her şeyin TL yolu vardır.

### 4.3 Gerçek para (sonra açılır)
Öneri paketleri: 80 Mühür · 49,99 ₺ · 450 (+%12) · 249,99 ₺ · 1.000 (+%25) · 499,99 ₺. "Patron Kartı" aylık abonelik:
her gün 10 Mühür + çevrimdışı sınırı 2 → 4 saat. İlk alımda bir kez "Kurucu paketi" (dekor + 150 Mühür).

### 4.4 Adalet kuralları
1. Mühürle alınabilen her **güç** (yuva, hız, yenileme) TL ile de alınabilir; yalnız kozmetik Mühüre özeldir.
2. Mühürle nakit, itibar, XP, seviye ya da lig puanı **alınmaz**. Lig ve şampiyonluk satın alınamaz.
3. Hızlandırma, zamanında teslim primini ve kontrat süresini etkiler ama **lig ihracatını** artırmaz (sefer başına aynı gelir).
4. Ücretsiz oyuncu 4 haftada tüm unvanlara ulaşabilmeli (test edilir: otomatik simülasyon, Mühür harcamadan).
5. Her Mühür harcaması onay ister ve geri alınabilir değildir; "Mühür geçmişi" Patron sekmesinde görünür.
6. Çocuklar için: satın alma ekranında ebeveyn kilidi, mağaza fiyatları TL ile açık yazılır.

---

## 5. Uygulama planı

### 1. sprint (şimdi, ~1–1,5 hafta): "İlk 30 dakika"
1. Tempo sayıları: yeni `LEVELS`, XP formülü, 1. kademe 3 yuva, büyük hacim 2. seviyede (`data/company.ts`, `sim/offers.ts`, `sim/time.ts arrive`). Test: Kayseri başlangıcıyla 30 dk içinde 3. seviye (simülasyon testi `__tests__/tempo.test.ts`).
2. Komisyoncu teklifleri: her ilde en az 6 ürün (madde 1).
3. Unvan merdiveni + Sıradaki hedef kartı + terfi ekranı (madde 2).
4. Başlık ekranı (madde 5) ve manşet haberi + büyük haber bandı (madde 4).
5. Mühür iskeleti: `GameState.muhur`, kazanma (seviye, görev, unvan), harcama: sevkiyat hızlandırma (Mühür ve TL ekspres), teklif yenileme. Kayıt sürümü 2 → 3, `store/game.ts`'te göç.
6. 1. kademeden ucuz dekor seti (3–4 parça) ve han odası çizimi (görsel ekipten).
7. Sekmeleri kademeli aç: Banka 2. seviyede, Borsa ve Filo Tüccar'da (kilitli sekme "ne zaman açılır" der).

### 2. sprint (~2 hafta): "Büyürken harca"
1. Günlük görevler + giriş serisi (madde 6).
2. Çerçeve ticari anlaşmalar, çevrimdışında da çalışır (madde 7).
3. Devlet ihaleleri (madde 8), anlaşma altyapısını kullanır.
4. Bakım/amortisman ve ay sonu bilanço ekranı (madde 9); vergiler (madde 10).
5. Sigorta poliçeleri (madde 13).
6. Ekonomi denge testi: Mühür harcamayan otomatik oyuncu ile 4 haftalık simülasyon; unvan süreleri tabloya uyuyor mu?

### Sonra
- Olay zincirleri (11), baş rakipler ve satın alma (12), ofis sahneleri tüm kademeler (14), sezonluk etkinlikler (15),
  müdürler (16).
- Holding yan şirketleri (17).
- Gerçek para ile Mühür satışı ve Patron Kartı (mağaza ve gizlilik metni güncellemesiyle birlikte).
- Sunucu: gerçek lig, dernek, ortak ihale, bulut kaydı (18).

### Ölçülecekler (test kullanıcılarıyla)
İlk siparişe kadar geçen süre (< 60 sn), 2. unvana süre (20–30 dk), ilk oturum uzunluğu (> 12 dk), 2. gün dönüş oranı,
oturum başına Mühür kazanımı/harcaması, "yapacak iş yok" anları (tüm yuvalar dolu ve 4× hızda > 3 dk bekleme).
