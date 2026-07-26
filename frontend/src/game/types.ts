// src/game/types.ts

export interface Cell {
  owner: string | null;
  hp: number;
  lastAttacker: string | null;
  isCapital: boolean;
}

export interface HoveredCell {
  x: number;
  y: number;
  owner: string | null;
  hp: number;
}

// Золото всех стран на карте
export type NationGold = Record<string, number>;