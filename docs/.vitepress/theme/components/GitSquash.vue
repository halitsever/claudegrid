<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { GOALS, squash, type Goal } from "../git-squash";

const goal = ref<Goal>("last");
const count = ref(3);
const main = ref("main");
const feature = ref("my-feature");
const pushed = ref(false);
const keep = ref(false);
const copied = ref(-1);
const result = computed(() => squash(goal.value, { count: count.value, main: main.value, feature: feature.value, pushed: pushed.value, keep: keep.value }));
watch(result, () => { copied.value = -1; });

async function copy(i: number) {
  try {
    await navigator.clipboard.writeText(result.value.steps[i].code);
    copied.value = i;
  } catch {
    copied.value = -1;
  }
}
</script>

<template>
  <div class="gs">
    <div class="gs-row">
      <label>What do you want to squash?
        <select v-model="goal"><option v-for="[id, text] in GOALS" :key="id" :value="id">{{ text }}</option></select>
      </label>
      <label v-if="goal === 'last'" class="gs-short">How many? <input v-model="count" type="number" min="2" max="99" inputmode="numeric" /></label>
      <label v-if="goal === 'branch' || goal === 'merge'" class="gs-name">Main branch <input v-model="main" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label v-if="goal === 'merge'" class="gs-name">Your branch <input v-model="feature" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    </div>
    <div v-if="goal !== 'merge'" class="gs-checks">
      <label v-if="goal === 'last' || goal === 'branch'"><input v-model="keep" type="checkbox" />Keep all the old messages</label>
      <label><input v-model="pushed" type="checkbox" />The commits are already pushed</label>
    </div>
    <div aria-live="polite">
      <div v-for="(s, i) in result.steps" :key="s.label" class="gs-step">
        <p class="gs-label">{{ s.label }}</p>
        <pre><code>{{ s.code }}</code></pre>
        <button type="button" @click="copy(i)">{{ copied === i ? "Copied" : "Copy" }}</button>
      </div>
      <p v-for="n in result.notes" :key="n">{{ n }}</p>
    </div>
  </div>
</template>

<style scoped>
.gs { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.gs p { margin: 14px 0 0; line-height: 1.6; }
.gs-row { display: flex; flex-wrap: wrap; gap: 14px; }
.gs-row label { display: grid; gap: 6px; flex: 1 1 260px; min-width: 0; font-weight: 600; }
.gs-row .gs-short { flex: 0 0 110px; }
.gs-row .gs-name { flex: 1 1 130px; }
.gs select, .gs input[type="number"], .gs input[type="text"] { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.gs select { appearance: auto; }
.gs-checks { display: flex; flex-wrap: wrap; gap: 0 24px; margin-top: 12px; }
.gs-checks label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.gs input[type="checkbox"] { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.gs-step { margin-top: 18px; }
.gs .gs-label { margin-bottom: 8px; font-weight: 600; }
.gs pre { margin: 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.gs pre code { color: inherit; }
.gs button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.gs button:hover { border-color: var(--vp-c-brand-1); }
.gs :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .gs { padding: 14px; } }
@media print { .gs { display: none; } }
</style>
