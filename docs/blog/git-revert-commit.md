---
title: "Git Revert Commit: One, Several, a Merge or a File"
titleTemplate: false
description: "git revert takes back one commit, not everything after it. Pick what should disappear and copy the command: one commit, several, a merge or a single file."
date: 2026-12-29
faq:
  - q: "Does git revert delete the commit?"
    a: "No. The commit stays in the history, and git adds a new one that does the opposite. A password in that commit can still be read by everybody who has the repository."
  - q: "How do I go back to a previous commit in git?"
    a: "Run git restore --source=a1b2c3d --staged --worktree :/ and commit. All files are then as they were in that commit, and the history stays. git revert a1b2c3d does something else: it takes back only that one commit."
  - q: "What is the difference between git revert and git reset?"
    a: "git revert adds a commit, so it is safe after a push. git reset moves your branch back and drops commits, so use it only before a push."
  - q: "How do I undo a git revert?"
    a: "Revert the revert: git revert and the hash of the revert commit. Before a push, git reset --keep HEAD~1 also works."
  - q: "How do I stop a revert with conflicts?"
    a: "Run git revert --abort. Everything is as it was before."
---

# git revert: take back a commit, and only that one

<p class="post-meta">Halit Sever · 29 December 2026</p>

Find the commit with `git log --oneline`, then take it back:

```sh
git revert --no-edit a1b2c3d
git push
```

Git adds a new commit that does the opposite. That is safe on a branch other people use. If you want something else, pick it here:

<GitRevert />

I ran every command on this page in test repositories with git 2.50.

## Revert is not "go back to"

This is the mistake that costs the most time. Say there are four commits:

```txt
four    adds d.txt
three   adds c.txt
two     adds b.txt
one     adds a.txt
```

| You run | Files afterwards |
| --- | --- |
| `git revert two` | a, c, d |
| `git restore --source=two …` | a, b |

`revert` takes out what `two` did and leaves the rest. To go back to the moment of `two`, set all files to that state and commit:

```sh
git restore --source=a1b2c3d --staged --worktree :/
git commit -m "Go back to a1b2c3d"
```

Commit or stash your own changes first, because this command overwrites them.

**Many guides use `git checkout a1b2c3d -- .` for this.** It isn't the same. In our test, files that were added after that commit were still there. The project was then a mix of old and new.

If nothing is pushed yet, you can drop the newer commits instead. See [undo the last commit](/blog/git-undo-last-commit).

## Revert several commits

```sh
git revert --no-commit a1b2c3d~1..HEAD
git commit -m "Revert the new search"
```

A range leaves out its first commit. `a1b2c3d..HEAD` takes back everything after `a1b2c3d`, but not `a1b2c3d` itself. That is what the `~1` is for.

You often see `a1b2c3d^..HEAD` instead. It means the same, but the Windows command prompt and some shells treat the `^` as a special character. `~1` works everywhere.

## Revert a merge

Without help, git refuses:

```txt
error: commit c4198e3 is a merge but no -m option was given.
```

A merge has two parents, and git can't know which side should stay. `-m 1` keeps the branch you merged into, and that is nearly always right:

```sh
git revert --no-edit -m 1 a1b2c3d
```

**Then comes the surprise.** We added a new commit to the branch and merged it again. Only the new commit arrived, the reverted files stayed away. For git, they are already merged. If the branch is meant to come back, first revert the revert, then merge.

## Revert only one file

`git revert` always takes the whole commit. For a single file, apply that part of it backwards:

```sh
git show a1b2c3d -- src/app.js | git apply -R
```

`git checkout a1b2c3d~1 -- src/app.js` is shorter, but it brings back the whole old file. Everything that was changed in it later is lost too. In our test, a fix from the commit after it was gone.

## Messages you may see

| Message | What to do |
| --- | --- |
| `CONFLICT` | A later commit changed the same lines. Edit the file, `git add` it, then `git revert --continue` |
| `local changes would be overwritten` | Commit your work or put it away with `git stash` |
| `nothing to commit, working tree clean` | The commit is already taken back |

If a conflict looks bad, `git revert --abort` takes you back to the start.

## Take back a revert

```sh
git revert --no-edit HEAD
```

Git calls the new commit `Reapply "…"`, and the change is there again.

## When revert is not enough

If you committed a password or a key, `revert` hides it but doesn't remove it. Everyone with the repository can still open the old commit. Make the key invalid at the service that issued it. After that, the old one is worthless.

Sources: git's pages on [revert](https://git-scm.com/docs/git-revert), [restore](https://git-scm.com/docs/git-restore) and [checkout](https://git-scm.com/docs/git-checkout), read on 29 December 2026.

## FAQ

<Faq />

## Related

- [git checkout: one file from another branch](/blog/git-checkout-file-from-another-branch)
- [Undo the last git commit, add, merge or rebase](/blog/git-undo-last-commit)
- [Squash git commits into one](/blog/git-squash-commits)
- [git worktree add](/blog/git-worktree-add): look at an old commit in its own folder
- [Claude Code worktrees](/claude-code-worktree): one branch per agent
