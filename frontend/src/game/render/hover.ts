import type { Cell } from "../types";
import type { Container } from "pixi.js";

import { Graphics } from "pixi.js";

import { CELL_SIZE, PLAYER_COUNTRY } from "../config/gameConfig";
import { getHoverColor } from "../rules/getHoverColor";

export function drawHover(
    hoverLayer: Container,
    map: Cell[][],
    cellX: number,
    cellY: number,
    setHoveredCell: (cell: {
        x: number;
        y: number;
        owner: string | null;
        hp: number;
    } | null) => void
) {
    const children = hoverLayer.removeChildren();

    for (const child of children) {
        child.destroy();
    }

    const cell = map[cellY]?.[cellX];

    if (!cell) {
        setHoveredCell(null);
        return;
    }

    const border = new Graphics();

    border
        .rect(
            cellX * CELL_SIZE,
            cellY * CELL_SIZE,
            CELL_SIZE - 1,
            CELL_SIZE - 1
        )
        .stroke({
            color: getHoverColor(
                map,
                cellX,
                cellY,
                PLAYER_COUNTRY
            ),
            width: 2,
        });

    hoverLayer.addChild(border);

    setHoveredCell({
        x: cellX,
        y: cellY,
        owner: cell.owner,
        hp: cell.hp,
    });
}