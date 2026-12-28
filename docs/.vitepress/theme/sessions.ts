/** Reads `tmux ls` output and writes the commands that end the chosen sessions. */
export interface Session { name: string; windows: number; attached: boolean; created: string }

/** A session name can hold spaces but no colon, tmux turns colons into underscores. */
export function readSessions(text: string): Session[] {
  const found: Session[] = [];
  for (const line of text.split("\n")) {
    const m = /^\s*([^:]+): (\d+) windows? \(created ([^)]*)\)(.*)$/.exec(line);
    if (m && !found.some((s) => s.name === m[1])) found.push({ name: m[1], windows: Number(m[2]), attached: /\(attached\)/.test(m[4]), created: m[3] });
  }
  return found;
}

/** Always quoted: zsh expands a word that starts with = into the path of a program. */
const target = (name: string) => `'=${name.replace(/'/g, `'\\''`)}'`;

export function commands(all: Session[], kill: string[]): string[] {
  const chosen = all.filter((s) => kill.includes(s.name));
  const kept = all.filter((s) => !kill.includes(s.name));
  if (!chosen.length) return [];
  if (!kept.length) return ["tmux kill-server"];
  if (kept.length === 1 && chosen.length > 1) return [`tmux kill-session -a -t ${target(kept[0].name)}`];
  return chosen.map((s) => `tmux kill-session -t ${target(s.name)}`);
}
