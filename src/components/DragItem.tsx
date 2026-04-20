import { type ReactNode, useCallback } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { shadow, tap } from '@/theme/tokens';

type Point = { x: number; y: number };

type Props = {
  children: ReactNode;
  /**
   * Called on drop with the item's final absolute-ish translation (dx, dy).
   * Return `true` to accept the drop (the item stays put); return `false` to
   * spring back to origin with a soft wiggle (errorless: no red X, no wrong sound).
   */
  onDropEnd?: (offset: Point) => boolean;
  size?: number;
};

export function DragItem({ children, onDropEnd, size = tap.min }: Props) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);

  const tick = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
  }, []);

  const gesture = Gesture.Pan()
    .onBegin(() => {
      scale.value = withSpring(1.15, { damping: 12 });
      runOnJS(tick)();
    })
    .onUpdate((e) => {
      tx.value = e.translationX;
      ty.value = e.translationY;
    })
    .onEnd(() => {
      const accepted = onDropEnd
        ? runOnJS(onDropEnd)({ x: tx.value, y: ty.value })
        : false;
      // Optimistic snap-back; the parent can choose to leave us in place by
      // rendering a different element when accepted.
      tx.value = withSequence(
        withTiming(tx.value * 0.2, { duration: 120 }),
        withSpring(0, { damping: 8, stiffness: 120 }),
      );
      ty.value = withSequence(
        withTiming(ty.value * 0.2, { duration: 120 }),
        withSpring(0, { damping: 8, stiffness: 120 }),
      );
      scale.value = withSpring(1, { damping: 10 });
    });

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
          shadow.soft,
          style,
        ]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
