---
title: "claudegrid Blog: tmux, Git Worktrees and Terminal Grids"
titleTemplate: false
description: "Guides on tmux keys, sessions, panes and config, git worktrees and terminal grids, written from claudegrid's code and the tmux and git documentation."
---

# claudegrid blog

Notes on the tools under [claudegrid](/): tmux, git worktrees and the terminals it drives. New to tmux? The [tmux cheat sheet](./tmux-cheat-sheet) has every default key on one page. Each post is written from claudegrid's source and the official tmux, git, kitty and iTerm2 documentation. For running several Claude Code agents on separate branches, start with [Claude Code worktrees](/claude-code-worktree).

<ul class="post-list">
  <li>
    <a href="./claude-code-agent-teams">Claude Code agent teams: setup, tmux panes and a builder</a>
    <p>Turn teams on, give each teammate a pane, and keep two agents out of the same file.</p>
  </li>
  <li>
    <a href="./caffeinate-mac">caffeinate: keep a Mac awake from the terminal</a>
    <p>For a command, a set time or a running program, and why -t 2h lasts two seconds.</p>
  </li>
  <li>
    <a href="./xattr-mac">xattr: read and remove file attributes on a Mac</a>
    <p>Get the command for a file or app, and see what each attribute means.</p>
  </li>
  <li>
    <a href="./tmux-detach">tmux detach: leave a session running and come back</a>
    <p>The keys for one tmux or for tmux inside tmux, detaching from outside, and attaching again.</p>
  </li>
  <li>
    <a href="./tmux-split-panes">tmux split panes: vertical, horizontal and grids</a>
    <p>The split keys, split-window sizes in percent, layouts and an exact grid.</p>
  </li>
  <li>
    <a href="./git-undo-last-commit">Undo the last git commit, add, merge or rebase</a>
    <p>Pick what went wrong and get the command that doesn't delete your work.</p>
  </li>
  <li>
    <a href="./git-delete-branch">Delete a git branch: local, remote or both</a>
    <p>Why git refuses, how to clean up branches that are gone on GitHub, and how to get one back.</p>
  </li>
  <li>
    <a href="./git-checkout-file-from-another-branch">git checkout: one file from another branch</a>
    <p>One file, a folder or only some changes, without leaving your branch, and what gets overwritten.</p>
  </li>
  <li>
    <a href="./git-checkout-tag">git checkout a tag, push it, move it or delete it</a>
    <p>What a detached HEAD means, why a deleted tag comes back, and how to find the newest version.</p>
  </li>
  <li>
    <a href="./git-revert-commit">git revert: take back a commit, and only that one</a>
    <p>One commit, several, a merge or one file, and why revert is not "go back to".</p>
  </li>
  <li>
    <a href="./git-squash-commits">How to squash git commits into one</a>
    <p>The last few, a whole branch or a merge, and the reset that deletes other people's work.</p>
  </li>
  <li>
    <a href="./git-worktree-add">git worktree add: get the command, or paste the error</a>
    <p>A builder for new, existing and remote branches, and a fix for each error message.</p>
  </li>
  <li>
    <a href="./what-is-a-git-worktree">What is a git worktree?</a>
    <p>Main and linked worktrees, what they share, and why they suit coding agents.</p>
  </li>
  <li>
    <a href="./git-worktree-remove">git worktree remove, prune and cleanup</a>
    <p>Dirty and locked worktrees, prune for deleted folders, and the branch left behind.</p>
  </li>
  <li>
    <a href="./xterm-kitty-unknown-terminal-type">Fix "'xterm-kitty': unknown terminal type" over SSH</a>
    <p>Why kitty's TERM breaks programs on servers, and four ways to fix it.</p>
  </li>
  <li>
    <a href="./git-worktree-vs-clone">Git worktree vs multiple clones vs branches</a>
    <p>Disk use, shared state, and when a second clone is still the better choice.</p>
  </li>
  <li>
    <a href="./xterm-ghostty-unknown-terminal-type">Fix "'xterm-ghostty': unknown terminal type"</a>
    <p>Pick where you see it and get the command, for SSH, sudo and servers you can't change.</p>
  </li>
  <li>
    <a href="./ghostty-vs-iterm2">Ghostty vs iTerm2: differences, keys and a theme converter</a>
    <p>What only one of them has, the keys both share, and your iTerm2 colors in Ghostty.</p>
  </li>
  <li>
    <a href="./iterm2-split-pane">iTerm2 split panes and opening them from a script</a>
    <p>Shortcuts, same-directory panes, broadcast input and AppleScript layouts.</p>
  </li>
  <li>
    <a href="./tmux-cheat-sheet">tmux cheat sheet: keys and commands for tmux 3.8</a>
    <p>Every default key, and a tmux in the page to practise them in.</p>
  </li>
  <li>
    <a href="./tmux-scroll-up">tmux scroll up: copy mode, mouse and history</a>
    <p>Try it in the page: PageUp, the mouse wheel, searching back and a bigger history limit.</p>
  </li>
  <li>
    <a href="./tmux-kill-session">tmux kill session: pick sessions, copy the command</a>
    <p>kill-session, kill-server, windows and panes, and what happens to programs.</p>
  </li>
  <li>
    <a href="./tmux-vs-screen">tmux vs screen: which to use, and every key in both</a>
    <p>Prefix keys, splits, sessions, scripting and serial ports, from both manuals.</p>
  </li>
  <li>
    <a href="./tmux-config">Reload the tmux config, and where the file lives</a>
    <p>Where tmux.conf lives, a tested starting config and source-file.</p>
  </li>
  <li>
    <a href="./tmux-rename-window">tmux rename session, window or pane</a>
    <p>Ctrl-b , and Ctrl-b $, and why automatic-rename changes names back.</p>
  </li>
</ul>
