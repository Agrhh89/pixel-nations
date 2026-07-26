import type { Cell } from "../types";
import { hasFriendlyNeighbor } from "../mechanics/neighbors";
import { hasAnyTerritory } from "../mechanics/territory";
import { MAP_SIZE } from "@/game/config";

export function canCaptureCell(
  map: Cell[][],
  x: number,
  y: number,
  country: string
): boolean {
  const cell = map[y]?.[x];
  if (!cell) return false;

  // ❗ Главное: захватываем ТОЛЬКО пустые клетки
  if (cell.owner !== null) return false;

  // Первый ход: можно куда угодно
  if (!hasAnyTerritory(map, country)) {
    return true;
  }

  // Дальше — только рядом со своей территорией
  return hasFriendlyNeighbor(map, x, y, country, MAP_SIZE);
}