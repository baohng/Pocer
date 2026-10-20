import type { Player } from "../types";
import { getNetsVND, getTotalBuyInVND } from "./results";

export const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxtwxB0MVgEwbG6vkW6z2JQHl0VrhG35F8Og5tgt2EsuJCI3DTqixGsBYY-PNnswRSJrQ/exec";

function formatEndTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export async function submitGameResult(
  endTime: Date,
  players: Player[]
): Promise<void> {
  const shifted = new Date(endTime);
  const the25th = new Date(shifted.getFullYear(), shifted.getMonth(), 25);
  const rollsEarly =
    the25th.getDay() === 6 && shifted.getDate() === 24 && shifted.getHours() >= 14;
  if (shifted.getDate() >= 26 || rollsEarly) {
    shifted.setMonth(shifted.getMonth() + 1);
  }
  const sheetName = `${shifted.getMonth() + 1}/${shifted.getFullYear()}`;

  // Post-tip nets: the dealer's tip is folded in, so the row still sums to 0.
  const nets = getNetsVND(players);
  const netsK = players.map((p) => (nets.get(p.id) ?? 0) / 1000);

  const totalBuyInK = getTotalBuyInVND(players) / 1000;

  const row = [totalBuyInK, formatEndTime(endTime), ...netsK];

  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ sheetName, row }),
  });

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
}
