export const LEVELS = [0, 120, 400, 900, 1_900, 3_800, 7_500, 14_000, 26_000, 50_000];

export const OFFICE_TIERS = [
  { tier: 1, name: 'Laleli’de han odası', desc: '1 masa · sen ve bir telefon', rent: 18_000, slots: 2, cost: 0, level: 1, rep: 0 },
  { tier: 2, name: 'Plaza ofisi · Şişli', desc: '4 masa · 2 personel', rent: 95_000, slots: 4, cost: 2_500_000, level: 3, rep: 10 },
  { tier: 3, name: 'Levent’te yönetim katı', desc: 'Patron odası · toplantı odası · Boğaz manzarası', rent: 420_000, slots: 6, cost: 15_000_000, level: 5, rep: 30 },
  { tier: 4, name: 'Operasyon merkezi', desc: '16 operatör · 7/24 filo takibi', rent: 1_600_000, slots: 10, cost: 80_000_000, level: 7, rep: 50 },
];

export const DECOR = [
  { id: 'tabela', name: 'Pirinç firma tabelası', cost: 45_000, rep: 2, desc: 'İtibar +2' },
  { id: 'tablo', name: 'Yağlı boya: Haliç’te kadırga', cost: 380_000, rep: 4, desc: 'İtibar +4' },
  { id: 'maket', name: 'Vitrinde gemi maketi', cost: 120_000, rep: 2, desc: 'İtibar +2' },
  { id: 'hali', name: 'El dokuma Uşak halısı', cost: 260_000, rep: 3, desc: 'İtibar +3' },
  { id: 'kitap', name: 'Ceviz kütüphane', cost: 150_000, rep: 0, desc: 'Personel memnuniyeti +5' },
  { id: 'bitki', name: 'Zeytin ağacı ve kauçuk', cost: 18_000, rep: 0, desc: 'Personel memnuniyeti +3' },
  { id: 'koltuk', name: 'Deri misafir koltukları', cost: 210_000, rep: 1, desc: 'Pazarlıkta +1 tur (toplantı odası)' },
];

export const DEPARTMENTS = [
  { id: 'gumruk', name: 'Gümrük müşaviri', cost: 350_000, salary: 60_000, level: 1, desc: 'Gümrük incelemelerini kendisi çözer (ücretin %70’i), belgeleri %20 ucuza hazırlar.' },
  { id: 'satis', name: 'Satış departmanı', cost: 600_000, salary: 85_000, level: 2, desc: 'Depoda 3 günden fazla bekleyen küçük partileri %95 değerle kendisi satar; pazarlıkta +1 tur.' },
  { id: 'lojistik', name: 'Lojistik planlama', cost: 900_000, salary: 90_000, level: 3, desc: '+2 sefer yuvası, gümrük olasılığı −%20, araç bakımını takip eder.' },
  { id: 'finans', name: 'Finans departmanı', cost: 1_200_000, salary: 110_000, level: 4, desc: 'Vergi denetimi riski −%80, kredi faizi −1 puan, kur hareketlerini bir gün önce görür.' },
  { id: 'hukuk', name: 'Hukuk departmanı', cost: 2_000_000, salary: 140_000, level: 5, desc: 'Büyük ihalelere girersin; yaptırımda yolda kalan yükü kurtarır.' },
  { id: 'ik', name: 'İnsan kaynakları', cost: 800_000, salary: 75_000, level: 4, desc: 'Personel memnuniyeti yavaş düşer, eğitim yarı fiyatına.' },
];

export const BRANCHES = [
  { id: 'erbil', country: 'iq', name: 'Erbil · Irak', cost: 60_000_000, rent: 350_000, level: 4, plus: 'Tırla 2 gün; inşaat malzemesi ve gıdada +%20', risk: 'Ödeme gecikebilir: akreditif kullan' },
  { id: 'dubai', country: 'ae', name: 'Dubai · BAE', cost: 180_000_000, rent: 1_100_000, level: 5, plus: 'Serbest bölgede vergisiz depo; Körfez’e yeniden ihracat', risk: 'Kira pahalı, rekabet çok' },
  { id: 'hamburg', country: 'de', name: 'Hamburg · Almanya', cost: 250_000_000, rent: 1_500_000, level: 6, plus: 'AB’nin en yüksek alış fiyatları; makine ithalatı −%10', risk: 'CE ve etiket denetimi sıkı' },
  { id: 'sanghay', country: 'cn', name: 'Şanghay · Çin', cost: 220_000_000, rent: 900_000, level: 7, plus: 'Fabrikadan doğrudan alış: ithalat maliyeti −%15', risk: 'Gemi 32 gün; navlun dalgalı' },
  { id: 'newyork', country: 'us', name: 'New York · ABD', cost: 400_000_000, rent: 2_600_000, level: 9, plus: 'En büyük pazar; fiyat ×1,3', risk: 'Gümrük vergisi değişken; en pahalı ofis' },
];

export const FAIRS = [
  { id: 'gulfood', name: 'Gulfood · Dubai', country: 'ae', day: 40, length: 6, fee: 450_000 },
  { id: 'hannover', name: 'Hannover Messe', country: 'de', day: 110, length: 6, fee: 900_000 },
  { id: 'kanton', name: 'Kanton Fuarı', country: 'cn', day: 290, length: 8, fee: 700_000 },
  { id: 'erbilfuar', name: 'Erbil Uluslararası Fuarı', country: 'iq', day: 250, length: 5, fee: 250_000 },
  { id: 'newyorkfuar', name: 'New York Gıda Fuarı', country: 'us', day: 175, length: 5, fee: 1_200_000 },
];

export const UNION = { name: 'İhracatçılar Birliği', fee: 60_000, desc: 'Fuar katılımı −%30, krizleri 2 gün önce haber alırsın, itibar +3.' };
