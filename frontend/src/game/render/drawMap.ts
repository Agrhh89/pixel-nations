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

  // Рудник без владельца — золотой
  if (cell.isGoldMine && cell.owner === null) {
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.fill("#b8860b");
    g.rect(3, 3, CELL_SIZE - 6, CELL_SIZE - 6);
    g.fill("#ffd700");
  } else {
    const color = cell.owner ? getCountryColor(cell.owner) : "#333333";
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.fill(color);
  }

  // Обводка
  g.rect(0, 0, CELL_SIZE, CELL_SIZE);
  g.stroke({ width: 1, color: 0x1f2937 });

  // ⭐ СТОЛИЦА — белая рамка потолще + крестик
  if (cell.isCapital) {
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.stroke({ width: 2, color: 0xffffff });

    // Крестик в центре
    const c = CELL_SIZE / 2;
    g.moveTo(c - 2, c - 2);
    g.lineTo(c + 2, c + 2);
    g.moveTo(c + 2, c - 2);
    g.lineTo(c - 2, c + 2);
    g.stroke({ width: 2, color: 0xffffff });
  }

  // ⭐ Щит бункера — голубая обводка + полупрозрачный фон
  if (cell.shieldUntil && Date.now() < cell.shieldUntil) {
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.stroke({ width: 2, color: 0x60a5fa });

    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.fill({ color: 0x3b82f6, alpha: 0.25 });
  }

  // Затемнение при повреждении
  if (cell.owner && cell.hp < PIXEL_HP) {
    const damageRatio = 1 - cell.hp / PIXEL_HP;
    g.rect(0, 0, CELL_SIZE, CELL_SIZE);
    g.fill({ color: 0x000000, alpha: damageRatio * 0.5 });
  }

  // Полоска HP
  if (cell.owner) {
    const hpRatio = cell.hp / PIXEL_HP;
    const barWidth = Math.max(0, CELL_SIZE * hpRatio);
    g.rect(0, CELL_SIZE - 3, CELL_SIZE, 3);
    g.fill(0x000000);
    if (barWidth > 0) {
      const barColor =
        hpRatio > 0.6 ? 0x22c55e : hpRatio > 0.3 ? 0xeab308 : 0xef4444;
      g.rect(0, CELL_SIZE - 3, barWidth, 3);
      g.fill(barColor);
    }
  }

  // Щит — синий маркер
  if (cell.shieldUntil && cell.shieldUntil > 0) {
    g.rect(CELL_SIZE - 7, 1, 6, 6);
    g.fill(0x3b82f6);
    g.rect(CELL_SIZE - 6, 2, 4, 4);
    g.fill(0x60a5fa);
  }

  // Рудник с владельцем — золотая точка
  if (cell.isGoldMine && cell.owner !== null) {
    g.rect(4, 4, 4, 4);
    g.fill("#ffd700");
  }
}