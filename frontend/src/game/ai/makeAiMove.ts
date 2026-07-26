import type { Cell, GameEvent, NationGold } from "@/game/types";
import { canCaptureCell } from "../rules/canCaptureCell";
import { MAP_SIZE, PIXEL_HP, CAPTURE_COST, ATTACK_COST } from "@/game/config";

function canAttackCellAi(map: Cell[][], x: number, y: number, nation: string): boolean {
    const cell = map[y]?.[x];
    if (!cell) return false;
    if (cell.owner === null || cell.owner === nation) return false;

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dx, dy] of directions) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < MAP_SIZE && ny >= 0 && ny < MAP_SIZE) {
            if (map[ny][nx].owner === nation) return true;
        }
    }
    return false;
}

function findCapital(map: Cell[][], nation: string): { x: number; y: number } | null {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
            if (map[y][x].owner === nation && map[y][x].isCapital) {
                return { x, y };
            }
        }
    }
    return null;
}

function manhattan(x1: number, y1: number, x2: number, y2: number): number {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

export function makeAiMove(
    map: Cell[][],
    nation: string,
    nationGold: NationGold
): { map: Cell[][]; nationGold: NationGold; events: GameEvent[] } {
    const events: GameEvent[] = [];
    const newMap = map.map((row) => row.map((cell) => ({ ...cell })));
    let currentGold = { ...nationGold };
    const gold = currentGold[nation] ?? 0;

    const capital = findCapital(newMap, nation);

    // 1. ЛЕЧЕНИЕ
    const damaged: { x: number; y: number; hp: number; dist: number }[] = [];
    for (let y = 0; y < newMap.length; y++) {
        for (let x = 0; x < newMap[y].length; x++) {
            const cell = newMap[y][x];
            if (cell.owner === nation && cell.hp < PIXEL_HP) {
                damaged.push({
                    x, y, hp: cell.hp,
                    dist: capital ? manhattan(x, y, capital.x, capital.y) : 0,
                });
            }
        }
    }

    if (damaged.length > 0) {
        const critical = damaged.filter((c) => c.hp <= 2);
        if (critical.length > 0) {
            critical.sort((a, b) => a.hp - b.hp || a.dist - b.dist);
            const t = critical[0];
            newMap[t.y][t.x].hp += 1;
            events.push({ type: 'heal', country: nation, x: t.x, y: t.y, hp: newMap[t.y][t.x].hp, timestamp: Date.now() });
            return { map: newMap, nationGold: currentGold, events };
        }
        if (Math.random() < 0.5) {
            damaged.sort((a, b) => a.hp - b.hp || a.dist - b.dist);
            const t = damaged[0];
            newMap[t.y][t.x].hp += 1;
            events.push({ type: 'heal', country: nation, x: t.x, y: t.y, hp: newMap[t.y][t.x].hp, timestamp: Date.now() });
            return { map: newMap, nationGold: currentGold, events };
        }
    }

    const heavilyDamaged = damaged.filter((c) => c.hp <= 3);
    if (heavilyDamaged.length > 0 && Math.random() < 0.7) {
        heavilyDamaged.sort((a, b) => a.hp - b.hp || a.dist - b.dist);
        const t = heavilyDamaged[0];
        newMap[t.y][t.x].hp += 1;
        events.push({ type: 'heal', country: nation, x: t.x, y: t.y, hp: newMap[t.y][t.x].hp, timestamp: Date.now() });
        return { map: newMap, nationGold: currentGold, events };
    }

    // 2. АТАКА
    const enemies: { x: number; y: number; hp: number; dist: number }[] = [];
    for (let y = 0; y < newMap.length; y++) {
        for (let x = 0; x < newMap[y].length; x++) {
            if (canAttackCellAi(newMap, x, y, nation)) {
                enemies.push({
                    x, y,
                    hp: newMap[y][x].hp,
                    dist: capital ? manhattan(x, y, capital.x, capital.y) : 999,
                });
            }
        }
    }

    if (enemies.length > 0 && gold >= ATTACK_COST) {
        enemies.sort((a, b) => a.hp - b.hp || a.dist - b.dist);
        const t = enemies[0];
        const cell = newMap[t.y][t.x];

        if (cell.shieldUntil && Date.now() < cell.shieldUntil) {
            cell.shieldUntil = 0;
            events.push({ type: 'attack', attacker: nation, target: cell.owner!, x: t.x, y: t.y, hpLeft: cell.hp, timestamp: Date.now() });
            return { map: newMap, nationGold: currentGold, events };
        }

        cell.hp -= 1;

        currentGold = { ...currentGold, [nation]: gold - ATTACK_COST };

        if (cell.hp <= 0) {
            const defeated = cell.owner;
            cell.owner = nation;
            cell.hp = PIXEL_HP;
            cell.isCapital = false;

            if (defeated) {
                const loot = Math.floor((currentGold[defeated] ?? 0) * 0.3);
                currentGold[nation] += loot;
                currentGold[defeated] -= loot;
                events.push({ type: 'destroy', attacker: nation, destroyed: defeated, timestamp: Date.now() });
            }
        } else {
            events.push({ type: 'attack', attacker: nation, target: cell.owner!, x: t.x, y: t.y, hpLeft: cell.hp, timestamp: Date.now() });
        }

        return { map: newMap, nationGold: currentGold, events };
    }

    // 3. ЗАХВАТ
    const targets: { x: number; y: number; priority: number }[] = [];
    for (let y = 0; y < newMap.length; y++) {
        for (let x = 0; x < newMap[y].length; x++) {
            if (!canCaptureCell(newMap, x, y, nation)) continue;

            let priority = 0;
            const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            for (const [dx, dy] of directions) {
                const nx = x + dx, ny = y + dy;
                if (nx >= 0 && nx < MAP_SIZE && ny >= 0 && ny < MAP_SIZE) {
                    const n = newMap[ny][nx];
                    if (n.owner !== null && n.owner !== nation) priority += 10;
                    else if (n.owner === nation) priority += 2;
                }
            }

            // ⭐ Рудник — очень высокий приоритет!
            if (newMap[y][x].isGoldMine) {
                priority += 25;
            }

            if (capital && manhattan(x, y, capital.x, capital.y) <= 4) {
                priority += 8;
            }

            targets.push({ x, y, priority });
        }
    }

    if (targets.length > 0 && gold >= CAPTURE_COST) {
        targets.sort((a, b) => b.priority - a.priority);
        const t = targets[0];

        if (gold < CAPTURE_COST * 2 && t.priority < 8) {
            return { map: newMap, nationGold: currentGold, events };
        }

        newMap[t.y][t.x].owner = nation;
        newMap[t.y][t.x].hp = PIXEL_HP;

        currentGold = { ...currentGold, [nation]: gold - CAPTURE_COST };
        events.push({ type: 'capture', country: nation, x: t.x, y: t.y, timestamp: Date.now() });

        return { map: newMap, nationGold: currentGold, events };
    }

    return { map: newMap, nationGold: currentGold, events };
}