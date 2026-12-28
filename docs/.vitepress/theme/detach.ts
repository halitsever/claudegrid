/** Which keys detach which tmux, checked against tmux 3.8 with three sessions inside each other. */
export type Goal = "leave" | "others" | "outside";

/**
 * An outer tmux passes the prefix on when it is pressed twice, so every level doubles the presses:
 * one for the outer session, two for the next, four for the third.
 */
export const presses = (level: number) => 2 ** (level - 1);

/** Always quoted: zsh expands a word that starts with = into the path of a program. */
export const target = (name: string) => `'=${name.replace(/'/g, `'\\''`)}'`;

export function command(goal: Goal, name: string): string {
  if (goal === "leave") return "tmux detach";
  if (goal === "others") return "tmux detach -a";
  return `tmux detach -s ${target(name)}`;
}
