---
title: "caffeinate on Mac: Keep It Awake for a Command or 2 Hours"
titleTemplate: false
description: "The caffeinate command keeps a Mac awake with nothing to install. Get yours for a build, a set time or a running program, and see why -t 2h fails."
date: 2026-12-29
faq:
  - q: "How do I stop caffeinate?"
    a: "Press Ctrl+C in its window. If you no longer have the window, pgrep -l caffeinate shows its number, and kill with that number ends it."
  - q: "Do I have to install caffeinate?"
    a: "No. It is part of macOS, in /usr/bin/caffeinate. Apps called Caffeine or Amphetamine are something else, they put a switch in the menu bar."
  - q: "What is the difference between caffeinate -i and -d?"
    a: "-i keeps the Mac working while the screen may turn off. -d keeps the screen on."
  - q: "Can the screen lock while caffeinate runs?"
    a: "Yes, with -i the screen turns off as usual and your lock settings apply. The programs go on behind it."
  - q: "Does caffeinate change my settings?"
    a: "No. When it ends, your sleep settings apply as before."
---

# caffeinate: keep a Mac awake from the terminal

<p class="post-meta">Halit Sever · 29 December 2026</p>

Put `caffeinate -i` in front of a command, and the Mac doesn't fall asleep before it is done:

```sh
caffeinate -i npm run build
```

The screen may still turn off, which saves power and doesn't bother the build. For something else, set it here:

<Caffeinate />

## -t 2h doesn't mean two hours

`caffeinate` only knows seconds, and it doesn't complain about a letter. It reads the number and drops the rest. I timed it on macOS 26:

| You type | It runs for |
| --- | --- |
| `caffeinate -t 2h` | 2 seconds |
| `caffeinate -t 7200` | 2 hours |

Because there is no message, you only notice when the Mac is asleep. If you don't want to do the sum, let the shell do it: `caffeinate -t $((2*60*60))`.

## Don't mix -t with a command

The manual says that `-t` is ignored when you also give a command. On my Mac, that wasn't so:

```sh
caffeinate -i -t 1 sleep 5
```

After one second, the protection was gone, while `sleep` was still running. With a long build, the Mac could then sleep in the middle of it. Leave `-t` out. The protection ends by itself when the command does.

## Several commands

| Command | What is covered |
| --- | --- |
| `caffeinate -i make && make test` | Only `make` |
| `caffeinate -i 'make && make test'` | Nothing, "No such file or directory" |
| `caffeinate -i zsh -c 'make && make test'` | Both |

For something that is already running, use its process number. This waits for the newest rsync:

```sh
caffeinate -i -w $(pgrep -nx rsync)
```

If no process has that number, `caffeinate` stops at once and says nothing.

## What the letters do

macOS lists every program that stops it from sleeping. I started each option and looked at what appeared:

| Option | Keeps awake |
| --- | --- |
| none or `-i` | The Mac, the screen may turn off |
| `-d` | The screen |
| `-s` | The Mac, only on the power adapter |
| `-m` | The disk |
| `-u` | Acts as if you were there, and turns the screen on |

`-u` without a time only lasts five seconds, although the program itself stays open. Letters can be combined, as in `caffeinate -di`.

## Check whether it works

```sh
pmset -g assertions | grep caffeinate
```

You should see a line with `PreventUserIdleSystemSleep`. No line, no protection. The same list without `grep` also answers the opposite question, why a Mac never goes to sleep: it names the programs that prevent it.

## Closing the lid

`-i` is about a Mac that nobody is using, and the manual speaks of idle sleep there. Closing the lid is a different thing, so don't count on it. I tested on a Mac mini and can't tell you how your MacBook behaves. Try it with something harmless and look at the log afterwards:

```sh
pmset -g log | grep "Entering Sleep"
```

If a job has to run for hours while the laptop is in a bag, it belongs on another computer. With tmux it goes on there [after you detach](/blog/tmux-detach).

## For Claude Code and other agents

A long task in the terminal stops when the Mac sleeps. Start the program itself through `caffeinate`, and it stays awake until you leave the session:

```sh
caffeinate -i claude
```

With several agents in one tmux session, one is enough for all of them. Open a small pane with `caffeinate -i` and close it when you are done.

Source: `man caffeinate` and `man pmset`, compared with macOS 26.7 on 29 December 2026.

## FAQ

<Faq />

## Related

- [tmux detach](/blog/tmux-detach): leave a session running and come back
- [xattr on a Mac](/blog/xattr-mac): what the @ behind a file means
- [tmux split panes](/blog/tmux-split-panes)
- [Claude Code agent teams](/blog/claude-code-agent-teams)
- [Ghostty vs iTerm2](/blog/ghostty-vs-iterm2)
