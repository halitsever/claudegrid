<script setup lang="ts">
import { computed, ref } from "vue";
import { BASES, startCommands, type Base } from "../worktree-start";

const base = ref<Base>("default");
const name = ref("feature-auth");
const pr = ref("1234");
const branch = ref("fix-login");
const files = ref(".env");
const copied = ref("");
const answer = computed(() => startCommands(base.value, name.value, pr.value, branch.value, files.value));

async function copy(title: string, code: string) {
  await navigator.clipboard.writeText(code);
  copied.value = title;
  setTimeout(() => { copied.value = ""; }, 1500);
}
</script>

<template>
  <div class="ws">
    <label>Start from
      <select v-model="base"><option v-for="[id, text] in BASES" :key="id" :value="id">{{ text }}</option></select>
    </label>
    <label v-if="base === 'pr'">Pull request<input v-model="pr" type="text" spellcheck="false" autocomplete="off" /></label>
    <label v-else-if="base === 'branch'">Branch<input v-model="branch" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label v-else>Name of the worktree<input v-model="name" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    <label>Ignored files to take along<input v-model="files" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder=".env .env.local" /></label>
    <p v-if="answer.error" role="alert">{{ answer.error }}</p>
    <div v-for="s in answer.steps" :key="s.title" class="ws-step">
      <p class="ws-title">{{ s.title }}</p>
      <pre><code>{{ s.code }}</code></pre>
      <button type="button" @click="copy(s.title, s.code)">{{ copied === s.title ? "Copied" : "Copy" }}</button>
      <p v-if="s.note" class="ws-note">{{ s.note }}</p>
    </div>
  </div>
</template>

<style scoped>
.ws { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.ws p { margin: 0; line-height: 1.6; }
.ws label { display: grid; gap: 6px; margin-bottom: 14px; font-weight: 600; }
.ws :is(select, input) { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 16px; font-weight: 400; }
.ws select { appearance: auto; }
.ws input { font-family: var(--vp-font-family-mono); }
.ws-step { margin-top: 18px; }
.ws .ws-title { font-weight: 600; }
.ws pre { margin: 8px 0 0; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 14px; line-height: 1.7; }
.ws pre code { padding: 0; background: none; color: inherit; white-space: inherit; }
.ws button { min-height: 38px; margin-top: 8px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.ws button:hover { border-color: var(--vp-c-brand-1); }
.ws :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.ws .ws-note { margin-top: 8px; font-size: 15px; color: var(--vp-c-text-2); }
@media (max-width: 640px) { .ws { padding: 14px; } }
</style>
