import { ABILITIES, type AbilityType } from './config';
import type { Cell, NationGold } from '@/game/types';
import { PIXEL_HP, PLAYER_COUNTRY } from '@/game/config';

export interface AbilityResult {
  success: boolean;
  newMap?: Cell[][];
  newGold?: NationGold;
  message?: string;
}

function hasOwnCellInRadius(
  map: Cell[][],
  targetX: number,
  targetY: number,
  country: string,
  radius: number
): boolean {
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x].owner === country) {
        const dist = Math.abs(x - targetX) + Math.abs(y - targetY);
        if (dist <= radius) return true;
      }
    }
  }
  return false;
}

export function executeAbility(
  type: AbilityType,
  map: Cell[][],
  x: number,
  y: number,
  nationGold: NationGold
): AbilityResult {
  const country = PLAYER_COUNTRY;
  const gold = nationGold[country] ?? 0;
  const cfg = ABILITIES[type];

  if (gold < cfg.cost) {
    return { success: false, message: '❌ Недостаточно золота' };
  }

  const newMap = map.map((row) => row.map((c) => ({ ...c })));
  const newGold = { ...nationGold, [country]: gold - cfg.cost };

  switch (type) {
    case 'bunker': {
      const cell = newMap[y]?.[x];
      if (!cell || cell.owner !== country) {
        return { success: false, message: '❌ Выберите свою клетку' };
      }
      cell.hp = Math.min(cell.hp + 3, 8);
      cell.shieldUntil = Date.now() + (cfg.durationMs ?? 10000);
      return {
        success: true,
        newMap,
        newGold,
        message: '🛡️ Бункер установлен! +3 HP, щит 10 сек',
      };
    }

    case 'artillery': {
      const cell = newMap[y]?.[x];
      if (!cell || cell.owner === null || cell.owner === country) {
        return { success: false, message: '❌ Выберите вражескую клетку' };
      }
      if (!hasOwnCellInRadius(map, x, y, country, 5)) {
        return {
          success: false,
          message: '❌ Слишком далеко (нужна своя клетка в радиусе 5)',
        };
      }

      if (cell.shieldUntil && Date.now() < cell.shieldUntil) {
        cell.shieldUntil = 0;
        return {
          success: true,
          newMap,
          newGold,
          message: '🛡️ Щит пробит артиллерией!',
        };
      }

      cell.hp -= 2;
      if (cell.hp <= 0) {
        cell.owner = null;
        cell.hp = PIXEL_HP;
        cell.isCapital = false;
        return {
          success: true,
          newMap,
          newGold,
          message: '💥 Клетка уничтожена артиллерией!',
        };
      }

      return {
        success: true,
        newMap,
        newGold,
        message: `🎯 Артиллерия! Осталось HP: ${cell.hp}`,
      };
    }

    default:
      return { success: false };
  }
}