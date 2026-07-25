import { Container } from "pixi.js";

import { MIN_ZOOM, MAX_ZOOM, ZOOM_STEP } from "../../config/gameConfig";

export function handleWheel(
    event: WheelEvent,
    mapLayer: Container,
    hoverLayer: Container | null
) {
    event.preventDefault();

    const currentScale = mapLayer.scale.x;

    let newScale = currentScale;

    if (event.deltaY < 0) {
        newScale += ZOOM_STEP;
    } else {
        newScale -= ZOOM_STEP;
    }

    newScale = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, newScale)
    );

    mapLayer.scale.set(newScale);

    hoverLayer?.scale.set(newScale);
}