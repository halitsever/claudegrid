<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { parseWorktrees, removeCommands } from "../worktrees";

const text = ref(`/home/me/app           72c48cd [main]
/home/me/app-hotfix    1f0a2b3 [hotfix]
/home/me/app-login     9d41c07 [feature/login] prunable
/home/me/app-usb       72c48cd [archive] locked
/home/me/app-try       4be1a90 (detached HEAD)`);
const chosen = ref<string[]>(["/home/me/app-hotfix", "/home/me/app-login"]);
const withBranch = ref(true);
const copied = ref(false);

const all = computed(() => parseWorktrees(text.value));
const linked = computed(() => all.value.filter((w) => !w.main));
const picked = computed(() => linked.value.filter((w) => chosen.value.includes(w.path)));
const check = computed(() => removeCommands(all.value, new Set(chosen.value), withBranch.value).join("\n"));
const missing = computed(() => linked.value.filter((w) => w.prunable && !chosen.value.includes(w.path)));

watch(linked, (list) => { chosen.value = chosen.value.filter((p) => list.some((w) => w.path === p)); });
watch(check, () => { copied.value = false; });

const about = (w: { branch: string | null; locked: boolean; prunable: boolean }) =>
  [w.branch ? `branch ${w.branch}` : "no branch", w.prunable && "folder is gone", w.locked && "locked"].filter(Boolean).join(", ");

async function copy() {
  try {
    await navigator.clipboard.writeText(check.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="wt">
    <label class="wt-label" for="wt-in">Run <code>git worktree list</code> and paste what it prints</label>
    <textarea id="wt-in" v-model="text" rows="6" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <p v-if="!all.length" role="status">There is no worktree in this text. A line looks like <code>/home/me/app 72c48cd [main]</code>.</p>
    <p v-else-if="!linked.length" role="status">This is only the main worktree. There is nothing to remove.</p>
    <template v-else>
      <fieldset>
        <legend>Which ones should go?</legend>
        <label v-for="w in linked" :key="w.path"><input v-model="chosen" type="checkbox" :value="w.path" /><span><b>{{ w.path }}</b><br />{{ about(w) }}</span></label>
      </fieldset>
      <fieldset>
        <label><input v-model="withBranch" type="checkbox" /><span>Delete their branches too, if they are merged</span></label>
      </fieldset>
      <div aria-live="polite">
        <pre v-if="check"><code>{{ check }}</code></pre>
        <p v-else>Tick a worktree to see its commands.</p>
        <p v-if="picked.some((w) => w.prunable) && missing.length" class="wt-warn">prune clears the record of every missing folder, also {{ missing.map((w) => w.path).join(", ") }}.</p>
        <p v-if="picked.some((w) => !w.branch && !w.prunable)" class="wt-warn">A worktree without a branch can hold commits that nothing else points to. Look at <code>git log</code> in that folder first.</p>
      </div>
      <button v-if="check" type="button" class="wt-copy" @click="copy">{{ copied ? "Copied" : check.includes("\n") ? "Copy commands" : "Copy command" }}</button>
    </template>
  </div>
</template>

<style scoped>
.wt { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.wt p { margin: 12px 0 0; line-height: 1.6; }
.wt-label { display: block; margin-bottom: 8px; font-weight: 600; }
.wt textarea { display: block; width: 100%; padding: 10px 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font: 13px/1.6 var(--vp-font-family-mono); resize: vertical; }
.wt fieldset { margin: 18px 0 0; padding: 0; border: 0; }
.wt legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.wt fieldset label { display: flex; align-items: center; padding: 6px 0; gap: 10px; min-height: 40px; cursor: pointer; }
.wt fieldset b { font: 600 14px var(--vp-font-family-mono); overflow-wrap: anywhere; }
.wt fieldset span { color: var(--vp-c-text-2); font-size: 14px; }
.wt input { flex: none; width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
.wt-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.wt button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.wt button:hover { border-color: var(--vp-c-brand-1); }
.wt :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.wt pre { margin: 16px 0 0; padding: 12px; overflow-x: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.wt pre code { color: inherit; }
.wt .wt-warn { padding: 10px 12px; border-radius: 6px; background: var(--vp-c-warning-soft); font-size: 15px; }
.wt .wt-copy { margin-top: 12px; }
@media (max-width: 640px) { .wt { padding: 14px; } }
@media print { .wt { display: none; } }
</style>
