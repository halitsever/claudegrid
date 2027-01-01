---
title: "How to Scroll Up in tmux: Keys, Mouse and Exit"
titleTemplate: false
description: "Scroll up in tmux with Ctrl-b PageUp, or with the mouse wheel, which is on by default since tmux 3.8. Try it in the page, then press q to leave."
date: 2026-11-28
faq:
  - q: "How do I scroll up in tmux?"
    a: "Press Ctrl-b then PageUp, or Ctrl-b [ to enter copy mode and then use PageUp and the arrow keys. Press q to leave copy mode."
  - q: "Why does my mouse wheel not scroll in tmux?"
    a: "Before tmux 3.8 the mouse is off by default. Add set -g mouse on to ~/.tmux.conf and reload it. In 3.8 and newer it is on unless your config turns it off. Check with tmux show -g mouse."
  - q: "Why does the wheel show old commands instead of scrolling?"
    a: "The mouse is off in tmux, so the terminal sends arrow keys for the wheel and the shell steps through its history. Run tmux set -g mouse on."
  - q: "How do I scroll in tmux over SSH, inside another tmux?"
    a: "Press Ctrl-b twice, then PageUp. The first Ctrl-b belongs to the outer tmux, the second one reaches the inner tmux."
  - q: "How do I exit scroll mode in tmux?"
    a: "Press q. In the default emacs key mode Escape works too. Scrolling all the way back to the bottom with the mouse also leaves copy mode when it was entered by the wheel."
  - q: "Why can I not scroll back very far in tmux?"
    a: "tmux keeps 2000 lines per pane by default. Raise history-limit in ~/.tmux.conf. Since tmux 3.7 the new limit also applies to open panes. In older versions it only applies to new ones."
---

# Scroll up in tmux, with keys or the mouse

<p class="post-meta">Halit Sever · 28 November 2026 · updated 2 January 2027</p>

Press `Ctrl-b`, let go, then press `PageUp`. Keep pressing `PageUp` to go further back and `q` to return. On a Mac laptop, `PageUp` is `Fn` and the up arrow. If your terminal scrolls its own window instead, press `Ctrl-b [` and use the arrow keys. In tmux 3.8 or newer the mouse wheel works too.

## Try it here

Click the box, then scroll with the keys or the wheel. The buttons do the same.

<TmuxPractice scroll />

It runs in your browser. We compared its scrolling with a real tmux 3.8a on random keys.

## Mouse wheel not scrolling in tmux?

Pick what you see. You get the reason and the commands for your version.

<TmuxWheel />

## Why the scrollbar doesn't work

Inside tmux, your terminal's own scrollbar shows tmux's screen, not the program's history, so scrolling has to go through tmux. It keeps a history for every pane, and you read it in copy mode. Everything below was tested with no config file, on tmux 3.6 and, for the keys and the mouse, on 3.8a.

## The keys

| Key | What it does |
| --- | --- |
| `Ctrl-b PageUp` | enter copy mode and scroll up one page |
| `Ctrl-b [` | enter copy mode without moving |
| `PageUp` / `PageDown` | scroll a page, once in copy mode |
| `Alt` + up / down arrow | scroll half a page |
| `Ctrl` + up / down arrow | scroll one line |
| arrow keys | move the cursor; the view follows at the edges |
| `q` | leave copy mode and go back to the bottom |

While copy mode is on, tmux shows your position in the top right corner, such as `[22/1983]`: 22 lines up out of 1983 held. The program in the pane keeps running and its new output arrives as usual. You just are not looking at it until you leave copy mode.

`Ctrl-b PageUp` is the binding for `copy-mode -u`. You can run the same thing from a shell inside tmux:

```sh
tmux copy-mode -u
```

## Scrolling with the mouse wheel

The mouse is on by default since tmux 3.8, released in September 2026. In older versions it is off. `tmux -V` prints your version and `tmux show -g mouse` tells you whether it is on.

To turn it on in an older version, add this to `~/.tmux.conf`:

