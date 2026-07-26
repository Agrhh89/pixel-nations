import type { Cell } from "../types";

import { PLAYER_COUNTRY, PIXEL_HP, CAPTURE_COST } from "@/game/config"

import { canCaptureCell } from "../rules/canCaptureCell";

type CaptureResult = {
    map: Cell[][];
    movesSpent: boolean;
    goldSpent: number;
    hoveredCell: {
        x: number;
        y: number;
        owner: string |null;
        hp: number;
    };
};

export function captureCell(
    map: Cell[][],
    x: number,
    y: number
): CaptureResult | null {

    const newMap = map.map(row =>
        row.map(cell => ({ ...cell }))
    );

    const cell = newMap[y]?.[x];

    if (!cell) {
        return null;
    }

    if (
        !canCaptureCell(
            map,
            x,
            y,
            PLAYER_COUNTRY
        )
    ) {
        return null;
    }

    cell.owner = PLAYER_COUNTRY;
    cell.hp = PIXEL_HP;
    cell.isCapital = false;

    return {
        map: newMap,
        movesSpent: true,
        goldSpent: CAPTURE_COST,
        hoveredCell: {
            x,
            y,
            owner: PLAYER_COUNTRY,
            hp: PIXEL_HP,
        },
    };
}