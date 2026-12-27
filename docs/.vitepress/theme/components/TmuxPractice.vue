<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, triggerRef } from "vue";
import { Tmux, type Pane, type Rect } from "../tmux";

/** A tmux you can type into. `scroll` starts with a long output to scroll back through. */
const props = defineProps<{ scroll?: boolean }>();

const SX = 80;
const SY = 14;
const LOG = props.scroll
  ? ["$ npm test", ...Array.from({ length: 58 }, (_, i) => (i === 11 ? "FAIL  test/login.test.js  expected 200, got 401" : `ok ${i + 1}  test/case-${i + 1}.test.js`)), "57 passed, 1 failed"]
  : [];

const tmux = shallowRef(new Tmux(SX, SY, LOG));
const armed = ref(false);
const vi = ref(false);
const over = ref<"" | "detached" | "exited">("");
const ask = ref<null | { text: string; value?: string; run: (value: string) => void }>(null);
const said = ref(props.scroll ? "The test run failed somewhere above. Scroll up and find it." : "Click the box and press Ctrl-b, then a key. Or use the buttons.");
const done = ref<string[]>([]);
const box = ref<HTMLElement>();
let repeatUntil = 0;

const tasks = props.scroll
  ? [["up", "Scroll up one page"], ["fail", "Find the line that says FAIL"], ["top", "Jump to the top"], ["leave", "Leave copy mode"]]
  : [["split", "Split the window left and right"], ["move", "Move to the other pane"], ["zoom", "Zoom it to the full window"], ["window", "Open a second window"], ["back", "Go back to the first window"], ["detach", "Detach from the session"]];
const did = (id: string) => { if (tasks.some((t) => t[0] === id) && !done.value.includes(id)) done.value = [...done.value, id]; };

// Plain functions: the model changes in place, so a computed would keep the old answer.
const win = () => tmux.value.cur;
const pane = () => win().active;
const rects = computed(() => tmux.value.rects());
const wins = computed(() => tmux.value.wins.map((w) => `${w.index}:${w.name}${w === win() ? "*" : w === tmux.value.lastWins[0] ? "-" : ""}${w.zoomed ? "Z" : ""}`).join(" "));

const find = (r: Rect) => win().order.find((p) => p.id === r.id)!;
const place = (r: Rect) => ({ left: `${(r.x / SX) * 100}%`, top: `${(r.y / SY) * 100}%`, width: `${(r.sx / SX) * 100}%`, height: `${(r.sy / SY) * 100}%` });
function rows(p: Pane, sy: number) {
  const from = Math.max(0, p.lines.length - sy) - (p.copy?.oy ?? 0);
  return p.lines.slice(Math.max(0, from), Math.max(0, from) + sy);
}

