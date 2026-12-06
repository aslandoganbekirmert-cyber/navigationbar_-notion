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
| Yazı tipi | Oyuna özgü iki aile: **Patron Sans** (gövde) ve **Patron Konteyner** (şablon harfli başlık ve rakamlar). SIL Açık Yazı Tipi Lisanslı Barlow'dan türetildi; lisans `assets/fonts/OFL.txt`. |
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
