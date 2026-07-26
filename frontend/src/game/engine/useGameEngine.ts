import { useState, useEffect, useRef, useMemo } from "react";

import {
    MAP_SIZE,
    MAX_MOVES,
    START_GOLD,
    AI_NATIONS,
    RECOVERY_MS,
    AI_TURN_MS,
    INCOME_MS,
    PLAYER_COUNTRY,
} from "@/game/config";

import type { Cell, NationGold } from "@/game/types";

import { createMap } from "@/game/map/createMap";
import { getNationStatus } from "@/game/nation/getNationStatus";
import { makeAiMove } from "@/game/ai/makeAiMove";
import { getIncome } from "@/game/economy/getIncome";

export function useGameEngine() {
    // --- Состояние ---
    const [map, setMap] = useState<Cell[][]>(() =>
        createMap(MAP_SIZE, MAP_SIZE)
    );

    const [moves, setMoves] = useState(MAX_MOVES);

    const [nationGold, setNationGold] = useState<NationGold>(() => {
        const initial: NationGold = {};
        initial[PLAYER_COUNTRY] = START_GOLD;
        AI_NATIONS.forEach((n) => {
            initial[n] = START_GOLD;
        });
        return initial;
    });

    // --- Рефы для таймеров ---
    const mapRef = useRef(map);
    const nationGoldRef = useRef(nationGold);

    useEffect(() => {
        mapRef.current = map;
    }, [map]);

    useEffect(() => {
        nationGoldRef.current = nationGold;
    }, [nationGold]);

    // --- Таймер: восстановление ходов ---
    useEffect(() => {
        const interval = setInterval(() => {
            setMoves((current) =>
                current >= MAX_MOVES ? current : current + 1
            );
        }, RECOVERY_MS);
        return () => clearInterval(interval);
    }, []);

    // --- Таймер: ход ИИ ---
    useEffect(() => {
        const interval = setInterval(() => {
            let currentMap = mapRef.current;
            let currentGold = nationGoldRef.current;

            for (const nation of AI_NATIONS) {
                const result = makeAiMove(currentMap, nation, currentGold);
                currentMap = result.map;
                currentGold = result.nationGold;
            }

            setMap(currentMap);
            setNationGold(currentGold);
        }, AI_TURN_MS);
        return () => clearInterval(interval);
    }, []);

    // --- Таймер: доход всех стран ---
    useEffect(() => {
        const interval = setInterval(() => {
            setNationGold((current) => {
                const next = { ...current };
                for (const nation of Object.keys(next) as (keyof NationGold)[]) {
                    const territory = mapRef.current
                        .flat()
                        .filter((cell) => cell.owner === nation).length;
                    next[nation] = current[nation] + getIncome(territory);
                }
                return next;
            });
        }, INCOME_MS);
        return () => clearInterval(interval);
    }, []);

    // --- Производные данные для UI ---
    const playerTerritory = useMemo(
        () => map.flat().filter((cell) => cell.owner === PLAYER_COUNTRY).length,
        [map]
    );

    const totalCells = MAP_SIZE * MAP_SIZE;

    const territoryPercent = useMemo(
        () => (playerTerritory / totalCells) * 100,
        [playerTerritory]
    );

    const playerGold = nationGold[PLAYER_COUNTRY] ?? 0;

    const nationName = useMemo(
        () => getNationStatus(territoryPercent).name,
        [territoryPercent]
    );

    return {
        map,
        setMap,
        moves,
        setMoves,
        nationGold,
        setNationGold,
        playerTerritory,
        territoryPercent,
        playerGold,
        nationName,
    };
}