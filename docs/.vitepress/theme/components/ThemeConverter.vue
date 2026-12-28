<script setup lang="ts">
import { computed, ref } from "vue";
import { convert, fileName } from "../iterm-colors";

const SAMPLE = ["#1d1f21", "#cc6666", "#b5bd68", "#f0c674", "#81a2be", "#b294bb", "#8abeb7", "#c5c8c6", "#666666", "#d54e53", "#b9ca4a", "#e7c547", "#7aa6da", "#c397d8", "#70c0b1", "#eaeaea"];
const xml = ref("");
const name = ref("my-theme");
const mode = ref<"Dark" | "Light">("Dark");
const copied = ref(false);

const plain = computed(() => convert(xml.value));
const theme = computed(() => (plain.value?.both ? convert(xml.value, mode.value) : plain.value));
const file = computed(() => fileName(name.value) + (plain.value?.both ? ` ${mode.value}` : ""));
const text = computed(() => (theme.value ? theme.value.lines.join("\n") + "\n" : ""));
const palette = computed(() => SAMPLE.map((color, i) => theme.value?.colors[`Ansi ${i} Color`] ?? color));
const back = computed(() => theme.value?.colors["Background Color"] ?? "#1d1f21");
const front = computed(() => theme.value?.colors["Foreground Color"] ?? "#c5c8c6");

async function open(event: Event) {
  const picked = (event.target as HTMLInputElement).files?.[0];
  if (!picked) return;
  xml.value = await picked.text();
  name.value = fileName(picked.name);
  copied.value = false;
}

async function copy() {
  try {
    await navigator.clipboard.writeText(text.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}

function save() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text.value], { type: "application/octet-stream" }));
  link.download = file.value;
  link.click();
  URL.revokeObjectURL(link.href);
}
</script>

<template>
  <div class="tc">
    <label class="tc-file">Your .itermcolors file<input type="file" accept=".itermcolors,.plist,.xml" @change="open" /></label>
    <p class="tc-small">The file is read in your browser and is not uploaded.</p>
    <p v-if="xml && !theme" role="alert">There are no iTerm2 colors in this file. Export one from Settings &gt; Profiles &gt; Colors &gt; Color Presets.</p>
    <template v-if="theme">
      <label v-if="plain?.both" class="tc-mode">This preset has two sets
        <select v-model="mode"><option>Dark</option><option>Light</option></select>
      </label>
      <div class="tc-view" :style="{ background: back, color: front }" aria-hidden="true">
        <p><span :style="{ color: palette[2] }">~/project</span> <span :style="{ color: palette[4] }">main</span> $ git status</p>
        <p><span :style="{ color: palette[1] }">modified:</span> src/index.ts</p>
        <div class="tc-colors"><i v-for="(color, i) in palette" :key="i" :style="{ background: color }"></i></div>
      </div>
      <pre tabindex="0" aria-label="Ghostty theme"><code>{{ text }}</code></pre>
      <div class="tc-buttons">
        <button type="button" @click="save">Save the theme</button>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
      </div>
      <p>Put the file in <code>~/.config/ghostty/themes/</code>, without an extension, and add this line to your Ghostty config:</p>
      <pre><code>theme = {{ file }}</code></pre>
      <p v-if="theme.calibrated" class="tc-small">Some colors in this preset are saved as "Calibrated" and not as sRGB, so they can look slightly different in Ghostty.</p>
    </template>
  </div>
</template>

<style scoped>
.tc { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
.tc p { margin: 12px 0 0; line-height: 1.6; }
.tc label { display: grid; gap: 8px; font-weight: 600; }
.tc input { max-width: 100%; min-height: 40px; font-size: 15px; font-weight: 400; }
.tc input::file-selector-button { min-height: 38px; margin-right: 12px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 500 14px var(--vp-font-family-base); cursor: pointer; }
.tc .tc-small { margin-top: 6px; color: var(--vp-c-text-2); font-size: 14px; }
.tc .tc-mode { margin-top: 16px; font-size: 14px; }
.tc select { width: 160px; min-height: 42px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 15px; appearance: auto; }
.tc-view { margin-top: 16px; padding: 14px 16px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font: 14px/1.7 var(--vp-font-family-mono); }
.tc-view p { margin: 0; }
.tc-colors { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; margin-top: 12px; }
.tc-colors i { height: 20px; border-radius: 3px; }
.tc pre { max-height: 260px; margin: 12px 0 0; padding: 12px; overflow: auto; border-radius: 6px; background: #16181d; color: #d7dae0; font-size: 13px; line-height: 1.7; }
.tc pre code { color: inherit; }
.tc-buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.tc button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); font-size: 14px; font-weight: 500; }
.tc button:hover { border-color: var(--vp-c-brand-1); }
.tc :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .tc { padding: 14px; } }
@media print { .tc { display: none; } }
</style>
