---
title: "tmux Reload Config: Command, Shortcut and File Location"
titleTemplate: false
description: "Reload the tmux config without closing anything: one command, a shortcut, and why a change does not show up. Plus where tmux.conf lives and a tested example."
date: 2026-11-28
faq:
  - q: "Where is the tmux config file?"
    a: "Usually ~/.tmux.conf or ~/.config/tmux/tmux.conf. If both exist, tmux reads both, and the second one wins. Neither exists until you create it."
  - q: "How do I reload the tmux config?"
    a: "Run tmux source-file ~/.tmux.conf in a shell, or press Ctrl-b : and type source-file ~/.tmux.conf. Your sessions stay open."
  - q: "Why did removing a line from tmux.conf not change anything?"
    a: "Reloading runs the file again, it does not reset anything. Bring back the default with tmux set -gu and the name of the option, for example tmux set -gu status-left."
  - q: "How do I reset tmux to its default config?"
    a: "Rename your config file, then restart tmux with tmux kill-server. That closes every session. To only look at the defaults, start a second tmux with tmux -L test -f /dev/null."
---

# Reload the tmux config, and where the file lives

<p class="post-meta">Halit Sever · Updated 29 December 2026</p>

To reload the tmux config, run this in any shell. Your sessions and programs stay open:

```sh
tmux source-file ~/.tmux.conf
```

If your file is in the newer place, the path is `~/.config/tmux/tmux.conf`. Without a shell, press `Ctrl-b :` and type `source-file ~/.tmux.conf`.

## A shortcut for reloading

Add this line to your config and load it once with the command above. From then on `Ctrl-b r` reloads it:

```sh
bind r source-file ~/.tmux.conf \; display "tmux.conf reloaded"
```

`Ctrl-b r` normally redraws the screen. If you use that, pick another key.

## Why a change doesn't show up

| What happens | Why, and what helps |
| --- | --- |
| `No such file or directory` | Your config is in the other place. See [which files tmux reads](#where-the-file-goes) |
| `no server running` | tmux isn't running. It reads the file at the next start |
| You deleted a line, but it still works | A reload doesn't reset. Use `set -gu` |
| You deleted a key binding, but it still works | `tmux unbind r` removes it, here for `r` |
| Nothing changes at all | One unknown command, even at the end, and tmux skips the whole file. [Check it](#checking-a-config-for-mistakes) |
| One line is ignored | A second config file overrides it |

The third one surprises most people. I put `set -g status-left hello` into the file, reloaded, deleted the line and reloaded again. The status bar still said hello. This brings the default back:

```sh
tmux set -gu status-left
```

Restarting tmux with `tmux kill-server` also works, but it closes every session.

## Where the file goes

tmux looks in these places, in this order:

1. `/etc/tmux.conf`, for every user of the computer
2. `~/.tmux.conf`, the classic place
3. `$XDG_CONFIG_HOME/tmux/tmux.conf`, only if you set that variable
4. `~/.config/tmux/tmux.conf`, the newer place, since tmux 3.1

With tmux from Homebrew on a Mac with Apple silicon, the first one is `/opt/homebrew/etc/tmux.conf`.

**tmux doesn't stop at the first file.** It reads all that exist, and the last one wins. I tested this on tmux 3.8a with a different value in each file, and the code of 3.4 and 3.6 does the same. So an old `~/.config/tmux/tmux.conf` can quietly undo what you write into `~/.tmux.conf`. Keep only one.

See the list your tmux went through. It names every place, also those without a file:

```sh
tmux display -p '#{config_files}'
```

No config yet? Create one:

```sh
touch ~/.tmux.conf
```

`tmux -f /path/to/file` uses another file when tmux starts. To see whether a problem comes from your config, start a second tmux without one, next to your own:

```sh
tmux -L test -f /dev/null
```

## A starting config

```sh
# Mouse: click panes, drag borders, scroll with the wheel (on by default since 3.8)
set -g mouse on

# More scrollback per pane (default 2000 lines; open panes follow since 3.7)
set -g history-limit 50000

# Number windows and panes from 1, and close gaps
set -g base-index 1
setw -g pane-base-index 1
set -g renumber-windows on

# vi keys in copy mode
setw -g mode-keys vi

# Reload this file with Ctrl-b r
bind r source-file ~/.tmux.conf \; display "tmux.conf reloaded"
```

Every line is an ordinary tmux command. `set` is short for `set-option`, `setw` for `set-window-option`, and `-g` sets the global value that every session and window inherits. If your file lives under `~/.config/tmux/`, change the path in the `bind r` line.

## Checking a config for mistakes

`source-file -n` reads the file without running it, and `-v` prints each command with its line number:

```sh
tmux source-file -nv ~/.tmux.conf
```

A typo comes back with the file and line:

```txt
/home/me/.tmux.conf:3: unknown command: sett
```

and the command exits with status 1, so it also works in scripts that install dotfiles.

One such typo costs you the whole file: in my test on 3.8a, the correct lines above and below it weren't applied either. A wrong option name, such as `set -g nooption 5`, only loses its own line, and `-n` doesn't report it.

## Changing the prefix to Ctrl-a

```sh
set -g prefix C-a
unbind C-b
bind C-a send-prefix
```

`send-prefix` lets you press `Ctrl-a` twice to send a real `Ctrl-a` to the program in the pane, such as the shell's move to start of line.

## Colors and terminal type

tmux sets `TERM` inside panes from its `default-terminal` option, which is `tmux-256color` in tmux 3.6. If programs on a server you SSH into from inside tmux complain about an unknown terminal, that server lacks the terminfo entry; [the xterm-kitty fix](/blog/xterm-kitty-unknown-terminal-type) covers the same problem for kitty.

## claudegrid and your config

[claudegrid](/) does not write to your tmux config. When it builds a grid it sets `pane-border-status` and `pane-border-format` on its own window only, so the pane names show at the top of each Claude Code pane while your other windows keep your settings. Options you set globally, such as `mouse` and `history-limit`, apply to claudegrid's panes like any other.

## FAQ

<Faq />

## Related

- [tmux cheat sheet](/blog/tmux-cheat-sheet)
- [Rename a tmux session, window or pane](/blog/tmux-rename-window)
- [How to scroll up in tmux](/blog/tmux-scroll-up)
- [tmux vs screen](/blog/tmux-vs-screen)
- [Fix xterm-kitty unknown terminal type](/blog/xterm-kitty-unknown-terminal-type)
