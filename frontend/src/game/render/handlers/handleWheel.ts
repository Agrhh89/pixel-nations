import { MIN_ZOOM, MAX_ZOOM, ZOOM_STEP } from "@/game/config";

export function handleWheel(
  event: WheelEvent,
  mapLayer: any,
  hoverLayer: any
) {
  event.preventDefault();

  const oldScale = mapLayer.scale.x;
  const direction = event.deltaY > 0 ? -1 : 1;
  const newScale = Math.max(
    MIN_ZOOM,
    Math.min(MAX_ZOOM, oldScale + direction * ZOOM_STEP)
  );

  // Координаты мыши относительно canvas
  const mouseX = event.offsetX;
  const mouseY = event.offsetY;

  // Где находится точка под мышью в локальных координатах карты ДО зума
  const localX = (mouseX - mapLayer.x) / oldScale;
  const localY = (mouseY - mapLayer.y) / oldScale;

  // Применяем масштаб
  mapLayer.scale.set(newScale);
  if (hoverLayer) hoverLayer.scale.set(newScale);

  // Сдвигаем карту, чтобы эта же точка осталась под мышью
  mapLayer.x = mouseX - localX * newScale;
  mapLayer.y = mouseY - localY * newScale;

  if (hoverLayer) {
    hoverLayer.x = mapLayer.x;
    hoverLayer.y = mapLayer.y;
  }
}