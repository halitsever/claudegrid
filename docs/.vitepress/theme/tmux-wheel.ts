/** What a mouse wheel does in tmux, why, and the commands that fix it. Commands tested on tmux 3.8a. */
export type Symptom = "commands" | "outer" | "nothing" | "program" | "select" | "stuck" | "short" | "nested";
export interface Fix {
  why: string;
  code: string;
  note: string;
}

const MOUSE_ON = "tmux set -g mouse on\necho 'set -g mouse on' >> ~/.tmux.conf";
const SEE = "tmux show -g mouse\ngrep -n mouse ~/.tmux.conf ~/.config/tmux/tmux.conf";

const OFF: Record<"commands" | "outer" | "nothing", string> = {
  commands: "The mouse is off in tmux, so your terminal turns the wheel into arrow keys, and the shell answers with old commands.",
  outer: "The mouse is off in tmux, so your terminal scrolls its own history. That holds what you saw before tmux started.",
  nothing: "tmux isn't getting the wheel, most often because its mouse option is off.",
};

export function fix(symptom: Symptom, modern: boolean): Fix {
  switch (symptom) {
    case "commands":
    case "outer":
    case "nothing":
      return modern
        ? {
            why: `${OFF[symptom]} Since 3.8 it is on by default, so a line in your config probably turns it off.`,
            code: `${SEE}\ntmux set -g mouse on`,
            note: "The second command prints the line to delete or change. The third turns the mouse on until tmux stops. If the first one already says on, look at the terminal: in iTerm2, tick Report mouse wheel events under Profiles, Terminal.",
          }
        : {
            why: `${OFF[symptom]} Before 3.8 that is the default.`,
            code: MOUSE_ON,
            note: "The first line works at once in every open pane. The second keeps it for the next start.",
          };
    case "program":
      return {
        why: "vim, less and similar programs draw on a separate screen, and tmux passes the wheel to them. It doesn't store the lines they scroll past.",
        code: "",
        note: "Scroll with the program's own keys. If you press Ctrl-b PageUp there, you get what the pane showed before the program started. Quit the program first if that is what you want.",
      };
    case "select":
      return {
        why: "With the mouse on, tmux handles the drag itself. It copies the text to its own buffer when you let go.",
        code: "tmux set -g mouse off",
        note: "You rarely need that command. Hold Option while you drag in iTerm2, or Shift in Ghostty, kitty and Konsole, and the terminal selects as usual. To paste what tmux copied, press Ctrl-b ].",
      };
    case "stuck":
      return {
        why: "You are still in copy mode, where letters are commands and nothing reaches the shell. The top right corner shows a position such as [22/278].",
        code: "",
        note: "Press q. You are back at the prompt, and the output that arrived in the meantime is there.",
      };
    case "short":
      return {
        why: "tmux keeps 2000 lines per pane and drops the oldest.",
        code: "tmux set -g history-limit 50000\necho 'set -g history-limit 50000' >> ~/.tmux.conf",
        note: modern
          ? "From 3.7 on this also applies to panes that are already open. Lines that are gone don't come back."
          : "Up to 3.6 a pane keeps the limit it started with, so open a new one. Lines that are gone don't come back.",
      };
    case "nested":
      return {
        why: "The outer tmux takes your keys first, so Ctrl-b PageUp scrolls the outer one.",
        code: "",
        note: "Press Ctrl-b twice, then PageUp. The second Ctrl-b goes through to the inner tmux. To leave, press q.",
      };
  }
}
