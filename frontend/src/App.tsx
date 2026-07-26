import { useState, useEffect } from "react";
import type { AbilityType } from "@/game/abilities/config";

import { useGameEngine } from "@/game/engine/useGameEngine";
import { MAX_MOVES, PIXEL_HP } from "@/game/config";
import { clearGame } from "@/game/engine/useGameSave";

import PixiMap from "@/game/render/PixiMap";
import GameHud from "@/game/ui/GameHud";
import EventLog from "@/game/ui/EventLog";
import AbilityPanel from "@/game/ui/AbilityPanel";

function App() {
    const engine = useGameEngine();

    const [hoveredCell, setHoveredCell] = useState<{
        x: number;
        y: number;
        owner: string | null;
        hp: number;
        shieldUntil?: number;
    } | null>(null);

    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [infoMsg, setInfoMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!infoMsg) return;
        const id = setTimeout(() => setInfoMsg(null), 2500);
        return () => clearTimeout(id);
    }, [infoMsg]);

    const handleNewGame = () => {
        if (confirm("Начать новую игру? Текущий прогресс будет удалён.")) {
            clearGame();
            window.location.reload();
        }
    };

    const handleAbilityActivate = (type: AbilityType) => {
        if (type === 'blitz') {
            const res = engine.activateBlitz();
            if (res.message) {
                res.success ? setInfoMsg(res.message) : setErrorMsg(res.message);
            }
        } else {
            engine.selectAbility(type);
        }
    };

    const handleAbilityUse = (x: number, y: number) => {
        const res = engine.useAbilityOnCell(x, y);
        if (res.message) {
            res.success ? setInfoMsg(res.message) : setErrorMsg(res.message);
        }
    };

    return (
        <>
            <GameHud
                moves={engine.moves}
                maxMoves={MAX_MOVES}
                territory={engine.playerTerritory}
                territoryPercent={engine.territoryPercent}
                nationName={engine.nationName}
                gold={engine.playerGold}
                nextMoveAt={engine.nextMoveAt}
                nextIncomeAt={engine.nextIncomeAt}
                incomeBreakdown={engine.incomeBreakdown}
            />

            <button onClick={handleNewGame} style={{
                position: "absolute", top: 10, left: 250,
                background: "#374151", color: "white", border: "none",
                padding: "8px 16px", borderRadius: 6, cursor: "pointer",
                fontFamily: "Arial, sans-serif", fontSize: 14, zIndex: 100,
            }}>
                🔄 Новая игра
            </button>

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

                    {hoveredCell.shieldUntil && hoveredCell.shieldUntil > Date.now() && (
                        <div style={{ color: "#60a5fa", marginTop: 4 }}>
                            🛡️ Щит активен
                        </div>
                    )}
                </div>
            )}

            <EventLog events={engine.events} />

            <AbilityPanel
                cooldowns={engine.cooldowns}
                activeAbility={engine.activeAbility}
                gold={engine.playerGold}
                onActivate={handleAbilityActivate}
            />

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
                onEvent={engine.addEvent}
                activeAbility={engine.activeAbility}
                onAbilityUse={handleAbilityUse}
                blitzActive={engine.buffs.blitz}
                onBlitzConsumed={engine.consumeBlitz}
            />
        </>
    );
}

export default App;