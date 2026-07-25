import type { Container, PointData } from "pixi.js";
import { CELL_SIZE } from "../config/gameConfig";

/**
 * Переводит мировые координаты клика/мыши Pixi в координаты клетки сетки (cellX, cellY)
 */
export function getCellCoordsFromEvent(
    globalPos: PointData,
    layer: Container
): { cellX: number; cellY: number } {
    const worldX = (globalPos.x - layer.x) / layer.scale.x;
    const worldY = (globalPos.y - layer.y) / layer.scale.y;

    return {
        cellX: Math.floor(worldX / CELL_SIZE),
        cellY: Math.floor(worldY / CELL_SIZE),
    };
}