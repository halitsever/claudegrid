<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { fixes, type Place } from "../xterm-ghostty";

const places: [Place, string][] = [
  ["ssh", "After I connect with SSH"],
  ["server", "I am on the server now and need it to work"],
  ["sudo", "Only with sudo or as root"],
  ["locked", "I can't change anything on the server"],
];
const place = ref<Place>("ssh");
const newer = ref(true);
const host = ref("user@example.com");
const copied = ref(-1);
const list = computed(() => fixes(place.value, newer.value, host.value));
watch(list, () => { copied.value = -1; });

async function copy(i: number) {
  try {
    await navigator.clipboard.writeText(list.value[i].code);
    copied.value = i;
  } catch {
    copied.value = -1;
  }
}
</script>

<template>
  <div class="gt">
    <fieldset>
      <legend>Where do you see the error?</legend>
      <label v-for="[id, text] in places" :key="id"><input v-model="place" type="radio" name="gt-place" :value="id" />{{ text }}</label>
    </fieldset>
    <div v-if="place === 'ssh' || place === 'locked'" class="gt-row">
      <label>Server <input v-model="host" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label v-if="place === 'ssh'">Ghostty version
        <select v-model="newer"><option :value="true">1.4 or newer</option><option :value="false">Older</option></select>
      </label>
    </div>
    <div aria-live="polite">
      <div v-for="(fix, i) in list" :key="fix.where" class="gt-fix">
        <p class="gt-label">{{ fix.where }}</p>
        <pre><code>{{ fix.code }}</code></pre>
        <button type="button" @click="copy(i)">{{ copied === i ? "Copied" : "Copy" }}</button>
        <p>{{ fix.note }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gt { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.gt p { margin: 12px 0 0; line-height: 1.6; }
.gt fieldset { margin: 0; padding: 0; border: 0; }
.gt legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.gt fieldset label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.gt input[type="radio"] { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.gt-row { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 12px; }
.gt-row label { display: grid; gap: 6px; font-size: 14px; font-weight: 600; }
.gt select, .gt input[type="text"] { min-height: 42px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 15px; font-weight: 400; }
.gt select { appearance: auto; }
.gt-fix { margin-top: 20px; }
.gt .gt-label { font-weight: 600; }
.gt pre { margin: 10px 0 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.gt pre code { color: inherit; }
.gt button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.gt button:hover { border-color: var(--vp-c-brand-1); }
.gt :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .gt { padding: 14px; } .gt-row label { width: 100%; } }
@media print { .gt { display: none; } }
</style>
