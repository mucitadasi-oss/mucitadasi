import { type ReactNode, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { palette, radius, shadow, spacing, tap, typography } from '@/theme/tokens';
import { useVoice } from '@/audio/useVoice';
import type { VoiceKey } from '@/audio/manifest';

type Props = {
  label?: string;
  icon?: ReactNode;
  color?: string;
  onPress?: () => void;
  voiceKey?: VoiceKey;
  minWidth?: number;
  testID?: string;
};

export function BigButton({
  label,
  icon,
  color = palette.sunny,
  onPress,
  voiceKey,
  minWidth = 160,
  testID,
}: Props) {
  const scale = useSharedValue(1);
  const { play } = useVoice();

  const handlePress = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (voiceKey) void play(voiceKey);
    onPress?.();
  }, [onPress, play, voiceKey]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPressIn={() => (scale.value = withSpring(0.94, { damping: 12 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 10 }))}
      onPress={handlePress}
      hitSlop={12}
    >
      <Animated.View
        style={[
          {
            minWidth,
            minHeight: tap.min,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            borderRadius: radius.pill,
            backgroundColor: color,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: spacing.sm,
          },
          shadow.soft,
          animatedStyle,
        ]}
      >
        {icon ? <View>{icon}</View> : null}
        {label ? (
          <Text
            style={{
              fontSize: typography.md,
              fontWeight: '800',
              color: palette.ink,
              letterSpacing: 0.2,
            }}
          >
            {label}
          </Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}
