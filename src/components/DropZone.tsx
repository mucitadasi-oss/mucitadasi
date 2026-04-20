import { type ReactNode, forwardRef, useImperativeHandle, useRef } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';

import { palette, radius, shadow, tap } from '@/theme/tokens';

export type DropZoneRect = { x: number; y: number; width: number; height: number };
export type DropZoneHandle = { getRect: () => DropZoneRect | null };

type Props = {
  children?: ReactNode;
  color?: string;
  size?: number;
};

/**
 * A rounded target area that parents can hit-test against using the measured rect.
 * Errorless design: misses produce a gentle snap-back from the DragItem — the zone
 * itself never rejects loudly.
 */
export const DropZone = forwardRef<DropZoneHandle, Props>(function DropZone(
  { children, color = palette.cream, size = tap.min * 1.5 },
  ref,
) {
  const rect = useRef<DropZoneRect | null>(null);

  useImperativeHandle(ref, () => ({ getRect: () => rect.current }), []);

  const onLayout = (e: LayoutChangeEvent) => {
    const { x, y, width, height } = e.nativeEvent.layout;
    rect.current = { x, y, width, height };
  };

  return (
    <View
      onLayout={onLayout}
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius.lg,
          backgroundColor: color,
          borderWidth: 4,
          borderStyle: 'dashed',
          borderColor: palette.ink + '33',
          alignItems: 'center',
          justifyContent: 'center',
        },
        shadow.soft,
      ]}
    >
      {children}
    </View>
  );
});
