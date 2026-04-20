import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { palette, radius, shadow, spacing, typography } from '@/theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPass: () => void;
};

const CLOUD_CX = 180;
const CLOUD_CY = 80;
const HIT_RADIUS = 60;

export function ParentGate({ visible, onClose, onPass }: Props) {
  const { t } = useTranslation();
  const [passed, setPassed] = useState(false);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  const handleSettle = (x: number, y: number) => {
    const dx = x - CLOUD_CX;
    const dy = y - CLOUD_CY;
    if (Math.hypot(dx, dy) < HIT_RADIUS) {
      setPassed(true);
      onPass();
    } else {
      tx.value = withSpring(0);
      ty.value = withSpring(0);
    }
  };

  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      tx.value = e.translationX;
      ty.value = e.translationY;
    })
    .onEnd(() => {
      // Star start position is approx (60, 200) in our 240x240 stage
      const starX = 60 + tx.value;
      const starY = 200 + ty.value;
      runOnJS(handleSettle)(starX, starY);
    });

  const starStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.35)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.lg,
        }}
      >
        <View
          style={[
            {
              width: 320,
              padding: spacing.lg,
              borderRadius: radius.lg,
              backgroundColor: palette.cream,
              alignItems: 'center',
            },
            shadow.lift,
          ]}
        >
          <Text style={{ fontSize: typography.md, fontWeight: '800', color: palette.ink }}>
            {t('parent.gate.title')}
          </Text>
          <Text style={{ fontSize: typography.sm, color: palette.ink, marginTop: spacing.xs }}>
            {t('parent.gate.help')}
          </Text>

          <View style={{ width: 240, height: 240, marginTop: spacing.md }}>
            {/* Cloud target */}
            <Svg width={240} height={240} style={{ position: 'absolute' }}>
              <Circle cx={CLOUD_CX} cy={CLOUD_CY} r={36} fill={palette.sky} opacity={passed ? 1 : 0.6} />
              <Circle cx={CLOUD_CX - 22} cy={CLOUD_CY + 4} r={24} fill={palette.sky} opacity={passed ? 1 : 0.6} />
              <Circle cx={CLOUD_CX + 22} cy={CLOUD_CY + 6} r={26} fill={palette.sky} opacity={passed ? 1 : 0.6} />
            </Svg>
            {/* Draggable star */}
            <GestureDetector gesture={gesture}>
              <Animated.View
                style={[
                  { position: 'absolute', left: 60 - 24, top: 200 - 24 },
                  starStyle,
                ]}
              >
                <Svg width={48} height={48} viewBox="0 0 24 24">
                  <Path
                    d="M12 2l2.9 6.3 6.8.7-5.1 4.7 1.5 6.7L12 16.9 5.9 20.4l1.5-6.7L2.3 9l6.8-.7L12 2z"
                    fill={palette.sunny}
                    stroke={palette.ink}
                    strokeWidth={1.4}
                    strokeLinejoin="round"
                  />
                </Svg>
              </Animated.View>
            </GestureDetector>
          </View>

          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={{ marginTop: spacing.md, padding: spacing.sm }}
            accessibilityRole="button"
          >
            <Text style={{ color: palette.ink, fontWeight: '700' }}>×</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
