import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSequence,
  withTiming,
  useSharedValue,
  withDelay,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import Svg, { Path } from 'react-native-svg';

import { palette, radius, spacing } from '@/theme/tokens';

const MAX = 5;

function Star({ filled }: { filled: boolean }) {
  const scale = useSharedValue(filled ? 1 : 0.9);
  useEffect(() => {
    if (filled) {
      scale.value = withSequence(
        withTiming(1.3, { duration: 180 }),
        withTiming(1, { duration: 200 }),
      );
    } else {
      scale.value = withTiming(0.9, { duration: 120 });
    }
  }, [filled, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={style}>
      <Svg width={36} height={36} viewBox="0 0 24 24">
        <Path
          d="M12 2l2.9 6.3 6.8.7-5.1 4.7 1.5 6.7L12 16.9 5.9 20.4l1.5-6.7L2.3 9l6.8-.7L12 2z"
          fill={filled ? palette.sunny : palette.cream}
          stroke={palette.ink}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}

/**
 * Progression-without-pressure: stars fill one at a time. No numbers, no leaderboard.
 */
export function StarTray({ count }: { count: number }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.xs,
        padding: spacing.sm,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(255,255,255,0.7)',
      }}
      accessibilityLabel={`Stars ${count} of ${MAX}`}
    >
      {Array.from({ length: MAX }, (_, i) => (
        <Star key={i} filled={i < count} />
      ))}
    </View>
  );
}

export const STAR_TRAY_MAX = MAX;
