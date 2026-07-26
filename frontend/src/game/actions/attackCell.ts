import type { Cell, GameEvent, NationGold } from "@/game/types";
import { PLAYER_COUNTRY, PIXEL_HP, ATTACK_COST } from "@/game/config";
import { canAttackCell } from "../rules/canAttackCell";
import { destroyNation } from "../rules/destroyNation";
import { transferGold } from "../economy/transferGold";

export type AttackResult = {
    map: Cell[][];
    movesSpent: boolean;
    goldSpent: number;
    hoveredCell: { x: number; y: number; owner: string | null; hp: number };
    destroyedNation?: string;
    nationGold: NationGold;
    event: GameEvent;
};

export function attackCell(
    map: Cell[][],
    x: number,
    y: number,
    nationGold: NationGold
): AttackResult | null {
    const newMap = map.map((row) => row.map((cell) => ({ ...cell })));
    const cell = newMap[y]?.[x];

    if (!cell) return null;
    if (!cell.owner || cell.owner === PLAYER_COUNTRY) return null;
    if (!canAttackCell(map, x, y, PLAYER_COUNTRY)) return null;

    // ⬇️ СНАЧАЛА золото (тратится даже если щит блокирует урон)
    let updatedGold: NationGold = {
        ...nationGold,
        [PLAYER_COUNTRY]: nationGold[PLAYER_COUNTRY] - ATTACK_COST,
    };

    // Щит бункера — блокирует урон, но золото сгорает
    if (cell.shieldUntil && Date.now() < cell.shieldUntil) {
        cell.shieldUntil = 0;
        return {
            map: newMap,
            movesSpent: true,
            goldSpent: ATTACK_COST,
            nationGold: updatedGold,
            hoveredCell: { x, y, owner: cell.owner, hp: cell.hp },
            event: { type: 'attack', attacker: PLAYER_COUNTRY, target: cell.owner, x, y, hpLeft: cell.hp, timestamp: Date.now() },
        };
    }

    cell.hp -= 1;

    if (cell.hp <= 0) {
        const defeatedNation = cell.owner;
        if (!defeatedNation) return null;

        if (cell.isCapital) {
            updatedGold = transferGold(updatedGold, PLAYER_COUNTRY, defeatedNation);
            const destroyedMap = destroyNation(newMap, defeatedNation);
            destroyedMap[y][x].owner = PLAYER_COUNTRY;
            destroyedMap[y][x].hp = PIXEL_HP;
            destroyedMap[y][x].isCapital = false;

            return {
                map: destroyedMap,
                movesSpent: true,
                goldSpent: ATTACK_COST,
                nationGold: updatedGold,
                destroyedNation: defeatedNation,
                hoveredCell: { x, y, owner: PLAYER_COUNTRY, hp: PIXEL_HP },
                event: { type: 'destroy', attacker: PLAYER_COUNTRY, destroyed: defeatedNation, timestamp: Date.now() },
            };
        }

        cell.owner = PLAYER_COUNTRY;
        cell.hp = PIXEL_HP;
        cell.isCapital = false;
    }

    return {
        map: newMap,
        movesSpent: true,
        goldSpent: ATTACK_COST,
        nationGold: updatedGold,
        hoveredCell: { x, y, owner: cell.owner, hp: cell.hp },
        event: { type: 'attack', attacker: PLAYER_COUNTRY, target: cell.owner, x, y, hpLeft: cell.hp, timestamp: Date.now() },
    };
}