import type { Graphics } from "pixi.js";
import type { Cell } from "../types";
import { drawCell } from "./drawMap";

export function updateCells(
  cellGraphics: Graphics[][],
  prevMap: Cell[][],
  newMap: Cell[][]
) {
  for (let y = 0; y < newMap.length; y++) {
    for (let x = 0; x < newMap[y].length; x++) {
      const prev = prevMap[y]?.[x];
      const curr = newMap[y][x];

      // Перерисовываем только если клетка новая или изменилась
      if (!prev || prev.owner !== curr.owner || prev.hp !== curr.hp) {
        drawCell(cellGraphics[y][x], curr);
      }
    }
  }
}