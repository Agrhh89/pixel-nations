import { CELL_SIZE } from "@/game/config";

export function getCellCoordsFromEvent(global: any, container: any) {
    const local = container.toLocal(global);
    const cellX = Math.floor(local.x / CELL_SIZE);
    const cellY = Math.floor(local.y / CELL_SIZE);
    return { cellX, cellY };
}