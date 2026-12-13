import { View } from 'react-native';

import { CITIES } from '@/game/data/cities';
import { COUNTRIES } from '@/game/data/countries';
import { VENDOR_BY_ID } from '@/game/data/depotOps';
import { PRODUCTS } from '@/game/data/products';
import { DAY, decide } from '@/game/engine';
import { tl } from '@/game/format';
import type { Decision, GameState } from '@/game/types';
import { useGame } from '@/store/game';

import { SoftwareFix } from './depo/SoftwareFix';
import { Button, ErrorLine, T, useAction } from './kit';
import { colors, space } from './theme';

type Choice = { id: string; label: string; kind?: 'primary' | 'secondary' | 'danger' };

/** Ahlaki ve ticari kararların metinleri. Varsayılan seçenek motorda (defaultChoice). */
function describe(d: Decision, g: GameState): { title: string; text: string; choices: Choice[] } {
  const sh = d.shipmentId ? g.shipments.find((x) => x.id === d.shipmentId) : undefined;
  const prod = sh ? PRODUCTS[sh.productId].name : 'yük';
  const a = tl(d.amount ?? 0);
  switch (d.kind) {
    case 'kacak':
      return {
        title: 'Şüpheli teklif',
        text: `Tanımadığın biri, içeriği sorulmayan bir yük için ${a} öneriyor. Yakalanırsan ceza ve lisans askısı var.`,
        choices: [
          { id: 'red', label: 'Reddet (itibar +2)' },
          { id: 'kabul', label: `Kabul et (${a})`, kind: 'danger' },
        ],
      };
    case 'vergi':
      return {
        title: 'Vergi denetimi',
        text: `Maliye defterlerini istiyor. Mali müşavirle hazırlanmak ${a}. Hazırlıksız girersen ceza çıkabilir.`,
        choices: [
          { id: 'musavir', label: `Müşavir tut (${a})` },
          { id: 'bekle', label: 'Riske gir', kind: 'secondary' },
        ],
      };
    case 'zam':
      return {
        title: 'Asgari ücret zammı',
        text: 'Yeni yılda personel %25 zam bekliyor. Vermezsen memnuniyet düşer, iyi çalışanlar gidebilir.',
        choices: [
          { id: 'ver', label: 'Zam ver' },
          { id: 'verme', label: 'Verme', kind: 'secondary' },
        ],
      };
    case 'kalite':
      return {
        title: 'Kalite kontrol',
        text: `${prod} yüklenmeden önce bağımsız denetim ${a}. Denetimsiz yükte eksik ve kusurlu mal riski var.`,
        choices: [
          { id: 'denetim', label: `Denetlet (${a})` },
          { id: 'gec', label: 'Güven, geç', kind: 'secondary' },
        ],
      };
    case 'kaza':
      return {
        title: 'Yolda kaza',
        text: `${prod} taşıyan araç kaza yaptı, sigortası yok. Hemen tamir ${a}, yoksa 3 gün gecikir.`,
        choices: [
          { id: 'tamir', label: `Tamir et (${a})` },
          { id: 'bekle', label: 'Servisi bekle', kind: 'secondary' },
        ],
      };
    case 'distributor':
      return {
        title: 'Distribütörlük teklifi',
        text: `${COUNTRIES[d.country ?? '']?.name ?? 'Yeni şube'} pazarında büyük bir dağıtıcı 6 aylık kontrat öneriyor: düzenli ve kârlı teklifler.`,
        choices: [
          { id: 'kabul', label: 'İmzala' },
          { id: 'red', label: 'Geç', kind: 'secondary' },
        ],
      };
    case 'yazilim': {
      const sw = d.city ? g.depots[d.city]?.software : undefined;
      const v = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
      return {
        title: 'Depo yazılımı çöktü',
        text: `${CITIES[d.city ?? '']?.name ?? 'Bir'} deposunda ${v?.name ?? 'yazılım'} çöktü. Düzelene kadar o depodaki malla pazarlık yapamazsın, yazılımın faydası durur.`,
        // Seçenekler SoftwareFix'te (Mühür ya da nakit).
        choices: [],
      };
    }
  }
}

export function DecisionCard({ d }: { d: Decision }) {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const info = describe(d, g);
  const left = Math.max(0, Math.ceil((d.autoAt - g.clock) / DAY));
  return (
    <View style={{ borderWidth: 1, borderColor: colors.gold, borderRadius: 6, padding: space.s, gap: 6, backgroundColor: 'rgba(226,182,92,0.06)' }}>
      <T v="title" color={colors.gold}>
        {info.title}
      </T>
      <T v="small" color={colors.ink}>
        {info.text}
      </T>
      {d.kind === 'yazilim' && d.city ? (
        <SoftwareFix g={g} city={d.city} />
      ) : (
        <View style={{ gap: 4 }}>
          {info.choices.map((c) => (
            <Button key={c.id} size="s" kind={c.kind} label={c.label} onPress={() => act((x) => decide(x, d.id, c.id))} />
          ))}
        </View>
      )}
      <T v="tiny">Karar vermezsen {left} gün sonra varsayılan seçilir.</T>
      <ErrorLine error={error} />
    </View>
  );
}
