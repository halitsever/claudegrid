/** git commands that bring a file or folder over from another branch or commit, by what should happen to it. */
export type Goal = "file" | "unstaged" | "folder" | "copy" | "part" | "look";
export interface Answer { code: string; notes: string[]; warn?: string; error?: string }

export const GOALS: [Goal, string][] = [
  ["file", "Take the file, ready to commit"],
  ["unstaged", "Take the file, but don't stage it"],
  ["folder", "Make a folder the same as there"],
  ["copy", "Save it under another name"],
  ["part", "Take only some of its changes"],
  ["look", "Only see what is different"],
];

const quote = (s: string) => (/^[\w./@+-]+$/.test(s) && !s.startsWith("-") ? s : `'${s.replace(/'/g, "'\\''")}'`);
const OVERWRITES = "Changes in it that you haven't committed are overwritten without a question.";

/** src/app.js -> src/app.other.js, and Makefile -> Makefile.other */
function otherName(path: string): string {
  const slash = path.lastIndexOf("/") + 1;
  const dot = path.lastIndexOf(".");
  return dot > slash ? `${path.slice(0, dot)}.other${path.slice(dot)}` : `${path}.other`;
}

export function takeFile(goal: Goal, source: string, path: string): Answer {
  const from = source.trim();
  const file = path.trim().replace(/^\.\//, "").replace(/(.)\/+$/, "$1");
  const none = { code: "", notes: [] };
  if (!from) return { ...none, error: "Enter a branch, a tag or a commit. git branch -a lists the branches." };
  if (!/^[A-Za-z0-9_][\w./~^@{}#+-]*$/.test(from) || from.includes("..")) return { ...none, error: "That is no name of a branch or commit. It looks like main, origin/main or a1b2c3d." };
  if (!file) return { ...none, error: "Enter the path of the file or folder." };
  const s = quote(from);
  const f = quote(file);
  const fetch = from.startsWith("origin/") ? "git fetch origin\n" : "";
  switch (goal) {
    case "file":
      return { code: `${fetch}git checkout ${s} -- ${f}`, notes: ["You stay on your branch. The file is staged, so git commit is all that is left."], warn: OVERWRITES };
    case "unstaged":
      return { code: `${fetch}git restore --source=${s} -- ${f}`, notes: ["The file changes on your disk only. Look at it with git diff, then git add it."], warn: OVERWRITES };
    case "folder":
      return { code: `${fetch}git restore --source=${s} --staged --worktree -- ${f}`, notes: ["Files that were deleted there are deleted here too. git checkout would leave them."], warn: "Every uncommitted change in this folder is overwritten without a question." };
    case "copy":
      return { code: `${fetch}git show ${quote(`${from}:${file}`)} > ${quote(otherName(file))}`, notes: ["Your own file stays as it is. Run it in the top folder of the repository."] };
    case "part":
      return { code: `${fetch}git checkout -p ${s} -- ${f}`, notes: ["Git shows one change at a time. y takes it, n skips it, q stops."] };
    default:
      return { code: `${fetch}git diff HEAD ${s} -- ${f}`, notes: ["Lines with a plus are in the other branch, lines with a minus in yours. Nothing is changed."] };
  }
}
