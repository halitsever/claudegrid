---
title: "Claude Code in tmux: Setup, Shift+Enter, Many Agents"
titleTemplate: false
description: "Keep Claude Code running in tmux after you disconnect. The four settings that fix Shift+Enter and notifications, and how to run several agents side by side."
faq:
  - q: "Why does Shift+Enter send my prompt in tmux?"
    a: "tmux doesn't pass the key on by default. Add set -s extended-keys on and set -as terminal-features 'xterm*:extkeys' to ~/.tmux.conf, detach, attach again and restart Claude Code. Ctrl+J makes a new line without any setting."
  - q: "Why does Ctrl+B do nothing in Claude Code inside tmux?"
    a: "tmux uses Ctrl+B for its own commands. Press it twice, and the second one reaches Claude Code and moves the running command to the background."
  - q: "Does Claude Code keep running when I close the terminal?"
    a: "In tmux, yes. The session goes on after you detach, close the window or lose the SSH connection. A restart of the computer ends it, and sleep pauses it."
  - q: "What does claude --tmux do?"
    a: "It works together with --worktree: claude -w my-feature --tmux makes a git worktree and opens it in its own tmux session. In iTerm2 it uses iTerm2's own panes, unless you write --tmux=classic."
---

# Running Claude Code in tmux

In tmux, Claude Code keeps working after you close the terminal or lose the SSH connection. Start it in a session with a name:

```sh
cd ~/projects/my-app
tmux new -A -s claude
claude
```

Press `Ctrl-b`, then `d` to leave. Claude goes on. The same `tmux new -A -s claude` brings you back.

If tmux is missing:

```sh
sudo apt install tmux     # Debian, Ubuntu
brew install tmux         # macOS
```

## Settings to add first

Without them, Shift+Enter sends your prompt instead of starting a new line, and notifications don't reach your terminal. Put this in `~/.tmux.conf`:

```sh
set -g allow-passthrough on
set -g focus-events on
set -s extended-keys on
set -as terminal-features 'xterm*:extkeys'
set -g mouse on
```

Load it, then detach, attach and restart Claude Code:

```sh
tmux source-file ~/.tmux.conf
```

The first four lines come from [Claude Code's own guide](https://code.claude.com/docs/en/terminal-config#configure-tmux). The last one lets you scroll with the mouse wheel. `allow-passthrough` needs tmux 3.3 or newer.

| Problem | What to do |
| --- | --- |
| Shift+Enter sends the prompt | Lines 3 and 4 above, or press `Ctrl+J` |
| `Ctrl+B` does nothing | Press it twice. tmux takes the first one |
| Search in tmux finds nothing | `Ctrl+O`, then `[` puts the chat in the scrollback |
| The screen flickers | Update tmux. Versions up to 3.6 cause more of it |

If the wheel still does the wrong thing, see [scrolling in tmux](/blog/tmux-scroll-up).

## Several agents at once

There are three ways, depending on who hands out the work:

| You want | Use |
| --- | --- |
| One more agent on its own branch | `claude -w my-feature --tmux` |
| Claude to split up one task | [Agent teams](/blog/claude-code-agent-teams) |
| Your own tasks side by side | claudegrid, below |

claudegrid is our free tool. It builds the tmux layout, starts `claude` in every pane and gives each pane its own prompt, model and branch. It needs tmux 3.1 or newer.

```sh
npm install -g @halitsever/claudegrid
```

## Start a grid with claudegrid

```sh
claudegrid -b tmux                                   # 2x2, four Claude Code panes
claudegrid -b tmux -l 3x2                            # six panes, three even columns
claudegrid -b tmux -p "fix the lint errors" -p "write tests for auth"
claudegrid -b tmux -w -n 3                           # three panes, each on its own git worktree
```

When you already run claudegrid inside tmux, `-b tmux` is not needed: `auto` picks tmux first, since tmux can run inside the other terminals. To always use tmux, set it in `.claudegrid.json`:

```json
{ "backend": "tmux" }
```

## Inside or outside tmux

| Where you run it                 | What opens                                                             |
| -------------------------------- | ---------------------------------------------------------------------- |
| inside tmux                      | a new window in your current session                                   |
| inside tmux, with `--no-new-tab` | a separate session, and tmux switches you to it                        |
| outside tmux                     | a session called `claudegrid-<name>`, attached in the current terminal |
| outside tmux, with `-d`          | the same session in the background                                     |

`<name>` is the `-t` value, the preset name, or the repo folder name. When a session with that name already exists, claudegrid adds `-2`, `-3` and so on.

## Detach and attach

A tmux session keeps running when you close the terminal or lose the SSH connection, and so do the Claude Code agents in it. Start the grid in the background and attach when you want to look:

```sh
claudegrid -b tmux -d -t refactor
tmux attach -t claudegrid-refactor
```

Inside the session, tmux's default keys apply: `Ctrl-b` then an arrow key moves between panes, `Ctrl-b z` zooms the current pane to full size and back, and `Ctrl-b d` detaches. `tmux kill-session -t claudegrid-refactor` closes every agent in it.

## Running on a server over SSH

Konsole, iTerm2, kitty and WezTerm need a desktop, so over SSH use tmux:

```sh
ssh my-server
cd ~/projects/my-app
claudegrid -b tmux -w
```

With `-w` every agent works on its own branch next to the repo, so parallel agents do not overwrite each other's files. [The --worktrees option](./worktrees) covers reviewing and cleaning them up.

## What claudegrid changes in tmux

Splits are sized in percentages, so the grid stays even when you resize the terminal. Each pane shows its name in the pane border. claudegrid sets the border options on its own window only, and leaves your `~/.tmux.conf` and your other windows alone.

When `claude` exits, the pane drops to a shell so you can read the output. Pass `--no-keep-shell` to close the pane instead.

`--dry-run` prints every tmux command claudegrid would run, without opening anything:

```sh
claudegrid -b tmux -l 2x1 --dry-run
```

## FAQ

<Faq />

## Related

- [Terminals](./terminals) compares tmux with the other backends.
- [Troubleshooting](./troubleshooting#tmux-3-0-is-too-old) covers a tmux that is too old.
- [Claude Code terminal vs desktop app](https://www.halit.org/posts/claude-code-terminal-vs-desktop) compares the two on one Mac.
