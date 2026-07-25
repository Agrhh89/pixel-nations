type Props = {
    moves: number;
    maxMoves: number;
    territory: number;
    territoryPercent: number;
    nationName: string;
    gold: number;
};

export default function GameHud({
    moves,
    maxMoves,
    territory,
    territoryPercent,
    nationName,
    gold
}: Props) {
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
                fontFamily: "Arial",
            }}
        >
            <div>
                Ходы: {moves} / {maxMoves}
            </div>

            <div>
                Территория: {territory}
            </div>

            <div>
                Статус: {nationName}
            </div>

            <div>
                Захвачено:{" "}
                {territoryPercent.toFixed(2)}%
            </div>

            <div>
                💰 Золото: {gold}
            </div>
        </div>
    );
}