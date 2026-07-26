export interface Cell {
  owner: string | null;
  hp: number;
  lastAttacker: string | null;
  isCapital: boolean;
  isGoldMine: boolean;
  shieldUntil?: number;
}

export interface HoveredCell {
  x: number;
  y: number;
  owner: string | null;
  hp: number;
  shieldUntil?: number;
}

// Золото всех стран на карте
export type NationGold = Record<string, number>;

//Лог действии
export type GameEvent =
  | { type: 'capture'; country: string; x: number; y: number; timestamp: number }
  | { type: 'attack'; attacker: string; target: string; x: number; y: number; hpLeft: number; timestamp: number }
  | { type: 'destroy'; attacker: string; destroyed: string; timestamp: number }
  | { type: 'heal'; country: string; x: number; y: number; hp: number; timestamp: number };