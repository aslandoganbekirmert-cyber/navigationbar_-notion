# Kesinleşen kararlar

Bu belge oyunun temel teknik ve ürün kararlarını tek yerde tutar. Bir karar değişirse buraya tarih ve gerekçesiyle yazılır.

## Ürün

| Konu | Karar |
|---|---|
| Platform | iOS ve Android, tek kod tabanı. Yatay ekran (2026-12-06'dan beri; önce dikeydi). |
| Dil | Türkçe. Metinler ileride çeviri yapılabilecek şekilde tek yerde toplanır. |
| Oyun türü | İthalat & ihracat simülasyonu (oyun sahibinin ilk tasarım belgesi). Ayrıntı: `docs/TASARIM.md`. |
| Başlangıç | 81 ilden istenen biri. |
| Görsel yön | 2D, gerçekçi ve ciddi; karmaşık değil. Reddedilen yönler `docs/TASARIM.md` 7. bölümde. |
| Arayüz | Komuta Odası · Gece Nöbeti (2026-12-06). Koyu tema, renkler `src/ui/theme.ts`. Ana ekran: üst şerit, solda sevkiyat monitörü, ortada harita, sağda fırsat ve kayıt, altta konsol. Ayrıntı: `docs/TASARIM.md` 7. bölüm. |
| İlk mağaza sürümü | Tasarım belgesindeki Faz 1–3 (bkz. aşağıdaki yol haritası). |
| Gelir | Reklam ve uygulama içi satın alma altyapısı kurulur, ilk sürümde kapalı başlar. |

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
- [ ] Pazarlık masası: çay, blöf, alıcı tipleri
- [ ] Haber bandı ve fiyat dalgalanmaları, simüle kur
- [ ] Kriz çeşitleri (liman yoğunluğu, kanal, fırtına, kota)
- [ ] Ofis kademeleri ve sefer yuvası artışı
- [ ] Müdürler (otomasyonla) ve Sabah Gazetesi raporu
- [ ] Memleket seçimi ve ilk açılış akışı
- [ ] İtibar puanı
- [ ] Patronun hayatı (ilk eşyalar)
- [ ] Ses, titreşim, uygulama ikonu ve açılış ekranı
- [ ] Reklam ve satın alma altyapısı (kapalı)
- [ ] Mağaza hazırlığı: gizlilik politikası, mağaza görselleri, test kullanıcıları

## Mağazaya çıkış için gerekenler (senin tarafında)

- **Apple Developer hesabı:** yıllık 99 USD. iOS'a yükleme için şart.
- **Google Play Console hesabı:** tek seferlik 25 USD.
- **Expo hesabı:** ücretsiz; EAS derlemeleri için.
- **Paket kimliği:** şu an `com.disticaretpatronu.oyun`. İlk mağaza yüklemesinden sonra değiştirilemez; sahip olduğun bir alan adına göre değiştirmek istersen ondan önce söyle.

## Açık kararlar

- Ekonomik formüllerin son ayarları (oyun testiyle netleşecek)
- Premium para biriminin adı
- Global sürümde oyunun adı
