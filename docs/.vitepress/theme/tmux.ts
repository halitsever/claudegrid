/**
 * A small model of tmux for the practice box: windows, the pane layout tree and copy mode.
 * Sizes and pane choices follow tmux's own layout code and were compared with a real tmux 3.8a on random keys.
 */
export type Dir = "L" | "R" | "U" | "D";
interface Cell { type: "pane" | "LR" | "TB"; sx: number; sy: number; pane?: number; kids?: Cell[]; parent?: Cell }
export interface Pane { id: number; lines: string[]; used: number; copy: null | { oy: number; cy: number; wheel: boolean } }
export interface Rect { id: number; x: number; y: number; sx: number; sy: number }
export interface Win { index: number; name: string; root: Cell; order: Pane[]; active: Pane; last: number[]; zoomed: boolean }

export class Tmux {
  sx: number;
  sy: number;
  wins: Win[] = [];
  cur!: Win;
  lastWins: Win[] = [];
  private ids = 0;
  private clock = 0;

  constructor(sx: number, sy: number, lines: string[] = []) {
    this.sx = sx;
    this.sy = sy;
    this.newWindow(lines);
  }

  private pane(lines: string[] = []): Pane {
    return { id: this.ids++, lines: [...lines, "$ "], used: ++this.clock, copy: null };
  }

  private addWindow(pane: Pane, name: string): Win {
    let index = 0;
    while (this.wins.some((w) => w.index === index)) index++;
    const win: Win = { index, name, root: { type: "pane", sx: this.sx, sy: this.sy, pane: pane.id }, order: [pane], active: pane, last: [], zoomed: false };
    this.wins.push(win);
    this.wins.sort((a, b) => a.index - b.index);
    this.go(win);
    return win;
  }

  private go(win: Win) {
    if (this.cur === win) return;
    this.lastWins = this.lastWins.filter((w) => w !== win && w !== this.cur);
    if (this.cur && this.wins.includes(this.cur)) this.lastWins.unshift(this.cur);
    this.cur = win;
  }

  newWindow(lines: string[] = []) { this.addWindow(this.pane(lines), "zsh"); }

  selectWindow(index: number): boolean {
    const win = this.wins.find((w) => w.index === index);
    if (win) this.go(win);
    return !!win;
  }

  step(by: 1 | -1) {
    const at = this.wins.indexOf(this.cur);
    this.go(this.wins[(at + by + this.wins.length) % this.wins.length]);
  }

  lastWindow(): boolean {
    if (!this.lastWins.length) return false;
    this.go(this.lastWins[0]);
    return true;
  }

  /** Returns false when this was the last window, so the session is over. */
  killWindow(): boolean {
    const at = this.wins.indexOf(this.cur);
    const gone = this.cur;
    this.wins.splice(at, 1);
    if (!this.wins.length) return false;
    const next = this.lastWins[0] ?? this.wins[at - 1] ?? this.wins[at];
    this.lastWins = this.lastWins.filter((w) => w !== gone && w !== next);
    this.cur = next;
    return true;
  }

  private cell(id: number, at: Cell = this.cur.root): Cell | undefined {
    if (at.type === "pane") return at.pane === id ? at : undefined;
    for (const kid of at.kids!) {
      const hit = this.cell(id, kid);
      if (hit) return hit;
    }
  }

  rects(win: Win = this.cur, real = false): Rect[] {
    if (win.zoomed && !real) return [{ id: win.active.id, x: 0, y: 0, sx: this.sx, sy: this.sy }];
    const out: Rect[] = [];
    const walk = (c: Cell, x: number, y: number) => {
      if (c.type === "pane") return void out.push({ id: c.pane!, x, y, sx: c.sx, sy: c.sy });
      for (const kid of c.kids!) {
        walk(kid, x, y);
        if (c.type === "LR") x += kid.sx + 1;
        else y += kid.sy + 1;
      }
    };
    walk(win.root, 0, 0);
    return out;
  }

  focus(pane: Pane) {
    const win = this.cur;
    win.zoomed = false;
    if (pane === win.active) return;
    win.last = [win.active.id, ...win.last.filter((id) => id !== win.active.id && id !== pane.id)];
    win.active = pane;
    pane.used = ++this.clock;
  }

  split(type: "LR" | "TB"): boolean {
    const win = this.cur;
    const lc = this.cell(win.active.id)!;
    const size = type === "LR" ? lc.sx : lc.sy;
    win.zoomed = false;
    if (size < 3) return false;
    const second = Math.floor((size + 1) / 2) - 1;
    const first = size - 1 - second;
    const pane = this.pane();
    const made: Cell = { type: "pane", sx: lc.sx, sy: lc.sy, pane: pane.id };
    let parent = lc.parent;
    if (!parent || parent.type !== type) {
      const box: Cell = { type, sx: lc.sx, sy: lc.sy, kids: [lc], parent };
      if (parent) parent.kids![parent.kids!.indexOf(lc)] = box;
      else win.root = box;
      lc.parent = box;
      parent = box;
    }
    made.parent = parent;
    parent.kids!.splice(parent.kids!.indexOf(lc) + 1, 0, made);
    if (type === "LR") { lc.sx = first; made.sx = second; } else { lc.sy = first; made.sy = second; }
    win.order.splice(win.order.indexOf(win.active) + 1, 0, pane);
    this.focus(pane);
    return true;
  }

  private grow(c: Cell, type: "LR" | "TB", by: number) {
    if (type === "LR") c.sx += by;
    else c.sy += by;
    if (c.type === "pane") return;
    if (c.type !== type) return c.kids!.forEach((kid) => this.grow(kid, type, by));
    for (let i = 0; i < by; i++) this.grow(c.kids![i % c.kids!.length], type, 1);
  }

