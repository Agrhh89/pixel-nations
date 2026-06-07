import type { Cell } from "../types";

export const getTerritoryCount = (
  map: Cell[][],
  country: string
) => {
  let count = 0;

  for (const row of map) {
    for (const cell of row) {
      if (cell.owner === country) {
        count++;
      }
    }
  }

  return count;
};

export const hasAnyTerritory = (
  map: Cell[][],
  country: string
) => {
  for (const row of map) {
    for (const cell of row) {
      if (cell.owner === country) {
        return true;
      }
    }
  }

  return false;
};

export const getCountryRanking = (
  map: Cell[][],
  countries: string[]
) => {
  const ranking = countries.map((country) => ({
    country,
    territory: getTerritoryCount(map, country),
  }));

  ranking.sort(
    (a, b) => b.territory - a.territory
  );

  return ranking;
};