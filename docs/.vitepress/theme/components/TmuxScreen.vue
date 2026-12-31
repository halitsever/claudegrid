<script setup lang="ts">
import { computed, ref } from "vue";
import { find } from "../tmux-screen";

const text = ref("");
const all = ref(false);
const found = computed(() => find(text.value));
const rows = computed(() => (all.value || text.value.trim() ? found.value.rows : found.value.rows.slice(0, 5)));
const examples = ["Ctrl-a S", "Ctrl-b %", "screen -r", "split", "x"];
</script>

<template>
  <div class="tk">
    <label for="tk-in">Type a key, a command or what you want to do</label>
    <input id="tk-in" v-model="text" type="text" placeholder="Ctrl-a S" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <p class="tk-try">Try <button v-for="e in examples" :key="e" type="button" @click="text = e">{{ e }}</button></p>
    <div aria-live="polite">
      <p v-if="found.trap" class="tk-trap"><b>{{ found.key }} is not the same in both.</b> After the prefix it {{ found.trap.tmux }} in tmux. In screen it {{ found.trap.screen }}.</p>
      <p v-if="!rows.length && !found.trap">Nothing in this list matches. Press <kbd>Ctrl-b</kbd> <kbd>?</kbd> in tmux or <kbd>Ctrl-a</kbd> <kbd>?</kbd> in screen to see all keys.</p>
      <dl>
        <div v-for="row in rows" :key="row.goal" class="tk-row">
          <dt>{{ row.goal }}</dt>
          <dd v-for="name in (['tmux', 'screen'] as const)" :key="name">
            <span class="tk-name">{{ name }}</span>
            <span class="tk-how">
              <span v-if="row[name].key"><kbd>{{ name === "tmux" ? "Ctrl-b" : "Ctrl-a" }}</kbd> <kbd>{{ row[name].key }}</kbd></span>
              <code v-if="row[name].cmd">{{ row[name].cmd }}</code>
              <span v-if="!row[name].key && !row[name].cmd">not built in</span>
            </span>
          </dd>
          <dd v-if="row.note" class="tk-note">{{ row.note }}</dd>
        </div>
      </dl>
    </div>
    <button v-if="!text.trim()" type="button" class="tk-all" :aria-expanded="all" @click="all = !all">{{ all ? "Show fewer" : `Show all ${found.rows.length}` }}</button>
  </div>
</template>

<style scoped>
.tk { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.tk p { margin: 12px 0 0; line-height: 1.6; }
.tk label { display: block; margin-bottom: 8px; font-weight: 600; }
.tk input { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 16px var(--vp-font-family-mono); }
.tk-try { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; }
.tk button { min-height: 36px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; }
.tk-try button { font-family: var(--vp-font-family-mono); }
.tk button:hover { border-color: var(--vp-c-brand-1); }
.tk :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.tk dl { margin: 16px 0 0; }
.tk-row { padding: 14px 0; border-top: 1px solid var(--vp-c-divider); }
.tk dt { margin: 0 0 6px; font-weight: 600; }
.tk dd { display: flex; gap: 12px; margin: 6px 0 0; line-height: 1.6; }
.tk-name { flex: none; width: 56px; color: var(--vp-c-text-2); font-size: 14px; }
.tk-how { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; min-width: 0; }
.tk kbd { padding: 2px 8px; border: 1px solid var(--vp-c-divider); border-bottom-width: 2px; border-radius: 5px; background: var(--vp-c-bg); font: 600 14px var(--vp-font-family-mono); }
.tk code { font-size: 13.5px; overflow-wrap: anywhere; }
.tk .tk-note { color: var(--vp-c-text-2); font-size: 14px; }
.tk-all { margin-top: 4px; }
@media (max-width: 640px) { .tk { padding: 14px; } }
</style>
