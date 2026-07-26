import {
    INCOME_PER_CELL,
    CAPITAL_BONUS,
    UPKEEP_PER_5_CELLS,
    DAMAGED_CELL_INCOME_MULTIPLIER,
    GOLD_MINE_BONUS,
} from "@/game/config";

export function getIncome(
    territory: number,
    damagedCells: number,
    hasCapital: boolean,
    goldMines: number
): number {
    const bd = getIncomeBreakdown(territory, damagedCells, hasCapital, goldMines);
    return bd.total;
}

export function getIncomeBreakdown(
    territory: number,
    damagedCells: number,
    hasCapital: boolean,
    goldMines: number
) {
    const healthyCells = territory - damagedCells;

    const baseIncome =
        healthyCells * INCOME_PER_CELL +
        damagedCells * INCOME_PER_CELL * DAMAGED_CELL_INCOME_MULTIPLIER;

    const mineIncome = goldMines * GOLD_MINE_BONUS;
    const capitalBonus = hasCapital ? CAPITAL_BONUS : 0;
    const upkeep = Math.floor(territory / 5) * UPKEEP_PER_5_CELLS;
    const total = Math.max(0, Math.floor(baseIncome + mineIncome + capitalBonus - upkeep));

    return {
        base: Math.floor(baseIncome),
        mines: mineIncome,
        capital: capitalBonus,
        upkeep,
        total,
    };
}