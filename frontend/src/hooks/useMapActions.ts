import type { Cell, HoveredCell, NationGold, GameEvent } from "@/game/types";
import type { Dispatch, SetStateAction, MutableRefObject } from "react";

import { attackCell } from "@/game/actions/attackCell";
import { captureCell } from "@/game/actions/captureCell";
import { PLAYER_COUNTRY, CAPTURE_COST, ATTACK_COST, PIXEL_HP } from "@/game/config";

type Props = {
    movesRef: MutableRefObject<number>;
    nationGoldRef: MutableRefObject<NationGold>;
    setMap: Dispatch<SetStateAction<Cell[][]>>;
    setMoves: Dispatch<SetStateAction<number>>;
    setNationGold: Dispatch<SetStateAction<NationGold>>;
    setHoveredCell: Dispatch<SetStateAction<HoveredCell | null>>;
    onError: (msg: string) => void;
    onInfo?: (msg: string) => void;
    onEvent?: (event: GameEvent) => void;
    blitzActive?: boolean;
    onBlitzConsumed?: () => void;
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
    onEvent,
    blitzActive,
    onBlitzConsumed,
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
        if (!blitzActive && !hasMoves()) return;
        if (!hasGold(CAPTURE_COST)) return;

        setMap((prevMap) => {
            const result = captureCell(prevMap, cellX, cellY);
            if (!result) {
                onError("Нельзя захватить эту клетку");
                return prevMap;
            }

            if (blitzActive) {
                onBlitzConsumed?.();
                onInfo?.("⚡ Блицкриг! Ход не потрачен");
            } else {
                setMoves((c) => Math.max(0, c - 1));
            }

            setNationGold((prevGold) => ({
                ...prevGold,
                [PLAYER_COUNTRY]: Math.max(0, (prevGold[PLAYER_COUNTRY] ?? 0) - result.goldSpent),
            }));

            setHoveredCell({
                ...result.hoveredCell,
                shieldUntil: result.map[result.hoveredCell.y][result.hoveredCell.x].shieldUntil,
            });

            if (result.event) onEvent?.(result.event);
            return result.map;
        });
    };

    const handleAttack = (cellX: number, cellY: number) => {
        if (!hasMoves()) return;

        setMap((prevMap) => {
            const cell = prevMap[cellY]?.[cellX];
            if (!cell) return prevMap;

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
                    shieldUntil: newMap[cellY][cellX].shieldUntil,
                });
                onInfo?.(`💚 Лечение! HP: ${newMap[cellY][cellX].hp}/${PIXEL_HP}`);
                onEvent?.({ type: 'heal', country: PLAYER_COUNTRY, x: cellX, y: cellY, hp: newMap[cellY][cellX].hp, timestamp: Date.now() });

                return newMap;
            }

            if (cell.owner !== null && cell.owner !== PLAYER_COUNTRY) {
                if (!hasGold(ATTACK_COST)) return prevMap;

                const result = attackCell(prevMap, cellX, cellY, nationGoldRef.current);
                if (!result) {
                    onError("Нельзя атаковать эту клетку");
                    return prevMap;
                }

                setMoves((m) => Math.max(0, m - 1));
                setNationGold(result.nationGold);

                setHoveredCell({
                    ...result.hoveredCell,
                    shieldUntil: result.map[result.hoveredCell.y][result.hoveredCell.x].shieldUntil,
                });

                if (result.destroyedNation) {
                    onError(`💥 Нация ${result.destroyedNation} уничтожена!`);
                } else {
                    onInfo?.(`⚔️ Атака! Осталось HP: ${result.hoveredCell.hp}/${PIXEL_HP}`);
                }
                if (result.event) onEvent?.(result.event);

                return result.map;
            }

            return prevMap;
        });
    };

    return { handleCapture, handleAttack };
}