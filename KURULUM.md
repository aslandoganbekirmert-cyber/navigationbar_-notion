# Dış Ticaret Patronu · Kurulum

Oyunu kendi telefonunda ya da bilgisayarında denemek için bu sayfadaki adımları sırayla izle.
Bilgisayar bilgisi gerekmez; komutları kopyalayıp yapıştırman yeterli.

---

## Yol 1: Sadece telefondan dene (en kolayı)

Oyunu bilgisayarında çalıştıran biri (ör. ağabeyin) sana bir **QR kod** gönderir. Sen sadece okutursun.

1. Telefonuna **Expo Go** uygulamasını yükle:
   - iPhone: App Store'da "Expo Go"
   - Android: Google Play'de "Expo Go"
2. Expo Go'yu aç. iPhone'da giriş isterse ücretsiz bir Expo hesabı aç ve giriş yap.
3. Sana gelen QR kodu okut:
   - iPhone: normal **Kamera** uygulamasıyla okut, çıkan bağlantıya dokun.
   - Android: Expo Go içindeki **Scan QR code** düğmesiyle okut.
4. Oyun açılır. Telefonu **yan** çevir.

> Oyunu çalıştıran bilgisayar kapanırsa oyun da kapanır. Açılmıyorsa ona "komut çalışıyor mu?" diye sor.

---

## Yol 2: Kendi bilgisayarında çalıştır

### Bir kez yapılacaklar

1. **Node.js** kur: <https://nodejs.org> → "LTS" yazan sürümü indir, kur. (Sürüm 20 ya da üstü.)
2. **Git** kur: <https://git-scm.com/downloads> → kendi işletim sistemini seç, kur.
3. GitHub hesabın bu depoya eklenmiş olmalı (davet e-postasını onayla).
4. Telefonuna **Expo Go** yükle (yukarıdaki Yol 1, adım 1).

### Oyunu indir

Bir **Terminal** aç (Windows'ta "PowerShell", Mac'te "Terminal") ve sırayla yapıştır:

```bash
git clone https://github.com/aslandoganbekirmert-cyber/navigationbar_-notion.git
cd navigationbar_-notion
git checkout claude/laughing-cray-ihw6iv
cd dis-ticaret-patronu
npm install
```

`npm install` birkaç dakika sürebilir; bitene kadar bekle.

### Oyunu başlat

Aynı klasördeyken:

```bash
npx expo start --tunnel
```

- İlk seferde "@expo/ngrok yüklensin mi?" diye sorarsa **Y** yazıp Enter'a bas.
- Ekranda bir **QR kod** çıkar. Telefonla okut (Yol 1, adım 3). Oyun telefonunda açılır.
- Bilgisayarın tarayıcısında oynamak istersen terminalde **w** tuşuna bas.
- QR kodu başkasına gönderirsen o da kendi telefonundan oynayabilir (terminal açık kaldığı sürece).
- Kapatmak için terminalde **Ctrl + C**.

### Yeni sürüm gelince

Oyun güncellendiğinde `dis-ticaret-patronu` klasöründeyken:

```bash
git pull
npm install
npx expo start --tunnel --clear
```

---

## Sorun çıkarsa

| Sorun | Çözüm |
|---|---|
| `git`, `node` ya da `npx` "bulunamadı" diyor | Node.js veya Git kurulmamış. Kurup terminali kapatıp yeniden aç. |
| QR okutunca "bağlanamadı" | Komutu `--tunnel` ile çalıştırdığından emin ol. Terminal açık mı bak. |
| iPhone'da "You need to be signed in" | Bilgisayarda `npx expo login` yaz, Expo hesabınla gir. Telefondaki Expo Go'da da aynı hesapla giriş yap. |
| Eski görüntü geliyor | `npx expo start --tunnel --clear` ile başlat. |
| Oyun dik açılıyor | Telefonun ekran döndürme kilidini kapat, telefonu yan çevir. |
| Kayıt sıfırlandı | Büyük güncellemelerden sonra eski kayıt silinip yeni oyun başlayabilir; bu normal. |

Takıldığın yeri ekran görüntüsüyle gönder.
