import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { palette, radius, shadow, spacing, tap, typography } from '@/theme/tokens';
import { Confetti } from '@/components/Confetti';
import type { NumbersTheme } from './config';

type Props = {
  theme: NumbersTheme;
  count: number;
  /** Fired when the child has tapped every object. */
  onComplete: () => void;
  /** Phase of the micro-loop the caller is orchestrating. */
  phase: 'demo' | 'prompt' | 'action' | 'celebrate';
};

type ItemState = { x: number; y: number; rot: number; tapped: boolean };

function layout(n: number): Pick<ItemState, 'x' | 'y' | 'rot'>[] {
  // Simple jittered grid within a 280×240 stage.
  const cols = Math.min(n, 5);
  const rows = Math.ceil(n / cols);
  const cellW = 280 / cols;
  const cellH = 240 / rows;
  const out: Pick<ItemState, 'x' | 'y' | 'rot'>[] = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    out.push({
      x: c * cellW + cellW / 2 + (Math.random() * 14 - 7),
      y: r * cellH + cellH / 2 + (Math.random() * 10 - 5),
      rot: Math.random() * 20 - 10,
    });
  }
  return out;
}

function Item({
  theme,
  pos,
  tapped,
  index,
  demoTarget,
  onTap,
}: {
  theme: NumbersTheme;
  pos: Pick<ItemState, 'x' | 'y' | 'rot'>;
  tapped: boolean;
  index: number;
  demoTarget: boolean;
  onTap: () => void;
}) {
  const scale = useSharedValue(1);
  const pop = useSharedValue(0);

  useEffect(() => {
    if (tapped) {
      scale.value = withSequence(
        withSpring(1.3, { damping: 8 }),
        withSpring(1, { damping: 12 }),
      );
      pop.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0, { duration: 700 }),
      );
    }
  }, [tapped, scale, pop]);

  useEffect(() => {
    if (demoTarget) {
      // Imitation: the mascot "uses" this item — glow + tiny hop.
      scale.value = withSequence(
        withSpring(1.2, { damping: 10 }),
        withSpring(1, { damping: 12 }),
      );
    }
  }, [demoTarget, scale]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }, { rotate: `${pos.rot}deg` }] }));
  const popStyle = useAnimatedStyle(() => ({
    opacity: pop.value,
    transform: [{ translateY: -24 * pop.value }, { scale: 0.8 + 0.4 * pop.value }],
  }));

  return (
    <Pressable
      onPress={onTap}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={theme.id}
      style={{
        position: 'absolute',
        left: pos.x - tap.min / 2,
        top: pos.y - tap.min / 2,
        width: tap.min,
        height: tap.min,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.Text style={[{ fontSize: 56 }, animStyle]}>
        {theme.emoji}
      </Animated.Text>
      <Animated.Text
        style={[
          {
            position: 'absolute',
            fontSize: typography.lg,
            fontWeight: '800',
            color: palette.ink,
          },
          popStyle,
        ]}
      >
        {index + 1}
      </Animated.Text>
    </Pressable>
  );
}

export function TapToCount({ theme, count, onComplete, phase }: Props) {
  const [items, setItems] = useState<ItemState[]>(() =>
    layout(count).map((p) => ({ ...p, tapped: false })),
  );
  const [tapsSoFar, setTapsSoFar] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    setItems(layout(count).map((p) => ({ ...p, tapped: false })));
    setTapsSoFar(0);
    completedRef.current = false;
  }, [count, theme.id]);

  const demoIndex = phase === 'demo' ? 0 : -1;

  const onItemTap = (i: number) => {
    if (phase !== 'action') return;
    Haptics.selectionAsync().catch(() => {});
    setItems((prev) => {
      if (prev[i].tapped) return prev;
      const next = prev.slice();
      next[i] = { ...next[i], tapped: true };
      const done = next.every((it) => it.tapped);
      const n = next.filter((it) => it.tapped).length;
      setTapsSoFar(n);
      if (done && !completedRef.current) {
        completedRef.current = true;
        // Yield so the final bounce can render, then celebrate.
        setTimeout(onComplete, 300);
      }
      return next;
    });
  };

  const stageBg = useMemo(() => theme.color + '22', [theme.color]);

  return (
    <View
      style={[
        {
          width: 320,
          height: 280,
          borderRadius: radius.lg,
          backgroundColor: stageBg,
          padding: spacing.md,
          alignSelf: 'center',
          overflow: 'hidden',
        },
        shadow.soft,
      ]}
    >
      {items.map((it, i) => (
        <Item
          key={i}
          theme={theme}
          pos={it}
          tapped={it.tapped}
          index={i}
          demoTarget={demoIndex === i}
          onTap={() => onItemTap(i)}
        />
      ))}

      {phase === 'celebrate' ? (
        <Confetti width={320} height={280} />
      ) : null}
    </View>
  );
}
