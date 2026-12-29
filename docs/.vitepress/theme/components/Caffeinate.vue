<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { write, type Until } from "../caffeinate";

const until = ref<Until>("command");
const time = ref("2h");
const command = ref("npm run build && npm test");
const app = ref("rsync");
const display = ref(false);
const copied = ref(false);
const result = computed(() => write(until.value, { time: time.value, command: command.value, app: app.value, display: display.value }));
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
  <div class="cf">
    <label>Keep the Mac awake
      <select v-model="until">
        <option value="command">while a command runs</option>
        <option value="time">for a certain time</option>
        <option value="app">until a running program ends</option>
        <option value="stop">until I stop it</option>
      </select>
    </label>
    <label v-if="until === 'time'">How long? <input v-model="time" type="text" autocomplete="off" /></label>
    <label v-if="until === 'command'">Your command <input v-model="command" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label v-if="until === 'app'">Name of the program <input v-model="app" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label class="cf-check"><input v-model="display" type="checkbox" />Keep the screen on too</label>
    <div aria-live="polite">
      <p v-if="result.error">{{ result.error }}</p>
      <template v-else>
        <pre><code>{{ result.code }}</code></pre>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
        <p v-for="n in result.notes" :key="n">{{ n }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cf { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.cf p { margin: 12px 0 0; line-height: 1.6; }
.cf label { display: grid; gap: 6px; margin-bottom: 14px; font-weight: 600; }
.cf select, .cf input[type="text"] { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.cf select { appearance: auto; }
.cf .cf-check { display: flex; align-items: center; gap: 10px; min-height: 40px; margin: 0; font-weight: 400; cursor: pointer; }
.cf-check input { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.cf pre { margin: 10px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.cf pre code { color: inherit; white-space: inherit; }
.cf button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.cf button:hover { border-color: var(--vp-c-brand-1); }
.cf :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .cf { padding: 14px; } }
@media print { .cf { display: none; } }
</style>
