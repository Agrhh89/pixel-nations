import type { Cell } from "../types";
import { hasFriendlyNeighbor } from "../utils/hasFriendlyNeighbor";

export function canAttackCell(
    map: Cell[][],
    x: number,
    y: number,
    country: string
) {
    const cell = map[y]?.[x];

    if (!cell) {
        return false;
    }

    if (cell.owner === country) {
        return false;
    }

    if (!cell.owner) {
        return false;
    }

    return hasFriendlyNeighbor(
        map,
        x,
        y,
        country
    );
}