```sh
set -g mouse on
```

Then reload the config (`tmux source-file ~/.tmux.conf`). Rolling the wheel up over a pane enters copy mode and scrolls five lines per step; rolling back down to the bottom leaves it again. With the mouse on you can also click a pane to select it and drag pane borders to resize.

If the pane runs a full-screen program such as `vim`, `less` or `htop`, or a program that asked for mouse events, tmux passes the wheel to that program instead. That is the `alternate_on` and `mouse_any_flag` check in the default `WheelUpPane` binding.

One side effect: with the mouse on, tmux takes over click-and-drag, so your terminal's normal selection stops working inside tmux. Many terminals, kitty and Konsole among them, give you their own selection back while you hold `Shift`; check your terminal's documentation for the modifier it uses.

## Searching the scrollback

In copy mode with the default emacs keys:

| Key | What it does |
| --- | --- |
| `Ctrl-r` | search upwards, as you type |
| `Ctrl-s` | search downwards |
| `n` | next match |
| `Alt-<` | jump to the top of the history |
| `Alt->` | jump to the bottom |

With vi keys (`setw -g mode-keys vi`), `?` searches up, `/` searches down, `g` and `G` jump to the top and bottom, and `Ctrl-u` and `Ctrl-d` move half a page. tmux picks vi keys by itself when your `EDITOR` or `VISUAL` contains `vi`.

## Leaving copy mode

`q` always works. In emacs mode `Escape` does too; in vi mode `Escape` only clears the selection. To leave from a script or another pane:

```sh
tmux send-keys -t work:0 -X cancel
```

## Copying text while you are up there

| | emacs keys | vi keys |
| --- | --- | --- |
| start selecting | `Ctrl-Space` | `Space` |
| copy and leave | `Alt-w` | `Enter` |
| paste | `Ctrl-b ]` | `Ctrl-b ]` |

The copied text goes into a tmux buffer. With the mouse on, dragging selects and releasing copies. Whether it also reaches your system clipboard depends on the `set-clipboard` option and on your terminal supporting the OSC 52 escape sequence.

## Keeping more history

tmux keeps 2000 lines per pane by default. Older lines are dropped. To keep more:

```sh
set -g history-limit 50000
```

Put it in `~/.tmux.conf` and [reload the config](/blog/tmux-config).

Since tmux 3.7 this also applies to panes that are already open. I tried it on 3.8a: a pane that started with a limit of 100 lines kept 2978 lines after I raised the limit. In tmux 3.6 and older, a pane keeps the limit it was created with, so open a new one. `tmux -V` shows your version. Lines that are already gone don't come back.

Each line costs memory in the tmux server, per pane, so very large values add up when you run many panes.

To save the history to a file instead of scrolling through it:

```sh
tmux capture-pane -p -S - > pane.txt      # the whole history of the current pane
tmux clear-history                        # empty it
```

## A newer option: scrollbars

tmux 3.6 can draw a scrollbar in each pane:

```sh
set -g pane-scrollbars modal    # only while in copy mode
set -g pane-scrollbars on       # always
```

With the mouse on you can drag the slider. The pane gets narrower by the width of the bar while it is shown.

## Reading back through several agents

In a [claudegrid](/) tmux grid every Claude Code agent has its own pane and therefore its own history. `Ctrl-b` and an arrow picks the agent, `Ctrl-b z` zooms it to the full window, and `Ctrl-b PageUp` scrolls back through what it printed. `Ctrl-b z` again restores the grid. If you start large grids often, set `history-limit` in `~/.tmux.conf` before running `claudegrid -b tmux`, since the panes take the limit at the moment they are created.

## FAQ

<Faq />

## Related

- [tmux cheat sheet](/blog/tmux-cheat-sheet)
- [The tmux config file and how to reload it](/blog/tmux-config)
- [tmux split panes](/blog/tmux-split-panes)
- [Run Claude Code in tmux](/guide/tmux)
