/** Writes xattr commands for macOS and explains what `xattr -l` prints. */
export type Goal = "list" | "quarantine" | "origin" | "one" | "all";

/** Accepts a plain path, a quoted one, or one dragged into Terminal with backslashes. */
export function shellPath(input: string): string {
  let p = input.trim();
  if (/^'.*'$/.test(p) || /^".*"$/.test(p)) p = p.slice(1, -1);
  else p = p.replace(/\\(.)/g, "$1");
  if (!p) return "";
  const home = p.startsWith("~/") ? "~/" : "";
  p = p.slice(home.length);
  if (!home && p.startsWith("-")) p = "./" + p;
  if (!p || /^[\w./+:@%,-]+$/.test(p)) return home + p;
  return `${home}'${p.replace(/'/g, "'\\''")}'`;
}

export function write(goal: Goal, path: string, name: string): { code: string; note: string; error?: string } {
  const file = shellPath(path);
  if (!file) return { code: "", note: "", error: "Write a path, or drag the file from Finder into the field." };
  if (goal === "list") return { code: `xattr -l ${file}`, note: "Prints every attribute with its value. It changes nothing." };
  if (goal === "origin")
    return {
      code: `xattr -px com.apple.metadata:kMDItemWhereFroms ${file} | xxd -r -p | plutil -p -`,
      note: "Prints the addresses the file was downloaded from, if the browser saved them.",
    };
  if (goal === "quarantine")
    return {
      code: `xattr -dr com.apple.quarantine ${file}`,
      note: "Only for an app you trust. It takes away the mark that makes macOS check the app before the first start. No message means it is done, or there was nothing to remove.",
    };
  if (goal === "all")
    return {
      code: `xattr -cr ${file}`,
      note: "Removes Finder tags, the download address and everything else too, in all folders below. To take away only the download mark, choose that instead.",
    };
  const attr = name.trim();
  if (!/^[\w.:#-]+$/.test(attr)) return { code: "", note: "", error: "Write the name of the attribute as xattr prints it." };
  return { code: `xattr -d ${attr} ${file}`, note: "Leaves all other attributes alone." };
}

export interface Found {
  name: string;
  text: string;
}

const KNOWN: [RegExp, string][] = [
  [/^com\.apple\.provenance$/, "macOS sets it to remember which app last wrote the file. It is protected, so xattr can't remove it, and it doesn't seem to block anything."],
  [/^com\.apple\.macl$/, "Seems to belong to the privacy protection of macOS, and xattr can't normally remove it."],
  [/^com\.apple\.metadata:kMDItemWhereFroms$/, "The addresses the file was downloaded from. Remove it before you pass the file on, if the address is private."],
  [/^com\.apple\.metadata:_kMDItemUserTags$/, "Finder tags, the coloured dots. Remove it and the tags are gone."],
  [/^com\.apple\.FinderInfo$/, "Settings of the Finder for this file, such as a colour or an own icon."],
  [/^com\.apple\.ResourceFork$/, "The resource fork. It can hold an own icon and, in old files, real content."],
];

function quarantine(value: string): string {
  const [, time, app] = value.trim().split(";");
  const seconds = /^[0-9a-f]{8}$/i.test(time ?? "") ? parseInt(time, 16) : 0;
  const date = seconds
    ? new Date(seconds * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const from = [app && `by ${app.replace(/\\x20/g, " ")}`, date && `on ${date}`].filter(Boolean).join(" ");
  return `The download mark${from ? `, set ${from}` : ""}. macOS checks an app that has it before the first start.`;
}

/** Reads the lines of `xattr`, `xattr -l` or `xattr -lr`. Values can run over several lines, those are skipped. */
export function read(output: string): Found[] {
  const found = new Map<string, string>();
  for (const line of output.split(/\r?\n/)) {
    const m = line.match(/(?:^|: )((?:com|org|net|user|dyld)\.[\w.-]+(?::[\w-]+)?(?:#\w+)?)(?::\s?(.*))?$/);
    if (!m) continue;
    const name = m[1].replace(/#\w+$/, "");
    if (found.has(name)) continue;
    const known = KNOWN.find(([re]) => re.test(name));
    found.set(name, name === "com.apple.quarantine" ? quarantine(m[2] ?? "") : known ? known[1] : "Set by an app. Its name usually says which one.");
  }
  return [...found].map(([name, text]) => ({ name, text }));
}
