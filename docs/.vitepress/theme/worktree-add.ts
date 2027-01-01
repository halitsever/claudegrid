import { quote } from "./worktrees";

export type Kind = "new" | "local" | "remote" | "commit";
export const KINDS: [Kind, string][] = [
  ["new", "A new branch"],
  ["local", "A branch I already have"],
  ["remote", "A branch that is only on the remote"],
  ["commit", "A tag or a commit, without a branch"],
];
export interface Result { error?: string; add: string; enter: string; remove: string; notes: string[] }

/** The parts of git's branch name rules that people run into. */
export function validRef(name: string): boolean {
  return !!name && !/[\s~^:?*[\\\x00-\x1f\x7f]|\.\.|@\{|\/\/|^[-/]|[/.]$|(^|\/)\.|\.lock(\/|$)/.test(name) && name !== "@" && name !== "HEAD";
}

/** Quotes a folder, leaves a leading ~/ outside and keeps a leading dash from reading as an option. */
export function quoteFolder(folder: string): string {
  if (folder.startsWith("~/") && folder.length > 2) return `~/${quote(folder.slice(2))}`;
  return quote(folder.startsWith("-") ? `./${folder}` : folder);
}

export const defaultFolder = (ref: string) => `../${ref.replace(/^origin\//, "").replace(/\//g, "-")}`;

export function addCommand(kind: Kind, ref: string, from: string, folder: string): Result {
  ref = ref.trim();
  from = from.trim();
  const none = { add: "", enter: "", remove: "", notes: [] };
  if (kind === "remote") ref = ref.replace(/^(remotes\/)?origin\//, "");
  if (!ref) return { ...none, error: kind === "commit" ? "Type a tag or a commit, for example v1.4.0." : "Type a branch name, for example fix-login." };
  if (kind === "commit" ? /^-|[\s'"`$;&|<>\\]/.test(ref) : !validRef(ref)) return { ...none, error: `Git does not accept "${ref}" as a name.` };
  if (kind === "new" && from && /^-|[\s'"`$;&|<>\\]/.test(from)) return { ...none, error: "The start is a branch, a tag or a commit, for example origin/main." };
  const path = quoteFolder(folder.trim() || defaultFolder(ref));
  const notes: string[] = [];
  let add = "";
  if (kind === "new") {
    const remote = /^([\w.-]+)\/.+/.exec(from)?.[1];
    const isRemote = remote === "origin" || remote === "upstream";
    add = `git worktree add ${isRemote ? "--no-track " : ""}-b ${quote(ref)} ${path}${from ? ` ${quote(from)}` : ""}`;
    if (isRemote) {
      add = `git fetch ${remote} && ${add}`;
      notes.push(`Without --no-track, git would set ${from} as the upstream of your new branch, and git pull would bring that in.`);
    } else if (!from) notes.push("The branch starts at the commit you are on now. Uncommitted changes stay in the old folder.");
  } else if (kind === "local") {
    add = `git worktree add ${path} ${quote(ref)}`;
    notes.push("This fails if the branch is open in another folder. Your main folder counts too.");
  } else if (kind === "remote") {
    add = `git fetch origin && git worktree add --track -b ${quote(ref)} ${path} ${quote(`origin/${ref}`)}`;
    notes.push("The new local branch follows the remote one, so git pull and git push work right away.");
  } else {
    add = `git worktree add --detach ${path} ${quote(ref)}`;
    notes.push("Commits you make here belong to no branch. To keep them, run git switch -c with a new name.");
  }
  return { add, enter: `cd ${path}`, remove: `git worktree remove ${path}`, notes };
}

export interface Fix { title: string; why: string; code: string }

const ERRORS: [RegExp, (m: RegExpExecArray) => Fix][] = [
  [/'(.+?)' is already (?:used by worktree|checked out) at '(.+?)'/, (m) => ({
    title: `${m[1]} is open in another folder`,
    why: `Git lets a branch be checked out in one folder only. This one is open in ${m[2]}. Work there, or make a new branch that starts from it. If that folder is gone, run git worktree prune first.`,
    code: `cd ${quoteFolder(m[2])}\n\n# or a new branch from it\ngit worktree add -b ${quote(`${m[1]}-2`)} ${quoteFolder(defaultFolder(`${m[1]}-2`))} ${quote(m[1])}`,
  })],
  [/'(.+?)' is a missing but (already registered|locked) worktree/, (m) => ({
    title: "The folder was deleted by hand",
    why: `${m[1]} is gone, but git still has a record of it.${m[2] === "locked" ? " The record is locked, so it has to be unlocked first." : ""} Clear the record, then run your command again.`,
    code: `${m[2] === "locked" ? `git worktree unlock ${quoteFolder(m[1])}\n` : ""}git worktree prune`,
  })],
  [/a branch named '(.+?)' already exists/, (m) => ({
    title: "The branch is already there",
    why: "-b only makes new branches. Leave it out to open the branch you have.",
    code: `git worktree add ${quoteFolder(defaultFolder(m[1]))} ${quote(m[1])}`,
  })],
  [/cannot lock ref 'refs\/heads\/(.+?)'.*'refs\/heads\/(.+?)' exists/s, (m) => ({
    title: `${m[1]} can't exist next to ${m[2]}`,
    why: `Git stores branches like files in folders, so ${m[2]} can't be a branch and a folder at once. Pick another name.`,
    code: `git worktree add -b ${quote(m[1].replace(/\//g, "-"))} ${quoteFolder(defaultFolder(m[1]))}`,
  })],
  [/invalid reference: (\S+)/, (m) => ({
    title: `Git doesn't know ${m[1]}`,
    why: "No local branch has this name, and not exactly one remote has it. Fetch and look for it. If it is on two remotes, name the one you want. If it should be new, use -b.",
    code: `git fetch --all\ngit branch -a --list ${quote(`*${m[1]}*`)}\n\n# new branch\ngit worktree add -b ${quote(m[1])} ${quoteFolder(defaultFolder(m[1]))}`,
  })],
  [/'(.+?)' is not a valid branch name/, (m) => ({
    title: "The name breaks git's rules",
    why: "Spaces, two dots in a row, ~ ^ : ? * [ and a slash at the end are not allowed in a branch name.",
    code: `git worktree add -b ${quote(m[1].replace(/[^\w/-]+/g, "-").replace(/^[-/]+|[-/]+$/g, "") || "new-branch")} ../new-folder`,
  })],
  [/'(.+?)' already exists/, (m) => ({
    title: "The folder is not empty",
    why: `Git only writes to a new or an empty folder. Look at what is in ${m[1]}, or choose another path.`,
    code: `ls -A ${quoteFolder(m[1])}\ngit worktree list`,
  })],
  [/not a git repository/, () => ({
    title: "You are outside the repository",
    why: "Run the command in your project folder, or name it with -C.",
    code: "git -C ~/code/app worktree add ../app-fix",
  })],
];

export function explainError(text: string): Fix | null {
  for (const [pattern, fix] of ERRORS) {
    const m = pattern.exec(text);
    if (m) return fix(m);
  }
  return null;
}
