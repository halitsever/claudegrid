---
title: "Git Undo Last Commit, Add, Merge or Rebase (Tested)"
titleTemplate: false
description: "Undo the last git commit and keep your changes, or take back git add, a merge, a rebase or a reset. Pick what happened and copy a command that is safe."
date: 2026-12-29
faq:
  - q: "How do I undo the last commit but keep my changes?"
    a: "Run git reset --soft HEAD~1. The commit is gone, and all its changes are staged, ready for a new commit."
  - q: "How do I undo a commit that is already pushed?"
    a: "Run git revert HEAD, then git push. Git adds a new commit that does the opposite, so nobody who has the old commit gets into trouble."
  - q: "How do I undo git add?"
    a: "Run git restore --staged and the file name. Your changes stay in the file. In a repository without any commit, use git reset instead."
  - q: "How do I undo a git merge?"
    a: "Right after the merge and before you push, run git reset --keep ORIG_HEAD. While the merge is stuck in conflicts, run git merge --abort."
  - q: "Can I get a commit back after git reset --hard?"
    a: "Yes, for some weeks. Run git reset --keep 'HEAD@{1}' right away, or find the commit with git reflog. Changes you never committed are gone."
---

# Undo the last git commit, add, merge or rebase

<p class="post-meta">Halit Sever · 29 December 2026</p>

This takes back your last commit and keeps all your work, as long as you haven't pushed it:

```sh
git reset --soft HEAD~1
```

For everything else, pick what happened:

<GitUndo />

I ran each of these commands in a test repository with git 2.50 and looked at what was left afterwards.

## soft, mixed, keep or hard

All four take the commit away. They differ in what happens to your files:

| `git reset` with | Your files |
| --- | --- |
| `--soft HEAD~1` | Unchanged, everything staged |
| `HEAD~1` alone, the same as `--mixed` | Unchanged, nothing staged |
| `--keep HEAD~1` | The commit's changes are gone, your other edits stay |
| `--hard HEAD~1` | The commit's changes and your other edits are gone |

The last line is the one that hurts. Say you committed something, then went on editing, and now want to throw away only the commit. `--hard` also deletes the edits you made since, and git has no copy of them. `--keep` leaves them alone. If both touch the same file, it stops with an error and changes nothing.

New files that you never added survive all four.

**"ambiguous argument 'HEAD~1'"** means this is the first commit, so there is nothing before it. Use this instead. Your files stay staged:

```sh
git update-ref -d HEAD
```

## Undo a commit that is pushed

```sh
git revert HEAD
git push
```

`revert` keeps the old commit and adds one that does the opposite. If the branch is yours alone, you can also reset it and run `git push --force-with-lease`. On a shared branch, that takes commits away from other people.

## Undo git add

```sh
git restore --staged file.txt
```

The file leaves the next commit, and your changes in it stay. With `.` instead of the name, all files do. Leave out `--staged` and the command does something else: it overwrites the file and your changes are lost.

## Undo a merge

Still in the middle, with conflicts everywhere:

```sh
git merge --abort
```

Finished, but not pushed:

```sh
git reset --keep ORIG_HEAD
```

You often read `HEAD~1` here. That only works if git made a merge commit. When it could simply move your branch forward, a "fast-forward", there is none. In my test with two merged commits, `HEAD~1` took back only one of them and `ORIG_HEAD` both.

`ORIG_HEAD` is where you were before the last merge, rebase or reset. Even a plain `git reset` overwrites it, so use it right away. After that, look into the [reflog](#get-a-lost-commit-back).

Already pushed:

```sh
git show -s
git revert -m 1 HEAD
```

The first command has to show a line that starts with `Merge:`. Without that line it was a fast-forward, and `revert` then takes back only the last commit, without a warning.

One surprise comes later. Merge the same branch again, and only its new commits arrive. The reverted ones stay out, because git considers them merged. To bring them back, revert the revert.

## Undo a rebase

Right after it, the same command helps:

```sh
git reset --keep ORIG_HEAD
```

In the middle of a rebase, use `git rebase --abort`.

## Get a lost commit back

Git writes down every position your branch had:

```sh
git reflog
```

```txt
632cac6 HEAD@{0}: reset: moving to HEAD~1
0fad4e8 HEAD@{1}: commit: two
```

The line with your commit has a number. Go back to it, with quotes, because some shells read the brackets as something else:

```sh
git reset --keep 'HEAD@{1}'
```

By default, git keeps commits that are no longer on any branch for 30 days. This helps only with commits. An edit you never committed or stashed isn't in there.

Working with several agents or branches at once? A [git worktree](/blog/what-is-a-git-worktree) gives each its own folder, and a reset in one doesn't touch the files in the others.

Sources: git's pages on [reset](https://git-scm.com/docs/git-reset), [revert](https://git-scm.com/docs/git-revert), [restore](https://git-scm.com/docs/git-restore) and [reflog](https://git-scm.com/docs/git-reflog), read on 29 December 2026.

## FAQ

<Faq />

## Related

- [git checkout a tag, push it or delete it](/blog/git-checkout-tag)
- [git revert for older commits, merges and single files](/blog/git-revert-commit)
- [Squash git commits into one](/blog/git-squash-commits)
- [git worktree add](/blog/git-worktree-add): work on two branches at once
- [git worktree remove and prune](/blog/git-worktree-remove)
- [Worktree vs clone vs branch](/blog/git-worktree-vs-clone)
- [Claude Code worktrees](/claude-code-worktree): one branch per agent
