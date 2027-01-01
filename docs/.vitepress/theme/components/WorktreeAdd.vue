<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { KINDS, addCommand, defaultFolder, type Kind } from "../worktree-add";

const kind = ref<Kind>("new");
const name = ref("fix-login");
const from = ref("origin/main");
const folder = ref("");
const copied = ref("");

const result = computed(() => addCommand(kind.value, name.value, from.value, folder.value));
const suggested = computed(() => defaultFolder(name.value.trim() || "fix-login"));
watch(result, () => { copied.value = ""; });
watch(kind, (now, old) => {
  if (now === "commit" && name.value === "fix-login") name.value = "v1.4.0";
  if (old === "commit" && name.value === "v1.4.0") name.value = "fix-login";
});

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = text;
  } catch {
    copied.value = "";
  }
}
</script>

<template>
  <div class="wa">
    <fieldset>
      <legend>What should the new folder hold?</legend>
      <label v-for="[id, text] in KINDS" :key="id"><input v-model="kind" type="radio" name="wa-kind" :value="id" /> {{ text }}</label>
    </fieldset>
    <div class="wa-fields">
      <label>{{ kind === "commit" ? "Tag or commit" : "Branch" }} <input v-model="name" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label v-if="kind === 'new'">Start from <input v-model="from" type="text" placeholder="current commit" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label>Folder <input v-model="folder" type="text" :placeholder="suggested" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    </div>
    <div aria-live="polite">
      <p v-if="result.error" class="wa-warn">{{ result.error }}</p>
      <template v-else>
        <div v-for="[label, code] in [['Create it', result.add], ['Go there', result.enter], ['When you are done', result.remove]]" :key="label" class="wa-step">
          <b>{{ label }}</b>
          <pre tabindex="0"><code>{{ code }}</code></pre>
          <button type="button" :aria-label="`Copy: ${label}`" @click="copy(code)">{{ copied === code ? "Copied" : "Copy" }}</button>
        </div>
        <p v-for="n in result.notes" :key="n">{{ n }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wa { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); font-size: 15px; }
.wa fieldset { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; margin: 0; padding: 0; border: 0; min-width: 0; }
.wa legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.wa fieldset label { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.wa input[type="radio"] { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.wa-fields { display: flex; flex-wrap: wrap; gap: 12px; margin: 10px 0 4px; }
.wa-fields label { display: grid; flex: 1 1 170px; gap: 4px; min-width: 0; font-weight: 600; }
.wa-fields input { width: 100%; min-width: 0; height: 42px; padding: 0 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font: 400 16px var(--vp-font-family-mono); }
.wa-step { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; margin-top: 14px; }
.wa-step b { grid-column: 1 / -1; font-weight: 600; }
.wa pre { margin: 0; padding: 10px 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.wa pre code { color: inherit; white-space: pre-wrap; overflow-wrap: anywhere; }
.wa button { min-width: 76px; min-height: 42px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.wa button:hover { border-color: var(--vp-c-brand-1); }
.wa p { margin: 12px 0 0; line-height: 1.6; }
.wa .wa-warn { padding: 10px 12px; border-radius: 6px; background: var(--vp-c-warning-soft); }
.wa :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .wa { padding: 14px; } .wa fieldset { grid-template-columns: 1fr; } }
@media print { .wa { display: none; } }
</style>
