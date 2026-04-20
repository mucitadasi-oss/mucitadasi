import { useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { palette, radius, shadow, spacing, tap, typography } from '@/theme/tokens';
import { DragItem } from '@/components/DragItem';
import { DropZone } from '@/components/DropZone';
import { Confetti } from '@/components/Confetti';
import { useVoice } from '@/audio/useVoice';
import type { NumbersTheme } from './config';

type Props = {
  theme: NumbersTheme;
  count: number;
  onComplete: () => void;
};

/**
 * Errorless: any digit dropped onto the zone is accepted with a warm reaction,
 * but the correct one fires the big celebration. Off-zone releases spring back
 * softly — never a red X, never a "wrong" sound.
 */
// A drag is considered a "drop on the scene" if it moved more than this many
// pixels upward (digits live below the stage). Generous on purpose — 3-year-old
// motor control is imprecise and errorless design forgives messy aim.
const DROP_THRESHOLD_Y = 80;

export function DragTheDigit({ theme, count, onComplete }: Props) {
  const [celebrate, setCelebrate] = useState(false);
  const completedRef = useRef(false);
  const { play } = useVoice();

  // Pick three distinct digits and shuffle so the correct one isn't always first.
  const digits = useMemo(() => {
    const pool = new Set<number>([count]);
    while (pool.size < 3) pool.add(Math.min(9, Math.max(1, count + (Math.floor(Math.random() * 5) - 2))));
    return Array.from(pool).sort(() => Math.random() - 0.5);
  }, [count]);

  const onDrop = (digit: number, offset: { x: number; y: number }): boolean => {
    const hit = offset.y < -DROP_THRESHOLD_Y;
    if (!hit) return false;

    // Every hit feels good; the exactly-right digit celebrates bigger.
    if (digit === count && !completedRef.current) {
      completedRef.current = true;
      setCelebrate(true);
      void play('game.amazing');
      setTimeout(onComplete, 900);
    } else {
      void play('game.great');
    }
    return true;
  };

  return (
    <View style={{ alignItems: 'center', gap: spacing.lg }}>
      {/* Stage: objects + drop zone */}
      <View
        style={[
          {
            width: 320,
            height: 220,
            borderRadius: radius.lg,
            backgroundColor: theme.color + '22',
            padding: spacing.md,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-around',
          },
          shadow.soft,
        ]}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 180, justifyContent: 'center' }}>
          {Array.from({ length: count }, (_, i) => (
            <Text key={i} style={{ fontSize: 40, margin: 2 }}>{theme.emoji}</Text>
          ))}
        </View>
        <DropZone color={palette.white} size={120}>
          <Text style={{ fontSize: typography.md, fontWeight: '800', color: palette.ink, opacity: 0.5 }}>?</Text>
        </DropZone>
        {celebrate ? <Confetti width={320} height={220} /> : null}
      </View>

      {/* Draggable digits */}
      <View style={{ flexDirection: 'row', gap: spacing.lg }}>
        {digits.map((d) => (
          <DigitChip key={d} value={d} onDropEnd={(off) => onDrop(d, off)} />
        ))}
      </View>
    </View>
  );
}

function DigitChip({
  value,
  onDropEnd,
}: {
  value: number;
  onDropEnd: (offset: { x: number; y: number }) => boolean;
}) {
  return (
    <DragItem size={tap.min + 8} onDropEnd={onDropEnd}>
      <View
        style={[
          {
            width: tap.min + 8,
            height: tap.min + 8,
            borderRadius: radius.pill,
            backgroundColor: palette.sunny,
            alignItems: 'center',
            justifyContent: 'center',
          },
          shadow.soft,
        ]}
      >
        <Text style={{ fontSize: typography.xl, fontWeight: '800', color: palette.ink }}>
          {value}
        </Text>
      </View>
    </DragItem>
  );
}
