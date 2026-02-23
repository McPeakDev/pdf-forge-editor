<script setup lang="ts">
import { ref } from "vue";
import { useEditorStore } from "../stores/editor";
import { useTheme } from "../composables/useTheme";
import { useTutorial } from "../composables/useTutorial";
import PdfForgeDownloadModal from "./PdfForgeDownloadModal.vue";

const store = useEditorStore();
const { theme, toggleTheme } = useTheme();
const { openTutorial } = useTutorial();

const showPresetMenu = ref(false);
const showHtmlModal = ref(false);
const showDownloadModal = ref(false);
const htmlBuffer = ref("");
const copyLabel = ref("⎘ Copy HTML");

const PRESETS = [
  { key: "invoicePreset", label: "Invoice" },
  { key: "reportPreset", label: "Report" },
  { key: "styledPreset", label: "Styled / Brochure" },
  { key: "allElementsPreset", label: "All Elements" },
  { key: "blankPreset", label: "Blank" },
];

function openHtmlModal() {
  htmlBuffer.value = store.getHtml();
  showHtmlModal.value = true;
}

function applyHtml() {
  store.loadHtml(htmlBuffer.value);
  showHtmlModal.value = false;
}

function copyHtml() {
  navigator.clipboard.writeText(store.getHtml()).then(() => {
    copyLabel.value = "✓ Copied";
    setTimeout(() => (copyLabel.value = "⎘ Copy HTML"), 2000);
  });
}

function downloadHtml() {
  const html = store.getHtml();
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${store.doc.title || "template"}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

function loadPreset(key: string) {
  store.loadPreset(key);
  showPresetMenu.value = false;
}

function onTitleChange(e: Event) {
  store.setTitle((e.target as HTMLInputElement).value);
}
</script>

<template>
  <header class="toolbar">
    <!-- Logo / brand -->
    <div class="brand">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <line x1="10" y1="9" x2="8" y2="9" />
      </svg>
      <span>PDF Forge Editor</span>
    </div>

    <!-- Document title -->
    <input
      class="title-input"
      :value="store.doc.title"
      @change="onTitleChange"
      placeholder="Template title…"
    />

    <!-- Undo / Redo -->
    <div class="toolbar-group" data-tour="undo-redo">
      <button
        :disabled="!store.canUndo"
        @click="store.undo()"
        title="Undo (Ctrl+Z)"
      >
        ↩ Undo
      </button>
      <button
        :disabled="!store.canRedo"
        @click="store.redo()"
        title="Redo (Ctrl+Y)"
      >
        ↪ Redo
      </button>
    </div>

    <!-- Presets -->
    <div class="toolbar-group relative" data-tour="presets">
      <button @click="showPresetMenu = !showPresetMenu">📄 Presets ▾</button>
      <div
        v-if="showPresetMenu"
        class="dropdown"
        @mouseleave="showPresetMenu = false"
      >
        <button
          v-for="p in PRESETS"
          :key="p.key"
          class="dropdown-item"
          @click="loadPreset(p.key)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <div class="spacer" />

    <!-- HTML actions -->
    <div class="toolbar-group" data-tour="export">
      <button @click="copyHtml()" title="Copy HTML to clipboard">{{ copyLabel }}</button>
      <button @click="downloadHtml()" title="Download as .html file">⬇ HTML</button>
      <button class="primary" @click="openHtmlModal()">&#60;/&#62; Edit HTML</button>
    </div>

    <!-- PDF Forge download -->
    <button data-tour="pf-download" @click="showDownloadModal = true" title="Download PDF Forge binaries" class="dl-btn">
      ⬇ PDF Forge
    </button>

    <!-- Theme toggle -->
    <button class="theme-btn" data-tour="theme" @click="toggleTheme()" :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'">
      {{ theme === 'dark' ? '☀' : '🌙' }}
    </button>

    <!-- Tutorial -->
    <button class="tour-btn" @click="openTutorial()" title="Open guided tour">? Tour</button>

    <!-- HTML edit modal -->
    <Teleport to="body">
      <div
        v-if="showHtmlModal"
        class="modal-backdrop"
        @click.self="showHtmlModal = false"
      >
        <div class="modal">
          <div class="modal-header">
            <span>Edit HTML</span>
            <button @click="showHtmlModal = false">✕</button>
          </div>
          <textarea v-model="htmlBuffer" spellcheck="false" />
          <div class="modal-footer">
            <button @click="showHtmlModal = false">Cancel</button>
            <button class="primary" @click="applyHtml()">Apply</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- PDF Forge releases modal -->
    <PdfForgeDownloadModal v-if="showDownloadModal" @close="showDownloadModal = false" />
  </header>
</template>

<style scoped>
.toolbar {
  height: var(--toolbar-h);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  flex-shrink: 0;
  z-index: 100;
}

.brand {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--accent);
  font-weight: 700;
  font-size: 12.5px;
  white-space: nowrap;
  margin-right: 6px;
  letter-spacing: 0.01em;
}
.brand svg {
  opacity: 0.85;
}

.title-input {
  width: 192px;
  flex-shrink: 0;
}

.toolbar-group {
  display: flex;
  gap: 4px;
  position: relative;
}

button[disabled] {
  opacity: 0.3;
  cursor: not-allowed;
  pointer-events: none;
}

/* Spacer for right-aligning HTML actions */
.spacer {
  flex: 1;
}

.dropdown {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 4px;
  z-index: 999;
  min-width: 180px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.5),
    0 2px 8px rgba(0, 0, 0, 0.3);
}

.dropdown-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 6px 10px;
  border-radius: 5px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--text);
  font-size: 12px;
}
.dropdown-item:hover {
  background: var(--surface3);
  border-color: var(--border);
}

/* ── HTML Modal ── */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  width: 720px;
  max-width: 95vw;
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--surface2);
}
.modal-header button {
  background: transparent;
  border: none;
  color: var(--text-dim);
  font-size: 14px;
  padding: 2px 6px;
}

.modal textarea {
  width: 100%;
  height: 400px;
  font-family: "Cascadia Code", "Fira Mono", "Consolas", monospace;
  font-size: 12px;
  line-height: 1.6;
  resize: vertical;
  background: var(--bg);
  border: none;
  border-radius: 0;
  color: var(--text);
  padding: 12px 16px;
}
.modal textarea:focus {
  box-shadow: none;
  border-color: transparent;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid var(--border);
  background: var(--surface2);
}

/* PDF Forge download & theme-toggle buttons */
.dl-btn {
  color: var(--accent);
  border-color: var(--accent);
  white-space: nowrap;
}
.dl-btn:hover { background: var(--accent-glow); }

.theme-btn {
  font-size: 15px;
  padding: 3px 8px;
  line-height: 1;
  border-color: var(--border);
  flex-shrink: 0;
}

.tour-btn {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border: 1px solid var(--accent);
  color: var(--accent);
  background: transparent;
  border-radius: 5px;
  white-space: nowrap;
  flex-shrink: 0;
}
.tour-btn:hover { background: var(--accent-glow); }
</style>
