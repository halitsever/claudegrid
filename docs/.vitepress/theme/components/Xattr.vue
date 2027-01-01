<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { write, type Goal } from "../xattr";

const goal = ref<Goal>("quarantine");
const path = ref("/Applications/My App.app");
const name = ref("com.apple.metadata:_kMDItemUserTags");
const copied = ref(false);
const result = computed(() => write(goal.value, path.value, name.value));
watch(result, () => { copied.value = false; });

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value.code);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="xa">
    <label>What do you want to do?
      <select v-model="goal">
        <option value="quarantine">Remove the download mark</option>
        <option value="list">See all attributes</option>
        <option value="origin">See where a file came from</option>
        <option value="one">Remove one attribute</option>
        <option value="all">Remove all attributes</option>
      </select>
    </label>
    <label>File or app <input v-model="path" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label v-if="goal === 'one'">Attribute <input v-model="name" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <div aria-live="polite">
      <p v-if="result.error">{{ result.error }}</p>
      <template v-else>
        <pre><code>{{ result.code }}</code></pre>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
        <p>{{ result.note }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.xa { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.xa p { margin: 12px 0 0; line-height: 1.6; }
.xa label { display: grid; gap: 6px; margin-bottom: 14px; font-weight: 600; }
.xa select, .xa textarea, .xa input[type="text"] { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.xa select { appearance: auto; }
.xa textarea { min-height: 96px; padding: 10px 12px; font-family: var(--vp-font-family-mono); font-size: 14px; line-height: 1.6; }
.xa ul { margin: 0; padding: 0; list-style: none; }
.xa li { margin: 0; padding: 12px 0; border-top: 1px solid var(--vp-c-divider); line-height: 1.6; overflow-wrap: anywhere; }
.xa li strong { display: block; font-size: 15px; }
.xa pre { margin: 10px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.xa pre code { color: inherit; white-space: inherit; }
.xa button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.xa button:hover { border-color: var(--vp-c-brand-1); }
.xa :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .xa { padding: 14px; } }
@media print { .xa { display: none; } }
</style>
