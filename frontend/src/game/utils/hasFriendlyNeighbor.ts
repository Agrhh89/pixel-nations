import type { Cell } from "../types";

export function hasFriendlyNeighbor(
    map: Cell[][],
    x: number,
    y: number,
    country: string
) {
    const directions = [
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
        { dx: -1, dy: 0 },
        { dx: 1, dy: 0 },
    ];

    for (const dir of directions) {
        const nx = x + dir.dx;
        const ny = y + dir.dy;

        const neighbor =
            map[ny]?.[nx];

        if (
            neighbor &&
            neighbor.owner === country
        ) {
            return true;
        }
    }

    return false;
}