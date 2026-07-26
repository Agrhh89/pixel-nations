import type { Cell } from "../types";
import { hasFriendlyNeighbor } from "../mechanics/neighbors";
import { MAP_SIZE } from "@/game/config";

export function canAttackCell(
  map: Cell[][],
  x: number,
  y: number,
  country: string
): boolean {
  const cell = map[y]?.[x];
  if (!cell) return false;

  // Нельзя атаковать пустую или свою клетку
  if (cell.owner === null || cell.owner === country) {
    return false;
  }

  // Нужна своя клетка по соседству
  return hasFriendlyNeighbor(map, x, y, country, MAP_SIZE);
}