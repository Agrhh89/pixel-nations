import type { Cell } from "../types";
import { canAttackCell } from "../rules/canAttackCell";

import { PLAYER_COUNTRY } from "../config/gameConfig";

export function getAiAttackTargets(
    map: Cell[][],
    nation: string
) {
    const targets: {
        x: number;
        y: number;
    }[] = [];

    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {

            const cell = map[y][x];

            if (cell.owner !== PLAYER_COUNTRY) {
                continue;
            }

            if (
                canAttackCell(
                    map,
                    x,
                    y,
                    nation
                )
            ) {
                targets.push({
                    x,
                    y,
                });
            }
        }
    }

    return targets;
}