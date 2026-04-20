import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { moduleColors, palette, radius, shadow, spacing, typography } from '@/theme/tokens';
import { Mascot } from '@/components/Mascot';
import { ModuleTile } from '@/components/ModuleTile';
import { ParentGate } from '@/components/ParentGate';
import { useVoice } from '@/audio/useVoice';
import type { RootStackParamList } from '@/navigation/RootStack';
import { SUPPORTED_LOCALES, setLocale, currentLocale } from '@/i18n';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

function NumIllu() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64">
      <Circle cx="20" cy="32" r="14" fill={palette.white} />
      <Path d="M20 24v16M15 28l5-4 5 4" stroke={palette.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Circle cx="44" cy="32" r="14" fill={palette.white} />
      <Path d="M38 28c0-4 12-4 12 0s-12 4-12 8h12" stroke={palette.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
    </Svg>
  );
}
function ColorIllu() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64">
      <Circle cx="22" cy="26" r="14" fill={palette.coral} />
      <Rect x="32" y="30" width="26" height="26" rx="6" fill={palette.sky} />
      <Path d="M10 52l14-22 14 22z" fill={palette.sunny} />
    </Svg>
  );
}
function AniIllu() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64">
      <Circle cx="32" cy="36" r="18" fill={palette.white} />
      <Circle cx="16" cy="22" r="8" fill={palette.white} />
      <Circle cx="48" cy="22" r="8" fill={palette.white} />
      <Circle cx="26" cy="34" r="2.4" fill={palette.ink} />
      <Circle cx="38" cy="34" r="2.4" fill={palette.ink} />
      <Path d="M28 42c2 3 6 3 8 0" stroke={palette.ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </Svg>
  );
}
function DirIllu() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64">
      <Path d="M14 32h28M34 22l10 10-10 10" stroke={palette.white} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function FlagIllu() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64">
      <Rect x="16" y="10" width="4" height="46" fill={palette.ink} />
      <Path d="M20 12h28v18H20z" fill={palette.coral} />
      <Path d="M20 30h28v14H20z" fill={palette.white} />
    </Svg>
  );
}

export function HomeScreen() {
  const nav = useNavigation<Nav>();
  const { t } = useTranslation();
  const { play, speaking } = useVoice();
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    // Greet on mount so the child hears the mascot straight away.
    const id = setTimeout(() => play('greeting'), 300);
    return () => clearTimeout(id);
  }, [play]);

  const tiles = [
    { id: 'numbers', title: t('module.numbers'), color: moduleColors.numbers, illu: <NumIllu />, voice: 'module.numbers' as const, go: () => nav.navigate('Numbers') },
    { id: 'colors', title: t('module.colors'), color: moduleColors.colors, illu: <ColorIllu />, voice: 'module.colors' as const, go: () => nav.navigate('Stub', { module: 'colors' }) },
    { id: 'animals', title: t('module.animals'), color: moduleColors.animals, illu: <AniIllu />, voice: 'module.animals' as const, go: () => nav.navigate('Stub', { module: 'animals' }) },
    { id: 'directions', title: t('module.directions'), color: moduleColors.directions, illu: <DirIllu />, voice: 'module.directions' as const, go: () => nav.navigate('Stub', { module: 'directions' }) },
    { id: 'flags', title: t('module.flags'), color: moduleColors.flags, illu: <FlagIllu />, voice: 'module.flags' as const, go: () => nav.navigate('Stub', { module: 'flags' }) },
  ];

  const cycleLocale = async () => {
    const idx = SUPPORTED_LOCALES.indexOf(currentLocale());
    const next = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
    await setLocale(next);
    void play('greeting');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.cream }}>
      <View style={{ flex: 1, padding: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: typography.lg, fontWeight: '800', color: palette.ink }}>
            {t('home.greeting')}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('parent.gate.title')}
            onPress={() => setGateOpen(true)}
            hitSlop={16}
            style={[
              {
                width: 56,
                height: 56,
                borderRadius: radius.pill,
                backgroundColor: palette.white,
                alignItems: 'center',
                justifyContent: 'center',
              },
              shadow.soft,
            ]}
          >
            <Svg width={28} height={28} viewBox="0 0 24 24">
              <Path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.8 7.1 18.2l.9-5.5-4-3.9 5.6-.8L12 3z"
                fill={palette.sunny} stroke={palette.ink} strokeWidth={1.4} strokeLinejoin="round" />
            </Svg>
          </Pressable>
        </View>

        <View
          style={{
            flex: 1,
            marginTop: spacing.lg,
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: spacing.md,
          }}
        >
          {tiles.map((t) => (
            <ModuleTile
              key={t.id}
              title={t.title}
              color={t.color}
              illustration={t.illu}
              onPress={() => {
                void play(t.voice);
                setTimeout(t.go, 350);
              }}
            />
          ))}
        </View>

        <View style={{ alignSelf: 'flex-start' }}>
          <Mascot state={speaking ? 'speak' : 'idle'} onTap={() => play('greeting')} />
        </View>
      </View>

      <ParentGate
        visible={gateOpen}
        onClose={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          setTimeout(cycleLocale, 200);
        }}
      />
    </SafeAreaView>
  );
}
