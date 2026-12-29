/** Writes the caffeinate command for a situation and says how to end it. */
export type Until = "stop" | "time" | "command" | "app";

/** "2h", "90m", "1h 30m" or plain minutes. caffeinate itself only knows seconds. */
export function seconds(text: string): number {
  const t = text.trim().toLowerCase().replace(",", ".");
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t) * 60);
  if (!/^(\s*\d+(\.\d+)?\s*(h|hours?|m|min|minutes?|s|sec|seconds?))+$/.test(t)) return 0;
  let sum = 0;
  for (const [, n, unit] of t.matchAll(/(\d+(?:\.\d+)?)\s*([hms])/g)) sum += Number(n) * { h: 3600, m: 60, s: 1 }[unit as "h" | "m" | "s"];
  return Math.round(sum);
}

export function write(until: Until, o: { time: string; command: string; app: string; display: boolean }): { code: string; notes: string[]; error?: string } {
  const flag = o.display ? "-di" : "-i";
  const notes: string[] = [];
  if (until === "stop") {
    notes.push("Leave this window open. Ctrl+C ends it, and so does closing the window.");
    return { code: `caffeinate ${flag}`, notes };
  }
  if (until === "time") {
    const n = seconds(o.time);
    if (!n) return { code: "", notes, error: "Write a time, such as 2h, 90m or 1h 30m." };
    notes.push(`That is ${n.toLocaleString("en-US")} seconds. caffeinate only counts in seconds.`);
    return { code: `caffeinate ${flag} -t ${n}`, notes };
  }
  if (until === "command") {
    const c = o.command.trim();
    if (!c) return { code: "", notes, error: "Write the command that has to finish." };
    const shell = /&&|\|\||[;|<>\n]/.test(c);
    if (shell) notes.push("Several commands go into zsh -c. Without it, only the first one is covered.");
    notes.push("It ends together with the command and passes on its exit code.");
    return { code: shell ? `caffeinate ${flag} zsh -c '${c.replace(/'/g, "'\\''")}'` : `caffeinate ${flag} ${c}`, notes };
  }
  const name = o.app.trim();
  if (!/^[\w .+-]+$/.test(name)) return { code: "", notes, error: "Write the name of the program, such as rsync." };
  const arg = /[^\w.+-]/.test(name) ? `"${name}"` : name;
  notes.push("It ends when that program ends. If several have this name, the newest one counts.");
  return { code: `pgrep -nx ${arg} && caffeinate ${flag} -w $(pgrep -nx ${arg})`, notes };
}
