export interface Player {
  id: string;
  name: string;
  active: boolean;
  stacksBought: number;
  chipsReturned: number | null;
  cashedOut: boolean;
  seat: number | null; // 1-based seat assigned at game start; null until then
  isDealer: boolean; // set by the seat shuffle: whoever sits at seat n-1; plays too, takes tips
}

export type Phase = "setup" | "playing" | "cashout" | "summary";

export interface BuyEntry {
  playerId: string;
  playerName: string;
}

export interface Session {
  phase: Phase;
  players: Player[];
  buyLog: BuyEntry[]; // ordered oldest-first; pop from end to undo
  undoneEntry: BuyEntry | null; // the single redoable entry
}

/** A finished game, snapshotted into history. */
export interface GameRecord {
  id: string;
  endTime: string; // ISO; from the cashout end-time, or finish time
  createdAt: string; // ISO; when first finished
  updatedAt: string; // ISO; bumped on each edit
  submittedAt: string | null; // last successful Sheet append, else null
  players: Player[];
}

/** Top-level persisted app state: the live game plus finished-game history. */
export interface AppState {
  current: Session;
  history: GameRecord[]; // newest first
  editingId: string | null; // non-null while editing a past record
  viewingId: string | null; // non-null while a past record is open read-only
  viewingHistory: boolean; // true while the history list is open
  viewingStats: boolean; // true while the net-worth-over-time chart is open
}

export type Action =
  | { type: "SET_PLAYER_NAME"; playerId: string; name: string }
  | { type: "ADD_PLAYER"; name?: string }
  | { type: "REMOVE_PLAYER"; playerId: string }
  | { type: "READD_PLAYER"; playerId: string }
  | { type: "EARLY_CASHOUT"; playerId: string; chips: number }
  | { type: "UNDO_EARLY_CASHOUT"; playerId: string }
  | { type: "START_GAME" }
  | { type: "SHUFFLE_SEATS" }
  | { type: "BUY_STACK"; playerId: string }
  | { type: "UNDO_BUY"; playerId: string }
  | { type: "UNDO_LAST_BUY" }
  | { type: "REDO_LAST_BUY" }
  | { type: "SET_STACKS_BOUGHT"; playerId: string; stacks: number }
  | { type: "END_GAME" }
  | { type: "SET_CHIPS_RETURNED"; playerId: string; chips: number | null }
  | { type: "CALCULATE"; endTime?: string; submitted?: boolean }
  | { type: "RESET" }
  // History & editing
  | { type: "FINISH_GAME" }
  | { type: "OPEN_HISTORY" }
  | { type: "CLOSE_HISTORY" }
  | { type: "VIEW_GAME"; id: string }
  | { type: "CLOSE_GAME_VIEW" }
  | { type: "EDIT_GAME"; id: string }
  | { type: "SAVE_EDIT" }
  | { type: "DELETE_GAME"; id: string }
  | { type: "MARK_SUBMITTED"; id: string }
  // Sharing / handoff
  | { type: "LOAD_SHARED_SESSION"; session: Session }
  // Supabase sync: merge remote rows into local history, newer updatedAt wins.
  | { type: "MERGE_REMOTE_HISTORY"; remote: GameRecord[] }
  | { type: "OPEN_STATS" }
  | { type: "CLOSE_STATS" };
