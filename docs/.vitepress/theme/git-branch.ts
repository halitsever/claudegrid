/** git commands that delete a branch, by where it is and whether its work is merged. */
export type Where = "local" | "remote" | "both" | "gone" | "back";
export interface Answer { code: string; notes: string[]; warn?: string; error?: string }

export const WHERES: [Where, string][] = [
  ["local", "The branch on my computer"],
  ["remote", "The branch on GitHub or another server"],
  ["both", "Both"],
  ["gone", "All my branches that are gone on the server"],
  ["back", "Nothing, I want a deleted branch back"],
];

export const quote = (s: string) => (/^[\w./@+-]+$/.test(s) ? s : `'${s.replace(/'/g, "'\\''")}'`);
/** The rules of git check-ref-format that people run into. */
export const valid = (s: string) => !!s && !/[\s~^:?*[\\]|\.\.|@\{|\/\/|^[-/]|[/.]$|\.lock$/.test(s);

export function remove(where: Where, branch: string, force = false): Answer {
  const none = { code: "", notes: [] };
  if (where === "gone") {
    return {
      code: "git fetch --prune\ngit for-each-ref --format='%(refname:short) %(upstream:track)' refs/heads | awk '$2 == \"[gone]\" { print $1 }'",
      notes: ["The list shows branches that had a partner on the server and lost it. Delete them with git branch -D and the names.", "On Windows, run this in Git Bash."],
      warn: "A branch on the list can still have commits you never pushed. Look with git log main..name first.",
    };
  }
  let name = branch.trim();
  if (!name) return { ...none, error: "Enter the name of the branch. git branch lists them." };
  const notes: string[] = [];
  const remote = /^(?:remotes\/)?origin\/(.+)$/.exec(name);
  if (remote) { name = remote[1]; notes.push("Without origin/ in front. That part names the server, not the branch."); }
  if (!valid(name)) return { ...none, error: "Git allows no branch with this name. Check for spaces and characters such as : ? * ~ ^." };
  const b = quote(name);
  if (where === "back") return { code: `git reflog\ngit branch ${b} a1b2c3d`, notes: [...notes, "Put the number of the last commit of the branch in the place of a1b2c3d. Git also printed it when it deleted the branch: \"Deleted branch … (was a1b2c3d)\"."] };
  const base = name === "main" ? "another-branch" : "main";
  const local = `git switch ${base}\ngit branch ${force ? "-D" : "-d"} ${b}`;
  const far = `git push origin --delete ${b}`;
  if (where === "both" && !force) notes.push(`This deletes both only if ${base} has all commits of the branch. If nothing happens, it doesn't, for example after a squash merge.`);
  else if (where !== "remote" && !force) notes.push(`-d stops if ${base} doesn't have all commits of the branch, unless they are pushed. After a squash merge it stops too.`);
  if (where !== "remote" && name !== "main") notes.push("Is your main branch called master? Then write that.");
  if (where !== "local") notes.push("Others keep their copy until they run git fetch --prune.");
  return {
    code: where === "local" ? local : where === "remote" ? far : force ? `${local}\n${far}`
      : `git switch ${base}\ngit merge-base --is-ancestor ${b} ${base} && git branch -d ${b} && ${far}`,
    notes: notes.filter(Boolean),
    warn: where === "remote" ? undefined
      : force ? "-D asks nothing. Commits that are on no other branch are only in the reflog afterwards."
      : undefined,
  };
}
