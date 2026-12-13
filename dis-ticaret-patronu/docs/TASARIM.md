# Oyun Tasarım Dokümanı: Dış Ticaret Patronu (İthalat & İhracat Simülasyonu)

> Bu belge oyunun ana kaynağıdır. 1–6. bölümler oyun sahibinin yazdığı metindir ve olduğu gibi korunur. 7. bölüm, sonradan sohbette oyun sahibinin netleştirdiği eklemelerdir.

## 1. Konsept ve Vizyon

Dış Ticaret Patronu, oyuncunun küçük bir ithalat-ihracat ofisinden başlayıp gümrük, navlun, kur dalgalanmaları ve yüz yüze ticari pazarlıklarla küresel bir ticaret holdingine yükseldiği, sayısal büyüme tatmini ve stratejik gerilim odaklı bir simülasyon oyunudur.

Oyunun temel çekiciliği; 3D grafik karmaşasına veya ağır menülere boğulmadan, anlık karar verme, piyasa haberlerini okuma, pazarlık psikolojisi ve aşama aşama sermaye/kapasite genişletme üzerine kuruludur.

## 2. Çekirdek Oyun Döngüsü (Core Loop)

Her oyun döngüsü kısa ve keskin karar noktalarından oluşur:

- **Fırsat Seçimi:** İthalat veya ihracat hatlarından birini seçer; ürün kategorisi, çıkış/varış noktası ve sevkiyat hacmini (Parsiyel, 20' Konteyner, 40' High Cube) belirler.
- **Maliyet ve Kur Kilitleme:** Mal bedeli, navlun, sigorta ve tahmini gümrük kalemlerini güncel kur ve kademe indirimleriyle hesaplayıp siparişi onaylar.
- **Sevkiyat ve Kriz Yönetimi:** Yoldaki yükü canlı harita ve süre sayacı üzerinden takip eder; gümrük incelemesi, rota gecikmesi veya navlun/kur değişimi gibi olaylarda bekleme ya da maliyetle hızlandırma kararı verir.
- **Depolama ve Pazarlık:** Hedefe ulaşan veya depoya inen malı ister tek tıkla toptan likidite eder, ister alıcı masasına oturup sabır-fiyat dengesiyle kâr marjını yukarı çeker.
- **Yatırım ve Büyüme:** Kazanılan nakit ve dövizi ofis kademesine, depo kapasitesine, müdür kadrosuna ve lojistik altyapısına aktararak bir sonraki ölçeğe geçer.

## 3. Sistem Mimarisi: Ana Arterler, Yardımcı Arterler ve Yan Etkenler

### Ana Arterler

- **Tedarik ve Sevkiyat Hattı:** Sipariş verme, yolda ilerleme, varış ve stok/gelir dönüşümü.
- **Stok, Pazarlık ve Nakit Hattı:** Antrepo kapasitesi, maliyet bazlı stok takibi, anında satış ve pazarlık masası.
- **Şirket Kademesi ve Kapasite Hattı:** Ofis/şirket seviyesinin yükselmesiyle açılan yeni ülkeler, büyük hacimli konteynerler, kredi limitleri ve eşzamanlı sevkiyat kapasitesi.

### Yardımcı Arterler

- **Döviz Kasası ve Kur Stratejisi:** TL ve döviz bakiyelerinin dengelenmesi; ihracattan gelen dövizin kur hareketlerine göre yönetilmesi.
- **Kadro ve Müdürler:**
  - Asya / Bölge Tedarik Müdürü: Tedarik maliyetinde ve sourcing seçeneklerinde avantaj sağlar.
  - Gümrük Müşaviri: Bekleme sürelerini ve denetim/ceza risklerini azaltır.
  - Satış Direktörü: Stok değerlemesi, alıcı bulma hızı ve marj verimliliğini artırır.
- **Filo ve Altyapı Yatırımları:** Kendi antrepoları, tır filosu, gümrük operasyonları ve gemi/hat yatırımlarıyla dışarıya ödenen navlun ve komisyon paylarını kalıcı olarak düşürür.
- **Kredi ve Finansman:** Nakit sıkışıklığında vade/faiz dengesiyle sermaye kaldıraçı sunar.

### Yan Etkenler

- **Canlı Piyasa Haber Bandı:** Üst şeritte akan haberler; talep artışlarını, navlun sıçramalarını, gümrük sıkılaşmalarını veya kur baskısını tetikler.
- **Alıcı Psikolojisi ve Sabır Barı:** Her alıcının sabır seviyesi, fiyat esnekliği ve blöf toleransı farklıdır; aşırı zorlamada anlaşma bozulabilir.
- **Zaman ve Bekleme Baskısı:** Teslim süreleri, liman/antrepo doluluğu ve gecikme kararları oyuncuya ritim ve önceliklendirme zorunluluğu kazandırır.
- **Çevrimdışı (Offline) İlerleme:** Atanan müdürler ve aktif operasyonlar sayesinde uygulama kapalıyken de süreçlerin ilerlemesi ve dönüşte net bir özet rapor sunulması.

