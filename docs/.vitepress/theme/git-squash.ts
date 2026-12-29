/** The git commands that turn several commits into one, by situation. */
export type Goal = "last" | "branch" | "merge" | "fixup" | "all";
export interface Step { label: string; code: string }

export const GOALS: [Goal, string][] = [
  ["last", "My last few commits"],
  ["branch", "All commits of my branch"],
  ["merge", "Merge a branch as one commit"],
  ["fixup", "Add a small fix to an older commit"],
  ["all", "The whole history, into one first commit"],
];

/** A plain branch name stays bare, anything else is dropped so that the command can't break. */
export const branch = (name: string, fallback: string) => (/^[\w][\w./-]*$/.test(name.trim()) ? name.trim() : fallback);

export function squash(goal: Goal, o: { count: number; main: string; feature: string; pushed: boolean; keep: boolean }): { steps: Step[]; notes: string[] } {
  const n = Math.min(99, Math.max(2, Math.floor(Number(o.count)) || 2));
  const main = branch(o.main, "main"), feature = branch(o.feature, "my-feature");
  const steps: Step[] = [], notes: string[] = [];
  const commit = "git commit -m \"What these commits do\"";
  const soft = (from: string) => {
    if (o.keep) steps.push({ label: "One commit that keeps all the old messages", code: `messages=$(git log --reverse --format=%B ${from}..HEAD)\ngit reset --soft ${from}\ngit commit -m "$messages"` });
    else steps.push({ label: "Take the commits back, keep the files, commit once", code: `git reset --soft ${from}\n${commit}` });
  };
  if (goal === "last") {
    soft(`HEAD~${n}`);
    notes.push("Commit or stash other work first. Anything already staged ends up in the new commit too.");
  } else if (goal === "branch") {
    steps.push({ label: "Find where your branch began", code: `base=$(git merge-base ${main} HEAD)` });
    soft("$base");
    notes.push(`Don't write git reset --soft ${main} here. If ${main} got new commits in the meantime, your commit would undo them.`);
  } else if (goal === "merge") {
    steps.push({ label: `Bring it into ${main}`, code: `git switch ${main}\ngit merge --squash ${feature}\n${commit}` });
    steps.push({ label: "Delete the branch, you don't need it any more", code: `git branch -D ${feature}` });
    notes.push("A small -d refuses here with \"not fully merged\". That is normal, because git doesn't see the squashed commit as a merge.");
  } else if (goal === "fixup") {
    steps.push({ label: "Find the older commit", code: "git log --oneline" });
    steps.push({ label: "Put the fix into it, with its number", code: "git add .\ngit commit --fixup abc1234\ngit rebase --autosquash abc1234~1" });
    notes.push("Commit or stash everything else first, or the rebase won't start.");
  } else {
    steps.push({ label: "Everything into the first commit", code: "git reset --soft \"$(git rev-list --max-parents=0 HEAD)\"\ngit commit --amend -m \"First commit\"" });
    notes.push("The old history is gone from this branch. Make a copy of the folder first.");
  }
  if (goal !== "merge" && o.pushed) {
    steps.push({ label: "Replace the pushed commits", code: "git push --force-with-lease" });
    notes.push("Only on a branch nobody else works on.");
  }
  return { steps, notes };
}
