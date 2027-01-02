---
title: "Git Checkout Tag: Switch To, Push, List and Delete Tags"
titleTemplate: false
description: "Check out a git tag, start a branch from it, or create, push, move and delete tags. Pick what you want and copy the command. Every one was run in a test."
date: 2026-12-29
faq:
  - q: "How do I check out a tag in git?"
    a: "Run git checkout v1.2.0. If git says the pathspec did not match, get the tags first with git fetch --tags."
  - q: "How do I check out a tag as a branch?"
    a: "Run git switch -c fix-1.2 v1.2.0. This makes the branch fix-1.2 at the commit of the tag. Don't give the branch the same name as the tag."
  - q: "Does git push send tags?"
    a: "No. Send one with git push origin v1.2.0. git push --follow-tags sends your commits and the annotated tags on them."
  - q: "How do I see the newest tag?"
    a: "git tag --sort=-v:refname lists the newest version first. Without it, git sorts by letters, and v1.10.0 comes before v1.2.0."
  - q: "How do I go back after checking out a tag?"
    a: "git switch - takes you to the branch you came from."
---

# git checkout a tag, push it, move it or delete it

<p class="post-meta">Halit Sever · 29 December 2026</p>

To look at the code of a version:

```sh
git checkout v1.2.0
```

To change something in it, make a branch there:

```sh
git switch -c fix-1.2 v1.2.0
```

For everything else, pick it here:

<GitTag />

I ran every command on this page in test repositories with git 2.50.

## "You are in 'detached HEAD' state"

Nothing is broken. A tag is a fixed point, so git puts you on the commit and on no branch. You can look around, build and run the code.

Commits are the risk. They belong to no branch, and when you leave, git warns you once:

```txt
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  deadbfc lost
```

Copy that number and run `git branch rescue deadbfc`. Your work is then on a branch called `rescue`.

`git switch v1.2.0` refuses, by the way. It wants a branch, and for a tag you have to say `git switch --detach v1.2.0`.

## "pathspec did not match any file(s) known to git"

Your copy doesn't have the tag. Get all of them:

```sh
git fetch --tags
```

This is common after `git clone --depth 1`, which only brings the newest commit. There, one tag is enough:

```sh
git fetch --depth 1 origin tag v1.2.0
git checkout v1.2.0
```

Do you only need that version? Then clone it directly: `git clone --depth 1 --branch v1.2.0` and the address. `--branch` takes tags too.

## Push a tag

| Command | What it sends |
| --- | --- |
| `git push` | No tags |
| `git push origin v1.2.0` | This tag |
| `git push --follow-tags` | Commits, and annotated tags on them |
| `git push --tags` | All tags you have |

`--follow-tags` skips tags made without `-a` or `-m`. In our test, only `v2.0.0` arrived, which had a message. Three plain tags stayed behind, without a word about it.

Be careful with `--tags`. It also sends old ones, see [below](#delete).

## List tags in the right order

`git tag` sorts by letters:

```txt
v1.1.0
v1.10.0
v1.2.0
```

`git tag --sort=-v:refname` understands versions and shows the newest first. **But it puts `v2.1.0-rc1` above `v2.1.0`**, as if the test version were newer. Scripts that take the first line then install a release candidate. This puts them in order:

```sh
git -c versionsort.suffix=- tag --sort=-v:refname
```

`git describe --tags --abbrev=0` is something else: it gives the last tag before the commit you are on.

## Delete a tag, and why it comes back {#delete}

```sh
git push origin --delete v1.2.0
git tag -d v1.2.0
```

The first line deletes it on the server, the second on your computer. Everyone else still has it, and `git fetch --prune` doesn't change that.

In our test, a second person ran `git push --tags` afterwards. The deleted tag was back on the server. So tell the others to delete it too, with `git tag -d v1.2.0`.

There is also `git fetch --prune --prune-tags`. It deletes every tag that isn't on the server, **including your own that you haven't pushed yet**.

## Move a tag

A second `git tag v1.2.0` ends with `tag 'v1.2.0' already exists`. You need `-f`, and then a push with force:

```sh
git tag -f -a v1.2.0 -m v1.2.0 a1b2c3d
git push --force origin v1.2.0
```

Others don't get the change. Their next `git fetch --tags` says `would clobber existing tag` and keeps the old one. They need `git fetch --tags --force`.

So two people can have the same version number with different code. If the tag is already in use, a new number is better.

## A branch with the same name

`git checkout -b v1.2.0 v1.2.0` works, and the trouble comes later:

```txt
error: src refspec v1.2.0 matches more than one
```

Rename the branch while you are on it, with `git branch -m fix-1.2`. If you only want the tag, `git checkout tags/v1.2.0` always means the tag.

Sources: git's pages on [tag](https://git-scm.com/docs/git-tag), [push](https://git-scm.com/docs/git-push) and [fetch](https://git-scm.com/docs/git-fetch), read on 29 December 2026.

## FAQ

<Faq />

## Related

- [git checkout: one file from another branch](/blog/git-checkout-file-from-another-branch)
- [Delete a git branch, here and on the server](/blog/git-delete-branch)
- [git revert: take back a commit](/blog/git-revert-commit)
- [git worktree add](/blog/git-worktree-add): open a tag in its own folder, next to your work
- [Undo the last commit](/blog/git-undo-last-commit)
