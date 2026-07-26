export type AbilityType = 'blitz' | 'bunker' | 'artillery';

export interface AbilityConfig {
    id: AbilityType;
    name: string;
    icon: string;
    cost: number;
    cooldownMs: number;
    description: string;
}

export interface AbilityState {
    type: AbilityType;
    readyAt: number;
}