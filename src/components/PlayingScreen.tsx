import { useState, useEffect, useRef, type Dispatch } from "react";
import type { Player, Action, BuyEntry } from "../types";
import { CHIPS_PER_STACK, VND_PER_STACK } from "../constants";
import { displayName, formatChips, storedName } from "../utils/format";
import SeatingChart from "./SeatingChart";

interface Props {
  players: Player[];
  buyLog: BuyEntry[];
  undoneEntry: BuyEntry | null;
  dispatch: Dispatch<Action>;
}

export default function PlayingScreen({ players, buyLog, undoneEntry, dispatch }: Props) {
  const activePlayers = players
    .filter((p) => p.active)
    .sort((a, b) => (a.seat ?? 0) - (b.seat ?? 0));
  const inactivePlayers = players.filter((p) => !p.active);
  const [seatsRevealed, setSeatsRevealed] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const lastBuy = buyLog.length > 0 ? buyLog[buyLog.length - 1] : null;
  const lastBuyPlayer = lastBuy
    ? players.find((p) => p.id === lastBuy.playerId) ?? null
    : null;
  const canUndo = lastBuyPlayer !== null && lastBuyPlayer.stacksBought > 1;
  const canRedo = undoneEntry !== null;
  const [addPlayerOpen, setAddPlayerOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [addPlayerError, setAddPlayerError] = useState(false);
  const [cashoutPlayerId, setCashoutPlayerId] = useState<string | null>(null);
  const [cashoutChips, setCashoutChips] = useState("");
  const addInputRef = useRef<HTMLInputElement>(null);
  const cashoutInputRef = useRef<HTMLInputElement>(null);

  const totalStacks = activePlayers.reduce((sum, p) => sum + p.stacksBought, 0);
  const totalChips = totalStacks * CHIPS_PER_STACK;
  const totalVND = totalStacks * VND_PER_STACK;

  useEffect(() => {
    if (addPlayerOpen && addInputRef.current) {
      addInputRef.current.focus();
    }
  }, [addPlayerOpen]);

  useEffect(() => {
    if (cashoutPlayerId && cashoutInputRef.current) {
      cashoutInputRef.current.focus();
    }
  }, [cashoutPlayerId]);

  function handleBuy(playerId: string) {
    dispatch({ type: "BUY_STACK", playerId });
  }

  function handleUndoLast() {
    dispatch({ type: "UNDO_LAST_BUY" });
  }

  function handleRedoLast() {
    dispatch({ type: "REDO_LAST_BUY" });
  }

  function handleShuffleSeats() {
    dispatch({ type: "SHUFFLE_SEATS" });
  }

  function handleEndGame() {
    setShowConfirm(true);
  }

  if (!seatsRevealed) {
    return (
      <div className="screen seating-reveal-screen">
        <div className="section-header">
          <h2>Random Seating</h2>
        </div>
        <p className="seating-subtitle">Table is against the wall</p>
        <SeatingChart players={activePlayers} />
        <button className="btn btn-secondary btn-shuffle-full" onClick={handleShuffleSeats}>
          🎲 Shuffle seats
        </button>
        <button
          className="btn btn-primary btn-start"
          onClick={() => setSeatsRevealed(true)}
        >
          Continue to Buy-in
        </button>
      </div>
    );
  }

  function confirmEndGame() {
    setShowConfirm(false);
    dispatch({ type: "END_GAME" });
  }

  function handleAddPlayer() {
    const name = storedName(newPlayerName.trim());
    if (!name) return;
    const isDuplicate = activePlayers.some(
      (p) => p.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      setAddPlayerError(true);
      return;
    }
    dispatch({ type: "ADD_PLAYER", name });
    setNewPlayerName("");
    setAddPlayerError(false);
    setAddPlayerOpen(false);
  }

  function handleCancelAdd() {
    setNewPlayerName("");
    setAddPlayerError(false);
    setAddPlayerOpen(false);
  }

  function handleOpenCashout(playerId: string) {
    setCashoutPlayerId(playerId);
    setCashoutChips("");
  }

  function handleConfirmCashout() {
    if (!cashoutPlayerId) return;
    const chips = parseInt(cashoutChips, 10);
    if (isNaN(chips) || chips < 0) return;
    dispatch({ type: "EARLY_CASHOUT", playerId: cashoutPlayerId, chips });
    setCashoutPlayerId(null);
    setCashoutChips("");
  }

  function handleCancelCashout() {
    setCashoutPlayerId(null);
    setCashoutChips("");
  }

  function handleCashoutKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleConfirmCashout();
    else if (e.key === "Escape") handleCancelCashout();
  }

  function handleAddKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      handleAddPlayer();
    } else if (e.key === "Escape") {
      handleCancelAdd();
    }
  }

  return (
    <div className="screen playing-screen">
      <div className="session-stats">
        <div className="stat">
          <span className="stat-label">Total Chips</span>
          <span className="stat-value">{formatChips(totalChips)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Total VND</span>
          <span className="stat-value">{formatChips(totalVND)} VND</span>
        </div>
        <div className="stat">
          <span className="stat-label">Stacks</span>
          <span className="stat-value">{totalStacks}</span>
        </div>
      </div>

      {(canUndo || canRedo) && (
        <div className="undo-redo-bar">
          <button
            className="btn btn-undo btn-undo-global"
            onClick={handleUndoLast}
            disabled={!canUndo}
          >
            ↩ Undo{canUndo ? ` ${displayName(lastBuy!.playerName)}` : ""}
          </button>
          <button
            className="btn btn-redo btn-redo-global"
            onClick={handleRedoLast}
            disabled={!canRedo}
          >
            ↪ Redo{canRedo ? ` ${displayName(undoneEntry!.playerName)}` : ""}
          </button>
        </div>
      )}

      <div className="player-list">
        {activePlayers.map((player, i) => {
          const chips = player.stacksBought * CHIPS_PER_STACK;
          const vnd = player.stacksBought * VND_PER_STACK;
          const isBeingCashedOut = cashoutPlayerId === player.id;
          return (
            <div key={player.id} className={`playing-player-row item-animated${player.cashedOut ? " cashed-out" : ""}`}
              style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="player-info">
                <span className="player-name">
                  {player.seat !== null && (
                    <span className={`seat-badge${player.isDealer ? " dealer" : ""}`}>{player.seat}</span>
                  )}
                  {displayName(player.name)}
                  {player.cashedOut && <span className="badge-left">Left</span>}
                </span>
                <span className="player-detail">
                  {player.stacksBought} stack{player.stacksBought > 1 ? "s" : ""}{" "}
                  &middot; {formatChips(chips)} chips &middot;{" "}
                  {formatChips(vnd)} VND
                  {player.cashedOut && player.chipsReturned !== null && (
                    <> &middot; returned {formatChips(player.chipsReturned)} chips</>
                  )}
                </span>
              </div>
              {player.cashedOut ? (
                <div className="player-actions">
                  <button
                    className="btn btn-undo"
                    onClick={() => dispatch({ type: "UNDO_EARLY_CASHOUT", playerId: player.id })}
                  >
                    Undo
                  </button>
                </div>
              ) : isBeingCashedOut ? (
                <div className="cashout-inline-form">
                  <input
                    ref={cashoutInputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    className="chips-input"
                    placeholder="Chips returned"
                    value={cashoutChips}
                    onChange={(e) => setCashoutChips(e.target.value)}
                    onKeyDown={handleCashoutKeyDown}
                  />
                  <button className="btn btn-secondary" onClick={handleCancelCashout}>Cancel</button>
                  <button
                    className="btn btn-primary"
                    onClick={handleConfirmCashout}
                    disabled={cashoutChips === "" || isNaN(parseInt(cashoutChips, 10))}
                  >
                    Confirm
                  </button>
                </div>
              ) : (
                <div className="player-actions">
                  <button
                    className="btn btn-buy"
                    onClick={() => handleBuy(player.id)}
                  >
                    + Buy Stack
                  </button>
                  <button
                    className="btn btn-cashout"
                    onClick={() => handleOpenCashout(player.id)}
                  >
                    Cash Out
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {inactivePlayers.length > 0 && (
        <div className="inactive-players">
          <p className="inactive-label">Removed</p>
          <div className="player-list">
            {inactivePlayers.map((player) => (
              <div key={player.id} className="setup-player-row inactive">
                <span className="player-name-inactive">{displayName(player.name)}</span>
                <button
                  className="btn-icon btn-readd"
                  onClick={() =>
                    dispatch({ type: "READD_PLAYER", playerId: player.id })
                  }
                  aria-label="Re-add player"
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {addPlayerOpen ? (
        <div className="add-player-form">
          <input
            ref={addInputRef}
            type="text"
            className="player-name-input"
            value={newPlayerName}
            onChange={(e) => {
              setNewPlayerName(e.target.value);
              setAddPlayerError(false);
            }}
            onKeyDown={handleAddKeyDown}
            placeholder="Player name"
          />
          {addPlayerError && (
            <p className="add-player-error">A player with this name is already in the game</p>
          )}
          <div className="add-player-actions">
            <button className="btn btn-secondary" onClick={handleCancelAdd}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleAddPlayer}
              disabled={!newPlayerName.trim()}
            >
              Add
            </button>
          </div>
        </div>
      ) : (
        <button
          className="btn btn-secondary btn-add-player"
          onClick={() => setAddPlayerOpen(true)}
        >
          + Add Player
        </button>
      )}

      <button className="btn btn-danger btn-end" onClick={handleEndGame}>
        End Game
      </button>

      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p className="modal-message">End the game and move to cashout?</p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmEndGame}>
                End Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
