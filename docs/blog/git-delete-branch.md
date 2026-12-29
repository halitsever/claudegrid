---
title: "Git Delete Branch: Local, Remote or Both"
titleTemplate: false
description: "Delete a git branch on your computer, on GitHub or both. With commands for branches that are gone on the server, and a way to get a deleted one back."
date: 2026-12-29
faq:
  - q: "How do I delete a local branch in git?"
    a: "Switch to another branch, then run git branch -d and the name. If git says the branch is not fully merged and you don't need its commits, use -D."
  - q: "How do I delete a remote branch?"
    a: "Run git push origin --delete and the name, without origin/ in front."
  - q: "What is the difference between -d and -D?"
    a: "-d refuses if the branch has commits that are neither merged nor pushed. -D deletes in any case."
  - q: "Why do I still see a branch that was deleted on GitHub?"
    a: "Your git keeps its own list of the server's branches. git fetch --prune brings it up to date. Your local branch with the same name stays."
  - q: "Can I get a deleted branch back?"
    a: "Yes, for some weeks. Find its last commit with git reflog, then run git branch, the name and the number of the commit."
---

# Delete a git branch: local, remote or both

<p class="post-meta">Halit Sever · 29 December 2026</p>

These are two separate things. The first command deletes your copy, the second the one on GitHub:

```sh
git branch -d my-feature
git push origin --delete my-feature
```

Neither of them touches the other copy, and the second doesn't check whether the work is merged. Enter your branch and get the commands for your case:

<GitBranchDelete />

I ran each of these in test repositories with git 2.50.

## "The branch is not fully merged"

Git found commits in the branch that your current branch doesn't have. There are three common reasons:

- **The work really isn't merged.** Look at it with `git log main..my-feature`.
- **It was a squash merge.** The changes are in `main`, but as a new commit. Git doesn't recognize them, so `-d` refuses even though nothing would be lost. Use `-D`.
- **You are on the wrong branch.** `-d` compares with the branch you are on. If the work went into `dev`, switch to `dev` first.

**`-d` isn't always that careful.** If you pushed the branch, it is enough for git that the server has the commits. In our test, it deleted an unmerged branch and only printed a warning. Delete the branch on GitHub as well, and the commits are on no branch any more.

## "Cannot delete branch … used by worktree"

The branch is checked out somewhere. The end of the message says where:

- **In the folder you are in:** run `git switch main` first.
- **In another folder:** it is a [git worktree](/blog/what-is-a-git-worktree). `-D` doesn't help here. Remove the worktree, then the branch:

```sh
git worktree remove ../my-feature
git branch -d my-feature
```

Older versions of git say `checked out at` instead.

## The branch is deleted, but still in the list

| You see | It is |
| --- | --- |
| `my-feature` | Your own branch |
| `remotes/origin/my-feature` | A note about the server |

Someone deleted it on GitHub, and your git doesn't know yet:

```sh
git fetch --prune
```

A plain `git fetch` leaves the old notes in the list. To always clean up, set this once:

```sh
git config --global fetch.prune true
```

`git branch -dr origin/my-feature` looks like it deletes the branch on the server. It only removes the note. After the next `git fetch`, the branch was back in our test.

## Delete old branches in one go

This lists everything that is merged into `main`, without the main branches themselves:

```sh
git branch --merged main --format='%(refname:short)' | grep -vxE 'main|master|dev|develop'
```

Read the list. If it is right, add `| xargs git branch -d` to the end.

Branches that were squash merged are missing here. For those, choose "All my branches that are gone on the server" in the box above.

## Two errors from the server

| Message | Reason |
| --- | --- |
| `remote ref does not exist` | It is already deleted, or the name is misspelled. Capital letters count |
| `deleting the current branch is denied` | It is the main branch of the repository. Choose another one in the settings first |

## Get a deleted branch back

Git prints a number when it deletes a branch:

```txt
Deleted branch my-feature (was 7f2724f).
```

That is all you need:

```sh
git branch my-feature 7f2724f
```

If the window is closed, `git reflog` shows the last commits you were on. If the pull request is on GitHub, its page has a button to [restore the branch](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/deleting-and-restoring-branches-in-a-pull-request).

GitHub can also [delete branches by itself](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches) after a pull request is merged. Your local copies stay, so run the cleanup from time to time.

Sources: git's pages on [branch](https://git-scm.com/docs/git-branch), [push](https://git-scm.com/docs/git-push) and [fetch](https://git-scm.com/docs/git-fetch), read on 29 December 2026.

## FAQ

<Faq />

## Related

- [git checkout a tag, push it or delete it](/blog/git-checkout-tag)
- [git worktree remove and prune](/blog/git-worktree-remove)
- [git revert: take back a commit](/blog/git-revert-commit)
- [Undo the last git commit, add, merge or rebase](/blog/git-undo-last-commit)
- [Claude Code worktrees](/claude-code-worktree): one branch per agent
