import { Container, Graphics } from "pixi.js";
import type { Cell } from "../types";
import { getCountryColor } from "../countries";
import { PIXEL_HP, CELL_SIZE } from "@/game/config";

export function drawMap(container: Container, map: Cell[][]): Graphics[][] {
  container.removeChildren();
  const cellGraphics: Graphics[][] = [];

  for (let y = 0; y < map.length; y++) {
    const row: Graphics[] = [];
    for (let x = 0; x < map[y].length; x++) {
      const g = new Graphics();
      drawCell(g, map[y][x]);
      g.x = x * CELL_SIZE;
      g.y = y * CELL_SIZE;
      container.addChild(g);
      row.push(g);
    }
    cellGraphics.push(row);
  }

  return cellGraphics;
}

export function drawCell(g: Graphics, cell: Cell) {
  g.clear();

  const color = cell.owner ? getCountryColor(cell.owner) : "#333333";

  // Основная заливка
  g.rect(0, 0, CELL_SIZE, CELL_SIZE);
  g.fill(color);

  // Обводка
  g.rect(0, 0, CELL_SIZE, CELL_SIZE);
  g.stroke({ width: 1, color: 0x1f2937 });

  // Затемнение при повреждении (чем меньше HP, тем темнее)
  if (cell.owner && cell.hp < PIXEL_HP) {
    const damageRatio = 1 - cell.hp / PIXEL_HP;
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.fill({ color: 0x000000, alpha: damageRatio * 0.5 });
  }

  // Полоска HP снизу (3px) — видна только у занятых клеток
  if (cell.owner) {
    const hpRatio = cell.hp / PIXEL_HP;
    const barWidth = Math.max(0, CELL_SIZE * hpRatio);

    // Фон полоски
    g.rect(0, CELL_SIZE - 3, CELL_SIZE, 3);
    g.fill(0x000000);

    // Заполнение цветом: зелёный / жёлтый / красный
    if (barWidth > 0) {
      const barColor =
        hpRatio > 0.6 ? 0x22c55e : hpRatio > 0.3 ? 0xeab308 : 0xef4444;

      g.rect(0, CELL_SIZE - 3, barWidth, 3);
      g.fill(barColor);
    }
  }
}