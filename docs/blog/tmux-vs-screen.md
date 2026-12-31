---
title: "tmux vs screen: Which to Use, and Every Key in Both"
titleTemplate: false
description: "tmux for new setups and split panes, screen for serial lines and old servers. Type a key or command from one and get the same thing in the other."
date: 2026-11-28
faq:
  - q: "Is tmux better than screen?"
    a: "For most people today, yes: splits, layouts and scripting are simpler in tmux and the defaults are more modern. screen still wins for serial consoles and is preinstalled on some older systems."
  - q: "Can I use screen keys in tmux?"
    a: "Yes. Set the prefix to Ctrl-a with set -g prefix C-a, unbind C-b and bind C-a send-prefix in ~/.tmux.conf. Many screen users do exactly that."
  - q: "Is GNU screen still maintained?"
    a: "Yes. GNU Screen 5.0.0 came out in August 2024, and 5.0.4 followed on 21 December 2026."
  - q: "Do tmux and screen survive a reboot?"
    a: "No. Both keep programs running after you disconnect or lose the SSH connection. A reboot ends the programs and the sessions."
---

# tmux or GNU screen: which one to use

<p class="post-meta">Halit Sever · Updated 31 December 2026</p>

Use **tmux** for a new setup, for split panes and for scripts. Use **screen** when it is already on the server and you only need a session that survives a disconnect, or when you talk to a serial device. Both keep your programs running when the SSH connection drops.

If you know one of them, look up the other here:

<TmuxScreen />

## Keys that do something else in the other one

These catch people who switch. Each is pressed after the prefix, `Ctrl-b` in tmux and `Ctrl-a` in screen.

- **`x`** closes the pane in tmux, after a question. In screen it locks the terminal and asks for a password.
- **`s`** lists the sessions in tmux. In screen it stops the output, and the window looks frozen. `Ctrl-a q` starts it again.
- **`"`** splits the window in tmux. In screen it lists the windows.
- **`z`** zooms a pane in tmux. In screen it suspends screen, and `fg` brings it back.
- **`k`** does nothing in tmux. In screen it closes the window.

## Splits are where they differ most

In tmux a split creates a **pane**, and each pane runs its own program. Panes belong to the window, so they are still there after you detach and attach again, and layouts such as `tiled` rearrange them in one key press.

In screen a split creates a **region**, an empty viewport. You then move into it with `Ctrl-a Tab` and pick or create a window to show there. The screen manual adds a catch: the arrangement of regions is kept across a reattach only through layouts (`layout save`), and "if the session ends or the screen process dies, the layout arrangements are lost". In practice screen users often run without splits, and tmux users rely on them.

## Sessions and the server

tmux runs one server per user and socket, and every session lives in it. `tmux ls`, `tmux kill-server` and commands sent from scripts all talk to that server. You can attach several clients to one session, and they see the same windows.

screen starts one process per session. `screen -x` attaches to a session that is already attached somewhere else, which is how two people share one screen. screen also has a full multiuser mode with access control lists (`multiuser on`, `acladd`).

## Scripting

Every tmux key runs a tmux command, and every command also works from a shell:

```sh
tmux new -d -s build
tmux split-window -h -t build
tmux send-keys -t build:0.1 'npm test' Enter
tmux capture-pane -p -t build:0.1
```

Targets like `build:0.1` (session, window, pane) and the `-F` format strings make it easy to build layouts and read state from scripts. screen can be scripted through `screen -X`, but it has no pane targets or formats.

One trap in screen: a command sent to a session that was never attached goes nowhere. Name the window with `-p 0`:

```sh
screen -dmS build
screen -S build -p 0 -X stuff "npm test$(printf '\r')"
```

## Where screen is still the right tool

- **Serial consoles.** `screen /dev/ttyUSB0 115200` opens a serial line directly; the screen manual documents connecting to a tty device with a baud rate. tmux has no serial support.
- **Old or minimal systems** where screen is installed and you cannot add packages.
- **Muscle memory**, although tmux can take screen's `Ctrl-a` prefix:

```sh
set -g prefix C-a
unbind C-b
bind C-a send-prefix
```

## Versions

Both are maintained. tmux 3.8b came out on 30 December 2026 and GNU Screen 5.0.4 on 21 December 2026.

Servers often have older ones. macOS still ships screen 4.00.03 from 2006. The commands and most keys above were run on that version and on tmux 3.8a, and compared with the [GNU Screen manual](https://www.gnu.org/software/screen/manual/screen.html).

## Why claudegrid uses tmux

[claudegrid](/) opens a grid of Claude Code agents. Its tmux backend needs exact splits sized in percent, a name in each pane border and a session it can start detached and attach later, all from commands. tmux 3.1 or newer provides that; screen's regions do not. There is no screen backend, and on a server over SSH tmux is the one to use: see [Run Claude Code in tmux](/guide/tmux).

## FAQ

<Faq />

## Related

- [tmux cheat sheet](/blog/tmux-cheat-sheet), with a box to practise the keys in
- [tmux detach](/blog/tmux-detach)
- [The tmux config file](/blog/tmux-config)
- [Terminals claudegrid supports](/guide/terminals)
