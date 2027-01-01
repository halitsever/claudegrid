<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { fix, type Symptom } from "../tmux-wheel";

const symptom = ref<Symptom>("commands");
const modern = ref(true);
const copied = ref(false);
const result = computed(() => fix(symptom.value, modern.value));
const asksVersion = computed(() => ["commands", "outer", "nothing", "short"].includes(symptom.value));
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
  <div class="tw">
    <label>What happens?
      <select v-model="symptom">
        <option value="commands">The wheel brings up old commands</option>
        <option value="outer">It shows text from before tmux</option>
        <option value="nothing">The wheel does nothing</option>
        <option value="program">I can't scroll in vim or less</option>
        <option value="select">I can't select text any more</option>
        <option value="stuck">I scrolled, now I can't type</option>
        <option value="short">It doesn't go back far enough</option>
        <option value="nested">I use tmux inside tmux (SSH)</option>
      </select>
    </label>
    <label v-if="asksVersion">What does <code>tmux -V</code> print?
      <select v-model="modern">
        <option :value="true">{{ symptom === "short" ? "3.7 or newer" : "3.8 or newer" }}</option>
        <option :value="false">{{ symptom === "short" ? "3.6 or older" : "3.7 or older" }}</option>
      </select>
    </label>
    <div aria-live="polite">
      <p>{{ result.why }}</p>
      <template v-if="result.code">
        <pre><code>{{ result.code }}</code></pre>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
      </template>
      <p>{{ result.note }}</p>
    </div>
  </div>
</template>

<style scoped>
.tw { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.tw p { margin: 12px 0 0; line-height: 1.6; }
.tw label { display: block; margin-bottom: 14px; font-weight: 600; }
.tw select { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; appearance: auto; }
.tw pre { margin: 12px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.tw pre code { color: inherit; white-space: inherit; }
.tw button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.tw button:hover { border-color: var(--vp-c-brand-1); }
.tw :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .tw { padding: 14px; } }
@media print { .tw { display: none; } }
</style>
