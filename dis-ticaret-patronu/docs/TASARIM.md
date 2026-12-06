# Dış Ticaret Patronu

> Mahmutpaşa'daki tek odalı ofisten dünyaya açılan bir ticaret holdingine.

**Tür:** Mobil tycoon / ticaret simülasyonu (yarı ciddi, idle öğeleri olan)
**Platform:** iOS ve Android, dikey ekran
**Hedef kitle:** 25–45 yaş, strateji ve işletme oyunlarını seven oyuncular. İlk pazar Türkiye, sonra global.
**Belge durumu:** Taslak v0.2

---

## 1. Oyun ne anlatıyor?

Oyuncu küçük bir ithalat-ihracat ofisiyle başlar. Mal bulur, gönderir, gümrükten geçirir, alıcıyla pazarlık eder ve kazandığını büyümeye yatırır. Zamanla tek odalı ofis bir plazaya, parsiyel yük 40'lık konteynerlere, yerel toptancı ilişkileri dünya çapında bir ağa dönüşür.

Oyunun sattığı şey bir hayal: **Anadolu esnafının dünyaya açılma hikâyesi.** Herkesin çevresinde "Çin'den mal getirip zengin olmuş" biri vardır. Oyun o hikâyeyi oynatır.

### Ana çekicilikler

- **Pazarlık masası:** Karşında bir insan, aranızda çay. Sabır, blöf ve doğru zamanda anlaşma.
- **Sayısal büyüme tatmini:** Kasanın büyümesi, ofisin yükselmesi, filonun çoğalması.
- **Anlık kararlar:** Kur, haber, kriz. Beklemek mi, para verip hızlandırmak mı?
- **Tanıdıklık:** Gerçek ürünler, gerçek limanlar, gerçek dış ticaret kavramları. Türk oyuncunun hergün duyduğu bir dünya.

---

## 2. Çekirdek döngü

Her sevkiyat beş kısa adımdan oluşur:

1. **Fırsat seç:** İthalat ya da ihracat. Ürün, çıkış ve varış noktası, taşıma modu ve hacim (parsiyel, 20' konteyner, 40' High Cube).
2. **Maliyeti hesapla ve onayla:** Mal bedeli, navlun, sigorta ve gümrük, güncel kurla birlikte gösterilir. İstenirse kur kilitlenir.
3. **Sevkiyatı yönet:** Yük haritada ilerler. Kriz çıkarsa ya beklenir ya da masraf ödenip hızlandırılır.
4. **Sat:** Mal ya tek dokunuşla toptan satılır ya da pazarlık masasında daha yüksek kâr aranır.
5. **Büyü:** Kazanç ofise, depoya, kadroya, filoya ya da patronun kendi hayatına harcanır.

**Tasarım ilkesi:** Oyunun başında her adım elle yapılır. Müdürler geldikçe adımlar otomatiğe bağlanır. Oyuncu operatörlükten stratejistliğe geçer, böylece tekrar eden işlem yorgunluğu oluşmaz.

---

## 3. Oynanış sistemleri

### 3.1 Pazarlık masası (oyunun kalbi)

- Alıcı bir teklifle gelir. Oyuncu kabul eder, karşı teklif verir ya da hamle yapar.
- **Sabır barı:** Her zorlamada düşer, sıfırlanırsa alıcı masadan kalkar.
- **Çay ikram et:** Görüşme başına bir kez. Sabır +15.
- **Blöf ("Başka alıcım var"):** Teklifi yükseltir, sabrı ciddi düşürür. Alıcının blöf toleransına göre yakalanma riski taşır.
- **Alıcı tipleri:**
  - *Aceleci:* hızlı karar verir, az esner.
  - *Cimri toptancı:* uzun pazarlık yapar, sonunda iyi fiyat verir.
  - *Sadık müşteri:* her ay geri gelir, indirim bekler.
  - *Blöfçü:* kendisi de blöf yapar, ipuçlarını okumak gerekir.
- Küçük partiler otomatik satılır. Masaya yalnızca büyük ve değerli partiler gelir, böylece pazarlık özel bir an olarak kalır.

