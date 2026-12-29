/** The git command that takes back one step, by what happened and whether it is pushed. */
export type What = "commit" | "commits" | "message" | "add" | "changes" | "merge" | "conflict" | "rebase" | "reset" | "pop";
export interface Undo { code: string; note: string; warn?: string }

export const WHATS: [What, string, boolean][] = [
  ["commit", "My last commit", true],
  ["commits", "Several commits", true],
  ["message", "Only the commit message or a forgotten file", true],
  ["add", "git add", false],
  ["changes", "Changes I haven't committed", false],
  ["merge", "A finished merge", true],
  ["conflict", "A merge or rebase that is stuck in conflicts", false],
  ["rebase", "A finished rebase", false],
  ["reset", "git reset", false],
  ["pop", "git stash pop", false],
];
/** Things where "keep my work" is a real choice. */
export const KEEPS: What[] = ["commit", "commits"];

export function undo(what: What, pushed: boolean, keep: boolean, count = 2): Undo[] {
  const n = Math.min(99, Math.max(2, Math.floor(Number(count)) || 2));
  if (what === "commit" || what === "commits") {
    const back = what === "commit" ? "HEAD~1" : `HEAD~${n}`;
    if (pushed) return [{ code: what === "commit" ? "git revert HEAD\ngit push" : `git revert HEAD~${n}..HEAD\ngit push`, note: `Git adds ${what === "commit" ? "a new commit that does" : `${n} new commits that do`} the opposite. The old ones stay in the history, so nobody else gets into trouble.` }];
    if (keep) return [{ code: `git reset --soft ${back}`, note: `${what === "commit" ? "The commit is" : `The last ${n} commits are`} gone, your work isn't. All files stay as they are and are ready to be committed again.` }];
    return [{ code: `git reset --keep ${back}`, note: `${what === "commit" ? "The commit and its" : `The last ${n} commits and their`} changes are gone. If you have uncommitted work in the same files, git stops and changes nothing.`, warn: "Many guides use --hard here. That also deletes every uncommitted change, without asking." }];
  }
  if (what === "message") return [{ code: pushed ? "git add forgotten-file\ngit commit --amend\ngit push --force-with-lease" : "git add forgotten-file\ngit commit --amend", note: "Leave out the first line if only the message is wrong.", warn: pushed ? "This replaces a commit others may already have. Do it only on a branch that is yours alone." : undefined }];
  if (what === "add") return [
    { code: "git restore --staged file.txt", note: "Takes one file back out. Your changes in it stay. Use a dot instead of the name for all files." },
    { code: "git reset", note: "Use this one if the repository has no commit yet. The first command fails there." },
  ];
  if (what === "changes") return [
    { code: "git stash -u", note: "Puts everything away, new files too. If you miss something, git stash pop brings it back." },
    { code: "git restore file.txt", note: "Sets one file back to what you last staged or committed.", warn: "Git can't bring these changes back afterwards." },
  ];
  if (what === "merge") return pushed
    ? [{ code: "git revert -m 1 HEAD\ngit push", note: "Only for a merge with its own merge commit. Run git show -s first: it has to show a line that starts with Merge. If it doesn't, revert the single commits.", warn: "Merging the same branch again later brings only its new commits. To get the old ones back, revert this revert." }]
    : [{ code: "git reset --keep ORIG_HEAD", note: "Goes back to where your branch was before the merge. Run it before any other merge, rebase or reset, because they change ORIG_HEAD." }];
  if (what === "conflict") return [{ code: "git merge --abort", note: "Everything is as before the merge." }, { code: "git rebase --abort", note: "The same, if you were in a rebase." }];
  if (what === "rebase") return [
    { code: "git reset --keep ORIG_HEAD", note: "Goes back to your branch as it was. Right after the rebase, this is enough." },
    { code: "git reflog\ngit reset --keep 'HEAD@{5}'", note: "Later on, look into the reflog. Take the number of the line right below \"rebase (start)\"." },
  ];
  if (what === "reset") return [{ code: "git reset --keep 'HEAD@{1}'", note: "Goes to where you were one step before. If you did more since then, find the right line with git reflog.", warn: "This brings back commits. Changes that were never committed and went away with --hard are lost." }];
  return [
    { code: "git stash", note: "Puts the changes away again. It also takes anything you changed since then." },
    { code: "git reset --merge", note: "If the pop ended in a conflict. The stash is still there in that case." },
  ];
}
