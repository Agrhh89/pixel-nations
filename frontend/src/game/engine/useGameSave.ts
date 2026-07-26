import type { Cell, NationGold } from "@/game/types";

const SAVE_KEY = "pixel-nations-save-v1";

export interface GameSave {
  map: Cell[][];
  moves: number;
  nationGold: NationGold;
  timestamp: number;
}

export function loadGame(): GameSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveGame(state: GameSave) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save game", e);
  }
}

export function clearGame() {
  localStorage.removeItem(SAVE_KEY);
}