interface Key { say: string; run: () => boolean | void }
const move = (d: "L" | "R" | "U" | "D") => () => { const was = pane(); tmux.value.move(d); if (pane() !== was) did("move"); };
const KEYS: Record<string, Key> = {
  "%": { say: "split-window -h: split left and right", run: () => { const ok = tmux.value.split("LR"); if (ok) did("split"); return ok; } },
  '"': { say: "split-window: split top and bottom", run: () => tmux.value.split("TB") },
  ArrowLeft: { say: "select-pane -L: pane on the left", run: move("L") },
  ArrowRight: { say: "select-pane -R: pane on the right", run: move("R") },
  ArrowUp: { say: "select-pane -U: pane above", run: move("U") },
  ArrowDown: { say: "select-pane -D: pane below", run: move("D") },
  o: { say: "select-pane -t :.+: next pane", run: () => { tmux.value.nextPane(); if (win().order.length > 1) did("move"); } },
  ";": { say: "last-pane: the pane you were in before", run: () => { if (tmux.value.lastPane()) did("move"); } },
  z: { say: "resize-pane -Z: zoom in or out", run: () => { tmux.value.zoom(); if (win().zoomed) did("zoom"); } },
  "{": { say: "swap-pane -U: swap with the previous pane", run: () => tmux.value.swap(-1) },
  "}": { say: "swap-pane -D: swap with the next pane", run: () => tmux.value.swap(1) },
  "!": { say: "break-pane: move the pane to its own window", run: () => tmux.value.breakPane() },
  x: { say: "kill-pane: close the pane", run: () => { ask.value = { text: `kill-pane ${win().order.indexOf(pane())}? (y/n)`, run: () => end(tmux.value.killPane()) }; } },
  c: { say: "new-window: open a window", run: () => { tmux.value.newWindow(); did("window"); } },
  n: { say: "next-window: next window", run: () => go(() => tmux.value.step(1)) },
  p: { say: "previous-window: previous window", run: () => go(() => tmux.value.step(-1)) },
  l: { say: "last-window: the window you were in before", run: () => go(() => tmux.value.lastWindow()) },
  ",": { say: "rename-window: rename the window", run: () => { ask.value = { text: "(rename-window)", value: win().name, run: (v) => { if (v) win().name = v; } }; } },
  "&": { say: "kill-window: close the window", run: () => { ask.value = { text: `kill-window ${win().name}? (y/n)`, run: () => end(tmux.value.killWindow()) }; } },
  d: { say: "detach-client: leave, the session keeps running", run: () => { over.value = "detached"; did("detach"); } },
  "[": { say: "copy-mode: scroll with the arrow keys and PageUp, q leaves", run: () => tmux.value.copyMode() },
  PageUp: { say: "copy-mode -u: copy mode, one page up", run: () => { tmux.value.copyMode(); scroll("page-up"); } },
};
const REAL: Record<string, string> = { "?": "list-keys: every key", s: "choose-tree: pick a session", w: "choose-tree: pick a window", " ": "next-layout: next layout", ":": "command-prompt: type a command", $: "rename-session: rename the session", t: "clock-mode: a clock", "]": "paste-buffer: paste", q: "display-panes: pane numbers", E: "select-layout -E: even out the panes", "=": "choose-buffer: pick a buffer" };

function go(step: () => void) {
  step();
  if (win().index === 0 && tmux.value.wins.length > 1) did("back");
}
function end(alive: boolean) { if (!alive) over.value = "exited"; }

type Move = Parameters<Tmux["scroll"]>[0];
const EMACS: Record<string, Move> = { PageUp: "page-up", PageDown: "page-down", " ": "page-down", ArrowUp: "up", ArrowDown: "down", "Alt-<": "top", "Alt->": "bottom", "Alt-ArrowUp": "half-up", "Alt-ArrowDown": "half-down", "Alt-v": "page-up", "Ctrl-v": "page-down" };
const VI: Record<string, Move> = { PageUp: "page-up", PageDown: "page-down", "Ctrl-b": "page-up", "Ctrl-f": "page-down", "Ctrl-u": "half-up", "Ctrl-d": "half-down", ArrowUp: "up", ArrowDown: "down", k: "up", j: "down", g: "top", G: "bottom" };
const SAY: Record<Move, string> = { "page-up": "one page up", "page-down": "one page down", "half-up": "half a page up", "half-down": "half a page down", top: "top of the history", bottom: "bottom of the history", up: "cursor up, the view follows at the edge", down: "cursor down", "wheel-up": "five lines up", "wheel-down": "five lines down" };

function scroll(what: Move) {
  const at = pane();
  tmux.value.scroll(what);
  if (what === "page-up") did("up");
  if (what === "top") did("top");
  if (!at.copy) did("leave");
  else if (rows(at, tmux.value.height(at)).some((l) => l.startsWith("FAIL"))) did("fail");
}
function copyKey(name: string) {
  const what = (vi.value ? VI : EMACS)[name];
  if (what) { scroll(what); said.value = `${label(name)}  ${SAY[what]}`; }
  else if (name === "q" || name === "Ctrl-c" || (!vi.value && name === "Escape")) { tmux.value.leave(); did("leave"); said.value = `${label(name)}  leave copy mode`; }
  else said.value = "In copy mode. Press q to leave.";
  triggerRef(tmux);
}

