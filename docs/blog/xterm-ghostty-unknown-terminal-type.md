---
title: "Fix 'xterm-ghostty': unknown terminal type (SSH, sudo)"
titleTemplate: false
description: "Fix 'xterm-ghostty': unknown terminal type and Error opening terminal: xterm-ghostty over SSH and with sudo, and why installing ncurses-term is not enough."
date: 2026-12-28
faq:
  - q: "How do I fix Error opening terminal: xterm-ghostty?"
    a: "Connect with ghostty +ssh instead of ssh, from Ghostty 1.4 on. In older versions run infocmp -x xterm-ghostty | ssh user@example.com -- tic -x - once on your own computer. For a quick fix on the server, run export TERM=xterm-256color."
  - q: "Does installing ncurses-term fix xterm-ghostty?"
    a: "Not by itself. On Debian 13 and Ubuntu 26.04 the package has the entry under the name ghostty, and Ghostty asks for xterm-ghostty. Older releases don't have it at all."
  - q: "Is it safe to set TERM=xterm-256color?"
    a: "Yes. Programs then treat Ghostty as a plain xterm with 256 colors. You lose extras such as colored and curly underlines."
  - q: "Why does the error only appear with sudo?"
    a: "The entry is in your own home folder or in a folder named by the TERMINFO variable, and sudo sees neither. Copy it to the whole system with infocmp -x xterm-ghostty | sudo tic -x -."
---

# How to fix "'xterm-ghostty': unknown terminal type"

<p class="post-meta">Halit Sever · 28 December 2026</p>

The server doesn't know Ghostty. Ghostty calls itself `xterm-ghostty`, the server looks that name up in its list of terminals, and finds nothing. Copy the missing entry over and the error is gone for good.

<GhosttyTerm />

If the host in your command is a name from `~/.ssh/config`, type that name.

## All the ways this error looks

Each program words it differently. These are from Ubuntu 24.04 and mean the same thing:

| You run | You get |
| --- | --- |
| `clear` | `'xterm-ghostty': unknown terminal type.` |
| `watch` | `Error opening terminal: xterm-ghostty.` |
| `tput` | `tput: unknown terminal "xterm-ghostty"` |
| `infocmp` | `couldn't open terminfo file` |

tmux says `missing or unsuitable terminal: xterm-ghostty` and doesn't start.

## Why installing ncurses-term is not enough

A common tip is to install the `ncurses-term` package, since newer versions know Ghostty. They do, but under another name. We looked into the package lists on 28 December 2026:

| System | Entry in `ncurses-term` |
| --- | --- |
| Ubuntu 26.04 | `ghostty` |
| Debian 13 | `ghostty` |
| Debian 12 | none |

Ghostty asks for `xterm-ghostty`, so the lookup still fails. We installed the `ghostty` entry from the ncurses project in a container: `TERM=xterm-ghostty` still gave the error, `TERM=ghostty` worked. You can give the entry the second name yourself:

```sh
sudo apt install ncurses-term
infocmp -x ghostty | sed 's/^ghostty|/xterm-ghostty|ghostty|/' | sudo tic -x -
```

That helps when you can't reach the server from Ghostty itself. Otherwise copy the entry from your computer, because it matches your version.

## Fix it for every server

Ghostty can do the copying whenever you type `ssh`. Add this to its config file and open a new window:

```ini
shell-integration-features = ssh-env,ssh-terminfo
```

It works for `ssh` commands you type. A script that calls `ssh` doesn't get it, so use `ghostty +ssh` there. If the server has no `tic` command, Ghostty falls back to `xterm-256color` for that connection.

If you have rebuilt a server and the error is back, Ghostty still believes it has copied the entry. Make it forget:

```sh
ghostty +ssh-cache --remove=user@example.com
```

## When only sudo fails

After the copy, the entry sits in `~/.terminfo` of the user you log in with. Root doesn't look there. We tried it in a fresh Ubuntu 24.04 container: the user got 256 colors, root still got the error. One command on the server passes the entry on to everybody:

```sh
infocmp -x xterm-ghostty | sudo tic -x -
```

## On an old Mac

Before macOS Sonoma, the `infocmp` that comes with the system is too old for this and `tic` answers with a row of `Illegal character` messages. Install a newer one with `brew install ncurses` and call it by its full path:

```sh
/opt/homebrew/opt/ncurses/bin/infocmp -x xterm-ghostty | ssh user@example.com -- tic -x -
```

On an Intel Mac the path starts with `/usr/local/opt` instead.

The commands come from Ghostty's pages on [terminfo](https://ghostty.org/docs/help/terminfo) and [SSH](https://ghostty.org/docs/features/ssh). We tested copying, sudo and the renamed entry in containers, with the entry from the ncurses project. We did not test `ghostty +ssh` itself.

## FAQ

<Faq />

## Related

- [The same error with xterm-kitty](/blog/xterm-kitty-unknown-terminal-type)
- [Ghostty vs iTerm2](/blog/ghostty-vs-iterm2)
- [tmux cheat sheet](/blog/tmux-cheat-sheet)
- [Run Claude Code in tmux](/guide/tmux)
