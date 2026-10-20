import type { Player } from "../types";
import {
  CHIPS_PER_STACK,
  VND_PER_CHIP,
  TIP_VND,
  TIP_WINNINGS_THRESHOLD_VND,
  TIP_MIN_WINNER_VND,
  TIP_ROUND_VND,
} from "../constants";

export interface PlayerResult {
  id: string;
  name: string;
  chipsBoughtIn: number;
  chipsReturned: number;
  netChips: number;
  /** Net VND after the dealer tip (equals rawNetVND when no tip applies). */
  netVND: number;
  rawNetVND: number;
  /** Tip adjustment already folded into netVND: negative for a winner who
   *  tipped, positive for the dealer, 0 otherwise. */
  tipVND: number;
  isDealer: boolean;
}

function rawNetVND(p: Player): number {
  return ((p.chipsReturned ?? 0) - p.stacksBought * CHIPS_PER_STACK) * VND_PER_CHIP;
}

/** Dealer tip adjustments by player id (VND). Applies only when a dealer is
 *  seated and the other players' winnings total more than the threshold; then
 *  TIP_VND is split among the winners above the floor, proportional to their
 *  winnings, in TIP_ROUND_VND steps (largest remainder, so it sums exactly).
 *  Winners pay with a negative value; the dealer receives the total. */
export function computeTips(players: Player[]): Map<string, number> {
  const tips = new Map<string, number>();
  const dealer = players.find((p) => p.active && p.isDealer);
  if (!dealer) return tips;

  const winners = players
    .filter((p) => p.active && !p.isDealer)
    .map((p) => ({ id: p.id, net: rawNetVND(p) }))
    .filter((w) => w.net > 0);
  const totalWinnings = winners.reduce((sum, w) => sum + w.net, 0);
  if (totalWinnings <= TIP_WINNINGS_THRESHOLD_VND) return tips;

  const payers = winners
    .filter((w) => w.net > TIP_MIN_WINNER_VND)
    .sort((a, b) => b.net - a.net);
  const payersTotal = payers.reduce((sum, w) => sum + w.net, 0);
  if (payersTotal === 0) return tips;

  const units = TIP_VND / TIP_ROUND_VND;
  const shares = payers.map((w) => {
    const exact = (w.net / payersTotal) * units;
    return { id: w.id, units: Math.floor(exact), frac: exact - Math.floor(exact) };
  });
  let leftover = units - shares.reduce((sum, s) => sum + s.units, 0);
  for (const s of [...shares].sort((a, b) => b.frac - a.frac)) {
    if (leftover <= 0) break;
    s.units += 1;
    leftover -= 1;
  }

  let total = 0;
  for (const s of shares) {
    if (s.units === 0) continue;
    const amount = s.units * TIP_ROUND_VND;
    tips.set(s.id, -amount);
    total += amount;
  }
  tips.set(dealer.id, total);
  return tips;
}

/** Net VND by player id after the dealer tip. */
export function getNetsVND(players: Player[]): Map<string, number> {
  const tips = computeTips(players);
  return new Map(
    players
      .filter((p) => p.active)
      .map((p) => [p.id, rawNetVND(p) + (tips.get(p.id) ?? 0)])
  );
}

/** Per-player results for active players, sorted by net VND descending. */
export function getResults(players: Player[]): PlayerResult[] {
  const tips = computeTips(players);
  return players
    .filter((p) => p.active)
    .map((p) => {
      const chipsBoughtIn = p.stacksBought * CHIPS_PER_STACK;
      const chipsReturned = p.chipsReturned ?? 0;
      const netChips = chipsReturned - chipsBoughtIn;
      return {
        id: p.id,
        name: p.name,
        chipsBoughtIn,
        chipsReturned,
        netChips,
        netVND: netChips * VND_PER_CHIP + (tips.get(p.id) ?? 0),
        rawNetVND: netChips * VND_PER_CHIP,
        tipVND: tips.get(p.id) ?? 0,
        isDealer: p.isDealer,
      };
    })
    .sort((a, b) => b.netVND - a.netVND);
}

/** Total chips bought in across active players. */
export function getTotalBoughtIn(players: Player[]): number {
  return players
    .filter((p) => p.active)
    .reduce((sum, p) => sum + p.stacksBought * CHIPS_PER_STACK, 0);
}

/** Total VND bought in across active players. */
export function getTotalBuyInVND(players: Player[]): number {
  return getTotalBoughtIn(players) * VND_PER_CHIP;
}
