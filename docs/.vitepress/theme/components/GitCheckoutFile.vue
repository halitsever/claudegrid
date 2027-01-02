<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { GOALS, takeFile, type Goal } from "../git-checkout-file";

const goal = ref<Goal>("file");
const source = ref("origin/main");
const path = ref("src/app.js");
const copied = ref(false);
const answer = computed(() => takeFile(goal.value, source.value, path.value));
watch(answer, () => { copied.value = false; });

async function copy() {
  try {
    await navigator.clipboard.writeText(answer.value.code);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="gf">
    <label>What do you want?
      <select v-model="goal"><option v-for="[id, text] in GOALS" :key="id" :value="id">{{ text }}</option></select>
    </label>
    <label>Branch, tag or commit to take it from<input v-model="source" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label>{{ goal === "folder" ? "The folder" : "The file" }}<input v-model="path" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <div aria-live="polite">
      <p v-if="answer.error">{{ answer.error }}</p>
      <template v-else>
        <pre><code>{{ answer.code }}</code></pre>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
        <p v-for="n in answer.notes" :key="n">{{ n }}</p>
        <p v-if="answer.warn"><strong>Careful:</strong> {{ answer.warn }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.gf { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.gf p { margin: 12px 0 0; line-height: 1.6; }
.gf label { display: grid; gap: 6px; margin-bottom: 14px; font-weight: 600; }
.gf select, .gf input { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.gf select { appearance: auto; }
.gf input { font-family: var(--vp-font-family-mono); font-size: 15px; }
.gf pre { margin: 10px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.gf pre code { color: inherit; white-space: inherit; }
.gf button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.gf button:hover { border-color: var(--vp-c-brand-1); }
.gf :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .gf { padding: 14px; } }
@media print { .gf { display: none; } }
</style>
