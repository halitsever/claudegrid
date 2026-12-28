/** Turns an iTerm2 colour preset (.itermcolors) into a Ghostty theme. */
export interface Theme { lines: string[]; colors: Record<string, string>; both: boolean; calibrated: boolean }

const ANSI = Array.from({ length: 16 }, (_, i) => `Ansi ${i} Color`);
const KEYS: [string, string][] = [
  ...ANSI.map((key, i): [string, string] => [key, `palette = ${i}=`]),
  ["Background Color", "background = "],
  ["Foreground Color", "foreground = "],
  ["Cursor Color", "cursor-color = "],
  ["Cursor Text Color", "cursor-text = "],
  ["Selection Color", "selection-background = "],
  ["Selected Text Color", "selection-foreground = "],
];

const hex = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encoded = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** Display P3 to sRGB. Ghostty reads theme colours as sRGB unless window-colorspace says otherwise. */
function fromP3([r, g, b]: number[]): number[] {
  const [x, y, z] = [r, g, b].map(linear);
  return [
    1.2249401762805598 * x - 0.2249401762805598 * y,
    -0.0420569547096881 * x + 1.0420569547096881 * y,
    -0.0196375545903344 * x - 0.0786360455506319 * y + 1.0982736001409663 * z,
  ].map((v) => encoded(Math.max(0, v)));
}

/** A preset can hold a light and a dark set next to the plain one. `mode` picks which. */
export function convert(xml: string, mode: "" | "Light" | "Dark" = ""): Theme | null {
  const colors: Record<string, string> = {};
  let calibrated = false;
  for (const m of xml.matchAll(/<key>([^<]+ Color(?: \((?:Light|Dark)\))?)<\/key>\s*<dict>([\s\S]*?)<\/dict>/g)) {
    const part = (name: string) => Number(new RegExp(`<key>${name} Component</key>\\s*<(?:real|integer)>([^<]+)<`).exec(m[2])?.[1] ?? NaN);
    let rgb = [part("Red"), part("Green"), part("Blue")];
    if (rgb.some(Number.isNaN)) continue;
    const space = /<key>Color Space<\/key>\s*<string>([^<]+)</.exec(m[2])?.[1] ?? "Calibrated";
    if (space === "P3") rgb = fromP3(rgb);
    if (space === "Calibrated") calibrated = true;
    colors[m[1]] = `#${rgb.map(hex).join("")}`;
  }
  const pick = (key: string) => (mode && colors[`${key} (${mode})`]) || colors[key];
  const lines = KEYS.flatMap(([key, start]) => (pick(key) ? [start + pick(key)] : []));
  if (!lines.length) return null;
  const chosen = Object.fromEntries(KEYS.flatMap(([key]) => (pick(key) ? [[key, pick(key)]] : [])));
  return { lines, colors: chosen, both: "Background Color (Light)" in colors && "Background Color (Dark)" in colors, calibrated };
}

/** Ghostty looks a theme up by file name, and "light:A,dark:B" gives colons and commas a meaning. */
export const fileName = (name: string) => name.replace(/\.itermcolors$/i, "").replace(/[/\\:,"]+/g, "-").replace(/^[\s.]+|\s+$/g, "") || "my-theme";
