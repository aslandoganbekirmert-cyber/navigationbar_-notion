import { View } from 'react-native';

import { RANKS } from '@/game/data/company';
import { QUESTS, levelProgress, netWorth, px } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';

import { Bar, T } from './kit';
import { Monitor } from './Monitor';
import { colors } from './theme';

/** Sıradaki hedef: unvan merdiveni, seviye ve sıradaki görev tek bakışta. */
export function NextGoal() {
  const g = useGame((s) => s.game);
  const rank = g.rank ?? 0;
  const next = RANKS[rank + 1];
  const worth = netWorth(g);
  const from = px(g, RANKS[rank].worth);
  const to = next ? px(g, next.worth) : worth;
  const lp = levelProgress(g);
  const quest = QUESTS.find((q) => !g.quests.includes(q.id));
  return (
    <Monitor title="HEDEF" light={colors.gold} right={RANKS[rank].name.toLocaleUpperCase('tr')}>
      <View style={{ gap: 5 }}>
        {next ? (
          <View style={{ gap: 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="small" color={colors.ink}>
                Sıradaki unvan: <T v="small" color={colors.gold}>{next.name}</T>
              </T>
              <T v="tiny">+{next.muhur} Mühür</T>
            </View>
            <Bar value={(worth - from) / Math.max(1, to - from)} color={colors.gold} height={5} />
            <T v="tiny">
              Net varlık {tl(worth)} / {tl(to)}
            </T>
          </View>
        ) : (
          <T v="small" color={colors.gold}>
            Zirvedesin.
          </T>
        )}
        <View style={{ gap: 2 }}>
          <T v="tiny">
            Seviye {lp.lv}
            {lp.to !== null ? ` → ${lp.lv + 1} · ${Math.floor(g.xp)}/${lp.to} XP` : ' · en üst'}
          </T>
          {lp.to !== null ? <Bar value={(g.xp - lp.from) / (lp.to - lp.from)} color={colors.cyan} height={3} /> : null}
        </View>
        {quest ? (
          <T v="tiny" color={colors.ink} lines={2}>
            Görev: <T v="tiny" color={colors.profit}>{quest.title}</T> · {quest.desc}
          </T>
        ) : null}
      </View>
    </Monitor>
  );
}
