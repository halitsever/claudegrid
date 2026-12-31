---
title: "Claude Worktree: How to Use claude --worktree (-w)"
titleTemplate: false
description: "Start Claude Code in its own git worktree: build the claude --worktree command, take your .env along, pick the branch it starts from and clean up."
faq:
  - q: "What is a worktree in Claude Code?"
    a: "A git worktree is a second checkout of the same repository on its own branch. Claude Code can start a session in one with claude --worktree, so that session edits its own copy of the files while sharing the repository history."
  - q: "Where does claude --worktree put the worktree?"
    a: "Under .claude/worktrees/<name>/ at the repository root, on a new branch named worktree-<name>. Anthropic suggests adding .claude/worktrees/ to .gitignore."
  - q: "Why is my last commit missing in a Claude worktree?"
    a: "By default the worktree starts from the default branch on the remote, so commits you have not pushed are not in it. Push them, or set worktree.baseRef to head."
  - q: "Why does git say the worktree is locked?"
    a: "Claude Code locks a worktree while an agent uses it, and a claude -p run leaves the lock behind. If no session is using it, run git worktree unlock on the folder and then git worktree remove."
  - q: "Where does claudegrid put its worktrees?"
    a: "Next to the repository, never inside it: ~/code/app.claudegrid/grid-pane-1 on branch claudegrid/grid/pane-1, and so on. A preset or -t name replaces grid in both."
  - q: "Do I need claudegrid to use worktrees with Claude Code?"
    a: "No. claude --worktree works on its own, one session per terminal. claudegrid helps when you want several agents at once: it creates one worktree per pane, opens the grid, and lists or cleans the worktrees afterwards."
  - q: "How do I clean up claudegrid worktrees?"
    a: "Run claudegrid worktrees clean. It removes clean worktrees and merged branches and skips anything with uncommitted changes or unmerged commits unless you pass --force."
---

# Give every Claude Code agent its own git worktree

Two Claude Code sessions in the same checkout edit the same files, and sooner or later one overwrites the other. A git worktree fixes that: each session gets its own folder and its own branch, and all of them share one repository history. Claude Code makes one for you:

```sh
claude --worktree feature-auth     # or -w
```

## Build your claude --worktree command

<WorktreeStart />

## What claude --worktree does

- The worktree goes under `.claude/worktrees/<name>/` in your repository, on a new branch `worktree-<name>`. Without a name, Claude makes one up. A slash in the name becomes a `+`.
- Use the same name again and Claude opens the worktree that is already there.
- Files that git ignores, such as `.env`, only come along if they are listed in a `.worktreeinclude` file. Installed dependencies are missing too, so ask Claude to install them.
- When you close Claude, it removes a clean worktree of an unnamed session. With changes in it, it asks whether to keep or remove it. **Remove deletes the branch and the work in it.** Ignored files don't count as changes, so copy an edited `.env` out first.

