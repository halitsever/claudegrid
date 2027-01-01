<script setup lang="ts">
import { computed, ref } from "vue";
import { read } from "../xattr";

const output = ref("com.apple.provenance: \ncom.apple.quarantine: 0083;6777a1c0;Safari;");
const found = computed(() => read(output.value));
</script>

<template>
  <div class="xa">
    <label>What xattr -l printed
      <textarea v-model="output" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    </label>
    <div aria-live="polite">
      <p v-if="!found.length">No attribute found in this text. If xattr printed nothing, the file has none.</p>
      <ul v-else>
        <li v-for="f in found" :key="f.name"><strong>{{ f.name }}</strong>{{ f.text }}</li>
      </ul>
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
