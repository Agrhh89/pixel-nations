import { useState, useEffect, useRef } from "react";

import type { Cell } from "./game/types";
import type { NationGold } from "./game/types/NationGold";

import PixiMap from "./game/render/PixiMap";
import GameHud from "./game/ui/GameHud";

import { createMap } from "./game/map/createMap";
import { getNationStatus } from "./game/nation/getNationStatus";
import { makeAiMove } from "./game/ai/makeAiMove";
import { AI_NATIONS } from "./game/nation/player";
import { getIncome } from "./game/economy/getIncome";

function App() {
    const [map, setMap] = useState<Cell[][]>(
        createMap(50, 50)
    );

    const MAX_MOVES = 15;

    const [moves, setMoves] = useState(MAX_MOVES);

    const [nationGold, setNationGold] =
        useState<NationGold>({
            KZ: 100,
            RU: 100,
            US: 100,
            DE: 100,
        });

    const mapRef = useRef(map);
    const nationGoldRef = useRef(nationGold);

    useEffect(() => {
        mapRef.current = map;
    }, [map]);

    useEffect(() => {
        nationGoldRef.current = nationGold;
    }, [nationGold]);

    const [hoveredCell, setHoveredCell] =
        useState<{
            x: number;
            y: number;
            owner: string | null;
            hp: number;
        } | null>(null);

    // Восстановление ходов
    useEffect(() => {
        const interval = setInterval(() => {
            setMoves((currentMoves) => {
                if (currentMoves >= MAX_MOVES) {
                    return currentMoves;
                }

                return currentMoves + 1;
            });
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    // Ход ИИ
    useEffect(() => {
        const interval = setInterval(() => {
            let currentMap = mapRef.current;
            let currentGold = nationGoldRef.current;

            for (const nation of AI_NATIONS) {
                const result = makeAiMove(
                    currentMap,
                    nation,
                    currentGold
                );

                currentMap = result.map;
                currentGold = result.nationGold;
            }

            setMap(currentMap);
            setNationGold(currentGold);

        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // Доход всех стран
    useEffect(() => {
        const interval = setInterval(() => {

            setNationGold((current) => {

                const next = { ...current };

                for (const nation of Object.keys(next) as (keyof NationGold)[]) {

                    const territory = mapRef.current
                        .flat()
                        .filter(
                            cell => cell.owner === nation
                        ).length;

                    next[nation] =
                        current[nation] +
                        getIncome(territory);
                }

                return next;
            });

        }, 5000);

        return () => clearInterval(interval);

    }, []);

    const territoryCount = map
        .flat()
        .filter(
            cell => cell.owner === "KZ"
        ).length;

    const totalCells =
        map.length * map[0].length;

    const territoryPercent =
        (territoryCount / totalCells) * 100;

    const nationInfo =
        getNationStatus(territoryPercent);

    return (
        <>
            <GameHud
                moves={moves}
                maxMoves={MAX_MOVES}
                territory={territoryCount}
                territoryPercent={territoryPercent}
                nationName={nationInfo.name}
                gold={nationGold.KZ}
            />

            {hoveredCell && (
                <div
                    style={{
                        position: "absolute",
                        top: 160,
                        left: 10,
                        background: "#111827",
                        color: "white",
                        padding: "12px",
                        borderRadius: "8px",
                    }}
                >
                    <div>
                        Клетка: {hoveredCell.x}, {hoveredCell.y}
                    </div>

                    <div>
                        Владелец: {hoveredCell.owner ?? "Нет"}
                    </div>

                    <div>
                        HP: {hoveredCell.hp}
                    </div>
                </div>
            )}

            <PixiMap
                map={map}
                setMap={setMap}
                setHoveredCell={setHoveredCell}
                moves={moves}
                setMoves={setMoves}
                nationGold={nationGold}
                setNationGold={setNationGold}
            />
        </>
    );
}

export default App;