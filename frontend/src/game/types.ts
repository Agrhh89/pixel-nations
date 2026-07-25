export interface Cell {
  owner: string | null;
  hp: number;
  lastAttacker: string | null;
  isCapital: boolean;
}