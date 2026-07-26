import { useState, useEffect, useRef, useMemo, useCallback } from "react";

import {
    MAP_SIZE,
    MAX_MOVES,
    START_GOLD,
    AI_NATIONS,
    RECOVERY_MS,
    AI_TURN_MS,
    INCOME_MS,
    PLAYER_COUNTRY,
    PIXEL_HP,
} from "@/game/config";

import type { Cell, NationGold, GameEvent } from "@/game/types";
import type { AbilityType } from "@/game/abilities/config";
import { ABILITIES } from "@/game/abilities/config";
import { executeAbility } from "@/game/abilities/abilityActions";

import { createMap } from "@/game/map/createMap";
import { getNationStatus } from "@/game/nation/getNationStatus";
import { makeAiMove } from "@/game/ai/makeAiMove";
import { getIncome, getIncomeBreakdown } from "@/game/economy/getIncome";
import { loadGame, saveGame } from "./useGameSave";

function createInitialGold(): NationGold {
    const initial: NationGold = {};
    initial[PLAYER_COUNTRY] = START_GOLD;
    AI_NATIONS.forEach((n) => { initial[n] = START_GOLD; });
    return initial;
}

export function useGameEngine() {
    const saved = loadGame();

    const [map, setMap] = useState<Cell[][]>(() => saved?.map ?? createMap(MAP_SIZE, MAP_SIZE));
    const [moves, setMoves] = useState(saved?.moves ?? MAX_MOVES);
    const [nationGold, setNationGold] = useState<NationGold>(() => saved?.nationGold ?? createInitialGold());
    const [events, setEvents] = useState<GameEvent[]>([]);

    const [nextMoveAt, setNextMoveAt] = useState<number | null>(Date.now() + RECOVERY_MS);
    const [nextIncomeAt, setNextIncomeAt] = useState<number | null>(Date.now() + INCOME_MS);

    // ⬇️ СПОСОБНОСТИ
    const [activeAbility, setActiveAbility] = useState<AbilityType | null>(null);
    const [cooldowns, setCooldowns] = useState<Record<AbilityType, number>>({
        blitz: 0, bunker: 0, artillery: 0,
    });
    const [buffs, setBuffs] = useState<{ blitz?: boolean }>({});

    const mapRef = useRef(map);
    const nationGoldRef = useRef(nationGold);

    useEffect(() => { mapRef.current = map; }, [map]);
    useEffect(() => { nationGoldRef.current = nationGold; }, [nationGold]);

    useEffect(() => {
        const timer = setTimeout(() => {
            saveGame({ map, moves, nationGold, timestamp: Date.now() });
        }, 2000);
        return () => clearTimeout(timer);
    }, [map, moves, nationGold]);

    const incomeBreakdown = useMemo(() => {
        const cells = map.flat();
        const territory = cells.filter((c) => c.owner === PLAYER_COUNTRY).length;
        const damagedCells = cells.filter((c) => c.owner === PLAYER_COUNTRY && c.hp < PIXEL_HP).length;
        const hasCapital = cells.some((c) => c.owner === PLAYER_COUNTRY && c.isCapital);
        const goldMines = cells.filter((c) => c.owner === PLAYER_COUNTRY && c.isGoldMine).length;
        return getIncomeBreakdown(territory, damagedCells, hasCapital, goldMines);
    }, [map]);

    useEffect(() => {
        setNextMoveAt(Date.now() + RECOVERY_MS);
        const interval = setInterval(() => {
            setMoves((c) => (c >= MAX_MOVES ? c : c + 1));
            setNextMoveAt(Date.now() + RECOVERY_MS);
        }, RECOVERY_MS);
        return () => clearInterval(interval);
    }, []);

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

    useEffect(() => {
        setNextIncomeAt(Date.now() + INCOME_MS);
        const interval = setInterval(() => {
            setNationGold((current) => {
                const next = { ...current };
                for (const nation of Object.keys(next) as (keyof NationGold)[]) {
                    const cells = mapRef.current.flat();
                    const territory = cells.filter((c) => c.owner === nation).length;
                    const damagedCells = cells.filter((c) => c.owner === nation && c.hp < PIXEL_HP).length;
                    const hasCapital = cells.some((c) => c.owner === nation && c.isCapital);
                    const goldMines = cells.filter((c) => c.owner === nation && c.isGoldMine).length;
                    next[nation] = current[nation] + getIncome(territory, damagedCells, hasCapital, goldMines);
                }
                return next;
            });
            setNextIncomeAt(Date.now() + INCOME_MS);
        }, INCOME_MS);
        return () => clearInterval(interval);
    }, []);

    const playerTerritory = useMemo(() => map.flat().filter((c) => c.owner === PLAYER_COUNTRY).length, [map]);
    const territoryPercent = useMemo(() => (playerTerritory / (MAP_SIZE * MAP_SIZE)) * 100, [playerTerritory]);
    const playerGold = nationGold[PLAYER_COUNTRY] ?? 0;
    const nationName = useMemo(() => getNationStatus(territoryPercent).name, [territoryPercent]);

    const addEvent = useCallback((event: GameEvent) => {
        setEvents((prev) => [event, ...prev].slice(0, 50));
    }, []);

    // ⬇️ ЛОГИКА СПОСОБНОСТЕЙ
    const selectAbility = useCallback((type: AbilityType | null) => {
        if (type && Date.now() < cooldowns[type]) return;
        setActiveAbility(type);
    }, [cooldowns]);

    const activateBlitz = useCallback(() => {
        const now = Date.now();
        if (now < cooldowns.blitz) return { success: false, message: '⚡ Блицкриг перезаряжается' };
        const cost = ABILITIES.blitz.cost;
        if ((nationGold[PLAYER_COUNTRY] ?? 0) < cost) return { success: false, message: '❌ Недостаточно золота' };
        setNationGold((prev) => ({ ...prev, [PLAYER_COUNTRY]: (prev[PLAYER_COUNTRY] ?? 0) - cost }));
        setBuffs({ blitz: true });
        setCooldowns((prev) => ({ ...prev, blitz: now + ABILITIES.blitz.cooldownMs }));
        return { success: true, message: '⚡ Блицкриг активирован! Следующий захват бесплатно' };
    }, [cooldowns, nationGold]);

    const useAbilityOnCell = useCallback((x: number, y: number) => {
        if (!activeAbility) return { success: false };
        const result = executeAbility(activeAbility, map, x, y, nationGold);
        if (result.success) {
            if (result.newMap) setMap(result.newMap);
            if (result.newGold) setNationGold(result.newGold);
            setCooldowns((prev) => ({ ...prev, [activeAbility]: Date.now() + ABILITIES[activeAbility].cooldownMs }));
        }
        setActiveAbility(null);
        return result;
    }, [activeAbility, map, nationGold]);

    const consumeBlitz = useCallback(() => {
        setBuffs({});
    }, []);

    return {
        map, setMap,
        moves, setMoves,
        nationGold, setNationGold,
        playerTerritory,
        territoryPercent,
        playerGold,
        nationName,
        events,
        addEvent,
        nextMoveAt,
        nextIncomeAt,
        incomeBreakdown,
        activeAbility,
        cooldowns,
        buffs,
        selectAbility,
        activateBlitz,
        useAbilityOnCell,
        consumeBlitz,
    };
}