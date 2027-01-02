---
title: "Claude Code Agent Teams: Setup, tmux Panes and a Builder"
titleTemplate: false
description: "Turn on Claude Code agent teams, give every teammate its own tmux pane, and build a prompt in which no two agents edit the same file. Costs and limits too."
date: 2026-12-28
faq:
  - q: "What are agent teams in Claude Code?"
    a: "Several Claude Code sessions that work on one task. Your session is the lead. It starts the teammates, and they can write to each other. The feature is experimental and off by default."
  - q: "How do I enable agent teams?"
    a: "Set CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS to 1 in the env block of your settings.json, then ask Claude for teammates."
  - q: "What is the difference between subagents and agent teams?"
    a: "A subagent does one job and reports back. Teammates also talk to each other and keep running, so you can send them more work. A team uses more tokens."
  - q: "How many teammates should I use?"
    a: "Anthropic suggests three to five. Token use grows with every teammate."
  - q: "Do agent teams work with claude -p?"
    a: "No. In non-interactive mode Claude starts ordinary subagents instead, even with agent teams turned on."
  - q: "Do teammates get their own git worktree?"
    a: "No, they share your checkout. Give each one its own files, or run separate sessions in separate worktrees."
---

# Claude Code agent teams: how to set one up

<p class="post-meta">Halit Sever · 28 December 2026</p>

An agent team is a group of Claude Code sessions on one task. Yours is the lead. It starts the others, hands out the work and sums up the result, and the teammates can write to each other on the way.

It is off by default. Fill in who should do what, and you get the setting, the start command and the prompt:

<TeamBuilder />

The box warns you when two teammates would edit the same file. Agents in a team share one checkout, so the second one would overwrite the first. Nothing you type leaves your browser.

The rules on this page come from [Anthropic's docs](https://code.claude.com/docs/en/agent-teams), read on 28 December 2026. The feature is experimental and changes often.

## Turn agent teams on

Add this to `~/.claude/settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

If the file already has an `env` block, put the line inside it. You don't need to restart. Then ask for a team in plain words, like "Spawn three teammates to review this branch".

Name the teammates yourself. You can then write "ask security to check the login again" later.

Claude may also start teammates when you didn't ask for a team. While the setting is on, every subagent that Claude gives a name becomes a teammate. Set the value to `"0"` when you don't need it.

## Give every teammate a tmux pane

By default all teammates run inside your terminal, listed below the prompt. Pick one with the arrow keys and press `Enter` to read along or write to it.

To see all of them at once, add `teammateMode` and start Claude Code inside tmux:

```json
{
  "teammateMode": "auto"
}
```

```sh
tmux new -s team
claude
```

| Mode | What happens |
| --- | --- |
| `in-process` | All in one terminal (default) |
| `auto` | Panes if you are in tmux or iTerm2 |
| `tmux` | Panes in tmux, even if you start outside it |
| `iterm2` | iTerm2's own panes, needs the `it2` tool |

For one session only, use the flag: `claude --teammate-mode auto`. It isn't in `claude --help`.

Move between panes with `Ctrl-b` and an arrow key, and make one full screen with `Ctrl-b z`. The [tmux cheat sheet](/blog/tmux-cheat-sheet) has the rest, with a tmux to practise in.

## Subagents, a team or separate sessions

| You want | Use |
| --- | --- |
| An answer to one question | Subagent |
| Agents that check each other | Agent team |
| Parts that touch different files | Agent team |
| The same files, several versions | Separate sessions |
| Independent tasks, one branch each | Separate sessions |

Good first tasks for a team are ones where nobody writes code: a review from three angles, or a bug with three possible causes.

For separate sessions, every agent needs its own copy of the repository. Claude Code makes one with `claude --worktree`. [claudegrid](/claude-code-worktree), the tool this blog belongs to, opens several in one window:

```sh
claudegrid -w -n 3
```

These sessions don't form a team. Each has its own branch, and you merge the results.

## What a team costs

Every teammate is a full Claude session with its own context, so the cost grows with their number. Anthropic's docs speak of about seven times the tokens of a normal session when the teammates run in plan mode.

To keep it down:

- Use three teammates, not five.
- Put Sonnet in the prompt for the teammates. Otherwise they run on the lead's model.
- Give small tasks with a clear end.
- Shut teammates down when they are done: "Ask the security teammate to shut down".

Teammates start with the lead's permission mode. If you run the lead with `--dangerously-skip-permissions`, the whole team skips the questions too.

## When something goes wrong

**No teammates show up.** Idle ones are hidden after 30 seconds but still there. Write to them by name. Also check that you didn't start Claude with `-p`, where teams don't work.

**No panes open.** You started outside tmux with `auto`. Start inside tmux, or use `tmux` as the mode.

**The lead does the work itself.** Tell it: "Wait for your teammates to finish before you go on".

**Teammates are gone after `/resume`.** Teammates that ran inside your terminal don't come back with the session. Tell the lead to start new ones.

**Panes are left over.** If you started outside tmux, they live on a tmux server of their own. List the sockets:

```sh
ls "${TMUX_TMPDIR:-/tmp}/tmux-$(id -u)/"
```

One is called `claude-swarm-` and a number, the process ID of the lead. If `ps -p` with that number shows no process, end it:

```sh
tmux -L claude-swarm-12345 kill-session -t claude-swarm
```

## FAQ

<Faq />

## Related

- [Keep the Mac awake with caffeinate](/blog/caffeinate-mac)
- [Claude Code worktrees](/claude-code-worktree): one branch per agent
- [tmux split panes](/blog/tmux-split-panes): sizes and layouts for a team of four
- [tmux detach](/blog/tmux-detach): leave a session running on a server
- [What ultracode does in Claude Code](https://www.halit.org/posts/claude-code-ultracode): many agents from one prompt, and what it costs
