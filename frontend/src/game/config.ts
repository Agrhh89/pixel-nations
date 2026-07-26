// src/game/config.ts
// ==========================================
// РАЗМЕРЫ
// ==========================================
export const MAP_SIZE = 50;
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const CELL_SIZE = 12;

// ==========================================
// ZOOM
// ==========================================
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 0.1;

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

// ==========================================
// СТРАНЫ
// ==========================================
export const PLAYER_COUNTRY = "KZ";
export const AI_NATIONS = [
    "RU", "US", "DE", "FR", "GB", "JP", "CN", "KR", "TR"
] as const;

// Общий список для рейтингов и цветов
export const COUNTRIES = [PLAYER_COUNTRY, ...AI_NATIONS];

// ==========================================
// ТАЙМЕРЫ (в миллисекундах)
// ==========================================
export const RECOVERY_MS = 10000;   // восстановление хода
export const AI_TURN_MS = 5000;     // ход ИИ
export const INCOME_MS = 5000;      // доход

// ==========================================
// СТАРТОВЫЕ ТЕРРИТОРИИ (координаты захвата)
// ==========================================
export const STARTING_TERRITORIES = [
    { country: "RU", x1: 13, y1: 13, x2: 17, y2: 17, capital: { x: 15, y: 15 } },
    { country: "US", x1: 30, y1: 30, x2: 34, y2: 34, capital: { x: 32, y: 32 } },
    { country: "DE", x1: 10, y1: 40, x2: 14, y2: 44, capital: { x: 12, y: 42 } },
] as const;