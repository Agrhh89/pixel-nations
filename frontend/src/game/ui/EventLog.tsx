import type { GameEvent } from "@/game/types";

type Props = {
    events: GameEvent[];
};

export default function EventLog({ events }: Props) {
    return (
        <div
            style={{
                position: "absolute",
                top: 160,
                right: 10,
                width: 280,
                maxHeight: 350,
                overflowY: "auto",
                background: "#111827",
                color: "white",
                padding: "12px",
                borderRadius: "8px",
                fontFamily: "Arial, sans-serif",
                fontSize: 12,
                zIndex: 50,
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
        >
            <div style={{ fontWeight: "bold", marginBottom: 8, fontSize: 13, borderBottom: "1px solid #374151", paddingBottom: 6 }}>
                📜 Лог событий
            </div>

            {events.length === 0 && (
                <div style={{ color: "#9ca3af", fontStyle: "italic" }}>
                    Пока ничего не происходило...
                </div>
            )}

            {events.map((e, i) => (
                <div key={i} style={{ marginBottom: 5, lineHeight: 1.4 }}>
                    {formatEvent(e)}
                </div>
            ))}
        </div>
    );
}

function formatEvent(e: GameEvent): React.ReactNode {
    const time = new Date(e.timestamp).toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    switch (e.type) {
        case "capture":
            return (
                <span>
                    <span style={{ color: "#9ca3af" }}>[{time}]</span>{" "}
                    <span style={{ color: "#4ade80" }}>🟩 {e.country}</span> захватил ({e.x}, {e.y})
                </span>
            );
        case "attack":
            return (
                <span>
                    <span style={{ color: "#9ca3af" }}>[{time}]</span>{" "}
                    <span style={{ color: "#f87171" }}>⚔️ {e.attacker}</span> → {e.target} ({e.x}, {e.y}) ❤️{e.hpLeft}
                </span>
            );
        case "destroy":
            return (
                <span>
                    <span style={{ color: "#9ca3af" }}>[{time}]</span>{" "}
                    <span style={{ color: "#ef4444", fontWeight: "bold" }}>💥 {e.attacker} уничтожил {e.destroyed}!</span>
                </span>
            );
        case "heal":
            return (
                <span>
                    <span style={{ color: "#9ca3af" }}>[{time}]</span>{" "}
                    <span style={{ color: "#34d399" }}>💚 {e.country}</span> лечение ({e.x}, {e.y}) ❤️{e.hp}
                </span>
            );
        default:
            return <span>[{time}] Неизвестное событие</span>;
    }
}