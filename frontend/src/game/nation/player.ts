import { PLAYER_COUNTRY } from "../config/gameConfig";
import { NATIONS } from "./nations";

export const AI_NATIONS = NATIONS.filter(
    (nation) => nation !== PLAYER_COUNTRY
);