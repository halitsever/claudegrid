---
title: "tmux Cheat Sheet: Every Key, With a Box to Practise In"
titleTemplate: false
description: "tmux cheat sheet for tmux 3.8: every default key and command for sessions, windows, panes and copy mode, and a tmux in the page to try them in."
date: 2026-11-28
faq:
  - q: "What is the tmux prefix key?"
    a: "Ctrl-b by default. Press it, let go, then press the command key. Ctrl-b d detaches, Ctrl-b c opens a window, Ctrl-b % splits left and right."
  - q: "How do I see every tmux key binding?"
    a: "Press Ctrl-b ? inside tmux, or run tmux list-keys from a shell. Ctrl-b / then a key shows what that one key does."
  - q: "How do I change the tmux prefix to Ctrl-a?"
    a: "Add set -g prefix C-a, unbind C-b and bind C-a send-prefix to ~/.tmux.conf, then reload it with tmux source-file ~/.tmux.conf."
  - q: "Which tmux version do I have?"
    a: "Run tmux -V. Keys marked 3.7 or 3.8 on this page need that version or newer; everything else is also in tmux 3.6."
---

# tmux cheat sheet: every default key and command on one page

<p class="post-meta">Halit Sever · 28 November 2026 · updated 28 December 2026</p>

The prefix is `Ctrl-b`. In the tables, `Ctrl-b x` means press `Ctrl-b`, let go, then press `x`. Every default key here comes from the bindings in the tmux 3.8 source and the tmux 3.8 manual page. Keys without a version note were also confirmed on a clean tmux 3.6 server started with `tmux -f /dev/null`, so no config file changed them. Keys marked 3.7 or 3.8 are missing from older versions. `tmux -V` prints yours.

## Try the keys here

This box behaves like a tmux session with one shell in it. Click it, press `Ctrl-b`, let go, then press a key from the tables below. On a phone, use the buttons.

<TmuxPractice />

It runs in your browser and starts nothing on your computer. We compared its panes and windows with a real tmux 3.8a on thousands of random key presses. Only the keys for panes, windows, copy mode and detaching work in it.

The page is laid out for printing too: the browser's Print command leaves out the site navigation and prints the tables in light colours, without splitting a row across pages.

## Sessions from the shell

These run from a normal shell. Inside tmux, the same commands work from a shell in any pane.

| Command | What it does |
| --- | --- |
| `tmux` | start a new session |
| `tmux new -s work` | start a session called `work` |
| `tmux new -d -s work` | start `work` in the background, without attaching |
| `tmux new -A -s work` | attach to `work`, or create it if it does not exist |
| `tmux ls` | list sessions |
| `tmux attach` | attach to the most recently used session |
| `tmux attach -t work` | attach to `work` |
| `tmux attach -d -t work` | attach and detach every other client |
| `tmux rename-session -t work api` | rename `work` to `api` |
| `tmux switch-client -t api` | from inside tmux, move this client to `api` |
| `tmux kill-session -t work` | end the session `work` |
| `tmux kill-session -a -t work` | end every session except `work` |
| `tmux kill-server` | end every session |
| `tmux -V` | print the tmux version |

`new`, `attach`, `ls` and `rename` are aliases for `new-session`, `attach-session`, `list-sessions` and `rename-session`. [tmux detach](/blog/tmux-detach) and [tmux kill session](/blog/tmux-kill-session) go through the details.

## Session keys

| Key | Command | What it does |
| --- | --- | --- |
| `Ctrl-b d` | `detach-client` | detach, the session keeps running |
| `Ctrl-b $` | `rename-session` | rename the session |
| `Ctrl-b s` | `choose-tree -Zs` | pick a session from a list |
| `Ctrl-b (` | `switch-client -p` | previous session |
| `Ctrl-b )` | `switch-client -n` | next session |
| `Ctrl-b L` | `switch-client -l` | last session used |
| `Ctrl-b D` | `choose-client -Z` | pick a client to detach |
| `Ctrl-b Shift-Tab` | `switch-mode -s` | find a session by typing part of its name (3.8) |

## Windows

