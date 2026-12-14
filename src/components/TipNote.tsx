import type { PlayerResult } from "../utils/results";
import { displayName, formatVND } from "../utils/format";

interface Props {
  results: PlayerResult[];
}

/** Heads-up that the nets shown already include the dealer's tip. Renders
 *  nothing when no tip applied. */
export default function TipNote({ results }: Props) {
  const dealer = results.find((r) => r.isDealer && r.tipVND > 0);
  if (!dealer) return null;
  const payers = results.filter((r) => r.tipVND < 0);

  return (
    <div className="tip-note">
      Dealer {displayName(dealer.name)} got a {formatVND(dealer.tipVND)} tip. Net amounts
      above already include it:
      <ul>
        {payers.map((r) => (
          <li key={r.id}>
            {displayName(r.name)}: {formatVND(r.tipVND)}
          </li>
        ))}
      </ul>
    </div>
  );
}
