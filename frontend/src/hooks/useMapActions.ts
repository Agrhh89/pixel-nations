import type { Cell, HoveredCell, NationGold } from "@/game/types";
import type { Dispatch, SetStateAction, MutableRefObject } from "react";

import { attackCell } from "@/game/actions/attackCell";
import { captureCell } from "@/game/actions/captureCell";
import {
  PLAYER_COUNTRY,
  CAPTURE_COST,
  ATTACK_COST,
  PIXEL_HP,
} from "@/game/config";

type Props = {
  movesRef: MutableRefObject<number>;
  nationGoldRef: MutableRefObject<NationGold>;
  setMap: Dispatch<SetStateAction<Cell[][]>>;
  setMoves: Dispatch<SetStateAction<number>>;
  setNationGold: Dispatch<SetStateAction<NationGold>>;
  setHoveredCell: Dispatch<SetStateAction<HoveredCell | null>>;
  onError: (msg: string) => void;
  onInfo?: (msg: string) => void; // ← новое
};

export function useMapActions({
  movesRef,
  nationGoldRef,
  setMap,
  setMoves,
  setNationGold,
  setHoveredCell,
  onError,
  onInfo,
}: Props) {
  const hasMoves = (): boolean => {
    if (movesRef.current <= 0) {
      onError("❌ Нет доступных ходов");
      return false;
    }
    return true;
  };

  const hasGold = (cost: number): boolean => {
    if ((nationGoldRef.current[PLAYER_COUNTRY] ?? 0) < cost) {
      onError("❌ Недостаточно золота");
      return false;
    }
    return true;
  };

  const handleCapture = (cellX: number, cellY: number) => {
    if (!hasMoves()) return;
    if (!hasGold(CAPTURE_COST)) return;

    setMap((prevMap) => {
      const result = captureCell(prevMap, cellX, cellY);
      if (!result) {
        onError("Нельзя захватить эту клетку");
        return prevMap;
      }

      setMoves((c) => Math.max(0, c - 1));
      setNationGold((prevGold) => ({
        ...prevGold,
        [PLAYER_COUNTRY]: Math.max(
          0,
          (prevGold[PLAYER_COUNTRY] ?? 0) - result.goldSpent
        ),
      }));
      setHoveredCell(result.hoveredCell);
      return result.map;
    });
  };

  const handleAttack = (cellX: number, cellY: number) => {
    if (!hasMoves()) return;

    setMap((prevMap) => {
      const cell = prevMap[cellY]?.[cellX];
      if (!cell) return prevMap;

      // Лечение своей клетки
      if (cell.owner === PLAYER_COUNTRY) {
        if (cell.hp >= PIXEL_HP) return prevMap;

        const newMap = prevMap.map((row) => row.map((c) => ({ ...c })));
        newMap[cellY][cellX].hp += 1;

        setMoves((m) => Math.max(0, m - 1));
        setHoveredCell({
          x: cellX,
          y: cellY,
          owner: PLAYER_COUNTRY,
          hp: newMap[cellY][cellX].hp,
        });
        onInfo?.(`💚 Лечение! HP: ${newMap[cellY][cellX].hp}/${PIXEL_HP}`);

        return newMap;
      }

      // Атака вражеской клетки
      if (cell.owner !== null && cell.owner !== PLAYER_COUNTRY) {
        if (!hasGold(ATTACK_COST)) return prevMap;

        const result = attackCell(prevMap, cellX, cellY, nationGoldRef.current);
        if (!result) {
          onError("Нельзя атаковать эту клетку");
          return prevMap;
        }

        setMoves((m) => Math.max(0, m - 1));
        setNationGold(result.nationGold);
        setHoveredCell(result.hoveredCell);

        if (result.destroyedNation) {
          onError(`💥 Нация ${result.destroyedNation} уничтожена!`);
        } else {
          onInfo?.(
            `⚔️ Атака! Осталось HP: ${result.hoveredCell.hp}/${PIXEL_HP}`
          );
        }

        return result.map;
      }

      return prevMap;
    });
  };

  return { handleCapture, handleAttack };
}