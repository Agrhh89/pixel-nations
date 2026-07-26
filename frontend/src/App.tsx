import { useState, useEffect } from "react";

import { useGameEngine } from "@/game/engine/useGameEngine";
import { MAX_MOVES, PIXEL_HP } from "@/game/config";

import PixiMap from "@/game/render/PixiMap";
import GameHud from "@/game/ui/GameHud";

function App() {
    const engine = useGameEngine();

    const [hoveredCell, setHoveredCell] = useState<{
        x: number;
        y: number;
        owner: string | null;
        hp: number;
    } | null>(null);

    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [infoMsg, setInfoMsg] = useState<string | null>(null);

    // Авто-скрытие info через 2.5 секунды
    useEffect(() => {
        if (!infoMsg) return;
        const id = setTimeout(() => setInfoMsg(null), 2500);
        return () => clearTimeout(id);
    }, [infoMsg]);

    return (
        <>
            <GameHud
                moves={engine.moves}
                maxMoves={MAX_MOVES}
                territory={engine.playerTerritory}
                territoryPercent={engine.territoryPercent}
                nationName={engine.nationName}
                gold={engine.playerGold}
            />

            {/* Ошибка */}
            {errorMsg && (
                <div style={{
                    position: "absolute", top: 10, right: 10,
                    background: "#b91c1c", color: "white",
                    padding: "10px 16px", borderRadius: 8, zIndex: 100,
                    display: "flex", alignItems: "center", gap: 12,
                    fontFamily: "Arial, sans-serif", fontSize: 14,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                }}>
                    <span>{errorMsg}</span>
                    <button onClick={() => setErrorMsg(null)} style={{
                        background: "transparent", border: "1px solid rgba(255,255,255,0.4)",
                        color: "white", cursor: "pointer", borderRadius: 4,
                        padding: "2px 8px", fontSize: 16,
                    }}>×</button>
                </div>
            )}

            {/* Инфо (атака/лечение) */}
            {infoMsg && (
                <div style={{
                    position: "absolute", top: 10, right: 10,
                    background: "#15803d", color: "white",
                    padding: "10px 16px", borderRadius: 8, zIndex: 100,
                    fontFamily: "Arial, sans-serif", fontSize: 14,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                }}>
                    {infoMsg}
                </div>
            )}

            {/* Плашка при наведении */}
            {hoveredCell && (
                <div style={{
                    position: "absolute", top: 160, left: 10,
                    background: "#111827", color: "white",
                    padding: "12px", borderRadius: "8px",
                    fontFamily: "Arial, sans-serif", fontSize: 14,
                }}>
                    <div>Клетка: {hoveredCell.x}, {hoveredCell.y}</div>
                    <div>Владелец: {hoveredCell.owner ?? "Нет"}</div>
                    <div>HP: {hoveredCell.hp} / {PIXEL_HP}</div>
                </div>
            )}

            <PixiMap
                map={engine.map}
                setMap={engine.setMap}
                setHoveredCell={setHoveredCell}
                moves={engine.moves}
                setMoves={engine.setMoves}
                nationGold={engine.nationGold}
                setNationGold={engine.setNationGold}
                onError={setErrorMsg}
                onInfo={setInfoMsg}
            />
        </>
    );
}

export default App;