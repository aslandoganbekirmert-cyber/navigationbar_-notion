# Dış Ticaret Patronu · Kurulum Rehberi

Bu rehber, oyunun bir bilgisayarda çalıştırılıp telefonda veya tarayıcıda denenmesi için gereken adımları açıklar. Komutların sırasıyla kopyalanıp yapıştırılması yeterlidir; ek teknik bilgi gerekmez.

---

## 1. Gereksinimler (yalnızca ilk kurulumda)

1. **Node.js** (sürüm 20 veya üzeri): <https://nodejs.org> adresinden "LTS" olarak işaretlenmiş sürümü indirip kurun.
2. **Git**: <https://git-scm.com/downloads> adresinden işletim sisteminize uygun sürümü indirip kurun.
3. **GitHub erişimi**: Depo gizlidir. Depo sahibinin gönderdiği davet e-postasını onaylayın.
4. **Expo Go** (oyunu telefonda açmak için):
   - iPhone: App Store'da "Expo Go"
   - Android: Google Play'de "Expo Go"

   iPhone'da Expo Go oturum açılmasını isteyebilir. Bu durumda ücretsiz bir Expo hesabı oluşturup giriş yapın.

---

## 2. Oyunun indirilmesi

Bir terminal açın (Windows'ta "PowerShell", macOS'ta "Terminal") ve aşağıdaki komutları sırasıyla çalıştırın:

```bash
git clone https://github.com/aslandoganbekirmert-cyber/navigationbar_-notion.git
cd navigationbar_-notion
git checkout claude/laughing-cray-ihw6iv
cd dis-ticaret-patronu
npm install
```

`npm install` komutunun tamamlanması birkaç dakika sürebilir.

---

## 3. Oyunun başlatılması

`dis-ticaret-patronu` klasöründe aşağıdaki komutu çalıştırın:

```bash
npx expo start --tunnel
```

- İlk çalıştırmada "@expo/ngrok" paketinin yüklenmesi sorulursa **Y** yazıp Enter tuşuna basın.
- Terminalde bir **QR kod** görüntülenir:
  - **iPhone:** Kamera uygulamasıyla QR kodu okutun ve açılan bağlantıya dokunun.
  - **Android:** Expo Go uygulamasındaki **Scan QR code** düğmesiyle QR kodu okutun.
- Oyun telefonda açılır. Oyun yatay ekran için tasarlanmıştır; telefonu yan çevirin.
- Oyunu bilgisayarın tarayıcısında açmak için terminalde **w** tuşuna basın.
- Terminal açık kaldığı sürece aynı QR kod başka bir telefondan da okutulabilir.
- Oyunu durdurmak için terminalde **Ctrl + C** tuşlarına basın. Terminal kapatıldığında telefondaki oyun da kapanır.

---

## 4. Güncellemelerin alınması

Yeni bir sürüm yayımlandığında `dis-ticaret-patronu` klasöründe şu komutları çalıştırın:

```bash
git pull
npm install
npx expo start --tunnel --clear
```

---

## 5. Sık karşılaşılan sorunlar

| Sorun | Çözüm |
|---|---|
| `git`, `node` veya `npx` komutu bulunamıyor | Node.js veya Git kurulu değildir. Kurulumdan sonra terminali kapatıp yeniden açın. |
| QR kod okutulduğunda bağlantı kurulamıyor | Komutun `--tunnel` seçeneğiyle çalıştırıldığını ve terminalin açık olduğunu kontrol edin. |
| iPhone'da "You need to be signed in" uyarısı | Bilgisayarda `npx expo login` komutuyla Expo hesabına giriş yapın; telefondaki Expo Go'da da aynı hesapla oturum açın. |
| Eski sürüm görüntüleniyor | Oyunu `npx expo start --tunnel --clear` komutuyla başlatın. |
| Oyun dikey açılıyor | Telefonun ekran döndürme kilidini kapatıp cihazı yatay konuma getirin. |
| Kayıtlı oyun sıfırlandı | Bazı büyük güncellemelerde eski kayıtlar uyumsuz hale gelir ve yeni oyun başlar. Bu beklenen bir durumdur. |

Çözülemeyen bir sorunda hata mesajının ekran görüntüsünü depo sahibine iletin.
