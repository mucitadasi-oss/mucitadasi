import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import Svg, { Rect } from 'react-native-svg';

import { palette, radius, shadow, spacing, tap, typography } from '@/theme/tokens';
import { SUPPORTED_LOCALES, setLocale, type LocaleCode } from '@/i18n';
import { Mascot } from '@/components/Mascot';
import { useVoice } from '@/audio/useVoice';
import type { VoiceKey } from '@/audio/manifest';
import { markLanguagePicked, type RootStackParamList } from '@/navigation/RootStack';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Language'>;

// Minimalist SVG flag stripes per locale — intentionally iconic, not political.
const flags: Record<LocaleCode, { a: string; b: string; c?: string; layout: 'h' | 'v' }> = {
  en: { a: '#012169', b: '#FFFFFF', c: '#C8102E', layout: 'h' },
  tr: { a: '#E30A17', b: '#FFFFFF', layout: 'h' },
  id: { a: '#FF0000', b: '#FFFFFF', layout: 'h' },
  zh: { a: '#EE1C25', b: '#FFFF00', layout: 'h' },
  hi: { a: '#FF9933', b: '#FFFFFF', c: '#138808', layout: 'h' },
};

function FlagIcon({ code }: { code: LocaleCode }) {
  const f = flags[code];
  return (
    <Svg width={96} height={64} viewBox="0 0 96 64">
      <Rect x={0} y={0} width={96} height={f.c ? 22 : 32} fill={f.a} />
      <Rect x={0} y={f.c ? 22 : 32} width={96} height={f.c ? 20 : 32} fill={f.b} />
      {f.c ? <Rect x={0} y={42} width={96} height={22} fill={f.c} /> : null}
    </Svg>
  );
}

export function LanguagePickerScreen() {
  const nav = useNavigation<Nav>();
  const { t } = useTranslation();
  const { play, speaking } = useVoice();

  const choose = async (code: LocaleCode) => {
    await setLocale(code);
    void play(`lang.${code}` as VoiceKey);
    await markLanguagePicked();
    setTimeout(() => nav.replace('Home'), 400);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.cream }}>
      <View style={{ flex: 1, padding: spacing.lg, alignItems: 'center' }}>
        <Text
          style={{
            fontSize: typography.lg,
            fontWeight: '800',
            color: palette.ink,
            marginTop: spacing.lg,
          }}
        >
          {t('lang.choose')}
        </Text>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.md,
            marginTop: spacing.xl,
          }}
        >
          {SUPPORTED_LOCALES.map((code) => (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityLabel={t(`lang.${code}`)}
              onPress={() => choose(code)}
              hitSlop={8}
            >
              <View
                style={[
                  {
                    width: 140,
                    height: 140,
                    minWidth: tap.min,
                    minHeight: tap.min,
                    backgroundColor: palette.white,
                    borderRadius: radius.lg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: spacing.sm,
                  },
                  shadow.soft,
                ]}
              >
                <FlagIcon code={code} />
                <Text
                  numberOfLines={1}
                  style={{
                    marginTop: spacing.sm,
                    fontSize: typography.sm,
                    fontWeight: '800',
                    color: palette.ink,
                  }}
                >
                  {t(`lang.${code}`)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={{ alignSelf: 'flex-start' }}>
          <Mascot state={speaking ? 'speak' : 'idle'} />
        </View>
      </View>
    </SafeAreaView>
  );
}