## 4. İlerleme Aşamaları (Esnaflıktan Holdinge)

1. **Tek Oda Ofis ve Parsiyel Yük:** Düşük sermaye, sınırlı hacim, temel rotalar ve hızlı nakit çevrimi.
2. **Konteyner ve Kendi Antreposu:** Tam konteyner sevkiyatları, stok bekletme ve piyasa zamanlaması.
3. **İhracat ve Bölgesel Ağ:** Yeni ülkelere açılma, döviz akışı ve pazarlık masasında daha büyük hacimler.
4. **Lojistik ve Gümrük Gücü:** Kendi altyapısı ve uzman kadrosuyla maliyetleri aşağı çekme, kredi limitini büyütme.
5. **Küresel Ticaret Holdingi:** Çoklu hat yönetimi, yüksek sermayeli kontratlar ve liderlik/rekabet katmanı.

## 5. Arayüz ve Deneyim İlkeleri

- **Dört Ana Odak Alanı:** Piyasa (fırsat ve sipariş), Sevkiyat (rota haritası ve krizler), Depo (stok ve pazarlık masası), Şirket (kademe, kadro, altyapı ve finans).
- **Sabit Üst Kabuk:** Bilanço (nakit, döviz, şirket kademesi, anlık net akış) ve canlı kur/haber şeridi her ekranda tutarlı biçimde görünür.
- **Okunaklılık ve Sadelik:** Hizalı sayı dizilimi, net kâr/risk kontrastı ve aynı anda tek karara odaklanan temiz kart/modal yapısı.

## 6. MVP (İlk Sürüm) Yol Haritası

- **Faz 1 (Oynanabilir Çekirdek):** Canlı kur + ithalat/ihracat sipariş akışı + zamanlayıcı + depo stoğu + temel pazarlık masası.
- **Faz 2 (Gerilim ve Canlılık):** Haber bandı + 2–3 temel gümrük/sevkiyat kriz olayı + alıcı profilleri.
- **Faz 3 (Büyüme ve Kalıcılık):** Ofis kademeleri + 3 temel yönetici rolü + TL/USD kasa ve çevrimdışı özet raporu.

## 7. Sonradan netleşen eklemeler (oyun sahibinin sohbetteki kararları)

- **Platform:** iOS ve Android.
- **Başlangıç:** Oyuncu Türkiye'nin **81 ilinden istediği birinden** başlar.
- **Görünüm:** **2D, gerçekçi ve ciddi.** 3D yok. Karmaşık olmayacak.
- **Görsel referans (oyun sahibinin verdiği görsel):** Koyu lacivert zemin ve altın vurgular. Üstte sabit bilanço ile kur/haber bandı, altta Piyasa, Sevkiyat, Depo ve Şirket sekmeleri. Piyasa'da "Günün Fırsatı" kartı ve ticaret listesi var. Hedef bu görselin daha iyi hâli. Prototip: `docs/prototip-oyun.html`.
- **Harita:** Gemiler, tırlar, uçaklar ve diğer taşıma araçları haritada nerede görünür. Ofisler, limanlar ve sınır kapıları da haritada yer alır.
- **Prototipe eklenenler (oyun sahibinin onayıyla, "hepsini ekle"):**
  - Canlı harita: haberler haritada (yoğunluk, fırtına alanı, Kapıkule kuyruğu, Süveyş tıkanıklığı), rakip trafiği, ana deniz yolları, 81 il sınırı, ülke adları, liman doluluğu, araç kartı ve hızlandırma, pazara dokunup sipariş, teslimde uçan para.
  - Rota seçimi: Süveyş / Ümit Burnu, Kapıkule / Ro-Ro (Pendik–Trieste). Yeni taşıma: tren (Orta Koridor, BTK).
  - Süreli kontratlar, ilk dakikalar için 5 adımlı rehber, kayıt ve sabah raporu, ürün fiyat grafiği.
  - Müdürler, kredi, patronun hayatı ve itibar, mağaza (yurt dışı ofis, kendi gemi, terminal), il ve Türkiye ligi.
  - Ses, titreşim, akan rakamlar, kur mini grafiği.