This follows [Anthropic's worktree docs](https://code.claude.com/docs/en/worktrees), read on 31 December 2026. The folder, the branch name, the starting commit, the copied `.env` and the lock were checked with Claude Code 2.1.358 in a test repository.

## My last commit is missing

A new worktree starts from the default branch **on the remote**. Commits you haven't pushed are not in it. Push them first, or start from your current commit:

```sh
claude --worktree feature-auth --settings '{"worktree":{"baseRef":"head"}}'
```

To make that the rule, put the same setting in `.claude/settings.json`:

```json
{ "worktree": { "baseRef": "head" } }
```

## Go back to a worktree

Claude prints a session ID when you close it. Run this in the main checkout:

```sh
claude --worktree feature-auth --resume <session-id>
```

During a session you can also just ask Claude to "work in a worktree". For subagents, add `isolation: worktree` to the agent's file, and each one gets its own copy.

## Errors you may see

| Message | What to do |
| --- | --- |
| `Can only use --worktree in a git repository` | Run `git init` and make a first commit |
| `cannot remove a locked working tree` | Close the session, then `git worktree unlock <folder>` |
| `belongs to a different repository` | Use another name. This happens after a project was copied or moved |

If you remove a worktree with git, its branch `worktree-<name>` stays. Merge or push it before you use the name again: Claude overwrites that branch without asking.

## Several agents at once: claudegrid

`claude --worktree` starts one session in one terminal. For one or two agents, that is all you need. claudegrid makes one worktree per pane and opens the whole grid:

```sh
claudegrid -w -n 3
```

<img src="/demo.svg" alt="claudegrid opening Claude Code panes side by side in one terminal window" width="960" height="560" />

This is the plan `claudegrid -w -n 3 -b tmux --dry-run` prints in a repository at `~/code/app`, before anything runs:

```txt
▦ claudegrid app · 2 columns (2+1) · tmux
   1 pane-1  ~/code/app.claudegrid/grid-pane-1 (claudegrid/grid/pane-1)
             claude
   2 pane-2  ~/code/app.claudegrid/grid-pane-2 (claudegrid/grid/pane-2)
             claude
   3 pane-3  ~/code/app.claudegrid/grid-pane-3 (claudegrid/grid/pane-3)
             claude
```

Three panes, three checkouts, three branches. Drop `--dry-run` and the grid opens with `claude` running in each.

### claude --worktree and claudegrid -w compared

| | `claude --worktree` | `claudegrid -w` |
| --- | --- | --- |
| Agents per command | one | 2 to 16, one per pane |
| Opens the terminals | no, you open each one | yes, in tmux, Konsole, iTerm2, kitty, WezTerm or Terminal.app |
| Worktree location | `.claude/worktrees/<name>/` inside the repo | `<repo>.claudegrid/<group>-<pane>/` next to the repo |
| Branch name | `worktree-<name>` | `claudegrid/<group>/<pane>` |
| Base | the remote default branch, or `HEAD` with `worktree.baseRef` | your current `HEAD` |
| A prompt per agent | one per command | `-p` per pane, or `prompt` in a preset |
| Reopening | `claude --worktree <name> --resume <session-id>` | the same grid reuses the same worktrees |
| Cleanup | on exit, per session | `claudegrid worktrees clean` for all of them |

The two do not conflict. claudegrid runs plain `claude` in each pane, and you can pass any Claude Code flag to every pane after `--`.

## How folders and branches are named

claudegrid builds the names from the group and the pane name:

- The group is the preset name, the `-t` name, or `grid`.
- The pane name is its `name` from the config, or `pane-1`, `pane-2` and so on.

With a preset `feature` and a pane named `api`, the folder is `app.claudegrid/feature-api` and the branch is `claudegrid/feature/api`. New branches start from your current `HEAD`. Open the same grid again and claudegrid finds the existing worktrees and reuses them, so each agent picks up where it stopped. A pane `dir` such as `web` maps into its worktree too.

Keeping worktrees next to the repository means they never show up inside your project tree or as untracked files in your main checkout.

## Give each agent its own task

```sh
claudegrid -w -p "add rate limiting to the API" -p "write tests for the auth module" -p "fix the flaky checkout test"
```

Or save it as a preset in `.claudegrid.json` and start it by name:

```json
{
  "presets": {
    "swarm": {
      "description": "Six agents, each on its own branch",
      "panes": 6,
      "worktrees": true
    }
  }
}
```

```sh
claudegrid swarm
```

`"worktrees": true` in the project config turns worktrees on for every grid; `--no-worktrees` turns them off for one run. See [Presets](/guide/presets).

## Review, merge and clean up

Each worktree is an ordinary branch, so review it with git:

```sh
git log main..claudegrid/grid/pane-2
git diff main...claudegrid/grid/pane-2
git merge claudegrid/grid/pane-2
```

Then list and clean:

```sh
claudegrid worktrees                   # branches, changed files, commits ahead
claudegrid worktrees clean --dry-run   # what would go
claudegrid worktrees clean             # clean worktrees and merged branches
```

Without `--force`, cleaning never throws work away: worktrees with uncommitted changes are skipped and branches with unmerged commits are kept. In the [desktop app](/guide/app), the Worktrees view lists the same branches and cleans the ones you select.

## Before you start

- The repository needs at least one commit, since worktrees branch off `HEAD`.
- A claudegrid worktree is a fresh checkout too, and claudegrid does not read `.worktreeinclude`. Copy `.env` in yourself and let each agent install the dependencies.
- All worktrees share one `.git` directory, so commits made in one are visible from the others right away.
- `claudegrid doctor` checks git, Claude Code and your terminals. `--dry-run` shows every git and terminal command first.

## FAQ

<Faq />

## Read next

- [The --worktrees option](/guide/worktrees): reference for the flag and the config key
- [What is a git worktree?](/blog/what-is-a-git-worktree): the git side, explained
- [git worktree remove, prune and cleanup](/blog/git-worktree-remove): removing them by hand
- [Claude Code agent teams](/blog/claude-code-agent-teams): when the agents should talk to each other
- [Run Claude Code in tmux](/guide/tmux): grids on a server over SSH
