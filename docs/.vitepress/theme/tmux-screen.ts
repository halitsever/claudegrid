/** Keys are the part after the prefix, Ctrl-b in tmux and Ctrl-a in GNU Screen. Tested with tmux 3.8a and the manual of Screen 5.0. */
export type Row = { goal: string; words?: string; tmux: { key?: string; cmd?: string }; screen: { key?: string; cmd?: string }; note?: string };

export const ROWS: Row[] = [
  { goal: "Start a named session", words: "new create open", tmux: { cmd: "tmux new -s work" }, screen: { cmd: "screen -S work" } },
  { goal: "Detach and leave it running", words: "leave exit disconnect background", tmux: { key: "d", cmd: "tmux detach -s work" }, screen: { key: "d", cmd: "screen -d work" } },
  { goal: "List sessions", words: "ls show sessions", tmux: { cmd: "tmux ls" }, screen: { cmd: "screen -ls" } },
  { goal: "Attach again", words: "reattach resume return back", tmux: { cmd: "tmux attach -t work" }, screen: { cmd: "screen -r work" } },
  { goal: "Attach and drop the other terminal", words: "reattach steal take over force attached elsewhere", tmux: { cmd: "tmux attach -d -t work" }, screen: { cmd: "screen -d -r work" } },
  { goal: "Attach from a second terminal too", words: "share mirror multi attach two people pair", tmux: { cmd: "tmux attach -t work" }, screen: { cmd: "screen -x work" } },
  { goal: "Attach, or create it if missing", words: "new or attach reattach", tmux: { cmd: "tmux new -A -s work" }, screen: { cmd: "screen -D -R work" }, note: "The screen command also detaches the session elsewhere." },
  { goal: "Start a session in the background", words: "detached daemon script", tmux: { cmd: "tmux new -d -s work" }, screen: { cmd: "screen -dmS work" } },
  { goal: "Run a command in a session from outside", words: "send keys stuff script", tmux: { cmd: "tmux send-keys -t work 'npm test' Enter" }, screen: { cmd: "screen -S work -p 0 -X stuff \"npm test$(printf '\\r')\"" }, note: "Keep -p 0 in the screen command. Without it, nothing reached a session that was never attached." },
  { goal: "Save the scrollback to a file", words: "hardcopy capture output text export", tmux: { cmd: "tmux capture-pane -p -S - -t work > out.txt" }, screen: { cmd: "screen -S work -p 0 -X hardcopy -h \"$PWD/out.txt\"" } },
  { goal: "Rename a session", words: "session name", tmux: { key: "$", cmd: "tmux rename-session -t work new" }, screen: { cmd: "screen -S work -X sessionname new" } },
  { goal: "End a session", words: "kill quit stop close session", tmux: { cmd: "tmux kill-session -t work" }, screen: { key: "\\", cmd: "screen -S work -X quit" } },
  { goal: "New window", words: "create tab", tmux: { key: "c" }, screen: { key: "c" } },
  { goal: "Next window", words: "switch tab", tmux: { key: "n" }, screen: { key: "n" } },
  { goal: "Previous window", words: "switch tab back", tmux: { key: "p" }, screen: { key: "p" } },
  { goal: "Last used window", words: "toggle switch", tmux: { key: "l" }, screen: { key: "Ctrl-a" } },
  { goal: "Go to window 0 to 9", words: "number select switch", tmux: { key: "0" }, screen: { key: "0" } },
  { goal: "Pick a window from a list", words: "windows choose show", tmux: { key: "w" }, screen: { key: "\"" } },
  { goal: "Rename a window", words: "title name", tmux: { key: "," }, screen: { key: "A" } },
  { goal: "Close a window", words: "kill window", tmux: { key: "&" }, screen: { key: "k" } },
  { goal: "Split left and right", words: "vertical pane region side by side", tmux: { key: "%" }, screen: { key: "|" }, note: "The new half is empty in screen. Go there with Ctrl-a Tab, then open a window with Ctrl-a c." },
  { goal: "Split top and bottom", words: "horizontal pane region", tmux: { key: "\"" }, screen: { key: "S" }, note: "The new half is empty in screen. Go there with Ctrl-a Tab, then open a window with Ctrl-a c." },
  { goal: "Go to the next split", words: "move pane region focus switch", tmux: { key: "o" }, screen: { key: "Tab" }, note: "In tmux the arrow keys work too." },
  { goal: "Close a split", words: "remove kill pane region", tmux: { key: "x" }, screen: { key: "X" }, note: "tmux ends the program in it. screen only closes the view, and the program runs on." },
  { goal: "Fill the window with one split", words: "zoom maximize only full pane region", tmux: { key: "z" }, screen: { key: "Q" }, note: "Press z again to undo it in tmux. In screen the other splits are gone, but their programs run on." },
  { goal: "Scroll back", words: "copy mode scrollback scroll up history", tmux: { key: "[" }, screen: { key: "[" }, note: "q leaves it in tmux, Esc in screen." },
  { goal: "Paste what you copied", words: "paste buffer", tmux: { key: "]" }, screen: { key: "]" } },
  { goal: "Send the prefix key itself", words: "ctrl-a ctrl-b nested start of line", tmux: { key: "Ctrl-b" }, screen: { key: "a" } },
  { goal: "Open the command line", words: "prompt colon", tmux: { key: ":" }, screen: { key: ":" } },
  { goal: "Show all keys", words: "help shortcuts bindings", tmux: { key: "?" }, screen: { key: "?" } },
  { goal: "Log a window to a file", words: "logging record output", tmux: { cmd: "tmux pipe-pane -o -t work 'cat >> ~/work.log'" }, screen: { key: "H" } },
  { goal: "Keep more scrollback", words: "history limit lines config", tmux: { cmd: "set -g history-limit 50000" }, screen: { cmd: "defscrollback 50000" }, note: "These lines go into ~/.tmux.conf and ~/.screenrc. The defaults are 2,000 and 100 lines." },
  { goal: "Open a serial line", words: "console usb baud tty port", tmux: {}, screen: { cmd: "screen /dev/ttyUSB0 115200" }, note: "tmux cannot do this by itself. Run a serial program such as picocom in a pane." },
];

