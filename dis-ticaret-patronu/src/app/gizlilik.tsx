import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, T } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

const ITEMS: { title: string; text: string }[] = [
  { title: 'Kayıt yalnız cihazında', text: 'Oyun ilerlemen yalnızca bu cihazda, uygulamanın kendi depolama alanında (AsyncStorage) tutulur. Hiçbir sunucuya gönderilmez.' },
  { title: 'Hesap yok', text: 'Oyunu oynamak için hesap açman, e-posta ya da telefon vermen gerekmez.' },
  { title: 'Kişisel veri toplanmaz', text: 'Adın, konumun, rehberin ya da cihaz kimliğin toplanmaz. Firma adı yalnız oyunda gösterilir ve cihazında kalır.' },
  { title: 'Reklam yok', text: 'Oyunda reklam gösterilmez.' },
  { title: 'Uygulama içi satın alma yok', text: 'Oyunda gerçek parayla satın alınan bir şey yoktur. Oyundaki tüm paralar sanaldır.' },
  { title: 'İzleme yok', text: 'Seni başka uygulamalarda ya da sitelerde izlemeyiz. Üçüncü taraf analiz ya da istatistik aracı kullanılmaz.' },
  { title: 'Kaydı silmek', text: 'Patron › Ayarlar bölümünden kaydı sıfırlayabilir ya da uygulamayı silerek tüm verileri kaldırabilirsin.' },
];

export default function PrivacyScreen() {
  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right', 'bottom']}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <T v="kicker">DIŞ TİCARET PATRONU</T>
          <T v="h1">Gizlilik politikası</T>
        </View>
        <Button label="Kapat" kind="secondary" onPress={() => router.back()} hint="Gizlilik politikasını kapatır" />
      </View>
      <ScrollView contentContainerStyle={s.body}>
        <T v="small">Kısaca: oyun senden hiçbir kişisel veri almaz.</T>
        <View style={s.grid}>
          {ITEMS.map((it) => (
            <Card key={it.title} style={s.item}>
              <T v="title">{it.title}</T>
              <T v="small" color={colors.ink}>
                {it.text}
              </T>
            </Card>
          ))}
          <Card style={s.item}>
            <T v="title">İletişim</T>
            <T v="small" color={colors.ink}>
              Destek: uygulama mağazası sayfasındaki iletişim adresi
            </T>
          </Card>
        </View>
        <T v="tiny">Bu politika değişirse yeni sürümle birlikte bu sayfada güncellenir.</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.s, borderBottomWidth: 1, borderBottomColor: colors.line },
  body: { padding: space.l, gap: space.m, paddingBottom: space.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  item: { flexBasis: '31%', flexGrow: 1, minWidth: 200 },
});