const NAMES: Record<string, string> = { ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Up", ArrowDown: "Down", " ": "Space" };
const label = (key: string) => key.replace(/Arrow(Left|Right|Up|Down)$/, "$1").replace(/^ $/, "Space");

function press(key: string) {
  armed.value = false;
  if (over.value) return;
  const k = KEYS[key];
  if (k) {
    const ok = k.run();
    said.value = ok === false ? "no space for new pane" : `Ctrl-b ${label(key)}  ${k.say}`;
    repeatUntil = key.startsWith("Arrow") ? Date.now() + 500 : 0;
  } else if (/^\d$/.test(key)) {
    go(() => tmux.value.selectWindow(+key));
    said.value = `Ctrl-b ${key}  select-window: window ${key}`;
  } else said.value = REAL[key] ? `Ctrl-b ${label(key)}  ${REAL[key]}. Not in this practice box.` : `Ctrl-b ${label(key)}  not in this practice box`;
  triggerRef(tmux);
}

function answer(yes: boolean) {
  const a = ask.value!;
  ask.value = null;
  if (yes) a.run(a.value ?? "");
  triggerRef(tmux);
}

function onKey(e: KeyboardEvent) {
  if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key) || e.metaKey) return;
  const plain = !e.ctrlKey && !e.altKey;
  if (over.value) { if (e.key === "Enter") { e.preventDefault(); attach(); } return; }
  if (ask.value) {
    e.preventDefault();
    if (ask.value.value === undefined) return answer(e.key === "y" || e.key === "Y");
    if (e.key === "Enter") return answer(true);
    if (e.key === "Escape") return answer(false);
    if (e.key === "Backspace") ask.value = { ...ask.value, value: ask.value.value.slice(0, -1) };
    else if (e.key.length === 1 && plain) ask.value = { ...ask.value, value: ask.value.value + e.key };
    return;
  }
  if (armed.value) { e.preventDefault(); return e.ctrlKey && e.key === "b" ? void (armed.value = false) : press(e.key); }
  if (e.ctrlKey && e.key === "b") { e.preventDefault(); armed.value = true; said.value = "Ctrl-b  waiting for the next key"; return; }
  if (e.key.startsWith("Arrow") && plain && Date.now() < repeatUntil) { e.preventDefault(); return press(e.key); }
  if (pane().copy) {
    // Alt with a letter gives another character on a Mac, so read the physical key.
    const base = e.altKey ? ({ Comma: "<", Period: ">", KeyV: "v" } as Record<string, string>)[e.code] ?? e.key : e.key;
    e.preventDefault();
    return copyKey(`${e.ctrlKey ? "Ctrl-" : ""}${e.altKey ? "Alt-" : ""}${base}`);
  }
  const lines = pane().lines;
  const last = lines.length - 1;
  if (e.key === "Enter") { e.preventDefault(); const cmd = lines[last].slice(2).trim(); if (cmd === "exit") end(tmux.value.killPane()); else lines.push(...(cmd ? [`${cmd.split(" ")[0]}: this box only runs exit`] : []), "$ "); }
  else if (e.key === "Backspace") { e.preventDefault(); if (lines[last].length > 2) lines[last] = lines[last].slice(0, -1); }
  else if (e.key.length === 1 && plain) { e.preventDefault(); lines[last] += e.key; }
  else return;
  triggerRef(tmux);
}

function onWheel(e: WheelEvent) {
  if (document.activeElement !== box.value || over.value || ask.value) return;
  if (!pane().copy) { if (e.deltaY > 0 || !tmux.value.history()) return; tmux.value.copyMode(true); }
  e.preventDefault();
  scroll(e.deltaY < 0 ? "wheel-up" : "wheel-down");
  said.value = pane().copy ? "Mouse wheel  copy mode, five lines per step" : "Back at the bottom, copy mode ends by itself";
  triggerRef(tmux);
}