| Key | Command | What it does |
| --- | --- | --- |
| `Ctrl-b c` | `new-window` | new window |
| `Ctrl-b ,` | `rename-window` | rename the window |
| `Ctrl-b n` | `next-window` | next window |
| `Ctrl-b p` | `previous-window` | previous window |
| `Ctrl-b l` | `last-window` | the window you were in before |
| `Ctrl-b 0` to `9` | `select-window` | window by number |
| `Ctrl-b '` | `select-window` | prompt for a window index |
| `Ctrl-b w` | `choose-tree -Zw` | pick a window from a tree of all sessions |
| `Ctrl-b Tab` | `switch-mode -w` | find a window by typing part of its name (3.8) |
| `Ctrl-b f` | `find-window` | search windows by name or content |
| `Ctrl-b .` | `move-window` | move the window to another index |
| `Ctrl-b &` | `kill-window` | close the window, after a y/n prompt |

Windows are numbered from 0. From a shell the same commands take a target: `tmux new-window -n logs`, `tmux rename-window -t 2 build`, `tmux kill-window -t 2`. [Renaming windows](/blog/tmux-rename-window) covers names that keep changing by themselves.

## Panes

| Key | Command | What it does |
| --- | --- | --- |
| `Ctrl-b %` | `split-window -h` | split left and right |
| `Ctrl-b "` | `split-window` | split top and bottom |
| `Ctrl-b` arrow | `select-pane` | move to the pane in that direction |
| `Ctrl-b o` | `select-pane -t :.+` | next pane |
| `Ctrl-b ;` | `last-pane` | the pane you were in before |
| `Ctrl-b q` | `display-panes` | show pane numbers, press one to jump |
| `Ctrl-b z` | `resize-pane -Z` | zoom the pane to the full window and back |
| `Ctrl-b {` / `}` | `swap-pane -U` / `-D` | swap with the previous or next pane |
| `Ctrl-b Ctrl-o` | `rotate-window` | rotate every pane in the window |
| `Ctrl-b !` | `break-pane` | move the pane into a window of its own |
| `Ctrl-b Ctrl-arrow` | `resize-pane` | resize by one cell |
| `Ctrl-b Alt-arrow` | `resize-pane ... 5` | resize by five cells |
| `Ctrl-b x` | `kill-pane` | close the pane, after a y/n prompt |
| `Ctrl-b m` / `M` | `select-pane -m` / `-M` | mark the pane, clear the mark |
| `Ctrl-b T` | `select-pane -T` | set the pane title (3.8) |

The arrow and resize keys are bound with `-r`, so after the first one you can press the arrow again without the prefix, for as long as `repeat-time` allows. From a shell: `tmux split-window -h -l 30%`, `tmux select-pane -t 1`, `tmux kill-pane -t 1`. [tmux split panes](/blog/tmux-split-panes) shows more splits as commands, with sizes in percent.

### Floating panes (tmux 3.7 and 3.8)

Floating panes sit above the normal layout and can be moved and resized.

| Key | What it does |
| --- | --- |
| `Ctrl-b *` | open a new floating pane (3.7) |
| `Ctrl-b @` | turn the pane from tiled to floating, or back (3.8) |
| `Ctrl-b g` then `1` to `4` | move a floating pane to a corner (3.8) |
| `Ctrl-b g` then an arrow | move a floating pane to that edge (3.8) |

## Layouts

| Key | Layout |
| --- | --- |
| `Ctrl-b Space` | next layout |
| `Ctrl-b Alt-1` | `even-horizontal`: side by side |
| `Ctrl-b Alt-2` | `even-vertical`: stacked |
| `Ctrl-b Alt-3` | `main-horizontal`: one big pane on top |
| `Ctrl-b Alt-4` | `main-vertical`: one big pane on the left |
| `Ctrl-b Alt-5` | `tiled`: as even a grid as possible |
| `Ctrl-b Alt-6` | `main-horizontal-mirrored`: one big pane at the bottom |
| `Ctrl-b Alt-7` | `main-vertical-mirrored`: one big pane on the right |
| `Ctrl-b E` | spread panes out evenly (`select-layout -E`) |

## Copy mode and scrolling

| Key | What it does |
| --- | --- |
| `Ctrl-b [` | enter copy mode |
| `Ctrl-b PageUp` | enter copy mode and scroll one page up |
| `Ctrl-b ]` | paste the most recent buffer |
| `Ctrl-b =` | pick a buffer to paste from a list |
| `Ctrl-b #` | list buffers |
| `Ctrl-b -` | delete the most recent buffer |

