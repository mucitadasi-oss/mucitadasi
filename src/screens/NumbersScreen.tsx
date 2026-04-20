import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { palette, radius, shadow, spacing, tap, typography } from '@/theme/tokens';
import { Mascot } from '@/components/Mascot';
import { BigButton } from '@/components/BigButton';
import { StarTray, STAR_TRAY_MAX } from '@/components/StarTray';
import { useVoice } from '@/audio/useVoice';
import type { RootStackParamList } from '@/navigation/RootStack';
import {
  pickRandomTheme,
  pickTargetCount,
  pickTwoChoices,
  type NumbersTheme,
} from '@/games/numbers/config';
import { TapToCount } from '@/games/numbers/TapToCount';
import { DragTheDigit } from '@/games/numbers/DragTheDigit';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Numbers'>;

type GameId = 'tap' | 'drag';
type Phase = 'choose' | 'demo' | 'prompt' | 'action' | 'celebrate';

/**
 * Orchestrates the full micro-loop for each round:
 *   choose → demo (mascot imitation) → prompt → action → celebrate
 * Keeps each round to ~5–10 seconds, rotates theme + game for repetition-with-variation,
 * and fills the StarTray as positive progression only (no score / no leaderboard).
 */
export function NumbersScreen() {
  const nav = useNavigation<Nav>();
  const { t } = useTranslation();
  const { play, speaking } = useVoice();

  const [stars, setStars] = useState(0);
  const [game, setGame] = useState<GameId>('tap');
  const [theme, setTheme] = useState<NumbersTheme>(() => pickRandomTheme());
  const [count, setCount] = useState<number>(() => pickTargetCount());
  const [choices, setChoices] = useState<[NumbersTheme, NumbersTheme]>(() => pickTwoChoices());
  const [phase, setPhase] = useState<Phase>('choose');
  const phaseTimers = useRef<number[]>([]);

  const clearTimers = () => {
    phaseTimers.current.forEach((id) => clearTimeout(id));
    phaseTimers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const startRound = useCallback(
    (chosen: NumbersTheme) => {
      clearTimers();
      setTheme(chosen);
      // Tap game follows the full demo-prompt-action-celebrate loop; drag game skips
      // demo (the oversized digits are self-evident) and jumps to action with a prompt.
      if (game === 'tap') {
        setPhase('demo');
        void play('game.countThem');
        phaseTimers.current.push(
          setTimeout(() => setPhase('prompt'), 1400) as unknown as number,
        );
        phaseTimers.current.push(
          setTimeout(() => setPhase('action'), 2200) as unknown as number,
        );
      } else {
        setPhase('prompt');
        void play('game.howMany');
        phaseTimers.current.push(
          setTimeout(() => setPhase('action'), 900) as unknown as number,
        );
      }
    },
    [game, play],
  );

  const finishRound = useCallback(() => {
    setPhase('celebrate');
    void play('game.amazing');
    setStars((s) => (s >= STAR_TRAY_MAX ? 1 : s + 1));
    // Short celebration, then set up the next round (repetition with variation:
    // new theme, and flip between the two mini-games).
    phaseTimers.current.push(
      setTimeout(() => {
        const nextGame: GameId = game === 'tap' ? 'drag' : 'tap';
        const nextTheme = pickRandomTheme(theme.id);
        setGame(nextGame);
        setCount(pickTargetCount());
        setChoices(pickTwoChoices(nextTheme.id));
        setPhase('choose');
      }, 1600) as unknown as number,
    );
  }, [game, theme.id, play]);

  // Announce choice options when we enter the choose phase.
  useEffect(() => {
    if (phase === 'choose') {
      const id = setTimeout(() => play('game.howMany'), 200);
      phaseTimers.current.push(id as unknown as number);
    }
  }, [phase, play]);

  const header = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Pressable
        onPress={() => nav.goBack()}
        hitSlop={16}
        accessibilityRole="button"
        accessibilityLabel={t('action.back')}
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
        <Text style={{ fontSize: typography.lg, fontWeight: '800', color: palette.ink }}>‹</Text>
      </Pressable>
      <StarTray count={stars} />
      <View style={{ width: 56 }} />
    </View>
  );

  const prompt =
    phase === 'choose'
      ? t('game.howMany')
      : phase === 'demo' || phase === 'prompt'
        ? t('game.countThem')
        : phase === 'celebrate'
          ? t('game.amazing')
          : '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.cream }}>
      <View style={{ flex: 1, padding: spacing.lg }}>
        {header}

        <Text
          style={{
            marginTop: spacing.md,
            fontSize: typography.md,
            fontWeight: '800',
            color: palette.ink,
            textAlign: 'center',
            minHeight: typography.md + 8,
          }}
        >
          {prompt}
        </Text>

        <View style={{ flex: 1, justifyContent: 'center' }}>
          {phase === 'choose' ? (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                gap: spacing.lg,
              }}
            >
              {choices.map((c) => (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityLabel={c.id}
                  onPress={() => startRound(c)}
                  style={[
                    {
                      width: 140,
                      height: 160,
                      borderRadius: radius.lg,
                      backgroundColor: c.color,
                      alignItems: 'center',
                      justifyContent: 'center',
                    },
                    shadow.soft,
                  ]}
                >
                  <Text style={{ fontSize: 72 }}>{c.emoji}</Text>
                </Pressable>
              ))}
            </View>
          ) : game === 'tap' ? (
            <TapToCount theme={theme} count={count} phase={phase === 'choose' ? 'prompt' : phase} onComplete={finishRound} />
          ) : (
            <DragTheDigit theme={theme} count={count} onComplete={finishRound} />
          )}
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
          }}
        >
          <Mascot
            state={phase === 'celebrate' ? 'celebrate' : speaking ? 'speak' : 'idle'}
            onTap={() => {
              // Replay the current prompt; never punish an extra tap.
              if (phase === 'demo' || phase === 'prompt' || phase === 'action') {
                void play(game === 'tap' ? 'game.countThem' : 'game.howMany');
              } else if (phase === 'celebrate') {
                void play('game.amazing');
              } else {
                void play('game.howMany');
              }
            }}
          />
          {phase === 'action' ? (
            <BigButton
              label={t('action.again')}
              color={palette.lavender}
              minWidth={120}
              onPress={() => {
                // Soft redo: re-enter the same round with same theme/count.
                setPhase('prompt');
                setTimeout(() => setPhase('action'), 500);
              }}
            />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
