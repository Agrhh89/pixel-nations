import type { Cell } from "../types";

export function createMap(width: number, height: number): Cell[][] {
  const map: Cell[][] = [];

  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];

    for (let x = 0; x < width; x++) {
      row.push({
        owner: null,
        hp: 5,
        lastAttacker: null,
        isCapital: false,
      });
    }
    map.push(row);
  }

  for (let y = 13; y < 18; y++) {
    for (let x = 13; x < 18; x++) {
      map[y][x] = {
        owner: "RU",
        hp: 5,
        lastAttacker: null,
        isCapital: false,
      };
    }
  }

  for (let y = 30; y < 35; y++) {
    for (let x = 30; x < 35; x++) {
      map[y][x] = {
        owner: "US",
        hp: 5,
        lastAttacker: null,
        isCapital: false,
      };
    }
  }

  for (let y = 40; y < 45; y++) {
    for (let x = 10; x < 15; x++) {
      map[y][x] = {
        owner: "DE",
        hp: 5,
        lastAttacker: null,
        isCapital: false,
      };
    }
  }

  map[15][15].isCapital = true; // RU
  map[32][32].isCapital = true; // US
  map[42][12].isCapital = true; // DE

  return map;
}