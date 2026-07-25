import type { Cell } from "../types";

export function destroyNation(
    map: Cell[][],
    nation: string
): Cell[][] {
    return map.map((row) =>
        row.map((cell) => {
            if (cell.owner !== nation) {
                return cell;
            }

            return {
                ...cell,
                owner: null,
                hp: 5,
                lastAttacker: null,
                isCapital: false,
            };
        })
    );
}