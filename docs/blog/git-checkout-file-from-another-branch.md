---
title: "Git Checkout a File From Another Branch, or a Folder"
titleTemplate: false
description: "Take one file or folder from another branch without switching. Fill in the branch and path, copy the command, and know what it overwrites. Each one tested."
date: 2027-01-02
faq:
  - q: "How do I checkout a single file from another branch?"
    a: "Run git checkout main -- src/app.js while you are on your own branch. You stay on your branch, and the file is staged and ready to commit."
  - q: "How do I checkout a file from a specific commit?"
    a: "Put the hash of the commit where the branch name goes: git checkout a1b2c3d -- src/app.js. Use a1b2c3d~1 to get the file as it was just before that commit."
  - q: "How do I get a file from a remote branch?"
    a: "Run git fetch origin, then git checkout origin/feature -- src/app.js. Without origin/ in front, git only knows branches you already have locally."
  - q: "Does git checkout of a file overwrite my changes?"
    a: "Yes, and it doesn't ask. Changes to that file that you haven't committed are gone. Commit or stash them first."
  - q: "How do I undo it?"
    a: "Run git restore --staged --worktree src/app.js. The file is back to your last commit. Changes you had not committed before don't come back."
---

# git checkout: one file from another branch

<p class="post-meta">Halit Sever · 2 January 2027</p>

Stay on your own branch and name the other one:

```sh
git checkout main -- src/app.js
```

The file now looks as it does on `main`, and it is staged. Commit it and you are done. For a folder, another name or only some of the changes, pick it here:

<GitCheckoutFile />

I ran every command on this page in test repositories with git 2.54.

## It overwrites without asking

If you changed the same file and haven't committed, those changes are gone. Git prints no warning. Check first:

```sh
git status --short src/app.js
```

No output means there is nothing to lose. Otherwise run `git stash` or commit.

Don't leave out the branch name either. `git checkout -- src/app.js` is a different command: it throws away your own changes to the file.

## checkout or restore?

`git restore` does the same job and came with git 2.23. They differ in two places:

| | checkout | restore |
| --- | --- | --- |
| Stages the file | Yes | Only if you ask |
| Files the other branch deleted | Stay | Deleted |

To stage with `restore`, add `--staged --worktree`. The second row only matters for folders, and it is easy to miss. I took a folder in which the other branch had deleted `old.js`. After `git checkout`, `old.js` was still there. After this command it was gone, and the folder was the same as on the other branch:

```sh
git restore --source=main --staged --worktree -- src
```

## From a remote branch

Fetch first, and write `origin/` in front:

```sh
git fetch origin
git checkout origin/feature -- src/app.js
```

In a fresh clone you only have the main branch locally. Without `origin/`, git says `fatal: invalid reference: feature`.

## From an older commit

A hash works like a branch name. `~1` means the commit before it:

```sh
git log --oneline -- src/app.js
git checkout a1b2c3d~1 -- src/app.js
```

This is also how you get a deleted file back: take the commit that deleted it, with `~1` behind it.

## When git says "did not match any file(s)"

Git didn't find that path on the other branch. Paths count from the folder you are in, so `app.js` fails in the top folder when the file is `src/app.js`. Let git list what is there:

```sh
git ls-tree -r --name-only origin/feature | grep app.js
```

`git show` is the exception. It counts from the top of the repository, unless you write `./`:

```sh
git show origin/feature:src/app.js
```

## Undo it

```sh
git restore --staged --worktree src/app.js
```

The file is back to your last commit. If the file is new to your branch, this removes it again.

## When you need more than a file

- All changes of one commit: `git cherry-pick a1b2c3d`.
- Everything on the branch: `git merge feature`.
- Both branches open side by side: [a git worktree](/blog/what-is-a-git-worktree).

## FAQ

<Faq />

Sources: git's pages on [checkout](https://git-scm.com/docs/git-checkout), [restore](https://git-scm.com/docs/git-restore) and [show](https://git-scm.com/docs/git-show).

## Related

- [Undo the last commit](/blog/git-undo-last-commit)
- [git revert: take back a commit](/blog/git-revert-commit)
- [git checkout a tag](/blog/git-checkout-tag)