  private drop(pane: Pane) {
    const win = this.cur;
    const lc = this.cell(pane.id)!;
    const box = lc.parent!;
    const at = box.kids!.indexOf(lc);
    this.grow(box.kids![at + 1] ?? box.kids![at - 1], box.type as "LR" | "TB", (box.type === "LR" ? lc.sx : lc.sy) + 1);
    box.kids!.splice(at, 1);
    if (box.kids!.length === 1) {
      const only = box.kids![0];
      only.parent = box.parent;
      if (box.parent) box.parent.kids![box.parent.kids!.indexOf(box)] = only;
      else win.root = only;
    }
    const where = win.order.indexOf(pane);
    win.order.splice(where, 1);
    win.last = win.last.filter((id) => id !== pane.id);
    if (win.active === pane) {
      const id = win.last.shift();
      win.active = win.order.find((p) => p.id === id) ?? win.order[where - 1] ?? win.order[where];
      win.active.used = ++this.clock;
    }
  }

  killPane(): boolean {
    this.cur.zoomed = false;
    if (this.cur.order.length === 1) return this.killWindow();
    this.drop(this.cur.active);
    return true;
  }

  /** With one pane tmux only gives the window the next free number. */
  breakPane() {
    if (this.cur.order.length === 1) {
      let index = 0;
      while (this.wins.some((w) => w.index === index)) index++;
      this.cur.index = index;
      this.wins.sort((a, b) => a.index - b.index);
      return;
    }
    const pane = this.cur.active;
    this.cur.zoomed = false;
    this.drop(pane);
    this.addWindow(pane, "zsh");
  }

  zoom() { if (this.cur.order.length > 1) this.cur.zoomed = !this.cur.zoomed; }

  move(dir: Dir) {
    const win = this.cur;
    if (win.order.length === 1) return;
    const all = this.rects(win, true);
    const me = all.find((r) => r.id === win.active.id)!;
    const flat = dir === "L" || dir === "R";
    const pos = (r: Rect) => (flat ? r.x : r.y);
    const len = (r: Rect) => (flat ? r.sx : r.sy);
    const total = flat ? this.sx : this.sy;
    const [top, size] = flat ? [me.y, me.sy] : [me.x, me.sx];
    const beside = all.filter((r) => {
      if (r === me) return false;
      if (dir === "L" || dir === "U") {
        const edge = pos(me) === 0 ? total + 1 : pos(me);
        if (pos(r) + len(r) + 1 !== edge) return false;
      } else {
        const edge = pos(me) + len(me) + 1 >= total ? 0 : pos(me) + len(me) + 1;
        if (pos(r) !== edge) return false;
      }
      const from = flat ? r.y : r.x;
      const to = from + (flat ? r.sy : r.sx) - 1;
      return from <= top + size && to >= top;
    });
    const panes = beside.map((r) => win.order.find((p) => p.id === r.id)!);
    if (panes.length) this.focus(panes.reduce((a, b) => (b.used > a.used ? b : a)));
  }

  nextPane() {
    const { order, active } = this.cur;
    this.focus(order[(order.indexOf(active) + 1) % order.length]);
  }

  lastPane(): boolean {
    const pane = this.cur.order.find((p) => p.id === this.cur.last[0]);
    if (pane) this.focus(pane);
    return !!pane;
  }

  swap(by: 1 | -1) {
    const { order, active } = this.cur;
    this.cur.zoomed = false;
    if (order.length === 1) return;
    const a = order.indexOf(active);
    const b = (a + by + order.length) % order.length;
    const other = order[b];
    const one = this.cell(active.id)!;
    const two = this.cell(other.id)!;
    one.pane = other.id;
    two.pane = active.id;
    order[a] = other;
    order[b] = active;
  }

  /* Copy mode of the active pane. */
  height(pane: Pane = this.cur.active): number { return this.rects().find((r) => r.id === pane.id)?.sy ?? this.sy; }
  history(pane: Pane = this.cur.active): number { return Math.max(0, pane.lines.length - this.height(pane)); }

  copyMode(wheel = false) {
    const pane = this.cur.active;
    if (!pane.copy) pane.copy = { oy: 0, cy: Math.min(pane.lines.length, this.height()) - 1, wheel };
  }

  leave() { this.cur.active.copy = null; }

  scroll(what: "page-up" | "page-down" | "half-up" | "half-down" | "top" | "bottom" | "up" | "down" | "wheel-up" | "wheel-down") {
    const pane = this.cur.active;
    const c = pane.copy;
    if (!c) return;
    const sy = this.height();
    const max = this.history();
    const page = sy > 2 ? sy - 2 : 1;
    const half = sy > 2 ? Math.floor(sy / 2) : 1;
    if (what === "top") { c.oy = max; c.cy = 0; }
    else if (what === "bottom") { c.oy = 0; c.cy = sy - 1; }
    else if (what === "up") { if (c.cy > 0) c.cy--; else if (c.oy < max) c.oy++; }
    else if (what === "down") { if (c.cy < sy - 1) c.cy++; else if (c.oy > 0) c.oy--; }
    else {
      const by = { "page-up": page, "half-up": half, "wheel-up": 5, "page-down": -page, "half-down": -half, "wheel-down": -5 }[what];
      const to = c.oy + by;
      if (!what.startsWith("wheel")) {
        if (to > max) c.cy = Math.max(0, c.cy - by);
        if (to < 0) c.cy = Math.min(sy - 1, c.cy - by);
      }
      c.oy = Math.min(max, Math.max(0, to));
      if (c.wheel && by < 0 && c.oy === 0) pane.copy = null;
    }
  }
}
