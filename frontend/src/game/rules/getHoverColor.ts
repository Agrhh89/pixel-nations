import type { Cell } from "../types";

import { canCaptureCell } from "./canCaptureCell";
import { canAttackCell } from "./canAttackCell";

export function getHoverColor(
    map: Cell[][],
    x: number,
    y: number,
    country: string
) {
    const cell = map[y]?.[x];

    if (!cell) {
        return 0x666666;
    }

    if (cell.owner === country) {
        return 0xffffff;
    }

    if (
        canAttackCell(
            map,
            x,
            y,
            country
        )
    ) {
        return 0xff0000;
    }

    if (
        canCaptureCell(
            map,
            x,
            y,
            country
        )
    ) {
        return 0x00ff00;
    }

    return 0x666666;
}