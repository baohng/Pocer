import type { Dispatch } from "react";
import type { Player, Action } from "../types";
import { displayName, storedName } from "../utils/format";

interface Props {
  players: Player[];
  dispatch: Dispatch<Action>;
}

export default function SetupScreen({ players, dispatch }: Props) {
  const activePlayers = players.filter((p) => p.active);
  const inactivePlayers = players.filter((p) => !p.active);

  return (
    <div className="screen setup-screen">
      <div className="section-header">
        <h2>Players</h2>
        <div className="section-header-actions">
          <button
            className="btn-back"
            onClick={() => dispatch({ type: "OPEN_STATS" })}
          >
            Stats
          </button>
          <button
            className="btn-back"
            onClick={() => dispatch({ type: "OPEN_HISTORY" })}
          >
            History
          </button>
        </div>
      </div>
      <div className="player-count-row">
        <span className="player-count">{activePlayers.length} players</span>
      </div>

      <div className="player-list">
        {activePlayers.map((player, index) => (
          <div key={player.id} className="setup-player-row item-animated" style={{ animationDelay: `${index * 0.04}s` }}>
            <span className="player-number">{index + 1}</span>
            <input
              type="text"
              className="player-name-input"
              value={displayName(player.name)}
              onChange={(e) =>
                dispatch({
                  type: "SET_PLAYER_NAME",
                  playerId: player.id,
                  name: storedName(e.target.value),
                })
              }
              placeholder={`Player ${index + 1}`}
            />
            {activePlayers.length > 2 && (
              <button
                className="btn-icon btn-remove"
                onClick={() =>
                  dispatch({ type: "REMOVE_PLAYER", playerId: player.id })
                }
                aria-label="Remove player"
              >
                &times;
              </button>
            )}
          </div>
        ))}
      </div>

      {inactivePlayers.length > 0 && (
        <div className="inactive-players">
          <p className="inactive-label">Removed</p>
          <div className="player-list">
            {inactivePlayers.map((player, index) => (
              <div key={player.id} className="setup-player-row inactive item-animated" style={{ animationDelay: `${index * 0.04}s` }}>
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

      <button
        className="btn btn-secondary btn-add-player"
        onClick={() => dispatch({ type: "ADD_PLAYER" })}
      >
        + Add Player
      </button>

      <div className="setup-info">
        <p>Each player buys in 1 stack (2,000 chips = 50.000 VND)</p>
        <p>The player seated at seat n-1 after the shuffle deals and gets a tip from the winners (max 50.000 VND).</p>
      </div>

      <button
        className="btn btn-primary btn-start"
        onClick={() => dispatch({ type: "START_GAME" })}
        disabled={activePlayers.length < 2}
      >
        Start Game
      </button>
    </div>
  );
}
