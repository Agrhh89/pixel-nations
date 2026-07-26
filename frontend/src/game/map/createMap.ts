import type { Cell } from "../types";
import {
  MAP_SIZE,
  PIXEL_HP,
  START_ZONE_SIZE,
  MIN_DISTANCE_BETWEEN_ZONES,
  PLAYER_COUNTRY,
  AI_NATIONS,
  GOLD_MINE_COUNT,
} from "@/game/config";

function getRandomCenter(): { x: number; y: number } {
  const margin = Math.floor(START_ZONE_SIZE / 2) + 2;
  return {
    x: margin + Math.floor(Math.random() * (MAP_SIZE - margin * 2)),
    y: margin + Math.floor(Math.random() * (MAP_SIZE - margin * 2)),
  };
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function generateCenters(): { country: string; x: number; y: number }[] {
  const centers: { country: string; x: number; y: number }[] = [];
  centers.push({
    country: PLAYER_COUNTRY,
    x: Math.floor(MAP_SIZE / 2),
    y: Math.floor(MAP_SIZE / 2),
  });

  for (const nation of AI_NATIONS) {
    let attempts = 0;
    let center: { x: number; y: number };
    do {
      center = getRandomCenter();
      attempts++;
    } while (
      centers.some((c) => distance(c, center) < MIN_DISTANCE_BETWEEN_ZONES) &&
      attempts < 100
    );
    centers.push({ country: nation, ...center });
  }
  return centers;
}

export function createMap(width: number, height: number): Cell[][] {
  const map: Cell[][] = [];

  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        owner: null,
        hp: PIXEL_HP,
        lastAttacker: null,
        isCapital: false,
        isGoldMine: false,
      });
    }
    map.push(row);
  }

  // Стартовые территории
  const centers = generateCenters();
  const halfZone = Math.floor(START_ZONE_SIZE / 2);

  for (const { country, x, y } of centers) {
    for (let dy = -halfZone; dy <= halfZone; dy++) {
      for (let dx = -halfZone; dx <= halfZone; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          map[ny][nx] = {
            owner: country,
            hp: PIXEL_HP,
            lastAttacker: null,
            isCapital: false,
            isGoldMine: false,
          };
        }
      }
    }
    map[y][x].isCapital = true;
  }

  // ⭐ Золотые рудники — равномерно по кругу от центра карты
  const centerX = width / 2;
  const centerY = height / 2;
  const minRadius = width * 0.22;
  const maxRadius = width * 0.42;

  for (let i = 0; i < GOLD_MINE_COUNT; i++) {
    const baseAngle = (i / GOLD_MINE_COUNT) * Math.PI * 2;
    // Небольшое случайное отклонение ±20 градусов
    const angle = baseAngle + (Math.random() * 0.7 - 0.35);
    const radius = minRadius + Math.random() * (maxRadius - minRadius);

    const mx = Math.floor(centerX + Math.cos(angle) * radius);
    const my = Math.floor(centerY + Math.sin(angle) * radius);

    if (
      mx >= 0 &&
      mx < width &&
      my >= 0 &&
      my < height &&
      map[my][mx].owner === null &&
      !map[my][mx].isGoldMine
    ) {
      map[my][mx].isGoldMine = true;
    }
  }

  return map;
}