# Dış Ticaret Patronu

> **Kurulum:** Oyunun çalıştırılması için [KURULUM.md](../KURULUM.md) rehberine bakın.

Mahmutpaşa'daki tek odalı ofisten dünyaya açılan bir ticaret holdingine: iOS ve Android için ticaret simülasyonu.

- Tasarım belgesi: [`docs/TASARIM.md`](docs/TASARIM.md)
- Kesinleşen kararlar ve yol haritası: [`docs/KARARLAR.md`](docs/KARARLAR.md)
- İlk görsel prototip: [`docs/prototip-harita.html`](docs/prototip-harita.html)

## Çalıştırma

Gerekenler: Node.js 22 ve telefonda **Expo Go** uygulaması.

```bash
npm install
npx expo start
```

Terminalde çıkan QR kodu telefonda Expo Go ile (iPhone'da kamerayla) okut; oyun telefonda açılır. Tarayıcıda denemek için `w` tuşuna bas.

## Kontroller

```bash
npm run typecheck   # TypeScript tip kontrolü
npm run lint        # ESLint
npm test            # Oyun mantığı testleri
```

Her gönderimde GitHub Actions bu üçünü çalıştırır (`.github/workflows/ci.yml`).

## Mağaza derlemesi (EAS)

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform android   # Test için APK
eas build --profile production --platform all    # Mağaza derlemesi
eas submit --platform ios                        # App Store Connect'e gönder
```

iOS derlemesi için Mac gerekmez; Apple Developer hesabı gerekir.

## Kod yapısı

| Klasör | İçerik |
|---|---|
| `src/app/` | Ekranlar (Expo Router): Harita, Piyasa, Depo, Şirket |
| `src/game/` | Saf oyun mantığı: tipler, motor, biçimlendirme. React'e bağımlı değildir. |
| `src/game/data/` | Dünya haritası, şehirler, rotalar, ürünler, taşıma modları |
| `src/store/` | Oyun durumu (zustand), oyun döngüsü, cihazda kayıt |
| `src/ui/` | Tema ve ortak bileşenler (harita, kartlar, üst çubuk) |

Oyun kuralları `src/game/engine.ts` içindedir ve `src/game/__tests__/` altında test edilir. Yeni bir kural eklerken önce motoru ve testini yaz, sonra ekrana bağla.