Inside copy mode the keys depend on `mode-keys`. The default is `emacs`, unless your `EDITOR` or `VISUAL` contains `vi`, in which case tmux picks vi keys.

| Action | emacs keys (default) | vi keys |
| --- | --- | --- |
| page up / down | `PageUp` / `PageDown` | `Ctrl-b` / `Ctrl-f` |
| half page up / down | `Alt-Up` / `Alt-Down` | `Ctrl-u` / `Ctrl-d` |
| top / bottom of history | `Alt-<` / `Alt->` | `g` / `G` |
| search up / down | `Ctrl-r` / `Ctrl-s` | `?` / `/` |
| next match | `n` | `n` |
| start a selection | `Ctrl-Space` | `Space` |
| rectangle selection | `R` | `v` |
| copy the selection | `Alt-w` or `Ctrl-w` | `Enter` |
| leave copy mode | `q` or `Escape` | `q` |

[Scrolling up in tmux](/blog/tmux-scroll-up) explains mouse scrolling and the history limit.

## Misc: prompt, help and other keys

| Key | What it does |
| --- | --- |
| `Ctrl-b :` | open the tmux command prompt |
| `Ctrl-b ?` | list every key binding |
| `Ctrl-b /` | ask what one key does |
| `Ctrl-b C` | browse and change options (`customize-mode`) |
| `Ctrl-b t` | show a clock |
| `Ctrl-b i` | show information about the window |
| `Ctrl-b ~` | show tmux's recent messages |
| `Ctrl-b r` | redraw the client |
| `Ctrl-b Ctrl-b` | send `Ctrl-b` to the program in the pane, for example a tmux inside SSH |
| `Ctrl-b Ctrl-z` | suspend the tmux client |

Anything you can type at `Ctrl-b :` also works as `tmux <command>` from a shell inside the session, and as a line in `~/.tmux.conf`. `tmux list-keys` prints every binding, and `tmux list-commands` every command.

## A short ~/.tmux.conf

```sh
set -g mouse on                 # already on in tmux 3.8, needed in older versions
set -g history-limit 50000      # scrollback lines per pane (default 2000)
set -g base-index 1             # number windows from 1
setw -g pane-base-index 1       # and panes from 1
setw -g mode-keys vi            # vi keys in copy mode
set -g renumber-windows on      # close gaps when a window is closed

# Ctrl-b r reloads this file
bind r source-file ~/.tmux.conf \; display "config reloaded"

# Ctrl-b | and Ctrl-b - split in the current directory
bind | split-window -h -c "#{pane_current_path}"
bind - split-window -v -c "#{pane_current_path}"
```

The last three bindings replace the default `Ctrl-b r` (redraw) and `Ctrl-b -` (delete buffer). Load the file once with `tmux source-file ~/.tmux.conf`; after that `Ctrl-b r` does it. To use `Ctrl-a` as the prefix, the way GNU screen does, add:

```sh
set -g prefix C-a
unbind C-b
bind C-a send-prefix            # Ctrl-a Ctrl-a sends Ctrl-a to the program
```

[The tmux config file](/blog/tmux-config) covers where tmux looks for it and more settings.

## A grid of Claude Code panes

All of the above works in a [claudegrid](/) tmux session, which is an ordinary tmux session called `claudegrid-<name>`:

```sh
claudegrid -b tmux -l 3x2 -d -t api
tmux attach -t claudegrid-api
```

`Ctrl-b` and an arrow moves between agents, `Ctrl-b z` zooms one, `Ctrl-b [` scrolls back through its output and `Ctrl-b d` leaves them all running. claudegrid sets pane border titles on its own window only and does not touch your `~/.tmux.conf`.

## FAQ

<Faq />

## Related

- [tmux detach: leave a session running and come back](/blog/tmux-detach)
- [tmux split panes: vertical, horizontal and grids](/blog/tmux-split-panes)
- [How to scroll up in tmux](/blog/tmux-scroll-up)
- [The tmux config file and how to reload it](/blog/tmux-config)
- [Run Claude Code in tmux](/guide/tmux)
