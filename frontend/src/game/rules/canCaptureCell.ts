import type { Cell } from "../types";
import { hasFriendlyNeighbor } from "../utils/hasFriendlyNeighbor";

export function canCaptureCell(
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

    const hasTerritory = map
        .flat()
        .some(
            (cell) =>
                cell.owner === country
        );

    if (!hasTerritory) {
        return true;
    }

    return hasFriendlyNeighbor(
        map,
        x,
        y,
        country
    );
}