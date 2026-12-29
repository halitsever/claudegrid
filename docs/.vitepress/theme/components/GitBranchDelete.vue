<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { remove, WHERES, type Where } from "../git-branch";

const where = ref<Where>("local");
const branch = ref("my-feature");
const force = ref(false);
const copied = ref(false);
const answer = computed(() => remove(where.value, branch.value, force.value));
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
  <div class="gb">
    <label>What do you want to delete?
      <select v-model="where"><option v-for="[id, text] in WHERES" :key="id" :value="id">{{ text }}</option></select>
    </label>
    <label v-if="where !== 'gone'">Name of the branch<input v-model="branch" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label v-if="where === 'local' || where === 'both'" class="gb-check"><input v-model="force" type="checkbox" />Even if its commits aren't merged</label>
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
.gb { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.gb p { margin: 12px 0 0; line-height: 1.6; }
.gb label { display: grid; gap: 6px; margin-bottom: 14px; font-weight: 600; }
.gb select, .gb input[type="text"] { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.gb select { appearance: auto; }
.gb input[type="text"] { font-family: var(--vp-font-family-mono); font-size: 15px; }
.gb .gb-check { display: flex; align-items: center; gap: 10px; min-height: 40px; margin: 0; font-weight: 400; cursor: pointer; }
.gb-check input { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.gb pre { margin: 10px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.gb pre code { color: inherit; white-space: inherit; }
.gb button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.gb button:hover { border-color: var(--vp-c-brand-1); }
.gb :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .gb { padding: 14px; } }
@media print { .gb { display: none; } }
</style>
