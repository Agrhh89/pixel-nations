import type { Cell } from "../types";
import type { NationGold } from "../types/NationGold";

import { canCaptureCell } from "../rules/canCaptureCell";
import { getAiAttackTargets } from "./getAiAttackTargets";

import { CELL_HP } from "../config/gameConfig";
import {
    CAPTURE_COST,
    ATTACK_COST,
} from "../config/economy";

export function makeAiMove(
    map: Cell[][],
    nation: string,
    nationGold: NationGold
) {
    console.log("Ход страны:", nation);

    const newMap = map.map((row) =>
        row.map((cell) => ({ ...cell }))
    );

    // ===========================
    // Сначала пробуем атаковать
    // ===========================

    const attackTargets = getAiAttackTargets(
        newMap,
        nation
    );

    console.log(
        nation,
        "attackTargets:",
        attackTargets.length
    );

    if (
        attackTargets.length > 0 &&
        nationGold[nation] >= ATTACK_COST
    ) {
        const target =
            attackTargets[
                Math.floor(
                    Math.random() *
                        attackTargets.length
                )
            ];

        const cell =
            newMap[target.y][target.x];

        cell.hp--;

        if (cell.hp <= 0) {
            cell.owner = nation;
            cell.hp = CELL_HP;
            cell.isCapital = false;
        }

        nationGold = {
            ...nationGold,
            [nation]:
                nationGold[nation] -
                ATTACK_COST,
        };

        return {
            map: newMap,
            nationGold,
        };
    }

    // ===========================
    // Если атаки нет — пробуем захват
    // ===========================

    if (nationGold[nation] < CAPTURE_COST) {
        return {
            map,
            nationGold,
        };
    }

    const possibleMoves: {
        x: number;
        y: number;
    }[] = [];

    for (
        let y = 0;
        y < newMap.length;
        y++
    ) {
        for (
            let x = 0;
            x < newMap[y].length;
            x++
        ) {
            if (
                canCaptureCell(
                    newMap,
                    x,
                    y,
                    nation
                )
            ) {
                possibleMoves.push({
                    x,
                    y,
                });
            }
        }
    }

    console.log(
        nation,
        "possibleMoves:",
        possibleMoves.length
    );

    if (possibleMoves.length === 0) {
        return {
            map,
            nationGold,
        };
    }

    const randomMove =
        possibleMoves[
            Math.floor(
                Math.random() *
                    possibleMoves.length
            )
        ];

    const cell =
        newMap[randomMove.y][
            randomMove.x
        ];

    cell.owner = nation;
    cell.hp = CELL_HP;

    nationGold = {
        ...nationGold,
        [nation]:
            nationGold[nation] -
            CAPTURE_COST,
    };

    return {
        map: newMap,
        nationGold,
    };
}