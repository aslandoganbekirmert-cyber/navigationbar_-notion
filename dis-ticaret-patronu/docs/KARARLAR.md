# Kesinleşen kararlar

Bu belge oyunun temel teknik ve ürün kararlarını tek yerde tutar. Bir karar değişirse buraya tarih ve gerekçesiyle yazılır.

## Ürün

| Konu | Karar |
|---|---|
| Platform | iOS ve Android, tek kod tabanı. Yatay ekran (2026-12-06'dan beri; önce dikeydi). |
| Dil | Türkçe. Metinler ileride çeviri yapılabilecek şekilde tek yerde toplanır. |
| Oyun türü | İthalat & ihracat simülasyonu (oyun sahibinin ilk tasarım belgesi). Ayrıntı: `docs/TASARIM.md`. |
| Başlangıç | İlk sürümde 12 il (her il sınıfından ve her bölgeden), her birinin kendi avantajı ve dezavantajı var. 81 ile genişletilebilir yapıda (`src/game/data/provinces.ts`). |
| Görsel yön | 2D, gerçekçi ve ciddi; karmaşık değil. Reddedilen yönler `docs/TASARIM.md` 7. bölümde. |
| Arayüz | Komuta Odası · Gece Nöbeti (2026-12-06). Koyu tema, renkler `src/ui/theme.ts`. Ana ekran: üst şerit, solda sevkiyat monitörü, ortada harita, sağda fırsat ve kayıt, altta konsol. Ayrıntı: `docs/TASARIM.md` 7. bölüm. |
| İlk mağaza sürümü | Tasarım belgesindeki Faz 1–3 (bkz. aşağıdaki yol haritası). |
| Gelir | Reklam ve uygulama içi satın alma altyapısı kurulur, ilk sürümde kapalı başlar. İlk mağaza sürümünde reklam, satın alma ve izleme yok. |
| Tempo (2026-12-06) | Oyuncu geri bildirimi: "çok hızlı olmam gerekiyor". Bir oyun günü 1× hızda gerçek 2 dakika. Teklifler 15 oyun günü (30 dk) geçerli. Gümrük incelemesine 1 gün içinde karar verilmezse yük cezasız beklemeye alınır. Bütün kararların varsayılanı var ve süresi dolunca kendiliğinden uygulanır. Konsolda duraklat ve 1×/2×/4× hız; pazarlık masasında saat durur. |
| Çevrimdışı ilerleme | En fazla 2 saat (60 oyun günü). Dönen oyuncu "Sabah gazetesi" ile özet görür. Duraklatılmış oyun kapalıyken de ilerlemez. |
| Yazı tipi | Oyuna özgü iki aile: **Patron Sans** (gövde, Inter türevi, sabit genişlikli rakamlar) ve **Patron Başlık** (başlık ve büyük rakamlar, Saira Semi Condensed türevi). Şablon (ortadan bölünmüş) harfler oyuncu geri bildirimiyle kaldırıldı. Lisans `assets/fonts/OFL.txt` (SIL OFL 1.1). |
| Banka | Ticari ve ihracat kredisi (taksitli), mevduat, döviz alım satımı (makaslı), dövizi tutma seçeneği, faktoring, kredi notu, eksi bakiyede kredili mevduat faizi. |
| Çok oyunculu | Gerçek çevrimiçi lig ve dernek sunucu ister; ilk sürümde lig ve rakip firmalar yapay (12 simüle firma). Sunucu (Supabase) sonraki adım. |

## Teknik

| Konu | Karar | Gerekçe |
|---|---|---|
| Çatı | **Expo (React Native) + TypeScript**, Expo SDK 58 | Tek kod, oyun menü ve harita ağırlıklı, Expo Go ile telefonda anında deneme, EAS ile mağaza derlemesi. |
| Yönlendirme | Expo Router (`src/app/`), alt sekmeler | Expo'nun standart yapısı. |
| Harita çizimi | `react-native-svg` | iOS, Android ve web'de aynı çalışır. Performans gerekirse Skia'ya geçilebilir; çizim kodu tek bileşende. |
| Oyun durumu | `zustand` | Hafif, test edilebilir. |
| Oyun mantığı | `src/game/` altında **saf TypeScript** (React'e bağımlı değil) | Birim testleri kolay; ileride sunucuda da aynı kurallar çalışabilir. |
| Zaman modeli | Oyun saati milisaniye cinsinden; seferler kalkış ve varış zamanıyla tutulur | Çevrimdışı ilerleme kendiliğinden çalışır: uygulama açılınca geçen süre kadar ileri sarılır. |
| Rastgelelik | Tohumlu (seeded) rastgele sayı üreteci, durumun içinde | Kayıttan devam edince aynı sonuç; testler tekrarlanabilir. |
| Kayıt | Önce cihazda (`AsyncStorage`), kayıt sürümlü | Sunucu (Supabase) dernek, şehir ligi ve bulut kaydı ile birlikte gelir. |
| Test | Jest (`jest-expo`) | Oyun mantığı testleri her değişiklikte çalışır. |
| Derleme ve dağıtım | EAS Build ve EAS Submit (`eas.json`) | Mac olmadan iOS derlemesi yapılabilir. |
| Sürekli entegrasyon | GitHub Actions: tip kontrolü ve testler | `.github/workflows/ci.yml` |

## Klasör yapısı

```
src/
  app/            Ekranlar (Expo Router): harita, piyasa, depo, şirket
  game/           Saf oyun mantığı: tipler, veri, motor, biçimlendirme
    data/         Dünya haritası, şehirler, rotalar, ürünler
  store/          Oyun durumu, oyun döngüsü ve kayıt
  ui/             Tema ve ortak bileşenler (harita, üst çubuk)
docs/             Tasarım belgesi, kararlar, prototip
```

## Yol haritası (ilk mağaza sürümü)

- [x] **Temel kurulum:** proje, mimari, testler, CI, derleme ayarları
- [x] **Çekirdek döngü:** harita ve canlı seferler, piyasa teklifleri, sipariş, depo, toptan satış, gümrük krizi, kayıt ve çevrimdışı ilerleme
- [x] Pazarlık masası: çay, blöf, kültüre göre alıcı tipleri
- [x] Haber bandı, enflasyon, simüle kur, yakıt ve emtia fiyatları
- [x] Krizler: Süveyş, grev, navlun, kur şoku, fırtına, Kapıkule ve Habur kuyruğu, kota, yaptırım, yakıt
- [x] Ofis kademeleri, dekor, şehir ofisleri, yurt dışı şubeler, departmanlar, personel memnuniyeti, ihracatçı birliği, fuarlar
- [x] Depo (ardiye, kiralık, mülk, eklentiler, antrepo), belgeler, ödeme şekli, gümrük vergisi ve anlaşmalar
- [x] Filo (tır, frigo, gemi, uçak), konteyner, Ro-Ro, parsiyel, çift şoför, bakım
- [x] Banka, emtia borsası ve vadeli alım
- [x] Kariyer görevleri, aylık lig, yıllık ihracat şampiyonluğu, ahlaki kararlar, vergi denetimi
- [x] İl seçimi ve ilk açılış akışı, itibar puanı, patronun hayatı
- [x] Uygulama ikonu, açılış ekranı, özel yazı tipi, gizlilik politikası
- [ ] Ses ve titreşim efektleri (ayar düğmesi hazır, sesler eklenecek)
- [ ] Müdürler (otomasyon)
- [ ] Reklam ve satın alma altyapısı (kapalı)
- [ ] Mağaza görselleri ve test kullanıcıları (TestFlight, Play iç test)

## Mağazaya çıkış için gerekenler (senin tarafında)

- **Apple Developer hesabı:** yıllık 99 USD. iOS'a yükleme için şart.
- **Google Play Console hesabı:** tek seferlik 25 USD.
- **Expo hesabı:** ücretsiz; EAS derlemeleri için.
- **Paket kimliği:** şu an `com.disticaretpatronu.oyun`. İlk mağaza yüklemesinden sonra değiştirilemez; sahip olduğun bir alan adına göre değiştirmek istersen ondan önce söyle.

## Yayın adımları

1. `npx eas-cli@latest login` ile Expo hesabına gir.
2. `npx eas-cli@latest build --platform all --profile production` (iOS için Apple hesabı sorulur).
3. `npx eas-cli@latest submit --platform ios` ve `--platform android`.
4. Mağaza sayfalarına gizlilik politikası metnini koy: `docs/GIZLILIK.md` (oyun içinde Patron › Ayarlar › Gizlilik).
5. Önce TestFlight ve Play iç test ile birkaç kişiye oynat; ekonomi ayarlarını geri bildirime göre düzelt.

## Açık kararlar

- Ekonomik formüllerin son ayarları (oyun testiyle netleşecek)
- Premium para biriminin adı
- Global sürümde oyunun adı

## Tempo, Mühür ve büyüme (v3)

| Konu | Karar |
|---|---|
| Tempo | 1 oyun günü = 1 gerçek dakika (v2'de 2 dk). Kayıt sürümü 3; v2 kayıtları zaman birimi değiştiği için yeni oyuna döner. Seviye eşikleri düşürüldü, büyük parti boyları 2. seviyede açılıyor, kâr başına XP iki katı. |
| Mühür | Özel para. Kazanç: görev +3, seviye 5–14, unvan 10–100, aylık lig ilk 3'e 8/5/3, günlük giriş 1–5 (+5 her 7. gün). Harcama: sevkiyatı anında vardırma (kalan gün/3), şube kurulumunu bitirme, ek sefer yuvası (en fazla 3), teklif yenileme. Her harcama nakitle de yapılabilir; nakit fiyatı Mühür değerinin 2 katı. Gerçek parayla satış `STORE_ENABLED` kapalı. |
| Unvan merdiveni | Net varlığa göre: Esnaf → Tüccar (2 mn) → İhracatçı (8 mn) → Dış Ticaret A.Ş. (30 mn) → Ticaret Grubu (120 mn) → Holding (500 mn) → Dünya Devi (2,5 mr). Haritada "Hedef" kartı. |
| Ofis | Kademe adları merkez iline göre ("Kayseri ticaret ofisi"); 1. kademe 3 yuvalı düzgün bir ofis. Dekor her kademede alınabilir. |
| Kredi | Tutar kaydırıcıyla seçilir; vade 6/12/24/36 ay. Aylık faize vade farkı eklenir: (vade−12)/12 × %0,3. |
| İthalat dengesi | Her ilde en az 2 ithalat rotası: eksik ilde ihracat rotalarının tersi, o yabancı şehrin sattığı ürünlerle eklenir. Teklifler ~%45 ithalat. |
| Haberler | Daha büyük haber bandı, dokununca tüm haberler; iyi/kötü haberde haritada manşet. |

## Depo işletmesi (2026-12-07)

Oyuncu geri bildirimi: "Depom neden var, ona ne ekleyebilirim?" Kiralık ve kendi depolar artık işletilen bir yer; liman ardiyesinde bunlar yok. Depo ekranının sağ sütunu üç sekme: **Genel** (eski yönetim + "Bu depo ayda kazandırıyor / masraf" kutusu), **Personel**, **Yazılım**. Kurallar `src/game/sim/depotOps.ts`, veriler `src/game/data/depotOps.ts`. Alanlar `Depot` üzerinde isteğe bağlı (`staff`, `software`, `intakeAt`): kayıt sürümü değişmedi, eski kayıtlar olduğu gibi açılır.

| Konu | Karar |
|---|---|
| Personel (aylık maaş, px × il/zam çarpanı) | Depo şefi 40 bin (en fazla 1): depoya inen mal +%2 değer, hırsızlık −%30. Forklift operatörü 25 bin (2): her biri kapasite +%10. Güvenlikçi 20 bin (2): her biri hırsızlık −%40 (güvenlik eklentisiyle çarpılır). Depo muhasebecisi 30 bin (1): sayım farkını sıfırlar, kira/bakım faturasının %10'unu geri kazandırır. İşe alım bedava; çıkarmak 1 aylık maaş tazminat. |
| Sayım farkı | Muhasebecisi olmayan depoda ayda %12 (forklift eklentisi ve yazılım azaltır): bir partinin değeri %5–10 düşer. |
| Yazılım firmaları | **Raflı Yazılım**: 900 bin lisans, aylık yok, 4 gün kurulum, ayda %9 çöker, destek 5 gün, acil 120 bin; kapasite +%10, değer +%1, kayıp −%30. **StokPilot**: 250 bin kurulum + 65 bin/ay, 2 gün, %4, destek 2 gün, acil 60 bin; +%5 / +%3 / −%20. **Anadolu ERP**: 2,8 mn lisans + 20 bin/ay, 10 gün, %2, destek 3 gün, acil 200 bin; +%12 / +%2 / −%50, muhasebe modülü sayım farkı −%50. **Bulut Depo**: 60 bin + 22 bin/ay, 1 gün, %14, destek 4 gün, acil destek yok; +%6 / +%1 / −%15. |
| Değer etkisi | "Mal değeri +%x" depoya inen partiye bir kez uygulanır (mal kabulü, `intakeAt` işareti), yazılım ve şef o an çalışıyorsa. |
| Değiştirme ve kampanya | Firma değiştirmek veri taşıma 150 bin + 3 ek kurulum günü; eski lisans iade edilmez. Her firma yaklaşık 6 ayda bir kampanya yapar (ay ve firma sırasından türetilir, durum tutmaz): peşin ödeme −%40, ayın ilk günü haber bandında duyurulur. |
| Çökme | Günlük olasılık = aylık / 30. Çökünce o depoda pazarlık kapanır (arayüzde), yazılımın etkileri durur; "Depo yazılımı çöktü" karar kartı açılır: desteği bekle (ücretsiz, firmanın destek günü; varsayılan, 2 gün içinde seçilmezse), acil ekip (nakit, firma veriyorsa) ya da 3 Mühür ile hemen. |
| Giderler | Personel, abonelik ve muhasebe tasarrufu `monthlyCosts` satırları olarak ay sonunda kesilir. Kira biterse personel ayrılır, yazılım sözleşmesi biter. |
