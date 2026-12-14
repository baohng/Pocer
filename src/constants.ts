/** Display-only nicknames for the stats chart, keyed by the stored player name
 *  lowercased. Cosmetic on purpose: the stored name is the key that matches a
 *  player across games (utils/history.ts) and is what Supabase persists, so
 *  editing a player's real name breaks their history -- add a nickname here
 *  instead. An unlisted name simply renders as itself. */
export const NICKNAMES: Record<string, string> = {
  "bảo": "Tài",
};

/** The stored name the stats screen keeps hidden until {@link STATS_SECRET}
 *  is entered. Compared like NICKNAMES keys: trimmed, lowercased. */
export const STATS_HIDDEN_NAME = "bảo";
export const STATS_SECRET = "Baygao";

export const CHIPS_PER_STACK = 2000;
export const VND_PER_STACK = 50_000;
export const VND_PER_CHIP = VND_PER_STACK / CHIPS_PER_STACK; // 25

// Dealer tips: when the other players' winnings total more than the
// threshold, the winners above the floor split a fixed tip for the dealer.
export const TIP_VND = 50_000;
export const TIP_WINNINGS_THRESHOLD_VND = 300_000;
export const TIP_MIN_WINNER_VND = 50_000;
export const TIP_ROUND_VND = 5_000;
