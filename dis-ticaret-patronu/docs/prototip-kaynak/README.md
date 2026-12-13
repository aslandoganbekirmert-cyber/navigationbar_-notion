# Prototip kaynağı

`docs/prototip-oyun.html` bu klasördeki `oyun.src.html` içine harita verisi gömülerek üretilir.

- `gen.mjs`: dünya ülkelerini (world-atlas) Mercator koordinatlarına çevirir → `map.json`
- `iller.js` + `fit2.mjs`: 81 il sınırını (turkey-map-react paketi, MIT) Türkiye'nin gerçek sınırlarına oturtur → `il.json`
- `gen2.mjs`: Türkçe ülke adlarını ve illeri ekler → `map2.json`
- Son adım: `oyun.src.html` içindeki `/*MAP*/null` yerine `map2.json` yazılır.
