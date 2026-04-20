import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '@/theme/tokens';

const COLORS = [palette.sunny, palette.coral, palette.mint, palette.sky, palette.lavender];

type PieceProps = {
  left: number;
  delay: number;
  color: string;
  distance: number;
  rotateTo: number;
};

function Piece({ left, delay, color, distance, rotateTo }: PieceProps) {
  const y = useSharedValue(0);
  const rot = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 120 }));
    y.value = withDelay(
      delay,
      withTiming(distance, { duration: 1200, easing: Easing.out(Easing.cubic) }),
    );
    rot.value = withDelay(delay, withTiming(rotateTo, { duration: 1200 }));
    opacity.value = withDelay(delay + 900, withTiming(0, { duration: 320 }));
  }, [delay, distance, rotateTo, opacity, y, rot]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }],
    opacity: opacity.value,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          left,
          width: 12,
          height: 16,
          borderRadius: 4,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

/**
 * Bursts confetti on mount. Parent re-mounts (via key) to fire a new burst.
 */
export function Confetti({ width = 320, height = 320, pieces = 28 }: { width?: number; height?: number; pieces?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: Math.random() * width,
        delay: Math.random() * 250,
        color: COLORS[i % COLORS.length],
        distance: height * (0.6 + Math.random() * 0.4),
        rotateTo: (Math.random() * 720) - 360,
      })),
    [pieces, width, height],
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width, height }}>
      {items.map((p, i) => (
        <Piece key={i} {...p} />
      ))}
    </View>
  );
}
