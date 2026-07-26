export type AbilityType = 'blitz' | 'bunker' | 'artillery';

export interface AbilityConfig {
  id: AbilityType;
  name: string;
  icon: string;
  cost: number;
  cooldownMs: number;
  durationMs?: number;
  description: string;
}

export const ABILITIES: Record<AbilityType, AbilityConfig> = {
  blitz: {
    id: 'blitz',
    name: 'Блиц',
    icon: '⚡',
    cost: 15,
    cooldownMs: 20000,
    description: 'Следующий захват не тратит ход',
  },
  bunker: {
    id: 'bunker',
    name: 'Бункер',
    icon: '🛡️',
    cost: 25,
    cooldownMs: 30000,
    durationMs: 10000,
    description: '+3 HP и щит на 10 сек',
  },
  artillery: {
    id: 'artillery',
    name: 'Арта',
    icon: '🎯',
    cost: 30,
    cooldownMs: 25000,
    description: '2 урона по врагу на расстоянии 5',
  },
};