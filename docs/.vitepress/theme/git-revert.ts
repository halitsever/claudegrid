/** git commands that take back a commit without rewriting history, by what should disappear. */
export type Goal = "one" | "since" | "state" | "merge" | "file" | "look";
export interface Answer { code: string; notes: string[]; warn?: string; error?: string }

export const GOALS: [Goal, string, string][] = [
  ["one", "Only what this commit changed", "The commit to take back"],
  ["since", "This commit and all newer ones", "The oldest commit to take back"],
  ["state", "Everything after this commit", "The commit you want to go back to"],
  ["merge", "A merge", "The merge commit"],
  ["file", "What this commit changed in one file", "The commit"],
  ["look", "Nothing, I only want to look at it", "The commit to look at"],
];

const quote = (s: string) => (/^[\w./@+-]+$/.test(s) && !s.startsWith("-") ? s : `'${s.replace(/'/g, "'\\''")}'`);

export function revert(goal: Goal, commit: string, file = ""): Answer {
  const id = commit.trim();
  const none = { code: "", notes: [] };
  if (!id) return { ...none, error: "Enter a commit. git log --oneline lists them." };
  if (!/^[A-Za-z0-9][\w./~^@{}-]*$/.test(id) || id.includes("..")) return { ...none, error: "That is no name of a commit. It looks like a1b2c3d or HEAD~2." };
  const c = /[{}^~]/.test(id) && !/^[\w./-]+~\d*$/.test(id) ? `'${id}'` : id;
  const before = c.startsWith("'") ? `'${id}~1'` : `${c}~1`;
  switch (goal) {
    case "one":
      return { code: `git revert --no-edit ${c}\ngit push`, notes: ["Git adds one new commit that does the opposite. Everything you committed later stays."] };
    case "since":
      return { code: `git revert --no-commit ${before.startsWith("'") ? `'${id}~1..HEAD'` : `${before}..HEAD`}\ngit commit -m "Revert everything since ${id.replace(/["$`\\]/g, "")}"\ngit push`, notes: ["All of them go in one new commit. Without --no-commit, you get one for each.", "If there is a merge among them, git stops. Choose \"Everything after this commit\" then, with the commit before."] };
    case "state":
      return { code: `git restore --source=${c} --staged --worktree :/\ngit commit -m "Go back to ${id.replace(/["$`\\]/g, "")}"\ngit push`, notes: ["All files are as they were in that commit, and the newer commits stay in the history. It works with merges too."], warn: "Changes you haven't committed are overwritten without a question. git status has to say \"working tree clean\" first." };
    case "merge":
      return { code: `git show -s ${c}\ngit revert --no-edit -m 1 ${c}\ngit push`, notes: ["The first command has to show a line that starts with Merge. Its first number is the branch that stays, and that is what the 1 means."], warn: "Merge the same branch again later, and these changes stay out. To get them back, revert this revert." };
    case "file":
      if (!file.trim()) return { ...none, error: "Enter the path of the file." };
      return { code: `git show ${c} -- ${quote(file.trim())} | git apply -R\ngit diff`, notes: ["Run it in the top folder of the repository. Later changes to other lines of the file stay.", "Nothing is committed yet, so you can look at it first."] };
    default:
      return { code: `git switch --detach ${c}\ngit switch -`, notes: ["The first command shows you the old files, the second brings you back. Nothing is lost or changed."] };
  }
}
