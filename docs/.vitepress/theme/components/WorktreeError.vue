<script setup lang="ts">
import { computed, ref } from "vue";
import { explainError } from "../worktree-add";

const text = ref("fatal: 'main' is already used by worktree at '/home/me/code/app'");
const fix = computed(() => explainError(text.value));
</script>

<template>
  <div class="we">
    <label for="we-in">Paste the error</label>
    <textarea id="we-in" v-model="text" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <div aria-live="polite">
      <template v-if="fix">
        <p><b>{{ fix.title }}</b></p>
        <p>{{ fix.why }}</p>
        <pre tabindex="0"><code>{{ fix.code }}</code></pre>
      </template>
      <p v-else-if="text.trim()">This one is not in the list. Look for the line that starts with <code>fatal:</code> and paste that.</p>
    </div>
  </div>
</template>

<style scoped>
.we { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.we label { display: block; margin-bottom: 8px; font-weight: 600; }
.we textarea { display: block; width: 100%; padding: 10px 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font: 16px/1.5 var(--vp-font-family-mono); resize: vertical; }
.we p { margin: 12px 0 0; line-height: 1.6; overflow-wrap: anywhere; }
.we pre { margin: 14px 0 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.we pre code { color: inherit; }
.we :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .we { padding: 14px; } }
@media print { .we { display: none; } }
</style>
