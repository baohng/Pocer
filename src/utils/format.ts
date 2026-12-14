import { NICKNAMES } from "../constants";

const vndFormatter = new Intl.NumberFormat("vi-VN");

/** The name to show a player under, falling back to their stored name.
 *  Never use this where the name is a data key -- see {@link NICKNAMES}. */
export function displayName(name: string): string {
  return NICKNAMES[name.trim().toLowerCase()] ?? name;
}

/** Reverse of {@link displayName}: maps a typed nickname back to the stored
 *  name it stands for, so editing a name field that shows the nickname never
 *  writes the nickname into data. Anything else is returned unchanged. */
export function storedName(typed: string): string {
  const needle = typed.trim().toLowerCase();
  for (const [key, nick] of Object.entries(NICKNAMES)) {
    if (nick.toLowerCase() === needle) {
      // Recover the original casing from the key's first letter convention.
      return typed.replace(typed.trim(), key.charAt(0).toUpperCase() + key.slice(1));
    }
  }
  return typed;
}

export function formatVND(amount: number): string {
  const formatted = vndFormatter.format(Math.abs(amount));
  if (amount < 0) return `-${formatted} VND`;
  if (amount > 0) return `+${formatted} VND`;
  return `${formatted} VND`;
}

export function formatChips(chips: number): string {
  return vndFormatter.format(chips);
}
