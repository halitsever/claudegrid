/** Builds the settings, start command and prompt for a Claude Code agent team. */
export interface Mate { name: string; job: string; files: string }
export interface Team { task: string; mates: Mate[]; sonnet: boolean; panes: boolean }

const clean = (text: string) => text.replace(/\s+/g, " ").trim();
/** "src/api/**", "./src/api/" and "src/api" are the same folder. */
const path = (text: string) => clean(text).replace(/^\.\//, "").replace(/\/?\*+$/, "").replace(/\/+$/, "");
export const paths = (text: string) => text.split(",").map(path).filter(Boolean);
export const slug = (text: string) => clean(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The first path that two teammates would both edit, one inside the other included. */
function clash(a: Mate, b: Mate) {
  for (const x of paths(a.files)) for (const y of paths(b.files)) {
    if (x === y || x.startsWith(y + "/")) return x;
    if (y.startsWith(x + "/")) return y;
  }
  return "";
}

export function build(team: Team) {
  const mates = team.mates.map((m) => ({ name: slug(m.name), job: clean(m.job).replace(/\.$/, ""), files: m.files }));
  const problems: string[] = [];
  const notes: string[] = [];
  if (!clean(team.task)) problems.push("Say what the team should do.");
  if (mates.some((m) => !m.name || !m.job)) problems.push("Give every teammate a name and a job.");
  const names = mates.map((m) => m.name).filter(Boolean);
  if (new Set(names).size < names.length) problems.push("Two teammates have the same name. They message each other by name.");
  mates.forEach((a, i) => mates.slice(i + 1).forEach((b) => {
    const both = clash(a, b);
    if (both) problems.push(`${a.name || "One teammate"} and ${b.name || "another"} would both edit ${both}. Give it to one of them.`);
  }));
  const readers = mates.filter((m) => !paths(m.files).length);
  if (mates.length === 1) notes.push("For a single helper, a normal subagent is cheaper. Ask Claude to use a subagent.");
  if (problems.length) return { problems, notes, settings: "", start: "", prompt: "" };

  const settings = JSON.stringify({ env: { CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS: "1" }, ...(team.panes && { teammateMode: "auto" }) }, null, 2);
  const lines = mates.map((m) => `- ${m.name}: ${m.job}. ${paths(m.files).length ? `Edits only ${paths(m.files).join(", ")}.` : "Reads only, edits nothing."}`);
  const prompt = [
    `Create an agent team with ${mates.length} ${mates.length === 1 ? "teammate" : "teammates"}. The task: ${clean(team.task).replace(/\.$/, "")}.`,
    "",
    ...lines,
    "",
    ...(team.sonnet ? ["Use Sonnet for each teammate."] : []),
    "Tell each teammate what it needs to know, because it can't see this conversation.",
    "Wait until all of them are done, then sum up what they found and changed.",
  ].join("\n");
  if (readers.length === mates.length) notes.push("Nobody edits files in this team, which is a good way to try it out.");
  return { problems, notes, settings, start: team.panes ? "tmux new -s team\nclaude" : "claude", prompt };
}
