# Lojistik Simülatörü: Dış Ticaret — Tasarım Belgesi (v2)

> Önceki sürüm (idle/harita/kart denemeleri) git geçmişinde duruyor. Bu belge onun yerine geçer.

## 1. Tek cümlede oyun

Türkiye'nin **81 ilinden istediğin birinde** küçük bir dış ticaret lojistik firması kuruyorsun; gerçek hayattaki gibi işleri tek tek yapıp firmanı küresel bir lojistik grubuna büyütüyorsun.

## 2. Kesin kararlar

| Konu | Karar |
|---|---|
| Tür | İşletme simülatörü: işi elle yap, firmayı büyüt (Döner Efsanesi, Pizzacı Simülatörü, Truck Simulator: Ultimate çizgisi) |
| Konu | Dış ticaret **lojistiği**: oyuncu nakliye/lojistik firmasıdır (mal alıp satan tüccar değil) |
| Başlangıç | Oyuncu **81 ilden birini** seçer. Her ilin kendi ihracatçıları, ürünleri ve en yakın çıkış kapıları vardır. |
| Görünüm | **2D, gerçekçi ve ciddi.** Çizgi film, şeker buton, sevimli araç yok. |
| Bakış | Ofis işleri (teklif, evrak) **masa başı ekranında**; yükleme **üstten görünen depo ve avluda**. |
| Karmaşıklık | Her iş aynı 4 adım; her adım tek ekran. |
| Platform | iOS ve Android (Expo, mevcut proje) |
| Mağaza adı | "Simülatör" kelimesi geçecek (Türkiye'de aramalar bu kelimeyle yapılıyor) |

## 3. Başlangıç: il seçimi

- Oyunun ilk ekranı Türkiye haritası. Oyuncu ilini seçer ve firmasına isim verir.
- Seçilen il şunları belirler:
  - **Yerel müşteriler ve ürünler:** Giresun'da fındık, Malatya'da kayısı, Denizli'de havlu ve tekstil, Bursa'da otomotiv yan sanayi, Afyon'da mermer, Kayseri'de mobilya, Gaziantep'te halı ve gıda, Manisa'da beyaz eşya, Konya'da tarım makineleri gibi.
  - **En yakın çıkış noktaları:** Kapıkule, Sarp, Habur, Cilvegözü gibi sınır kapıları ve Ambarlı, Mersin, İzmir, Samsun gibi limanlar. Uzaklık yol süresini ve maliyeti etkiler.
  - **İlk zorluk:** Büyük sanayi illerinde iş çok ama rekabet yüksek; küçük illerde iş az ama müşteri sadık.
- Her ilin bir uzmanlığı olur. Bu, ili seçmenin anlamını ve yeniden oynama isteğini artırır.
- İleride: **İl ligi**. Hangi ilden oyuncular ne kadar ihracat taşıdı?

## 4. Ana döngü: bir iş, 4 adım

| # | Adım | Ekran | Oyuncu ne yapıyor | Gerçekteki karşılığı |
|---|---|---|---|---|
| 1 | **Teklif ver** | Masa, bilgisayar | Gelen işi okur (ör. "Denizli → Münih, 26 palet havlu"), taşıyıcı fiyatlarına bakar, müşteriye fiyat yazar. Fazla yazarsa müşteri başka firmaya gider. | Navlun alma, teklif, pazarlık |
| 2 | **Yükle** | Depo ve avlu, üstten | Forkliftle paletleri tıra taşır, yerleştirir, mühürler. | Yükleme ve mühür |
| 3 | **Evrakı hazırla** | Masa, evrak tepsisi | Fatura, CMR ve EUR.1'i kontrol eder, yanlış ya da eksik olanı bulur, damgalar. | Evrak ve gümrük |
| 4 | **Gönder ve tahsil et** | Takip ekranı | Tır yola çıkar. Kapıda bekleme ya da gecikme gibi olaylarda karar verir. Teslimde para gelir, müşteri puan verir. | Takip, teslim, tahsilat |

- Evrakta yapılan bir hata gümrükte bekleme ve ceza olarak geri döner. Böylece adımlar birbirine bağlı kalır.
- Müşteri memnuniyeti (yıldız) daha büyük ve daha iyi işleri açar.

## 5. Büyüme

| Aşama | Firma | Yenilikler |
|---|---|---|
| 1 | Tek masalı aracı | Kiralık tırla çalışırsın, kâr ince. Yalnızca karayolu. |
| 2 | İlk tır | Kendi tırın olur, taşıyıcıya ödeme yapmazsın. Şoför tutarsın. |
| 3 | Filo ve depo | Birden fazla tır ve rampa. Personel tutarsın: operasyoncu teklifleri, forkliftçi yüklemeyi, müşavir evrakı devralır. |
| 4 | Deniz ve hava | Konteyner, liman, armatörden yer ayırma; hava kargo. |
| 5 | Lojistik grubu | Başka illerde ve yurt dışında şube, büyük sözleşmeler. |

- Personel geldikçe oyun elle yapılan işten yönetime geçer. Oyuncu istediği adımı yine kendisi yapabilir; kendisi yapınca daha iyi sonuç alır.
- Ofis görünür şekilde büyür: küçük bir ofisten plazaya.

## 6. Görsel dil

- Gerçekçi 2D çizim: gerçek oranlarda tır, forklift, palet ve depo; doğal renkler (beton grisi, asfalt, gerçek tır renkleri).
- Arayüz sade ve ciddi: koyu ve nötr tonlar, net rakamlar, gerçek evrak görünümleri (CMR formu, fatura, damga).
- Nihai çizimler için profesyonel 2D asset paketi ya da illüstratör gerekir. Prototipte yerine geçici ama gerçekçi oranlı çizimler kullanılır.

## 7. Gelir

- Reklam izleyerek hızlanma (yükleme ve yol süresi)
- Tır kaplamaları, boyaları ve ofis eşyaları
- Reklamsız paket
- İlerlemeyi satın aldırmak yok

## 8. İlk sürüm kapsamı

1. İl seçimi (81 il, uzmanlıklar, çıkış noktaları)
2. 4 adımlı iş döngüsü, yalnızca karayolu
3. Aşama 1–3: aracılık, ilk tır, filo, depo, personel
4. Kayıt ve çevrimdışı ilerleme (personel çalışırken)

Deniz/hava, il ligi ve gelir kalemleri sonraki güncellemelerde gelir.

## 9. Sıradaki adım

Önce **adım 2'nin (depoda yükleme)** ve **adım 3'ün (evrak)** hissini test eden küçük bir prototip. Oyunun "elle yapma" keyfi bu iki adımda; tutmazsa geri kalanını kurmanın anlamı yok.
