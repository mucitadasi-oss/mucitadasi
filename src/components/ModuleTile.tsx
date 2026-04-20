import { type ReactNode, useCallback } from 'react';
import { Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { palette, radius, shadow, spacing, typography } from '@/theme/tokens';

type Props = {
  title: string;
  color: string;
  illustration: ReactNode;
  onPress: () => void;
  size?: number;
};

export function ModuleTile({ title, color, illustration, onPress, size = 150 }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  }, [onPress]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPressIn={() => (scale.value = withSpring(0.95, { damping: 12 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 10 }))}
      onPress={handle}
    >
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            backgroundColor: color,
            borderRadius: radius.lg,
            padding: spacing.md,
            alignItems: 'center',
            justifyContent: 'space-between',
          },
          shadow.soft,
          animated,
        ]}
      >
        <Animated.View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {illustration}
        </Animated.View>
        <Text
          numberOfLines={1}
          style={{
            fontSize: typography.sm,
            fontWeight: '800',
            color: palette.ink,
            textAlign: 'center',
          }}
        >
          {title}
        </Text>
      </Animated.View>
    </Pressable>
  );
}
