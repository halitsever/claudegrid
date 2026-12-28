---
title: "Ghostty vs iTerm2: Differences, Keys and a Theme Converter"
titleTemplate: false
description: "Ghostty vs iTerm2 on macOS: tmux -CC, broadcast input, config files, the shortcuts both share, and a converter that turns iTerm2 colors into a Ghostty theme."
date: 2026-12-28
faq:
  - q: "Is Ghostty better than iTerm2?"
    a: "It depends on what you use. Ghostty keeps all settings in one text file and also runs on Linux. iTerm2 has more built in: tmux windows as real tabs, typing into several panes at once, triggers and a Python API."
  - q: "Does Ghostty support tmux -CC?"
    a: "Not as native tabs and splits. The Ghostty 1.4 release notes say that tmux control mode is still not hooked up to the interface. Plain tmux works in Ghostty as in any other terminal."
  - q: "Can Ghostty use iTerm2 themes?"
    a: "Not directly, because the file formats differ. Many iTerm2 color schemes already ship with Ghostty under the same name, and the converter on this page turns any other .itermcolors file into a Ghostty theme."
  - q: "Do iTerm2 shortcuts work in Ghostty?"
    a: "The common ones do on a Mac. Cmd-D, Cmd-Shift-D, Cmd-Option with the arrow keys, Cmd-Shift-Enter and Cmd-K do the same thing in both by default."
  - q: "Is Ghostty available for Windows?"
    a: "No. Ghostty runs on macOS and Linux, and its documentation says Windows support is planned. iTerm2 runs on macOS only."
---

# Ghostty vs iTerm2: which terminal fits you

<p class="post-meta">Halit Sever · 28 December 2026</p>

Take iTerm2 if you want tmux windows as real tabs (`tmux -CC`), typing into several panes at once, or settings you can click. Take Ghostty if you want every setting in one text file, or the same terminal on macOS and Linux. Both are free and open source, and their split and tab keys on a Mac are nearly the same, so trying the other one costs little.

This comparison comes from the documentation and source code of both, read on 28 December 2026: Ghostty 1.4 and iTerm2 3.7. We did not measure speed.

## What only one of them has

| Feature | Where |
| --- | --- |
| tmux windows as native tabs (`tmux -CC`) | iTerm2 |
| Type into all panes at once | iTerm2 |
| Triggers: act when text appears | iTerm2 |
| Python API | iTerm2 |
| Claude Code status on each tab | iTerm2 |
| Linux version | Ghostty |
| All settings in one text file | Ghostty |
| Different themes for light and dark in one line | Ghostty |

Ghostty can be scripted on macOS too, through AppleScript. Both have split panes, tabs, search, shell integration, GPU rendering and a window that drops down with a hotkey.

The `tmux -CC` row decides it for many people who work on servers. In iTerm2 each tmux window becomes a tab and each tmux pane a split. Ghostty can read that protocol in part, but its [1.4 release notes](https://ghostty.org/docs/install/release-notes/1-4-0) say it is "still not hooked up to the GUI". Plain tmux works in both: see [tmux split panes](/blog/tmux-split-panes).

## Keys that are the same in both

These are the defaults on macOS.

| Key | What it does |
| --- | --- |
| `Cmd-D` | new pane to the right |
| `Cmd-Shift-D` | new pane below |
| `Cmd-Option` + arrow | go to the pane on that side |
| `Cmd-[` / `Cmd-]` | previous / next pane |
| `Cmd-Shift-Enter` | one pane fills the tab, again to go back |
| `Cmd-K` | clear the screen and the history |
| `Cmd-F` | search |
| `Cmd-Shift-Up` / `Down` | previous / next prompt (needs shell integration) |
| `Cmd-Shift-T` | bring back what you just closed |

And the ones that will trip you up:

- `Cmd-Shift-O` opens iTerm2's Open Quickly search. The closest thing in Ghostty is the command palette on `Cmd-Shift-P`.
- `Cmd-Option-I` sends your typing to all panes of the tab in iTerm2. Ghostty has no such action. In tmux you can run `tmux set synchronize-panes on` instead.
- `Cmd-,` opens a settings window in iTerm2 and the config file in Ghostty. After an edit, `Cmd-Shift-,` reloads it.

## Bring your iTerm2 colors to Ghostty

Look in Ghostty's own list first with `ghostty +list-themes`. Its themes come from the [iTerm2 Color Schemes](https://iterm2colorschemes.com/) collection, so a well-known scheme is probably there already, and one line turns it on:

```ini
theme = Catppuccin Frappe
```

For colors you made yourself, open **Settings > Profiles > Colors > Color Presets** in iTerm2 and export them. Then choose the file here:

<ThemeConverter />

We ran the converter on 59 schemes from that collection and compared each result with the Ghostty version published there. 51 came out identical. In the other 8, the published version has some colors changed so they stand out more from the background. The converter leaves your colors as they are. If a color is hard to read, set `minimum-contrast = 1.1` in Ghostty or raise it further.

To follow the light and dark mode of macOS, name two themes:

```ini
theme = light:Catppuccin Latte,dark:Catppuccin Frappe
```

## The config file

iTerm2 keeps its settings in a window with many tabs. In Ghostty you write them to `~/.config/ghostty/config.ghostty`, one `key = value` per line:

```ini
font-family = JetBrains Mono
font-size = 14
theme = Catppuccin Frappe
window-save-state = always
```

The last line makes Ghostty reopen your windows, tabs and splits after you quit. Without it, macOS decides. Older guides call the file `config`, which was its name before version 1.2.3 and still works.

## "unknown terminal type" on servers

Ghostty tells programs that it is `xterm-ghostty`. A server that has never heard of that name answers `'xterm-ghostty': unknown terminal type` or `Error opening terminal: xterm-ghostty`. iTerm2 users rarely meet this, because it goes by a standard `xterm` name that servers already know.

From Ghostty 1.4 on, connect like this and it copies the missing entry for you:

```sh
ghostty +ssh user@example.com
```

In older versions, copy it once by hand:

```sh
infocmp -x xterm-ghostty | ssh user@example.com -- tic -x -
```

kitty has the same problem, and [the post about it](/blog/xterm-kitty-unknown-terminal-type) explains what the entry is and what to do without write access.

## Running several Claude Code agents

iTerm2 has a [Claude Code integration](https://iterm2.com/claude-code-integration.html) that shows on each tab whether that session is working, waiting for you or done. You install it from the iTerm2 menu, and it adds hooks to your Claude Code settings.

[claudegrid](/) opens a grid of agents. In iTerm2 it uses real split panes. It has no Ghostty backend, so in Ghostty tell it to use tmux:

```sh
claudegrid -b tmux -n 4
```

## FAQ

<Faq />

## Related

- [iTerm2 split panes](/blog/iterm2-split-pane)
- [tmux cheat sheet](/blog/tmux-cheat-sheet)
- [tmux detach](/blog/tmux-detach)
- [Terminals claudegrid supports](/guide/terminals)
