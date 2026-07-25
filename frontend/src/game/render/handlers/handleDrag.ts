import { Container, FederatedPointerEvent } from "pixi.js";

export function onPointerDown(
    event: FederatedPointerEvent,
    isDraggingRef: React.MutableRefObject<boolean>,
    lastMousePositionRef: React.MutableRefObject<{ x: number; y: number }>
) {
    const mouseEvent = event.nativeEvent as PointerEvent;

    if (mouseEvent.button !== 1) {
        return;
    }

    isDraggingRef.current = true;

    lastMousePositionRef.current = {
        x: event.global.x,
        y: event.global.y,
    };
}

export function onPointerUp(
    isDraggingRef: React.MutableRefObject<boolean>
) {
    isDraggingRef.current = false;
}

export function handleDrag(
    event: FederatedPointerEvent,
    mapLayer: Container,
    hoverLayer: Container | null,
    isDraggingRef: React.MutableRefObject<boolean>,
    lastMousePositionRef: React.MutableRefObject<{ x: number; y: number }>
) {
    if (!isDraggingRef.current) {
        return;
    }

    const dx =
        event.global.x -
        lastMousePositionRef.current.x;

    const dy =
        event.global.y -
        lastMousePositionRef.current.y;

    mapLayer.x += dx;
    mapLayer.y += dy;

    if (hoverLayer) {
        hoverLayer.x += dx;
        hoverLayer.y += dy;
    }

    lastMousePositionRef.current = {
        x: event.global.x,
        y: event.global.y,
    };
}