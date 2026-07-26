import { Container, Graphics } from "pixi.js";
import type { Cell, HoveredCell } from "../types";
import { CELL_SIZE } from "@/game/config";

export function drawHover(
    container: Container,
    map: Cell[][],
    x: number,
    y: number,
    setHoveredCell: (cell: HoveredCell | null) => void
) {
    container.removeChildren();

    // Если мышь за пределами карты — убираем подсказку
    if (y < 0 || y >= map.length || x < 0 || x >= map[0].length) {
        setHoveredCell(null);
        return;
    }

    const cell = map[y][x];

    // Обновляем React-состояние (покажет плашку слева)
    setHoveredCell({
        x,
        y,
        owner: cell.owner,
        hp: cell.hp,
        shieldUntil: cell.shieldUntil,
    });

    // Рисуем белую обводку поверх клетки
    const g = new Graphics();
    g.rect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    g.stroke({ width: 2, color: 0xffffff });
    container.addChild(g);
}