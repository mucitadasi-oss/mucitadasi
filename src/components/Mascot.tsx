import { memo, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
} from 'react-native-reanimated';
import Svg, { Circle, Rect, Path, G } from 'react-native-svg';

import { palette } from '@/theme/tokens';

export type MascotState = 'idle' | 'speak' | 'celebrate';

type Props = {
  state?: MascotState;
  size?: number;
  onTap?: () => void;
};

/**
 * Miko, the friendly robot mascot. Tap to replay the last voice prompt.
 * Three animation states drive the body:
 *   idle: gentle float
 *   speak: mouth pulses while audio plays
 *   celebrate: spin + bounce
 */
export const Mascot = memo(function Mascot({ state = 'idle', size = 120, onTap }: Props) {
  const float = useSharedValue(0);
  const mouth = useSharedValue(1);
  const spin = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(float);
    cancelAnimation(mouth);
    cancelAnimation(spin);

    if (state === 'idle' || state === 'speak') {
      float.value = withRepeat(
        withSequence(
          withTiming(-6, { duration: 900, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      );
    } else {
      float.value = withTiming(0, { duration: 200 });
    }

    if (state === 'speak') {
      mouth.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 180 }),
          withTiming(0.8, { duration: 180 }),
        ),
        -1,
        true,
      );
    } else {
      mouth.value = withTiming(1, { duration: 120 });
    }

    if (state === 'celebrate') {
      spin.value = withSequence(
        withTiming(-8, { duration: 120 }),
        withRepeat(
          withSequence(
            withTiming(8, { duration: 220 }),
            withTiming(-8, { duration: 220 }),
          ),
          4,
          true,
        ),
        withTiming(0, { duration: 160 }),
      );
    } else {
      spin.value = withTiming(0, { duration: 120 });
    }
  }, [state, float, mouth, spin]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }, { rotate: `${spin.value}deg` }],
  }));
  const mouthStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: mouth.value }] }));

  const content = (
    <Animated.View style={bodyStyle}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <G>
          {/* Antenna */}
          <Rect x="56" y="6" width="8" height="20" rx="4" fill={palette.ink} />
          <Circle cx="60" cy="6" r="6" fill={palette.coral} />
          {/* Head */}
          <Rect x="18" y="24" width="84" height="68" rx="22" fill={palette.sky} />
          {/* Cheeks */}
          <Circle cx="32" cy="66" r="6" fill={palette.coral} opacity={0.75} />
          <Circle cx="88" cy="66" r="6" fill={palette.coral} opacity={0.75} />
          {/* Eyes */}
          <Circle cx="44" cy="54" r="8" fill={palette.white} />
          <Circle cx="76" cy="54" r="8" fill={palette.white} />
          <Circle cx="46" cy="56" r="4" fill={palette.ink} />
          <Circle cx="78" cy="56" r="4" fill={palette.ink} />
          {/* Body */}
          <Rect x="30" y="88" width="60" height="26" rx="14" fill={palette.lavender} />
        </G>
      </Svg>
      {/* Mouth overlay that scales with speech */}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: size * 0.41,
            top: size * 0.56,
            width: size * 0.18,
            height: size * 0.08,
            borderRadius: size * 0.04,
            backgroundColor: palette.ink,
          },
          mouthStyle,
        ]}
      />
    </Animated.View>
  );

  if (!onTap) return <View>{content}</View>;
  return (
    <Pressable onPress={onTap} hitSlop={12} accessibilityRole="button">
      {content}
    </Pressable>
  );
});
