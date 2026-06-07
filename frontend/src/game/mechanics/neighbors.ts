import type { Cell } from "../types";

export const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const hasFriendlyNeighbor = (
  map: Cell[][],
  x: number,
  y: number,
  country: string,
  mapSize: number
) => {
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dx, dy] of directions) {
    const nx = x + dx;
    const ny = y + dy;

    if (
      nx >= 0 &&
      nx < mapSize &&
      ny >= 0 &&
      ny < mapSize
    ) {
      if (
        map[ny][nx].owner === country
      ) {
        return true;
      }
    }
  }

  return false;
};