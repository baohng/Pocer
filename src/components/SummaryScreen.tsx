import { useState, type Dispatch } from "react";
import type { Player, Action } from "../types";
import { displayName, formatVND, formatChips } from "../utils/format";
import { getResults } from "../utils/results";
import TipNote from "./TipNote";
import { useCountUp } from "../hooks/useCountUp";

interface Props {
  players: Player[];
  dispatch: Dispatch<Action>;
}

const CONFETTI_COLORS = ["#6366f1", "#8b5cf6", "#22c55e", "#eab308", "#f87171", "#818cf8"];

interface Particle {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  rotation: number;
  aspectRatio: number;
  isCircle: boolean;
}

function Confetti() {
  const [particles] = useState<Particle[]>(() =>
    Array.from({ length: 45 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      duration: 1.5 + Math.random() * 2,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 5 + Math.random() * 7,
      rotation: Math.random() * 360,
      aspectRatio: 0.4 + Math.random() * 0.6,
      isCircle: Math.random() > 0.5,
    }))
  );

  return (
    <div className="confetti-container">
      {particles.map((p) => (
        <div
          key={p.id}
          className="confetti-particle"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size * p.aspectRatio,
            borderRadius: p.isCircle ? "50%" : "2px",
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function AnimatedVND({ value }: { value: number }) {
  const animated = useCountUp(value);
  return <span className="net-vnd">{formatVND(animated)}</span>;
}

function AnimatedChips({ value }: { value: number }) {
  const animated = useCountUp(value);
  return (
    <span className="net-chips">
      {animated > 0 ? "+" : ""}
      {formatChips(animated)} chips
    </span>
  );
}

export default function SummaryScreen({ players, dispatch }: Props) {
  const results = getResults(players);
  const totalNet = results.reduce((sum, r) => sum + r.netVND, 0);
  const [showConfetti] = useState(() => totalNet === 0);

  function handleCopy() {
    const lines = results.map(
      (r) =>
        `${displayName(r.name)}: ${formatVND(r.netVND)}${r.isDealer ? " (dealer)" : ""}${r.tipVND < 0 ? ` (incl. tip ${formatVND(r.tipVND)})` : ""}`
    );
    const text = `Pocer Results\n${"=".repeat(30)}\n${lines.join("\n")}\n${"=".repeat(30)}\nTotal: ${formatVND(totalNet)}`;
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="screen summary-screen">
      {showConfetti && <Confetti />}
      <h2>Results</h2>

      <div className="results-list">
        {results.map((r, i) => (
          <div
            key={r.name}
            className={`result-row item-animated ${r.netVND > 0 ? "winner" : r.netVND < 0 ? "loser" : "even"}`}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="result-player">
              <span className="player-name">{displayName(r.name)}</span>
              <span className="player-detail">
                Bought: {formatChips(r.chipsBoughtIn)} &middot; Returned:{" "}
                {formatChips(r.chipsReturned)}
              </span>
            </div>
            <div className="result-amount">
              <AnimatedVND value={r.netVND} />
              <AnimatedChips value={r.netChips} />
            </div>
          </div>
        ))}
      </div>

      <TipNote results={results} />

      {totalNet !== 0 && (
        <div className="sanity-warning">
          Warning: Total net is {formatVND(totalNet)} (should be 0 VND)
        </div>
      )}

      <div className="summary-actions">
        <button className="btn btn-secondary" onClick={handleCopy}>
          Copy Results
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: "OPEN_STATS" })}
        >
          Stats
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: "OPEN_HISTORY" })}
        >
          History
        </button>
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: "FINISH_GAME" })}
        >
          New Game
        </button>
      </div>
    </div>
  );
}
