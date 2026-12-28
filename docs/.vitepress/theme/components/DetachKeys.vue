<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { command, presses, type Goal } from "../detach";

const goals: [Goal, string][] = [["leave", "Leave the session I am in"], ["others", "Throw other screens out"], ["outside", "Detach a session from outside"]];
const goal = ref<Goal>("leave");
const prefix = ref("Ctrl-b");
const levels = ref(1);
const level = ref(1);
const name = ref("work");
const copied = ref(false);

const names = computed(() => (levels.value === 2 ? ["The outer one", "The inner one"] : ["The outermost", "The middle one", "The innermost"]));
const keys = computed(() => {
  if (goal.value === "leave") return [...Array(presses(level.value)).fill(prefix.value), "d"];
  return goal.value === "others" ? [prefix.value, "D"] : [];
});
const code = computed(() => command(goal.value, name.value.trim() || "work"));

watch(levels, (n) => { level.value = n; });
watch(code, () => { copied.value = false; });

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
  <div class="dk">
    <fieldset>
      <legend>What do you want to do?</legend>
      <label v-for="[id, text] in goals" :key="id"><input v-model="goal" type="radio" name="dk-goal" :value="id" />{{ text }}</label>
    </fieldset>
    <div v-if="goal !== 'outside'" class="dk-row">
      <label>Prefix key
        <select v-model="prefix"><option>Ctrl-b</option><option>Ctrl-a</option><option>Ctrl-Space</option></select>
      </label>
      <label v-if="goal === 'leave'">tmux inside tmux?
        <select v-model.number="levels"><option :value="1">No, just one</option><option :value="2">Two, for example over SSH</option><option :value="3">Three</option></select>
      </label>
      <label v-if="goal === 'leave' && levels > 1">Leave which one?
        <select v-model.number="level"><option v-for="(text, i) in names.slice(0, levels)" :key="i" :value="i + 1">{{ text }}</option></select>
      </label>
    </div>
    <div v-else class="dk-row"><label>Session name <input v-model="name" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label></div>
    <div aria-live="polite">
      <template v-if="keys.length">
        <p class="dk-label">Press these one after another, letting go each time</p>
        <p class="dk-keys"><kbd v-for="(key, i) in keys" :key="i">{{ key }}</kbd></p>
        <p v-if="goal === 'others'">That is a capital D. tmux lists the screens, pick one with the arrows and press Enter.</p>
        <p v-if="goal === 'leave' && level > 1 && prefix !== 'Ctrl-b'">This needs <code>bind {{ prefix.replace("Ctrl-", "C-") }} send-prefix</code> in the config of the outer tmux.</p>
      </template>
      <p class="dk-label">{{ goal === "outside" ? "Run this in any other terminal" : goal === "others" ? "Or remove all of them at once, from a shell inside the session" : "Or type this at a shell prompt inside it" }}</p>
      <pre><code>{{ code }}</code></pre>
    </div>
    <button type="button" @click="copy">{{ copied ? "Copied" : "Copy command" }}</button>
  </div>
</template>

<style scoped>
.dk { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.dk p { margin: 12px 0 0; line-height: 1.6; }
.dk fieldset { margin: 0; padding: 0; border: 0; }
.dk legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.dk fieldset label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.dk input[type="radio"] { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.dk-row { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 12px; }
.dk-row label { display: grid; gap: 6px; font-size: 14px; font-weight: 600; }
.dk select, .dk input[type="text"] { min-height: 42px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 15px; font-weight: 400; }
.dk select { appearance: auto; }
.dk .dk-label { margin-top: 20px; font-weight: 600; }
.dk .dk-keys { display: flex; flex-wrap: wrap; gap: 8px; }
.dk kbd { padding: 6px 12px; border: 1px solid var(--vp-c-divider); border-bottom-width: 3px; border-radius: 6px; background: var(--vp-c-bg); font: 600 16px var(--vp-font-family-mono); }
.dk pre { margin: 10px 0 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.dk pre code { color: inherit; }
.dk button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.dk button:hover { border-color: var(--vp-c-brand-1); }
.dk :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .dk { padding: 14px; } .dk-row label { width: 100%; } }
@media print { .dk { display: none; } }
</style>