/** What a key does in the other program when it is not the same thing. */
export const TRAPS: Record<string, { tmux: string; screen: string }> = {
  "\"": { tmux: "splits top and bottom", screen: "lists the windows" },
  x: { tmux: "asks, then closes the pane", screen: "locks the terminal" },
  s: { tmux: "lists the sessions", screen: "stops the output (Ctrl-a q starts it again)" },
  l: { tmux: "goes to the last used window", screen: "redraws the window" },
  z: { tmux: "zooms the pane", screen: "suspends screen (fg brings it back)" },
  q: { tmux: "shows the pane numbers", screen: "starts stopped output again" },
  C: { tmux: "opens the options", screen: "clears the window" },
  D: { tmux: "lets you detach another terminal", screen: "pressed twice, detaches and logs you out" },
  ",": { tmux: "renames the window", screen: "shows the licence" },
  k: { tmux: "does nothing", screen: "closes the window" },
  "&": { tmux: "asks, then closes the window", screen: "does nothing" },
  "\\": { tmux: "does nothing", screen: "ends all windows and quits" },
};

export type Found = { rows: Row[]; key: string; trap: { tmux: string; screen: string } | null };

export function find(input: string): Found {
  const text = input.trim();
  if (!text) return { rows: ROWS, key: "", trap: null };
  // "Ctrl-a S", "C-a S", "^A S" and a single "S" are keys. Upper and lower case differ.
  const prefixed = /^(?:c(?:trl|ontrol)?\s*[-+]\s*|\^)([ab])(?:[\s,]+(.+))?$/i.exec(text);
  let key = "";
  let side: "tmux" | "screen" | null = null;
  if (prefixed) {
    side = prefixed[1].toLowerCase() === "a" ? "screen" : "tmux";
    key = (prefixed[2] ?? "").trim();
    if (!key) return { rows: ROWS.filter((row) => row[side!].key), key: "", trap: null };
    const again = /^(?:c(?:trl|ontrol)?\s*[-+]\s*|\^)([a-z])$/i.exec(key);
    if (again) key = `Ctrl-${again[1].toLowerCase()}`;
    if (/^tab$/i.test(key)) key = "Tab";
    if (/^(esc|escape)$/i.test(key)) key = "[";
    if (/^[1-9]$/.test(key)) key = "0";
    if (/^(up|down|left|right|arrows?)$/i.test(key) && side === "tmux") key = "o";
  } else if (text.length === 1) key = text;
  if (key) {
    const rows = ROWS.filter((row) => (side !== "screen" && row.tmux.key === key) || (side !== "tmux" && row.screen.key === key));
    return { rows, key, trap: TRAPS[key] ?? null };
  }
  const words = text.toLowerCase().split(/\s+/);
  const rows = ROWS.filter((row) => {
    const all = [row.goal, row.words, row.tmux.cmd, row.screen.cmd].join(" ").toLowerCase();
    return words.every((word) => all.includes(word));
  });
  return { rows, key: "", trap: null };
}
