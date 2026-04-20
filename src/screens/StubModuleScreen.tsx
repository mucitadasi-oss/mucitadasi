import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

import { moduleColors, palette, radius, shadow, spacing, typography } from '@/theme/tokens';
import { BigButton } from '@/components/BigButton';
import { Mascot } from '@/components/Mascot';
import { useVoice } from '@/audio/useVoice';
import type { RootStackParamList } from '@/navigation/RootStack';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Stub'>;
type R = RouteProp<RootStackParamList, 'Stub'>;

export function StubModuleScreen() {
  const nav = useNavigation<Nav>();
  const route = useRoute<R>();
  const { module } = route.params;
  const { t } = useTranslation();
  const { play, speaking } = useVoice();

  useEffect(() => {
    const id = setTimeout(() => play('stub.soon'), 250);
    return () => clearTimeout(id);
  }, [play]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.cream }}>
      <View style={{ flex: 1, padding: spacing.lg, alignItems: 'center' }}>
        <View
          style={[
            {
              width: 260,
              height: 260,
              borderRadius: radius.xl,
              backgroundColor: moduleColors[module],
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: spacing.xxl,
            },
            shadow.lift,
          ]}
        >
          <Text style={{ fontSize: typography.xxl }}>✨</Text>
        </View>

        <Text
          style={{
            fontSize: typography.lg,
            fontWeight: '800',
            color: palette.ink,
            marginTop: spacing.xl,
            textAlign: 'center',
          }}
        >
          {t('stub.soon')}
        </Text>

        <Text
          style={{
            fontSize: typography.md,
            fontWeight: '700',
            color: palette.ink,
            marginTop: spacing.sm,
            opacity: 0.7,
          }}
        >
          {t(`module.${module}`)}
        </Text>

        <View style={{ flex: 1 }} />

        <BigButton
          label={t('action.back')}
          color={palette.sky}
          onPress={() => nav.goBack()}
        />

        <View style={{ alignSelf: 'flex-start', marginTop: spacing.md }}>
          <Mascot state={speaking ? 'speak' : 'idle'} onTap={() => play('stub.soon')} />
        </View>
      </View>
    </SafeAreaView>
  );
}
