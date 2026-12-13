import { View } from 'react-native';

import { VENDOR_BY_ID } from '@/game/data/depotOps';
import { DAY, fixPrice, fixSoftware } from '@/game/engine';
import type { GameState } from '@/game/types';
import { PayChoice } from '@/ui/muhur/Muhur';
import { Button, ErrorLine, T, useAction } from '@/ui/kit';
import { space } from '@/ui/theme';

/** Çöken yazılım için seçenekler: desteği bekle, acil ekip (nakit) ya da Mühürle hemen düzelt. */
export function SoftwareFix({ g, city }: { g: GameState; city: string }) {
  const { act, error } = useAction();
  const sw = g.depots[city]?.software;
  const v = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
  const p = fixPrice(g, city);
  if (!sw || !v || !p) return null;
  const waiting = !sw.crashed;
  const left = Math.max(0, Math.ceil(((sw.downUntil ?? 0) - g.clock) / DAY));
  return (
    <View style={{ gap: space.xs }}>
      {waiting ? <T v="tiny">Destek ekibi çalışıyor: {left} gün içinde düzelir.</T> : null}
      {p.cash !== null ? (
        <PayChoice
          label="Hemen düzelt"
          price={{ muhur: p.muhur, cash: p.cash }}
          onPay={(w) => act((st) => fixSoftware(st, city, w === 'muhur' ? 'muhur' : 'acil'))}
        />
      ) : (
        <>
          <T v="tiny">{v.name} acil destek vermiyor. Ya beklersin ya Mühürle hemen düzeltirsin.</T>
          <Button size="s" label={`Mühürle hemen düzelt · ${p.muhur} Mühür`} disabled={g.muhur < p.muhur} onPress={() => act((st) => fixSoftware(st, city, 'muhur'))} />
        </>
      )}
      {!waiting ? (
        <Button
          size="s"
          kind="secondary"
          label={`Desteği bekle · ücretsiz, ${v.supportDays} gün`}
          hint="Yazılım düzelene kadar pazarlık yapılamaz ve yazılımın faydası durur"
          onPress={() => act((st) => fixSoftware(st, city, 'bekle'))}
        />
      ) : null}
      <ErrorLine error={error} />
    </View>
  );
}
