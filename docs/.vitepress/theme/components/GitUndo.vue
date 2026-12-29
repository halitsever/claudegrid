<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { KEEPS, undo, WHATS, type What } from "../git-undo";

const what = ref<What>("commit");
const pushed = ref(false);
const keep = ref(true);
const count = ref(2);
const copied = ref(-1);
const canPush = computed(() => WHATS.find(([id]) => id === what.value)![2]);
const asksKeep = computed(() => KEEPS.includes(what.value) && !pushed.value);
const list = computed(() => undo(what.value, canPush.value && pushed.value, keep.value, count.value));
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
  <div class="gu">
    <div class="gu-row">
      <label>What do you want to undo?
        <select v-model="what"><option v-for="[id, text] in WHATS" :key="id" :value="id">{{ text }}</option></select>
      </label>
      <label v-if="what === 'commits'" class="gu-short">How many? <input v-model="count" type="number" min="2" max="99" inputmode="numeric" /></label>
    </div>
    <fieldset v-if="canPush">
      <legend>Is it pushed?</legend>
      <label><input v-model="pushed" type="radio" name="gu-pushed" :value="false" />No, only on my computer</label>
      <label><input v-model="pushed" type="radio" name="gu-pushed" :value="true" />Yes</label>
    </fieldset>
    <fieldset v-if="asksKeep">
      <legend>What about the changes in it?</legend>
      <label><input v-model="keep" type="radio" name="gu-keep" :value="true" />Keep them</label>
      <label><input v-model="keep" type="radio" name="gu-keep" :value="false" />Throw them away</label>
    </fieldset>
    <div aria-live="polite">
      <div v-for="(u, i) in list" :key="u.code" class="gu-fix">
        <pre><code>{{ u.code }}</code></pre>
        <button type="button" @click="copy(i)">{{ copied === i ? "Copied" : "Copy" }}</button>
        <p>{{ u.note }}</p>
        <p v-if="u.warn"><strong>Careful:</strong> {{ u.warn }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gu { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.gu p { margin: 12px 0 0; line-height: 1.6; }
.gu-row { display: flex; flex-wrap: wrap; gap: 14px; }
.gu-row label { display: grid; gap: 6px; flex: 1 1 280px; min-width: 0; font-weight: 600; }
.gu-row .gu-short { flex: 0 0 110px; }
.gu select, .gu input[type="number"] { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.gu select { appearance: auto; }
.gu fieldset { display: flex; flex-wrap: wrap; gap: 0 24px; margin: 16px 0 0; padding: 0; border: 0; }
.gu legend { padding: 0; font-weight: 600; }
.gu fieldset label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.gu input[type="radio"] { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.gu-fix { margin-top: 20px; }
.gu pre { margin: 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.gu pre code { color: inherit; }
.gu button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.gu button:hover { border-color: var(--vp-c-brand-1); }
.gu :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .gu { padding: 14px; } }
@media print { .gu { display: none; } }
</style>
