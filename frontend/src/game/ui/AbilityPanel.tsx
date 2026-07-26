import { ABILITIES, type AbilityType } from '@/game/abilities/config';

type Props = {
    cooldowns: Record<AbilityType, number>;
    activeAbility: AbilityType | null;
    gold: number;
    onActivate: (type: AbilityType) => void;
};

export default function AbilityPanel({ cooldowns, activeAbility, gold, onActivate }: Props) {
    const now = Date.now();

    return (
        <div
            style={{
                position: "absolute",
                bottom: 20,
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                gap: 12,
                zIndex: 100,
                background: "rgba(17,24,39,0.9)",
                padding: "10px",
                borderRadius: 12,
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
            }}
        >
            {(Object.keys(ABILITIES) as AbilityType[]).map((type) => {
                const cfg = ABILITIES[type];
                const readyAt = cooldowns[type];
                const remaining = Math.max(0, readyAt - now);
                const isReady = remaining === 0;
                const isActive = activeAbility === type;
                const canAfford = gold >= cfg.cost;

                return (
                    <button
                        key={type}
                        onClick={() => onActivate(type)}
                        disabled={!isReady || !canAfford}
                        title={cfg.description}
                        style={{
                            width: 70,
                            height: 70,
                            borderRadius: 10,
                            border: isActive ? "3px solid #fbbf24" : "2px solid #374151",
                            background: isActive
                                ? "#451a03"
                                : !isReady
                                    ? "#1f2937"
                                    : canAfford
                                        ? "#1e3a5f"
                                        : "#374151",
                            color: "white",
                            cursor: !isReady || !canAfford ? "not-allowed" : "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            position: "relative",
                            opacity: !isReady ? 0.6 : 1,
                            transition: "all 0.15s",
                        }}
                    >
                        <span style={{ fontSize: 22, marginBottom: 2 }}>{cfg.icon}</span>
                        <span style={{ fontWeight: "bold" }}>{cfg.name}</span>
                        <span style={{ fontSize: 10, color: "#fbbf24" }}>{cfg.cost}💰</span>

                        {!isReady && (
                            <div
                                style={{
                                    position: "absolute",
                                    inset: 0,
                                    background: "rgba(0,0,0,0.7)",
                                    borderRadius: 8,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 16,
                                    fontWeight: "bold",
                                    color: "#fbbf24",
                                }}
                            >
                                {Math.ceil(remaining / 1000)}с
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );
}