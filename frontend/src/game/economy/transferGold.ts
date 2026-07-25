import type { NationGold } from "../types/NationGold";

export function transferGold(
    nationGold: NationGold,
    winner: string,
    loser: string
): NationGold {

    return {
        ...nationGold,

        [winner]:
            nationGold[winner] +
            nationGold[loser],

        [loser]: 0,
    };

}