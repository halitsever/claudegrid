/** git commands for tags, by what somebody wants to do with one. */
import { quote, valid, type Answer } from "./git-branch";

export type Wish = "look" | "branch" | "latest" | "file" | "create" | "push" | "delete" | "move";

export const WISHES: [Wish, string][] = [
  ["look", "Look at the code of a tag"],
  ["branch", "Change something, starting at a tag"],
  ["latest", "Go to the newest version"],
  ["file", "Get one file from a tag"],
  ["create", "Make a tag and push it"],
  ["push", "Push a tag I already have"],
  ["delete", "Delete a tag"],
  ["move", "Move a tag to another commit"],
];

export function tagCommand(wish: Wish, tag: string, branch = "", file = ""): Answer {
  const none = { code: "", notes: [] };
  if (wish === "latest") {
    return {
      code: "git fetch --tags\ngit checkout \"$(git tag --sort=-v:refname | grep -v -- - | head -n 1)\"",
      notes: ["This skips every tag with a dash in it, such as v2.1.0-rc1. If all your tags have one, leave out the grep part.", "On Windows, run it in Git Bash."],
    };
  }
  const name = tag.trim().replace(/^refs\/tags\/|^tags\//, "");
  if (!name) return { ...none, error: "Enter the name of the tag. git tag lists them." };
  if (!valid(name)) return { ...none, error: "Git allows no tag with this name. Check for spaces and characters such as : ? * ~ ^." };
  const t = quote(name), get = `git fetch --no-tags origin tag ${t}`;
  if (wish === "look") return { code: `${get}\ngit checkout ${t}`, notes: ["Git talks about a detached HEAD now. That is normal, you are on no branch.", "Back to your work: git switch - (with the dash)."] };
  if (wish === "branch") {
    const b = branch.trim();
    if (!b || !valid(b)) return { ...none, error: "Enter a name for the new branch, without spaces." };
    if (b === name) return { ...none, error: "Give the branch another name than the tag. Otherwise git can't tell them apart when you push." };
    return { code: `${get}\ngit switch -c ${quote(b)} ${t}`, notes: ["Your commits go to the new branch. The tag stays where it is."] };
  }
  if (wish === "file") {
    const f = file.trim();
    if (!f) return { ...none, error: "Enter the path of the file, such as src/app.js." };
    return { code: `${get}\ngit restore --source=${t} -- ${quote(f)}`, notes: ["You stay on your branch. Only this file changes."], warn: "Changes in this file that you haven't committed are lost." };
  }
  if (wish === "create") return { code: `git tag -a ${t} -m ${t} &&\ngit push origin ${t}`, notes: ["The tag goes on the commit you are on. For an older one, add its number at the end of the first line, before the &&."] };
  if (wish === "push") return { code: `git push origin ${t}`, notes: ["A normal git push leaves tags behind."] };
  if (wish === "delete") return { code: `git push origin --delete ${t}\ngit tag -d ${t}`, notes: ["The commits stay.", "Others still have the tag. If one of them runs git push --tags, it is back."] };
  return {
    code: `git tag -f -a ${t} -m ${t} a1b2c3d &&\ngit push --force origin ${t}`,
    notes: ["Put the number of the right commit in the place of a1b2c3d.", "Everyone who has the old tag keeps it until they run git fetch --tags --force."],
    warn: "If somebody already installed this version, make a new one instead, such as v1.2.1.",
  };
}
