// src/game/config.ts
// ==========================================
// РАЗМЕРЫ
// ==========================================
export const MAP_SIZE = 50;
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const CELL_SIZE = 12;

// ==========================================
// ИГРОВЫЕ ПАРАМЕТРЫ
// ==========================================
export const PIXEL_HP = 5;
export const MAX_MOVES = 15;
export const MAX_ACTIONS = 10;

// ==========================================
// ЭКОНОМИКА
// ==========================================
export const CAPTURE_COST = 10;
export const ATTACK_COST = 5;
export const START_GOLD = 100;

export const INCOME_PER_CELL = 1;
export const CAPITAL_BONUS = 10;
export const UPKEEP_PER_5_CELLS = 1;
export const DAMAGED_CELL_INCOME_MULTIPLIER = 0.5;

export const GOLD_MINE_COUNT = 8;        // ← количество рудников
export const GOLD_MINE_BONUS = 10;       // ← доход с одного рудника

// ==========================================
// СТРАНЫ
// ==========================================
export const PLAYER_COUNTRY = "KZ";
export const AI_NATIONS = [
  "RU", "US", "DE", "FR", "GB", "JP", "CN", "KR", "TR"
] as const;

export const COUNTRIES = [PLAYER_COUNTRY, ...AI_NATIONS];

// ==========================================
// СТАРТОВЫЕ ТЕРРИТОРИИ
// ==========================================
export const START_ZONE_SIZE = 5; // 5x5 клеток
export const MIN_DISTANCE_BETWEEN_ZONES = 8; // минимальное расстояние между центрами

// ==========================================
// ТАЙМЕРЫ (в миллисекундах)
// ==========================================
export const RECOVERY_MS = 10000;
export const AI_TURN_MS = 5000;
export const INCOME_MS = 5000;

// ==========================================
// ЗУМ
// ==========================================
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 3;
export const ZOOM_STEP = 0.1;
