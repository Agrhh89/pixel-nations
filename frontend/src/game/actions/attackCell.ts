import type { Cell } from "../types";
import type { NationGold } from "../types/NationGold";

import { PLAYER_COUNTRY, CELL_HP } from "../config/gameConfig";
import { ATTACK_COST } from "../config/economy";

import { canAttackCell } from "../rules/canAttackCell";
import { destroyNation } from "../rules/destroyNation";

import { transferGold } from "../economy/transferGold";

type AttackResult = {
    map: Cell[][];
    movesSpent: boolean;
    goldSpent: number;
    hoveredCell: {
        x: number;
        y: number;
        owner: string | null;
        hp: number;
    };
    destroyedNation?: string;
    nationGold: NationGold;
};

export function attackCell(
    map: Cell[][],
    x: number,
    y: number,
    nationGold: NationGold
): AttackResult | null {

    const newMap = map.map(row =>
        row.map(cell => ({ ...cell }))
    );

    const cell = newMap[y]?.[x];

    if (!cell) {
        return null;
    }

    if (!cell.owner || cell.owner === PLAYER_COUNTRY) {
        return null;
    }

    if (!canAttackCell(map, x, y, PLAYER_COUNTRY)) {
        return null;
    }

    cell.hp--;

    let updatedGold: NationGold = {
        ...nationGold,
        [PLAYER_COUNTRY]:
            nationGold[PLAYER_COUNTRY] - ATTACK_COST,
    };

    if (cell.hp <= 0) {

        const defeatedNation = cell.owner;

        // Защита от null для TypeScript
        if (!defeatedNation) {
            return null;
        }

        if (cell.isCapital) {

            updatedGold = transferGold(
                updatedGold,
                PLAYER_COUNTRY,
                defeatedNation
            );

            const destroyedMap = destroyNation(
                newMap,
                defeatedNation
            );

            destroyedMap[y][x].owner = PLAYER_COUNTRY;
            destroyedMap[y][x].hp = CELL_HP;
            destroyedMap[y][x].isCapital = false;

            return {
                map: destroyedMap,
                movesSpent: true,
                goldSpent: ATTACK_COST,
                nationGold: updatedGold,
                destroyedNation: defeatedNation,
                hoveredCell: {
                    x,
                    y,
                    owner: PLAYER_COUNTRY,
                    hp: CELL_HP,
                },
            };
        }

        cell.owner = PLAYER_COUNTRY;
        cell.hp = CELL_HP;
        cell.isCapital = false;
    }

    return {
        map: newMap,
        movesSpent: true,
        goldSpent: ATTACK_COST,
        nationGold: updatedGold,
        hoveredCell: {
            x,
            y,
            owner: cell.owner,
            hp: cell.hp,
        },
    };
}