function pick(r: Rect) {
  box.value?.focus();
  if (r.id === pane().id) return;
  tmux.value.focus(find(r));
  did("move");
  said.value = "Mouse click  selects the pane (mouse on)";
  triggerRef(tmux);
}

function attach() {
  if (over.value === "exited") tmux.value = new Tmux(SX, SY, LOG);
  said.value = over.value === "exited" ? "A new session." : "Attached again. Everything is where you left it.";
  over.value = "";
  nextTick(() => box.value?.focus());
}
function reset() {
  tmux.value = new Tmux(SX, SY, LOG);
  armed.value = false; ask.value = null; over.value = ""; done.value = [];
  said.value = "Started again.";
}

const buttons = computed<[string, string, () => void][]>(() => {
  if (pane().copy) {
    const keys = vi.value ? [["Ctrl-b", "page up"], ["Ctrl-f", "page down"], ["Ctrl-u", "half up"], ["g", "top"], ["G", "bottom"], ["q", "leave"]] : [["PageUp", "page up"], ["PageDown", "page down"], ["Alt-ArrowUp", "half up"], ["Alt-<", "top"], ["Alt->", "bottom"], ["q", "leave"]];
    return keys.map(([k, t]) => [label(k), t, () => copyKey(k)]);
  }
  const keys = props.scroll ? [["PageUp", "scroll up"], ["[", "copy mode"], ["%", "split"], ["z", "zoom"]] : [["%", "split left/right"], ['"', "split top/bottom"], ["ArrowLeft", "pane"], ["ArrowRight", "pane"], ["ArrowUp", "pane"], ["ArrowDown", "pane"], ["z", "zoom"], ["x", "close pane"], ["c", "new window"], ["n", "next window"], [",", "rename"], ["[", "copy mode"], ["d", "detach"]];
  return keys.map(([k, t]) => [`Ctrl-b ${NAMES[k] ?? k}`, t, () => press(k)]);
});
</script>

<template>
  <div class="tp">
    <div ref="box" class="tp-screen" :class="{ armed }" tabindex="0" role="application" aria-label="Practice tmux session" @keydown="onKey" @wheel="onWheel">
      <div v-if="over" class="tp-out">
        <p>{{ over === "detached" ? "[detached (from session work)]" : "[exited]" }}</p>
        <button type="button" @click="attach">{{ over === "detached" ? "tmux attach -t work" : "tmux new -s work" }}</button>
      </div>
      <template v-else>
        <div class="tp-panes" :style="{ height: `${SY * 20}px` }">
          <div v-for="r in rects" :key="r.id" class="tp-pane" :class="{ on: r.id === pane().id, right: r.x + r.sx < SX, below: r.y + r.sy < SY }" :style="place(r)" @mousedown="pick(r)">
            <div v-for="(line, i) in rows(find(r), r.sy)" :key="i" class="tp-line" :class="{ fail: line.startsWith('FAIL'), cur: find(r).copy?.cy === i }">{{ line }}<i v-if="r.id === pane().id && !find(r).copy && i === rows(find(r), r.sy).length - 1" /></div>
            <span v-if="find(r).copy" class="tp-pos">[{{ find(r).copy!.oy }}/{{ tmux.history(find(r)) }}]</span>
          </div>
        </div>
        <div class="tp-status" :class="{ ask }">{{ ask ? `${ask.text} ${ask.value ?? ""}` : `[work] ${wins}` }}</div>
      </template>
    </div>
    <p class="tp-said" aria-live="polite">{{ said }}</p>
    <div v-if="!over" class="tp-keys">
      <template v-if="ask">
        <button type="button" @click="answer(true)"><kbd>{{ ask.value === undefined ? "y" : "Enter" }}</kbd> yes</button>
        <button type="button" @click="answer(false)"><kbd>{{ ask.value === undefined ? "n" : "Escape" }}</kbd> no</button>
      </template>
      <button v-for="[k, t, run] in ask ? [] : buttons" :key="k" type="button" @click="run"><kbd>{{ k }}</kbd> {{ t }}</button>
    </div>
    <ul class="tp-tasks">
      <li v-for="[id, text] in tasks" :key="id" :class="{ done: done.includes(id) }"><span aria-hidden="true">{{ done.includes(id) ? "✓" : "" }}</span>{{ text }}<span v-if="done.includes(id)" class="visually-hidden"> (done)</span></li>
    </ul>
    <div class="tp-foot">
      <label><input v-model="vi" type="checkbox" /> vi keys in copy mode</label>
      <button type="button" @click="reset">Start again</button>
    </div>
  </div>
