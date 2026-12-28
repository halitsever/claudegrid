<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { commands, readSessions } from "../sessions";

const sample = `api: 2 windows (created Mon Dec 28 09:12:40 2026)
notes: 1 windows (created Sun Dec 27 18:03:11 2026)
work: 3 windows (created Mon Dec 28 08:55:02 2026) (attached)`;
const text = ref(sample);
const kill = ref<string[]>(["notes"]);
const copied = ref(false);

const sessions = computed(() => readSessions(text.value));
const lines = computed(() => commands(sessions.value, kill.value));
const code = computed(() => lines.value.join("\n"));
const attached = computed(() => sessions.value.filter((s) => s.attached && kill.value.includes(s.name)).map((s) => s.name));

watch(sessions, (list) => { kill.value = kill.value.filter((n) => list.some((s) => s.name === n)); });
watch(code, () => { copied.value = false; });

const pick = (test: (attached: boolean) => boolean) => { kill.value = sessions.value.filter((s) => test(s.attached)).map((s) => s.name); };

async function copy() {
  try {
    await navigator.clipboard.writeText(code.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="sp">
    <label class="sp-label" for="sp-in">Run <code>tmux ls</code> and paste what it prints</label>
    <textarea id="sp-in" v-model="text" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <p v-if="!sessions.length" role="status">There is no session in this text. A line looks like <code>work: 1 windows (created ...)</code>.</p>
    <template v-else>
      <fieldset>
        <legend>Which sessions should end?</legend>
        <label v-for="s in sessions" :key="s.name"><input v-model="kill" type="checkbox" :value="s.name" /><b>{{ s.name }}</b><span>{{ s.windows }} {{ s.windows === 1 ? "window" : "windows" }}{{ s.attached ? ", attached" : "" }}</span></label>
      </fieldset>
      <div class="sp-row">
        <button type="button" @click="pick((a) => !a)">All detached</button>
        <button type="button" @click="pick(() => true)">All</button>
        <button type="button" @click="kill = []">None</button>
      </div>
      <div aria-live="polite">
        <pre v-if="code"><code>{{ code }}</code></pre>
        <p v-else>Tick a session to see its command.</p>
        <p v-if="attached.length" class="sp-warn">Someone is looking at {{ attached.join(", ") }} right now. That terminal drops out of the session.</p>
        <p v-if="/kill-server| -a /.test(code)" class="sp-warn">This also ends sessions that were started after you ran <code>tmux ls</code>.</p>
      </div>
      <button v-if="code" type="button" class="sp-copy" @click="copy">{{ copied ? "Copied" : lines.length > 1 ? "Copy commands" : "Copy command" }}</button>
    </template>
  </div>
</template>

<style scoped>
.sp { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.sp p { margin: 12px 0 0; line-height: 1.6; }
.sp-label { display: block; margin-bottom: 8px; font-weight: 600; }
.sp textarea { display: block; width: 100%; padding: 10px 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font: 13px/1.6 var(--vp-font-family-mono); resize: vertical; }
.sp fieldset { margin: 18px 0 0; padding: 0; border: 0; }
.sp legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.sp fieldset label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.sp fieldset b { font: 600 14px var(--vp-font-family-mono); overflow-wrap: anywhere; }
.sp fieldset span { color: var(--vp-c-text-2); font-size: 14px; }
.sp input { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.sp-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.sp button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.sp button:hover { border-color: var(--vp-c-brand-1); }
.sp :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.sp pre { margin: 16px 0 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.sp pre code { color: inherit; }
.sp .sp-warn { padding: 10px 12px; border-radius: 6px; background: var(--vp-c-warning-soft); font-size: 15px; }
.sp .sp-copy { margin-top: 12px; }
@media (max-width: 640px) { .sp { padding: 14px; } }
@media print { .sp { display: none; } }
</style>
