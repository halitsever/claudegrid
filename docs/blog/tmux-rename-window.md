---
title: "tmux Rename Session, Window or Pane: Keys and Commands"
titleTemplate: false
description: "Rename a tmux session with Ctrl-b $, a window with Ctrl-b , and a pane with select-pane -T. Plus how to stop tmux from changing the names back."
date: 2026-11-28
faq:
  - q: "How do I rename a pane in tmux?"
    a: "Run tmux select-pane -T name. The name only shows with set -w pane-border-status top, and set -p allow-set-title off keeps programs from changing it."
  - q: "How do I rename a window in tmux?"
    a: "Press Ctrl-b , then type the new name and press Enter. From a shell, run tmux rename-window name, or tmux rename-window -t session:index name for another window."
  - q: "How do I rename a tmux session?"
    a: "Press Ctrl-b $ inside tmux, or run tmux rename-session -t old new from any shell."
  - q: "Why does my tmux window name keep changing?"
    a: "automatic-rename is on by default and names the window after the running command. Naming a window yourself turns it off for that window; set-option -wg automatic-rename off turns it off everywhere."
---

# How to rename a tmux session, window or pane

<p class="post-meta">Halit Sever · Updated 29 December 2026</p>

| Rename | Press | Or type in a shell |
| --- | --- | --- |
| Session | `Ctrl-b` `$` | `tmux rename-session new` |
| Window (tab) | `Ctrl-b` `,` | `tmux rename-window new` |
| Pane | no key | `tmux select-pane -T new` |

With the keys, tmux shows the old name in the bottom line. Delete it, type the new one and press Enter. Everything keeps running.

## Rename a session from outside

You don't have to attach first. Give the old name after `-t`:

```sh
tmux ls
tmux rename-session -t old new
```

If the new name is taken, tmux says `duplicate session` and changes nothing.

**Leave out dots and colons.** Older versions turn them into underscores. tmux 3.8 keeps them, and then can't find the session by its name, because `a.b:c` means "session, window, pane" to it. We named one `a.b:c`, and every command with `-t a.b:c` failed with `can't find window: c`. The way out is the number of the session:

```sh
tmux ls -F '#{session_id} #{session_name}'
tmux rename-session -t '$0' api
```

## Rename a window

tmux calls its tabs windows. For a window you are not in, give the session and the window number:

```sh
tmux rename-window -t api:0 editor
```

## Rename a pane

A pane has a title. Set it, then make the borders show it:

```sh
tmux select-pane -T server
tmux set -w pane-border-status top
```

Many shells and programs write their own title, and yours is gone at the next prompt. From tmux 3.5 on you can lock it for this pane:

```sh
tmux set -p allow-set-title off
```

In our test a program changed the title right away without this line and could not with it. For another pane, add `-t` and its number, such as `-t api:0.1`.

## Name it when you create it

```sh
tmux new -s api -n editor        # session api, first window editor
tmux new-window -n logs          # new window called logs
```

## Why window names change back

Two options decide whether a window keeps its name.

**automatic-rename** is on by default. tmux names the window after the command running in its active pane, using `automatic-rename-format`, which is `#{pane_current_command}` plus markers for copy mode and dead panes. So a window shows `zsh`, then `vim`, then `zsh` again.

The manual says automatic renaming is switched off for a single window as soon as you name it: with `-n` on `new-window` or `new-session`, with `rename-window`, or with a terminal escape sequence. We checked it: after `new-window -n logs`, that window reported `automatic-rename off`. To hand a window back to tmux, run `tmux set -w -u automatic-rename`. To turn it off for every window:

```sh
set-option -wg automatic-rename off
```

**allow-rename** decides whether programs in the pane may rename the window with the `\ek...\e\\` escape sequence. It is off by default, also in tmux 3.8. If your window names change to whatever a remote shell prompt prints, check whether your config turns it on.

## Using names in scripts

Names make targets readable:

```sh
tmux new -d -s api -n server
tmux new-window -t api -n tests
tmux send-keys -t api:server 'npm run dev' Enter
tmux send-keys -t api:tests 'npm test -- --watch' Enter
```

If two windows share a name, a target by name is ambiguous, so give them different names or use the index.

## How claudegrid names things

[claudegrid](/) names everything when it creates it, so automatic renaming never kicks in on its window. The session is `claudegrid-<name>`, where `<name>` is the `-t` value, the preset name or the repo folder name, with characters tmux does not allow replaced by `-`. If that session already exists, it adds `-2`, `-3` and so on. The window gets the grid's name, and each pane's name goes into a pane option that the pane border shows:

```sh
claudegrid -b tmux -d -t billing -p "fix the invoice rounding bug" -p "add tests for refunds"
tmux attach -t claudegrid-billing
```

Renaming the window or session afterwards with the keys above is fine; the agents keep running.

## FAQ

<Faq />

## Related

- [tmux cheat sheet](/blog/tmux-cheat-sheet)
- [tmux kill session](/blog/tmux-kill-session)
- [Detach from a session and come back](/blog/tmux-detach)
- [The tmux config file](/blog/tmux-config)
- [Run Claude Code in tmux](/guide/tmux)
