import { useState, useEffect } from "react";

type Props = {
    moves: number;
    maxMoves: number;
    territory: number;
    territoryPercent: number;
    nationName: string;
    gold: number;
    nextMoveAt?: number | null;
    nextIncomeAt?: number | null;
    incomeBreakdown?: {
        base: number;
        mines: number;
        capital: number;
        upkeep: number;
        total: number;
    };
};

function fmtTime(ms: number | null | undefined): string {
    if (!ms) return "--:--";
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(1, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function GameHud({
    moves,
    maxMoves,
    territory,
    territoryPercent,
    nationName,
    gold,
    nextMoveAt,
    nextIncomeAt,
    incomeBreakdown,
}: Props) {
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    const moveLeft = nextMoveAt ? Math.max(0, nextMoveAt - now) : null;
    const incomeLeft = nextIncomeAt ? Math.max(0, nextIncomeAt - now) : null;

    return (
        <div
            style={{
                position: "absolute",
                top: 10,
                left: 10,
                background: "#111827",
                color: "white",
                padding: "12px",
                borderRadius: "8px",
                minWidth: "220px",
                fontFamily: "Arial, sans-serif",
                fontSize: 14,
                zIndex: 100,
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
        >
            <div style={{ fontWeight: "bold", marginBottom: 6, fontSize: 15 }}>
                🏳️ {nationName}
            </div>

            <div>⚡ Ходы: {moves} / {maxMoves}</div>
            <div style={{ color: moveLeft !== null && moveLeft < 5000 ? "#f87171" : "#9ca3af", fontSize: 12, marginBottom: 4 }}>
                ⏳ Следующий ход: {fmtTime(moveLeft)}
            </div>

            <div>🌍 Территория: {territory} ({territoryPercent.toFixed(1)}%)</div>

            <div style={{ marginTop: 6, borderTop: "1px solid #374151", paddingTop: 6 }}>
                <div>💰 Золото: {gold}</div>
                <div style={{ color: incomeLeft !== null && incomeLeft < 3000 ? "#f87171" : "#9ca3af", fontSize: 12 }}>
                    ⏳ Доход через: {fmtTime(incomeLeft)}
                </div>
            </div>

            {incomeBreakdown && (
                <div style={{ marginTop: 8, fontSize: 12, color: "#9ca3af", lineHeight: 1.5 }}>
                    <div style={{ color: "#4ade80", marginBottom: 2 }}>
                        +{incomeBreakdown.total} золота/тик
                    </div>
                    <div>Территория: +{incomeBreakdown.base}</div>
                    {incomeBreakdown.mines > 0 && (
                        <div>Рудники: +{incomeBreakdown.mines}</div>
                    )}
                    {incomeBreakdown.capital > 0 && (
                        <div>Столица: +{incomeBreakdown.capital}</div>
                    )}
                    {incomeBreakdown.upkeep > 0 && (
                        <div style={{ color: "#f87171" }}>
                            Содержание: -{incomeBreakdown.upkeep}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}