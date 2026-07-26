export function onPointerDown(
  e: any,
  isDraggingRef: React.MutableRefObject<boolean>,
  lastMousePositionRef: React.MutableRefObject<{ x: number; y: number }>
) {
  isDraggingRef.current = true;
  lastMousePositionRef.current = { x: e.global.x, y: e.global.y };
}

export function onPointerUp(
  isDraggingRef: React.MutableRefObject<boolean>
) {
  isDraggingRef.current = false;
}

export function handleDrag(
  event: any,
  mapLayer: any,
  hoverLayer: any,
  isDraggingRef: React.MutableRefObject<boolean>,
  lastMousePositionRef: React.MutableRefObject<{ x: number; y: number }>
) {
  if (!isDraggingRef.current || !mapLayer) return;

  const dx = event.global.x - lastMousePositionRef.current.x;
  const dy = event.global.y - lastMousePositionRef.current.y;

  mapLayer.x += dx;
  mapLayer.y += dy;

  if (hoverLayer) {
    hoverLayer.x += dx;
    hoverLayer.y += dy;
  }

  lastMousePositionRef.current = { x: event.global.x, y: event.global.y };
}