### 3.2 Taşıma modları

| Mod | Hız | Maliyet | Hacim | Notlar |
|---|---|---|---|---|
| **Gemi** | Yavaş | En ucuz | Çok büyük | Uzak Doğu ve okyanus aşırı hatlar. Kanal ve liman krizlerine açık. |
| **Tır** | Orta | Orta | Orta | Avrupa, Orta Doğu, Kafkasya. Sınır kapısı kuyrukları ve vize/kota olayları. |
| **Tren** | Orta-hızlı | Orta | Büyük | Çin'e Orta Koridor. Gemiden hızlı, uçaktan ucuz. |
| **Uçak** | Çok hızlı | Pahalı | Küçük | Elektronik, ilaç, moda gibi değerli ve hafif mallar. |
| **Ro-Ro** | Orta | Orta | Tır kadar | Tır gemiye biner (ör. Trieste, Toulon hatları). Kombine taşımacılık. |
| **Ekspres kargo** | Çok hızlı | Paket başına pahalı | Çok küçük | Numune gönderimi ve e-ihracat. Kapıya teslim. |

Aynı yük için genellikle iki seçenek sunulur. Oyuncu hız, maliyet ve risk arasında karar verir. Haritada her modun kendi çizgi tipi ve rengi vardır.

### 3.3 Kur ve döviz

- Oyunda **kurgusal, simüle bir kur** kullanılır: ortalamaya geri döner, haberlerle sıçrar. Gerçek kur kullanılmaz (tek yönlü hareket kur kararını anlamsızlaştırır, gündemi oyuna taşır).
- Başta tek bir "Nakit" vardır. Döviz kasası ihracatla birlikte (Aşama 3) açılır.
- **Kur kilitleme:** Gelecekteki tahsilat için küçük bir primle kur bugünden sabitlenir.

### 3.4 Ödeme ve teslim şekilleri

- **Peşin / Akreditif / Mal mukabili:** Hız, güven ve indirim arasında seçim. Yeni alıcı mal mukabili isterse ödememe riski vardır.
- **FOB / CIF:** FOB'da mal ucuz ama yol riski oyuncuda. CIF'te pahalı ama navlun ve sigorta tedarikçide. Gerçek terimler sade bir seçime çevrilir.

### 3.5 Krizler ve olaylar

- Gümrük incelemesi (X-ray, belge eksikliği)
- Kanal tıkanması, liman yoğunluğu, fırtına
- Sınır kapısında tır kuyruğu
- Navlun sıçraması, kur şoku
- Kota dolması ve ek gümrük vergisi
- Sahte alıcı / dolandırıcılık girişimi (ipuçlarını okuyan oyuncu korunur)
- Defolu mal (numune kontrolü yapılmadıysa)

Her kriz bir cezadan çok bir **seçimdir**: beklemek, ödemek, rotayı değiştirmek ya da riski göze almak.

### 3.6 Depo ve ürünler

- Depo kapasitesi sınırlıdır ve kademeyle büyür.
- **Raf ömrü:** Fındık ve kuru meyve zamanla değer kaybeder, mermer bozulmaz ama çok yer kaplar.
- **Sezonluk talep:** Ramazan öncesi hurma ve kuru gıda, okul açılışında kırtasiye, Kasım indirimlerinde elektronik.
- **Tanıdık ürünler:** İhracatta fındık, kuru kayısı, mermer, beyaz eşya, halı, tekstil, havlu. İthalatta elektronik, makine, yedek parça.

### 3.7 Tedarikçiler ve itibar

- **Tedarikçi ilişkisi:** Aynı tedarikçiyle çalıştıkça indirim ve vadeli ödeme açılır.
- **Numune ve kalite kontrolü:** Fotoğrafta kusur bulma mini oyunu ya da ücretli denetim firması.
- **İtibar puanı:** Geç teslimat ve iptaller itibarı düşürür. Düşük itibarda büyük alıcılar ve ihaleler kapanır. Para gibi itibar da bir kaynaktır.
- **İhaleler:** Büyük, süreli ve cezai şartlı siparişler. Yüksek kâr, yüksek baskı.

