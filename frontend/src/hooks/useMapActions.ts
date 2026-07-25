import type { MutableRefObject, Dispatch, SetStateAction } from "react";
import type { Cell } from "../game/types";
import type { NationGold } from "../game/types/NationGold";

import { attackCell } from "../game/actions/attackCell";
import { captureCell } from "../game/actions/captureCell";
import { CAPTURE_COST, ATTACK_COST } from "../game/config/economy";
import { PLAYER_COUNTRY } from "../game/config/gameConfig";

type UseMapActionsProps = {
    movesRef: MutableRefObject<number>;
    nationGoldRef: MutableRefObject<NationGold>;
    setMap: Dispatch<SetStateAction<Cell[][]>>;
    setMoves: Dispatch<SetStateAction<number>>;
    setNationGold: Dispatch<SetStateAction<NationGold>>;
    setHoveredCell: Dispatch<SetStateAction<any>>;
};

export function useMapActions({
    movesRef,
    nationGoldRef,
    setMap,
    setMoves,
    setNationGold,
    setHoveredCell,
}: UseMapActionsProps) {
    
    // Вспомогательная проверка ресурсов
    const checkResources = (cost: number): boolean => {
        if (movesRef.current <= 0) {
            alert("У вас закончились ходы");
            return false;
        }
        if (nationGoldRef.current[PLAYER_COUNTRY] < cost) {
            alert("Недостаточно золота");
            return false;
        }
        return true;
    };

    // Логика Захвата (Левый клик)
    const handleCapture = (cellX: number, cellY: number) => {
        if (!checkResources(CAPTURE_COST)) return;

        setMap((prevMap) => {
            const result = captureCell(prevMap, cellX, cellY);
            if (!result) {
                alert("Можно захватывать только соседние клетки");
                return prevMap;
            }

            setMoves((c) => Math.max(0, c - 1));
            setNationGold((prevGold) => ({
                ...prevGold,
                [PLAYER_COUNTRY]: Math.max(0, prevGold[PLAYER_COUNTRY] - result.goldSpent),
            }));
            setHoveredCell(result.hoveredCell);

            return result.map;
        });
    };

    // Логика Атаки (Правый клик)
    const handleAttack = (cellX: number, cellY: number) => {
        if (!checkResources(ATTACK_COST)) return;

        setMap((prevMap) => {
            const result = attackCell(
                prevMap,
                cellX,
                cellY,
                nationGoldRef.current
            );
            if (!result) return prevMap;

            setMoves((m) => Math.max(0, m - 1));
            setNationGold(result.nationGold);
            setHoveredCell(result.hoveredCell);

            if (result.destroyedNation) {
                alert(`${result.destroyedNation} потеряла столицу!`);
            }

            return result.map;
        });
    };

    return { handleCapture, handleAttack };
}