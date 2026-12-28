<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { build, type Mate } from "../team";

const EXAMPLES: Record<string, { label: string; task: string; mates: Mate[] }> = {
  review: {
    label: "Review a change",
    task: "review the changes on this branch",
    mates: [
      { name: "security", job: "look for security problems", files: "" },
      { name: "speed", job: "look for slow queries and wasted work", files: "" },
      { name: "tests", job: "find behavior that no test covers", files: "" },
    ],
  },
  feature: {
    label: "Build a feature",
    task: "add password reset by email",
    mates: [
      { name: "backend", job: "write the API route and the email", files: "src/api" },
      { name: "frontend", job: "build the two forms", files: "src/pages" },
      { name: "tests", job: "write the tests from the task, not from the code", files: "tests" },
    ],
  },
  bug: {
    label: "Find a bug",
    task: "find out why users are logged out after a few minutes. Try to prove each other wrong",
    mates: [
      { name: "session", job: "assume that the session expires too early", files: "" },
      { name: "network", job: "assume that a failed request logs users out", files: "" },
      { name: "deploy", job: "assume that a server restart drops the sessions", files: "" },
    ],
  },
};

const team = reactive({ task: "", mates: [] as Mate[], sonnet: true, panes: false });
const example = ref("");
const load = (key: string) => {
  example.value = key;
  team.task = EXAMPLES[key].task;
  team.mates = EXAMPLES[key].mates.map((m) => ({ ...m }));
};
load("review");

const out = computed(() => build(team));
const copied = ref("");
async function copy(what: "settings" | "start" | "prompt") {
  try {
    await navigator.clipboard.writeText(out.value[what]);
    copied.value = what;
    setTimeout(() => (copied.value = ""), 1500);
  } catch {
    copied.value = "";
  }
}
</script>

<template>
  <div class="tb">
    <div class="tb-row" role="group" aria-label="Examples">
      <button v-for="(e, key) in EXAMPLES" :key="key" type="button" :aria-pressed="example === key" @click="load(String(key))">{{ e.label }}</button>
    </div>
    <label class="tb-task">The task <input v-model="team.task" type="text" autocomplete="off" /></label>
    <fieldset v-for="(mate, i) in team.mates" :key="i">
      <legend>Teammate {{ i + 1 }}</legend>
      <label>Name <input v-model="mate.name" type="text" autocomplete="off" spellcheck="false" /></label>
      <label>Job <input v-model="mate.job" type="text" autocomplete="off" /></label>
      <label>Files it may edit <input v-model="mate.files" type="text" placeholder="none, only reads" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
      <button v-if="team.mates.length > 1" type="button" :aria-label="`Remove teammate ${i + 1}`" @click="team.mates.splice(i, 1)">Remove</button>
    </fieldset>
    <div class="tb-row">
      <button v-if="team.mates.length < 5" type="button" @click="team.mates.push({ name: '', job: '', files: '' })">Add a teammate</button>
      <label class="tb-check"><input v-model="team.sonnet" type="checkbox" /> Sonnet for teammates (cheaper)</label>
      <label class="tb-check"><input v-model="team.panes" type="checkbox" /> One tmux pane each</label>
    </div>
    <div class="tb-out" aria-live="polite">
      <p v-for="p in out.problems" :key="p" class="tb-bad">{{ p }}</p>
      <p v-for="n in out.notes" :key="n">{{ n }}</p>
      <template v-if="out.prompt">
        <div v-for="[key, title] in ([['settings', '1. Add to ~/.claude/settings.json'], ['start', '2. Start in your project'], ['prompt', '3. Send this prompt']] as const)" :key="key">
          <div class="tb-head"><strong>{{ title }}</strong><button type="button" @click="copy(key)">{{ copied === key ? "Copied" : "Copy" }}</button></div>
          <pre>{{ out[key] }}</pre>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tb { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.tb-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 16px; }
.tb-row[role="group"] { gap: 8px; }
.tb button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.tb button:hover, .tb button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); }
.tb label { display: grid; gap: 4px; color: var(--vp-c-text-2); }
.tb input[type="text"] { width: 100%; min-height: 40px; padding: 0 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg-alt); color: var(--vp-c-text-1); font-size: 16px; }
.tb :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.tb-task { margin-bottom: 16px; }
.tb fieldset { display: grid; grid-template-columns: 1fr 2fr 1.4fr auto; gap: 10px; align-items: end; margin: 0 0 14px; padding: 0; border: 0; }
.tb legend { margin-bottom: 4px; font-weight: 600; }
.tb .tb-check { display: flex; align-items: center; gap: 8px; min-height: 40px; color: var(--vp-c-text-1); }
.tb-check input { width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.tb-out { padding-top: 16px; border-top: 1px solid var(--vp-c-divider); }
.tb-out p { margin: 0 0 12px; }
.tb-bad { color: var(--vp-c-danger-1); }
.tb-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.tb pre { margin: 8px 0 18px; padding: 12px 14px; border-radius: 6px; background: var(--vp-code-block-bg); font: 13px/1.6 var(--vp-font-family-mono); white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 760px) { .tb { padding: 16px; } .tb fieldset { grid-template-columns: 1fr; } .tb fieldset button { justify-self: start; } }
@media print { .tb { display: none; } }
</style>