### 3.8 Kadro (müdürler)

Müdürler bonus verir ve **işi devralır**:

| Müdür | Bonus | Otomasyon |
|---|---|---|
| Bölge Tedarik Müdürü (ör. Mr. Wang bağlantısı) | Daha ucuz tedarik, daha fazla seçenek | Tekrarlayan siparişleri kendisi verir |
| Gümrük Müşaviri (Nejat Abi) | Daha kısa bekleme, daha az ceza | Küçük denetimleri kendisi çözer |
| Satış Direktörü | Daha hızlı alıcı, daha iyi marj | Belli tutarın altındaki partileri kendisi satar |
| Finans Müdürü | Daha iyi kredi koşulları | Kur kilitlemeyi önerir veya otomatik yapar |

### 3.9 Altyapı ve finans

- Kendi antrepon, tır filon, gemin (adını oyuncu koyar), gümrük operasyonu.
- **Üretim katmanı:** Hammaddeyi ithal et, işle, ihraç et (ör. Çin'den iplik → Bursa'da kumaş → Almanya'ya). Kâr marjını katlar.
- **Kredi:** Nakit sıkışıklığında vade ve faiz dengesiyle kaldıraç.

### 3.10 Patronun hayatı (keyfi harcamalar)

Kazanılan para sadece şirkete gitmez. Oyuncu kendi keyfi için de harcar. Bu eşyalar profilde, dernek ekranında ve pazarlık masasında görünür, **itibar ve statü** verir. Bazıları küçük oyun avantajları da sağlar.

| Kategori | Basamaklar | Oyundaki etkisi |
|---|---|---|
| **Garaj** | İkinci el sedan → makam aracı → klasik otomobil koleksiyonu | Pazarlıkta ilk izlenim: alıcının başlangıç sabrı artar |
| **Ev** | Kiralık daire → site dairesi → Boğaz'da yalı, Bodrum'da villa | Özel misafir alıcıları ağırlama, büyük anlaşmalar |
| **Tekne ve yat** | Balıkçı teknesi → gulet → yat | Yaz etkinliklerinde özel kontratlar |
| **Koleksiyon** | Saat, tablo, halı, antika | Değeri zamanla artabilir, satılabilir yatırım |
| **Memlekete hayır** | Çeşme, okul, burs | Şehir liginde puan, memlekette itibar |
| **Ofis dekorasyonu** | Masa, koltuk, duvar, manzara | Tamamen kozmetik, statü göstergesi |

Bu katman hem oyuncuya "zengin oldum" hissini yaşatır hem de güçlü bir kozmetik gelir alanı açar.

### 3.11 Çevrimdışı ilerleme

- Müdürlerin yönettiği otomatik ve güvenli işler uygulama kapalıyken ilerler.
- Yüksek kârlı fırsatlar (haber kaynaklı fiyat sıçramaları, pazarlık) aktif oyuna aittir.
- Dönüşte **"Sabah Gazetesi"** karşılar: "Dün gece 3 konteyneriniz Hamburg'a ulaştı. Müdürünüz 2 parti sattı. Kasa +84.000 TL."

---

## 4. İlerleme aşamaları

| Aşama | Ofis | Açılanlar |
|---|---|---|
| 1. Esnaf | Mahmutpaşa'da tek oda | Parsiyel yük, tır ve ekspres kargo, temel rotalar, pazarlık |
| 2. Konteyner | Kozyatağı'nda bir kat | 20' konteyner, gemi, depo, ilk müdür |
| 3. İhracatçı | Kendi antrepon | 40' HC, döviz kasası, tren, yeni ülkeler, ihaleler |
| 4. Lojistik gücü | Levent'te plaza | Kendi filon, uçak kargo, gümrük operasyonu, üretim katmanı, büyük krediler |
| 5. Holding | Dubai ve yurt dışı şubeleri | Çoklu hat yönetimi, büyük kontratlar, liderlik ve prestij |

### Prestij: "Şirketi devret"

Oyuncu belli bir noktada şirketini çocuğuna devreder ya da satar. Kalıcı "Ticari Bağlantı" puanları kazanır ve daha hızlı bir başlangıçla yeniden başlar. Uzun vadeli oynanışın temeli budur.

---

## 5. Türk oyuncuya özel dokunuşlar

- **Memleket seçimi:** Oyunun başında şehir seçilir, her şehrin bir uzmanlığı vardır.
  - Gaziantep: gıda ve halı
  - Bursa: tekstil
  - Denizli: havlu ve ev tekstili
  - Kayseri: mobilya ve toptancılık
  - Mersin: liman masraflarında avantaj
- **Karakterler:** Hacı Abi (cimri ama sözünün eri toptancı), Nejat Abi (her kapıyı bilen gümrük müşaviri), Mr. Wang (Çinli tedarikçi).
- **Çay kültürü:** Pazarlıkta çay ikramı bir oyun mekaniğidir.
- **Mizahi haber bandı:** Kurgusal başlıklar. Gerçek siyasetçi, kurum ya da marka kullanılmaz.
- **Mevsimsel etkinlikler:** Ramazan, bayramlar, okul açılışı, yıl sonu indirimleri.
- **"Hayırlı olsun!" anı:** Büyük anlaşmalardan sonra tek dokunuşla WhatsApp'a paylaşılan kart.

---

## 6. Sosyal özellikler

- **Dernek (lonca):** Oyuncular ihracatçı birliği gibi dernek kurar.
- **Ortak konteyner:** Her üye bir miktar yük koyar, konteyner birlikte doldurulur.
- **Şehir ligi:** Haftalık "En çok ihracat yapan şehir" sıralaması.
- **Oyuncular arası ihale:** Haftalık büyük ihaleye herkes teklif verir.
- **Arkadaş daveti:** Davet edilen oyuncu belli bir seviyeye gelince ikisi de ödül alır.

---

## 7. Gelir modeli

**Temel kural:** İlerleme satılmaz. **Hız, kolaylık ve statü** satılır. Oyuncu para vermeden her yere ulaşabilmeli, para verirse daha erken ulaşmalı.

| Kalem | Açıklama |
|---|---|
| **Sezon kartı** | 30 günlük sezonlar (ör. "İpek Yolu Sezonu"), ücretsiz ve premium ödül sıraları |
| **Abonelik: Ticaret Odası Üyeliği** | Reklamsız oyun, günlük premium para, otomatik küçük satış, ek sevkiyat yuvası |
| **Hızlandırma** | Sevkiyat ve gümrük bekleme süresini kısaltma |
| **Sevkiyat sigortası** | Değerli yükü krize karşı koruma |
| **Piyasa analisti raporu** | Yakında yükselecek ürüne dair ipucu (reklamla veya premium parayla) |
| **Erken lisans** | Liman, yurt dışı ofis veya taşıma modunu bir aşama önce açma |
| **Premium gemiler ve araçlar** | Daha güçlü değil, farklı: hızlı-küçük, yavaş-dev, krize dayanıklı. İsim ve bayrak/boya seçimi |
| **Premium müdürler** | Kendi hikâyesi ve özel yeteneği olan karakterler |
| **Patronun hayatı** | Araba, ev, yat, koleksiyon ve ofis dekorasyonu (kozmetik ağırlıklı) |
| **Başlangıç paketi** | İlk gün sunulan, ucuz ve değerli tek seferlik paket |
| **Ödüllü reklam** | Çevrimdışı kazancı ikiye katlama, pazarlıkta ikinci şans, bekleme süresini yarıya indirme |

### Dikkat edilecekler

- **Şans kutusu (loot box) yok.** Kumar algısı yaratır, bazı ülkelerde yasal sorun çıkarır.
- **Kredi ve faiz sistemi gerçek parayla bağlanmaz.**
- **Ödeme yöntemleri:** Operatör faturasıyla ödeme ve hediye kartları desteklenmeli; Türkiye'de kredi kartı olmayan çok oyuncu var.
- **Bölgesel fiyatlandırma:** Küçük, ucuz paketler.

---

## 8. Görsel yön

> **Durum:** Karar bekliyor. İlk denenen "lacivert zemin + turuncu vurgu + kart arayüz" yönü fazla genel bulundu ve bırakıldı.

### Önerilen yön: Masa başı + 80'ler esnaf dokusu

Oyun patronun çalışma masasında geçer. Arayüz bir uygulama gibi değil, bir masa ve üzerindeki evraklar gibi hissettirir:

- **Sipariş:** proforma fatura
- **Sevkiyat:** konşimento ve masadaki harita
- **Gümrük kararı:** kırmızı "ONAYLANDI" damgası (ses ve titreşimle)
- **Pazarlık:** karşıda oturan alıcı, aradaki ince belli çay bardakları
- **Kur:** köşede dönen eski bir döviz tabelası
- **Para:** kasa defteri, el yazısı rakamlar
- **Ofis büyüdükçe dönem değişir:** 80'lerde daktilo ve telefon, 2000'lerde faks ve tüplü monitör, bugün plaza ve ekranlar

**Neden:** Konuyla (evrak, gümrük, pazarlık) birebir örtüşür, Türk oyuncunun hafızasına dokunur, bu türde benzeri yok ve ekran görüntüsü olarak paylaşılır.

### Alternatifler

- **Yeşilçam / 80'ler esnaf estetiği (tek başına):** Eski tabelalar, ilan dili, krem kâğıt, soluk renkler. Nostalji ve mizah güçlü.
- **İzometrik liman dioraması:** Büyüyen liman, vinçler, tırlar. Okunması kolay ama özgünlüğü en düşük yön, ciddi illüstrasyon emeği ister.

### Hangi yön seçilirse seçilsin

- Sayılar her ekranda en net öğe olmalı: sabit genişlikli rakamlar, kâr/zarar için + / − işareti (yalnızca renge güvenilmez).
- Ekran başına tek bir karar.
- Gerçek marka, firma ve banka logoları kullanılmaz.
- Ses ve dokunuş: damga, yazar kasa, sayaç sesi, titreşim.

---

## 9. İlk sürüm (MVP) yol haritası

### Faz 1: Oynanabilir çekirdek
- Simüle kur
- İthalat/ihracat sipariş akışı (tır ve gemi)
- Sevkiyat zamanlayıcısı
- Depo
- Pazarlık masası: çay, blöf, 2 alıcı tipi
- Memleket seçimi

### Faz 2: Gerilim ve canlılık
- Haber bandı
- 3 temel kriz olayı
- 4 alıcı tipi
- İtibar puanı
- Tren ve uçak modları

### Faz 3: Büyüme ve kalıcılık
- Ofis kademeleri (ilk 3 aşama)
- 3 müdür (otomasyonla)
- Döviz kasası
- Sabah Gazetesi çevrimdışı raporu
- Patronun hayatı (ilk eşyalar)
- Mağaza: başlangıç paketi, hızlandırma, ödüllü reklam

### Sonraki güncellemeler
- Dernek ve ortak konteyner
- Şehir ligi
- Üretim katmanı
- Sezon kartı ve abonelik
- Prestij ("Şirketi devret")
- Ro-Ro ve ekspres kargo, ihaleler

### İlk doğrulama
Geliştirmeye geçmeden önce yalnızca **pazarlık masası + tek rota + kur** içeren basit bir prototip hazırlanıp test edilmeli. Cevaplanacak soru: **"Bu eğlenceli mi?"**

---

## 10. Açık sorular

- Görsel yön kararı (bkz. Bölüm 8)
- Ekonomik formüller: maliyet, marj, sabır barı, kriz olasılığı
- Premium para birimi ve adı
- Global sürümde para birimi ve yerelleştirme yaklaşımı
- Oyunun adı: "Dış Ticaret Patronu" Türkiye için güçlü, global sürüm için ayrı bir isim gerekebilir
