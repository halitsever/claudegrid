import { quote } from "./worktrees";

export type Base = "default" | "head" | "pr" | "branch";
export const BASES: [Base, string][] = [
  ["default", "The newest default branch, such as main"],
  ["head", "My current commit, with unpushed work"],
  ["pr", "A pull request"],
  ["branch", "A branch that already exists"],
];
export interface Step { title: string; code: string; note?: string }
export interface Start { error?: string; steps: Step[] }

const NAME = /^[A-Za-z0-9][\w.-]*(\/[A-Za-z0-9][\w.-]*)*$/;

/** The commands for one isolated Claude Code session, from the first setup to the cleanup. */
export function startCommands(base: Base, name: string, pr: string, branch: string, files: string): Start {
  name = name.trim();
  branch = branch.trim();
  const number = /(\d+)\/?$/.exec(pr.trim())?.[1];
  if (base === "pr" && !number) return { error: "Type the number of the pull request, for example 1234.", steps: [] };
  if (base === "branch" && (!branch || /[\s~^:?*[\\]|\.\.|^-/.test(branch))) return { error: "Type the branch as git lists it, for example fix-login.", steps: [] };
  if ((base === "default" || base === "head") && !NAME.test(name)) return { error: "Use letters, digits, dots, dashes and slashes for the name.", steps: [] };

  const carry = files.split(/[\s,]+/).filter(Boolean);
  const steps: Step[] = [];
  if (base === "branch") {
    const folder = `../${branch.replace(/\//g, "-")}`;
    const copy = carry.map((f) => ` && cp ${quote(f)} ${quote(`${folder}/${f}`)}`).join("");
    steps.push({ title: "Start", code: `git worktree add ${quote(folder)} ${quote(branch)}${copy}\ncd ${quote(folder)} && claude`, note: "Claude's own flag can't open an existing branch, so git makes the worktree. Run this at the top of the repository. The branch must not be checked out anywhere else." });
    steps.push({ title: "Remove it later", code: `git worktree remove ${quote(folder)}`, note: "Run this in the main checkout. The branch stays." });
    return { steps };
  }
  const setup = ["printf '\\n.claude/worktrees/\\n' >> .gitignore"];
  if (carry.length) setup.push(`printf '%s\\n' ${carry.map(quote).join(" ")} >> .worktreeinclude`);
  steps.push({ title: "Once per repository", code: setup.join("\n"), note: carry.length ? "Claude copies the files in .worktreeinclude into each new worktree. Git has to ignore them too." : undefined });
  const start = base === "pr" ? `claude --worktree "#${number}"` : `claude --worktree ${name}${base === "head" ? ` --settings '{"worktree":{"baseRef":"head"}}'` : ""}`;
  steps.push({ title: "Start", code: start, note: base === "pr" ? undefined : `The branch is called worktree-${name.replace(/\//g, "+")}.` });
  const folder = `.claude/worktrees/${base === "pr" ? `pr-${number}` : name.replace(/\//g, "+")}`;
  steps.push({ title: "Remove it later", code: `git worktree remove ${folder}`, note: "Only needed if you kept the worktree when you closed Claude. Git refuses while there is uncommitted work in it." });
  return { steps };
}
