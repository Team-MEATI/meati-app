import { useRef } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import type { CropRect } from '@/lib/label-photo';

/**
 * 라벨 영역을 고르는 틀 (Figma 28:5278 Viewfinder)
 * 네 모서리를 끌면 크기가, 안쪽을 끌면 위치가 바뀐다. 사진 밖으로는 나가지 않는다.
 */
type Props = {
  /** 화면에 그려진 사진 크기 (px) */
  width: number;
  height: number;
  rect: CropRect;
  onChange: (rect: CropRect) => void;
  disabled?: boolean;
};

const CORNERS = [
  { id: 'top left', x: 'left', y: 'top' },
  { id: 'top right', x: 'right', y: 'top' },
  { id: 'bottom left', x: 'left', y: 'bottom' },
  { id: 'bottom right', x: 'right', y: 'bottom' },
] as const;

type Corner = (typeof CORNERS)[number];

/** 틀의 최소 크기 · 모서리를 잡는 영역 (px) */
const MIN_SIZE = 72;
const TOUCH = 48;
const CORNER = 27;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function CropBox({ width, height, rect, onChange, disabled }: Props) {
  // 작은 사진에서도 틀이 뒤집히지 않게 한다
  const minW = Math.min(1, MIN_SIZE / width);
  const minH = Math.min(1, MIN_SIZE / height);

  /** 끌기 시작했을 때의 틀(from)에서 (dx, dy) px 만큼 옮긴 틀 */
  const move = (corner: Corner | null) => (from: CropRect, dxPx: number, dyPx: number) => {
    if (disabled) return;
    const dx = dxPx / width;
    const dy = dyPx / height;
    if (!corner) {
      const mx = clamp(dx, -from.left, 1 - from.right);
      const my = clamp(dy, -from.top, 1 - from.bottom);
      onChange({ left: from.left + mx, right: from.right + mx, top: from.top + my, bottom: from.bottom + my });
      return;
    }
    const next = { ...from };
    if (corner.x === 'left') next.left = clamp(from.left + dx, 0, from.right - minW);
    else next.right = clamp(from.right + dx, from.left + minW, 1);
    if (corner.y === 'top') next.top = clamp(from.top + dy, 0, from.bottom - minH);
    else next.bottom = clamp(from.bottom + dy, from.top + minH, 1);
    onChange(next);
  };

  const box = {
    left: rect.left * width,
    top: rect.top * height,
    width: (rect.right - rect.left) * width,
    height: (rect.bottom - rect.top) * height,
  };

  return (
    <>
      <DragArea rect={rect} onDrag={move(null)} accessibilityLabel="Crop area" style={[styles.box, box]}>
        <View style={[styles.gridV, { left: '33.3%' }]} />
        <View style={[styles.gridV, { left: '66.6%' }]} />
        <View style={[styles.gridH, { top: '33.3%' }]} />
        <View style={[styles.gridH, { top: '66.6%' }]} />
      </DragArea>
      {CORNERS.map((c) => (
        <DragArea
          key={c.id}
          rect={rect}
          onDrag={move(c)}
          accessibilityLabel={`Crop ${c.id} corner`}
          style={[
            styles.touch,
            {
              left: box.left + (c.x === 'left' ? 0 : box.width) - TOUCH / 2,
              top: box.top + (c.y === 'top' ? 0 : box.height) - TOUCH / 2,
            },
          ]}
        >
          <View
            style={[
              styles.corner,
              c.x === 'left' ? styles.cornerLeft : styles.cornerRight,
              c.y === 'top' ? styles.cornerTop : styles.cornerBottom,
              c.x === 'left' && c.y === 'top' && { borderTopLeftRadius: 12 },
              c.x === 'right' && c.y === 'top' && { borderTopRightRadius: 12 },
              c.x === 'left' && c.y === 'bottom' && { borderBottomLeftRadius: 12 },
              c.x === 'right' && c.y === 'bottom' && { borderBottomRightRadius: 12 },
            ]}
          />
        </DragArea>
      ))}
    </>
  );
}

type DragAreaProps = ViewProps & { rect: CropRect; onDrag: (from: CropRect, dx: number, dy: number) => void };

/** 누른 곳에서 얼마나 끌었는지 알려준다 */
function DragArea({ rect, onDrag, ...props }: DragAreaProps) {
  const start = useRef<{ x: number; y: number; rect: CropRect } | null>(null);
  const end = () => {
    start.current = null;
  };
  return (
    <View
      {...props}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={({ nativeEvent: e }) => {
        start.current = { x: e.pageX, y: e.pageY, rect };
      }}
      onResponderMove={({ nativeEvent: e }) => {
        const s = start.current;
        if (s) onDrag(s.rect, e.pageX - s.x, e.pageY - s.y);
      }}
      onResponderRelease={end}
      onResponderTerminate={end}
    />
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#F5EFE6',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 131, 82, 0.37)',
  },
  gridV: { position: 'absolute', top: 0, bottom: 0, width: 1.8, backgroundColor: 'rgba(245, 239, 230, 0.44)' },
  gridH: { position: 'absolute', left: 0, right: 0, height: 2.8, backgroundColor: 'rgba(245, 239, 230, 0.44)' },
  touch: { position: 'absolute', width: TOUCH, height: TOUCH },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: '#FF4F00' },
  cornerLeft: { left: TOUCH / 2 - 2.5, borderLeftWidth: 5 },
  cornerRight: { right: TOUCH / 2 - 2.5, borderRightWidth: 5 },
  cornerTop: { top: TOUCH / 2 - 2.5, borderTopWidth: 5 },
  cornerBottom: { bottom: TOUCH / 2 - 2.5, borderBottomWidth: 5 },
});
