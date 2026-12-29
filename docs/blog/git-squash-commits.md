---
title: "Git Squash Commits: Last N, a Whole Branch or a Merge"
titleTemplate: false
description: "Squash git commits into one without an editor. Choose the last few, a whole branch or a merge into main and copy the commands, each run in a test repository."
date: 2026-12-29
faq:
  - q: "How do I squash the last 2 commits?"
    a: "Run git reset --soft HEAD~2, then git commit with a new message. Your files don't change, and the two commits become one."
  - q: "Is there a git squash command?"
    a: "No. Squashing is done with git reset --soft, git rebase -i or git merge --squash. The result is the same: one commit instead of several."
  - q: "What is the difference between squash and fixup?"
    a: "Both put a commit into the one above it. squash keeps both messages for you to edit, fixup throws away the message of the smaller one."
  - q: "Can I squash commits that are already pushed?"
    a: "Yes, on a branch that only you use. Squash, then run git push --force-with-lease. On a shared branch, leave them as they are."
  - q: "How do I undo a squash?"
    a: "The old commits are still there. Run git reflog, find the line from before the reset or rebase, and go back to it with git reset --keep and its number."
---

# How to squash git commits into one

<p class="post-meta">Halit Sever · 29 December 2026</p>

This turns your last three commits into one. No file changes:

```sh
git reset --soft HEAD~3
git commit -m "What these commits do"
```

Pick your case to get the commands with your own numbers and names:

<GitSquash />

I ran every variant with git 2.50 in a test repository and compared the files before and after.

## The mistake that undoes other people's work

For a whole branch, you often read this:

```sh
git reset --soft main
```

It works as long as `main` stands still. In my test, `main` got one new commit with a file called `hotfix` in the meantime. After the reset and a new commit, the branch looked like this:

```txt
A  f1
A  f2
A  f3
D  hotfix
```

`D` means deleted. The new commit adds my three files and throws out the hotfix, because my branch had never seen it. Git gave no warning. Go back to the point where your branch began instead, and only your own work is in the commit:

```sh
git reset --soft "$(git merge-base main HEAD)"
```

## With an editor: git rebase -i

This way is worth it if you want to squash some commits and leave others alone:

```sh
git rebase -i HEAD~3
```

An editor opens with the oldest commit on top. Leave `pick` in the first line and change it in the others:

```txt
pick   a1b2c3d Add login form
squash d4e5f6a Fix typo
fixup  f7a8b9c Fix typo again
```

`squash` keeps the message for you to edit, `fixup` drops it. Save and close. For `squash`, a second editor opens for the message.

| Message | What to do |
| --- | --- |
| `cannot 'squash' without a previous commit` | The first line has to stay `pick` |
| `You have unstaged changes` | Commit or `git stash` them first |
| A conflict | Fix it, `git add`, `git rebase --continue` |
| You want out | `git rebase --abort` |

## Squash while merging

```sh
git switch main
git merge --squash my-feature
git commit -m "Add login"
```

"Squash and merge" on GitHub gives you the same single commit on `main`. Two things surprise people afterwards:

- **The branch can't be deleted.** `git branch -d` says it is "not fully merged". Git compares commits, and yours have a different number now. Check that the work is in `main`, then use `-D`.
- **Merging the branch a second time ends in conflicts.** I changed a line I had already squashed and merged again: conflict. Start a new branch from `main` after each squash merge. If you have to go on with the old one, run `git merge main` in it right after the squash. With that, the second round went through.

## Leave these commits alone

Squash your own branch before others see it. On a shared branch, everybody who has the old commits gets into trouble when you replace them. If a commit there is wrong, [take it back with revert](/blog/git-undo-last-commit#undo-a-commit-that-is-pushed).

## Undo a squash

The old commits don't disappear at once. Look for the line from before the reset:

```sh
git reflog
```

```txt
1df9ef0 HEAD@{0}: commit: all
bdd3202 HEAD@{1}: reset: moving to HEAD~3
c2df95e HEAD@{2}: commit: f3
```

Here it is number 2:

```sh
git reset --keep 'HEAD@{2}'
```

Sources: git's pages on [rebase](https://git-scm.com/docs/git-rebase), [merge](https://git-scm.com/docs/git-merge) and [merge-base](https://git-scm.com/docs/git-merge-base), read on 29 December 2026.

## FAQ

<Faq />

## Related

- [Undo a git commit, merge or rebase](/blog/git-undo-last-commit)
- [git worktree add](/blog/git-worktree-add): work on two branches at once
- [Worktree vs clone vs branch](/blog/git-worktree-vs-clone)
- [Claude Code worktrees](/claude-code-worktree): one branch per agent
