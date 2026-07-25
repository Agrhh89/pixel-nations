export function getNationStatus(
    territoryPercent: number
) {
    if (territoryPercent >= 75) {
        return {
            name: "Сверхдержава",
            recoverySeconds: 2,
        };
    }

    if (territoryPercent >= 50) {
        return {
            name: "Империя",
            recoverySeconds: 3,
        };
    }

    if (territoryPercent >= 35) {
        return {
            name: "Королевство",
            recoverySeconds: 4,
        };
    }

    if (territoryPercent >= 20) {
        return {
            name: "Город",
            recoverySeconds: 5,
        };
    }

    if (territoryPercent >= 10) {
        return {
            name: "Деревня",
            recoverySeconds: 6,
        };
    }

    if (territoryPercent >= 5) {
        return {
            name: "Поселение",
            recoverySeconds: 8,
        };
    }

    return {
        name: "Племя",
        recoverySeconds: 10,
    };
}