- **Prototip v3 (oyun sahibinin istekleri):**
  - Yatay ekran: harita hep açık, solda menü, paneller haritanın üstünde. Dikey telefonda "yatay çevir" uyarısı çıkar.
  - Zorluk (Kolay / Normal / Zor):
    - Ofis kirası, maaşlar, ardiye ve %20 geçici vergi.
    - Aynı mal çok satılınca piyasa doyar.
    - Elektronik ve kozmetikte model eskir.
    - Rakipler kontrat kapar.
    - Ofis büyütmek itibar ister.
  - Yaşam sekmesi:
    - Çizimli otomobil, konut, tekne, özel jet, şahsi eşya ve hayır modelleri.
    - Araba renkleri seçilebilir, mülkler vitrinde görünür.
    - Konut kira getirir, alınan her şey satılabilir.
  - Ofis odası: kademeyle büyür, firma adı tabelada, alınan donanım ve tablo odada görünür, çalışanlar masalarda oturur.
  - Firma adı oyunun başında seçilir, sonradan değiştirilebilir.
  - Operasyon uzmanı işe alınabilir (maaşlı, her biri +1 sevkiyat).
  - Filo: kendi tırı, besleyici gemisi ve kargo uçağı.
    - Kiralığa göre navlun düşer, ama ekip ve bakım gideri her dakika işler.
    - Kiralık deniz taşıması hat gemisinde yer ayırtma (booking) olarak anlatılır.
- **Arayüz yönü (2026-12-06): Komuta Odası · Gece Nöbeti.**
  - Oyun sahibi 15 denemenin arasından bunu seçti (tasarım kanvası: K1).
  - Yatay ekran. Üstte şerit: firma ve gün, dünya saatleri (İstanbul, Hamburg, Dubai, Şanghay), durum ışıkları, kasa.
  - Ortada canlı harita "duvar ekranı" olarak durur.
  - Solda monitör: aktif sevkiyatlar. Sağda monitörler: günün fırsatı ve kayıt; bir sevkiyat seçilince onun kartı.
  - Altta konsol: bölümler fiziksel tuş gibi, sağda kırmızı "SEVKİYAT BAŞLAT".
  - Renkler: zemin #060C16, panel #0A1424, çizgi #1A2C46, altın #E2B65C, camgöbeği #4FC3FF, kâr #5BE3A0, uyarı #FF6B5E.
- **Onaylanan özellik planı (oyun sahibi: "hepsi okey").**
  - Model atölyesindeki (`docs/model-atolyesi.html`) kararlar onaylandı:
    - il avantajları ve şehir ofisi açılış bedelleri
    - yurt dışı şubeler
    - depo (kiralık ya da pahalı satın alma)
    - reklam kuralları ve sade mağaza
  - Önerilen 25 fikrin tamamı onaylandı ve üç aşamaya bölündü:

| Aşama | İçerik |
|---|---|
| 1 · Çekirdek | İl avantajları, şehir ofisi, depo, belgeler, ödeme şekli, kariyer görevleri, krizler |
| 2 · Büyüme | Yurt dışı şube, fuar, ticaret anlaşmaları, kota ve yaptırım, ülke ödeme riski, ülke tatilleri, pazarlık kültürü, kendi konteynerlerin, Ro-Ro, parsiyel yük, şoför sürüş saati, yakıt ve bakım, departmanlar, toplantı odası, çalışan memnuniyeti, vergi denetimi, ihracatçı birliği |
| 3 · Derinlik | Demiryolu (BTK, Orta Koridor), emtia borsası, faktoring, enflasyon ve faiz, ahlaki seçimler, ihracat şampiyonluğu, ortak sevkiyat, holding kurma (çok oyunculu) |

- **Taşıma:** Sevkiyat yalnızca gemiyle değil; tır, kamyon, uçak ve diğer taşıma yollarıyla da yapılır.
- **Keyfi harcamalar:** Oyuncu kazandığı parayı araba, ev gibi kişisel şeylere de harcayabilir.
- **Ücretli içerik fikirleri:** Yeni limanlar, yurt dışında ofis açma, yeni gemiler.
- **Hedef kitle:** Türk oyuncuların seveceği bir niş; Türkiye'de ücretsiz listelerin üst sıralarındaki simülatör oyunları referans alınır.

### Denenip reddedilen yönler

Bunlar oyun sahibi tarafından reddedildi; tekrar önerilmez:

- Lacivert zemin + turuncu vurgulu kart/liste arayüzü (uygulama gibi duruyor)
- Ana ekran denemelerinden seçilmeyenler: Ticaret Terminali, Gündüz, A1–A3, D1–D3, oyun yönleri G1–G3 (kanvasta duruyor, ileride parça alınabilir)
- Sade harita prototipi ve ilk Expo sürümü (pasif, oyun hissi yok, ekonomi anlamsız)
- Idle tycoon + renkli çizgi film görünümü
- Tüccar yerine nakliye/lojistik firması simülatörü
- 3D