</template>

<style scoped>
.tp { margin: 20px 0 28px; }
.tp-screen { border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; background: #16181d; color: #d7dae0; font: 13px/20px var(--vp-font-family-mono); cursor: text; }
.tp-screen:focus { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.tp-screen.armed .tp-status { background: #e5c07b; }
.tp-panes { position: relative; }
.tp-pane { position: absolute; overflow: hidden; box-sizing: border-box; padding-left: 4px; }
.tp-pane.right { box-shadow: 1px 0 0 #4b5263; }
.tp-pane.below { box-shadow: 0 1px 0 #4b5263; }
.tp-pane.right.below { box-shadow: 1px 0 0 #4b5263, 0 1px 0 #4b5263; }
.tp-pane.on:not(:only-child) { background: #1e2a22; box-shadow: inset 0 0 0 1px #5fae6b; }
.tp-line { height: 20px; white-space: pre; }
.tp-line.fail { color: #ff8a80; }
.tp-line.cur { background: #2f3542; }
.tp-line i { display: inline-block; width: 8px; height: 15px; vertical-align: -3px; background: #d7dae0; }
.tp-pos { position: absolute; top: 0; right: 0; padding: 0 4px; background: #e5c07b; color: #16181d; }
.tp-status { height: 20px; padding-left: 4px; overflow: hidden; white-space: pre; background: #5fae6b; color: #10140f; }
.tp-status.ask { background: #e5c07b; }
.tp-out { min-height: 300px; padding: 8px 12px; }
.tp-out p { margin: 0 0 10px; }
.tp-out button { padding: 8px 12px; border: 1px solid #5fae6b; border-radius: 6px; color: #d7dae0; font: inherit; }
.tp-said { min-height: 24px; margin: 8px 0 !important; font: 13px/20px var(--vp-font-family-mono); color: var(--vp-c-text-2); }
.tp-keys { display: flex; flex-wrap: wrap; gap: 6px; }
.tp-keys button, .tp-foot button { min-height: 36px; padding: 0 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 13px; background: var(--vp-c-bg-soft); }
.tp-keys button:hover, .tp-foot button:hover { border-color: var(--vp-c-brand-1); }
.tp-keys kbd { font: 600 12px var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.tp-tasks { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; margin: 16px 0 !important; padding: 0 !important; list-style: none !important; font-size: 14px; }
.tp-tasks li { display: flex; gap: 8px; align-items: center; margin: 0 !important; }
.tp-tasks li > span:first-child { flex: none; width: 18px; height: 18px; border: 1px solid var(--vp-c-text-3); border-radius: 4px; font-size: 13px; line-height: 16px; text-align: center; }
.tp-tasks li.done { color: var(--vp-c-text-2); }
.tp-tasks li.done > span:first-child { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.tp-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; font-size: 13px; }
.tp-foot input { margin-right: 4px; }
@media (max-width: 640px) { .tp-tasks { grid-template-columns: 1fr; } .tp-keys button { min-height: 42px; } }
@media print { .tp { display: none; } }
</style>
