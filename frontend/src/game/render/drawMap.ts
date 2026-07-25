import { Container, Graphics, Text } from "pixi.js";

import type { Cell } from "../types";

import { CELL_SIZE } from "../config/gameConfig";
import { NATION_COLORS } from "../config/nationColors";

export function drawMap(
    mapLayer: Container,
    mapData: Cell[][]
) {
    const children = mapLayer.removeChildren();

    for (const child of children) {
        child.destroy();
    }

    for (let y = 0; y < mapData.length; y++) {
        for (let x = 0; x < mapData[y].length; x++) {

            const cell = mapData[y][x];

            const pixel = new Graphics();

            let color = 0x333333;

            if (cell.owner) {
                color =
                    NATION_COLORS[cell.owner] ??
                    0x333333;
            }

            pixel
                .rect(
                    x * CELL_SIZE,
                    y * CELL_SIZE,
                    CELL_SIZE - 1,
                    CELL_SIZE - 1
                )
                .fill(color);

            mapLayer.addChild(pixel);

            if (!cell.owner) {
                continue;
            }

            let hpColor = "#22c55e";

            if (cell.hp <= 1) {
                hpColor = "#ef4444";
            } else if (cell.hp <= 2) {
                hpColor = "#f97316";
            } else if (cell.hp <= 3) {
                hpColor = "#eab308";
            }

            const hpText = new Text({
                text: String(cell.hp),
                style: {
                    fill: hpColor,
                    fontSize: 8,
                },
            });

            hpText.x = x * CELL_SIZE + 2;
            hpText.y = y * CELL_SIZE + 1;

            mapLayer.addChild(hpText);

            if (cell.isCapital) {

                const capitalText = new Text({
                    text: "★",
                    style: {
                        fill: "#ffd700",
                        fontSize: 10,
                    },
                });

                capitalText.x = x * CELL_SIZE;
                capitalText.y = y * CELL_SIZE - 2;

                mapLayer.addChild(capitalText);
            }
        }
    }
}