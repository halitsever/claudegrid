---
title: "git worktree add: Command Builder and Error Fixes"
titleTemplate: false
description: "Build the git worktree add command for a new, existing or remote branch, a tag or a commit. Paste an error such as 'already used by worktree' to get the fix."
date: 2026-11-28
faq:
  - q: "How do I create a git worktree for a new branch?"
    a: "Run git worktree add -b <branch> <path>. The branch starts at your current commit unless you pass a starting point after the path, for example git worktree add --no-track -b fix ../app-fix origin/main."
  - q: "How do I create a worktree for an existing branch?"
    a: "Run git worktree add <path> <branch>, without -b. Git refuses if that branch is already checked out in another folder."
  - q: "How do I create a worktree from a remote branch?"
    a: "Run git fetch, then git worktree add --track -b review ../review origin/review. If you pass origin/review without -b, you get a detached HEAD and no branch."
  - q: "What does git worktree add do without a branch name?"
    a: "git worktree add ../hotfix makes a branch named after the last part of the path, hotfix, from your current commit. If a branch hotfix exists, git checks that one out."
  - q: "Where should I put worktrees?"
    a: "Next to the repository, for example ../app-hotfix. Inside the repository they show up as untracked files unless you ignore them."
---

# git worktree add: get the command, or paste the error

<p class="post-meta">Halit Sever · 28 November 2026, updated 1 January 2027</p>

`git worktree add` checks out a branch into a second folder of the same repository. You can fix a bug there while your feature branch stays as it is, without a stash or a second clone. Say what you need and copy the command:

<WorktreeAdd />

The commands and messages on this page were run with git 2.54.

## The syntax

```sh
git worktree add [-b <new-branch>] <path> [<commit-ish>]
```

The path comes first, then what to check out. That is the other way round from what many people type.

| You type | You get |
| --- | --- |
| `add ../fix` | A branch `fix` from your current commit, or the one that exists |
| `add -b login ../fix` | A new branch `login` |
| `add ../fix login` | The branch `login` you already have |
| `add --detach ../fix v1.4.0` | The tag, without a branch |
| `add --orphan -b docs ../docs` | A branch with no history and no files |

`-B` is like `-b`, but it moves a branch that already exists to the new start. The commits only it had are then hard to find, so use it with care.

## Start from origin/main without following it

```sh
git worktree add -b fix-login ../app-login origin/main
```

```txt
Preparing worktree (new branch 'fix-login')
branch 'fix-login' set up to track 'origin/main'.
```

Read the second line. Your new branch now has `origin/main` as its upstream, so `git status` compares it with main and `git pull` brings main in. Add `--no-track` if you don't want that, and set the real upstream with your first push:

```sh
git worktree add --no-track -b fix-login ../app-login origin/main
git -C ../app-login push -u origin fix-login
```

## Check out a remote branch

```sh
git fetch origin
git worktree add ../review review
```

If there is no local `review` and exactly one remote has it, git makes the local branch and connects the two. With a second remote that also has `review`, the same command ends in `fatal: invalid reference: review`. Then name the remote:

```sh
git worktree add --track -b review ../review origin/review
```

Without `-b`, `git worktree add ../review origin/review` works as well, but leaves you with a detached HEAD.

## Fix the error

Paste what git printed. The box writes a fix with your own names in it.

<WorktreeError />

| Message | Reason |
| --- | --- |
| `already used by worktree at` | The branch is open in another folder |
| `invalid reference` | No branch, tag or commit has this name |
| `a branch named … already exists` | You used `-b` for a branch you have |
| `… already exists` | The folder is there and is not empty |
| `missing but already registered` | The folder was deleted without git |

`--force` gets past the first one and puts one branch in two folders. A commit in one then moves the branch under the other, where your files look changed although you did nothing. A new branch is almost always the better way out.

## What the new folder does not have

You get the files that git tracks and nothing else. `node_modules`, build output and `.env` are missing, so install and copy before you start:

```sh
cp .env ../app-login/
cd ../app-login && npm ci
```

Check the result with `git worktree list`:

```txt
/home/me/code/app          72c48cd [main]
/home/me/code/app-login    72c48cd [fix-login]
```

When the work is merged, run `git worktree remove ../app-login`. Deleting the folder by hand leaves a record behind, and [git worktree remove](/blog/git-worktree-remove) shows how to clear it.

## Where claudegrid puts them

[claudegrid](/) opens a grid of Claude Code agents, and with `-w` it runs `git worktree add` once per pane:

```sh
claudegrid -w -n 3
```

The worktrees go next to the repository, in `<repo>.claudegrid/`, on branches named `claudegrid/<group>/<pane>`:

```txt
~/code/app/                          your checkout
~/code/app.claudegrid/grid-pane-1/   branch claudegrid/grid/pane-1
~/code/app.claudegrid/grid-pane-2/   branch claudegrid/grid/pane-2
```

New branches start from your current `HEAD`. If the branch already exists, claudegrid checks it out instead of creating it, and when you open the same grid again it reuses the worktrees. `--dry-run` prints each `git worktree add` it would run. More in [Claude Code worktrees](/claude-code-worktree).

## FAQ

<Faq />

## Related

- [Undo a git commit, merge or rebase](/blog/git-undo-last-commit)
- [What is a git worktree?](/blog/what-is-a-git-worktree): the idea behind it
- [git worktree remove, prune and cleanup](/blog/git-worktree-remove): the other end of the life cycle
- [Git worktree vs clone vs branch](/blog/git-worktree-vs-clone): when a worktree is the right tool
- [The --worktrees option](/guide/worktrees): claudegrid's reference
