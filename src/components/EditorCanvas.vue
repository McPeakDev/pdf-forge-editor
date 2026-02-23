<script setup lang="ts">
import { useEditorStore } from "../stores/editor";
import NodeRenderer from "./NodeRenderer.vue";
import type { PaletteItem } from "../types/template";

const store = useEditorStore();

// ── Keyboard shortcuts ───────────────────────────────────────────────
function onKeyDown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === "z") {
      e.preventDefault();
      store.undo();
    }
    if (e.key === "y") {
      e.preventDefault();
      store.redo();
    }
    if (e.key === "d" && store.selectedId) {
      e.preventDefault();
      store.duplicateNode(store.selectedId);
    }
  }
  if ((e.key === "Delete" || e.key === "Backspace") && store.selectedId) {
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
    e.preventDefault();
    store.removeNode(store.selectedId);
  }
}

// ── Drop on the canvas background (append to root) ───────────────────
function onCanvasDrop(e: DragEvent) {
  e.preventDefault();
  const paletteData = e.dataTransfer?.getData("palette-item");
  if (!paletteData) return;
  try {
    const item: PaletteItem = JSON.parse(paletteData);
    const node = store.makeNode(item.tag, {
      classes: item.defaultClasses,
      text: item.defaultText,
      children: item.defaultChildren ?? [],
      src: item.tag === "img" ? "" : undefined,
    });
    store.appendNode(node, null);
    store.selectNode(node.id);
  } catch {}
}

function deselect(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (!target.closest("[data-node-id]")) {
    store.selectNode(null);
  }
}

// ── A4 scale to fit ──────────────────────────────────────────────────
// The page is always 595.28 CSS px wide inside the scroll container.
</script>

<template>
  <div
    class="canvas-wrapper"
    data-tour="canvas"
    tabindex="0"
    @keydown="onKeyDown"
    @click="deselect"
    @dragover.prevent
    @drop.prevent="onCanvasDrop"
  >
    <div class="page-shadow-label">A4 — 595 × 842 pt</div>

    <!-- A4 page surface -->
    <div
      class="a4-page"
      :style="`width:${store.doc.pageWidth}px; min-height:${store.doc.pageHeight}px`"
    >
      <NodeRenderer
        v-for="node in store.doc.nodes"
        :key="node.id"
        :node="node"
        :depth="0"
      />

      <!-- Empty-doc prompt -->
      <div v-if="store.doc.nodes.length === 0" class="empty-doc">
        <p>Your template is empty.</p>
        <p>
          Drag elements from the left panel, or click a preset in the toolbar.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas-wrapper {
  flex: 1;
  overflow: auto;
  /* Subtle dot-grid background */
  background-color: #d9dde8;
  background-image: radial-gradient(circle, #b0b8cc 1px, transparent 1px);
  background-size: 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 32px;
  gap: 10px;
  outline: none;
}

.page-shadow-label {
  font-size: 10px;
  color: #8892aa;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 500;
  align-self: flex-start;
  margin-left: calc(50% - 297.64px);
}

.a4-page {
  background: #ffffff;
  /* Override dark-theme inherited text colour so page always reads black on white */
  color: #111827;
  font-size: 14px;
  line-height: 1.5;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.07),
    0 4px 12px rgba(0, 0, 0, 0.12),
    0 12px 40px rgba(0, 0, 0, 0.14);
  border-radius: 2px;
  position: relative;
  list-style-position: inside;
}

/* ── Tailwind-like preview CSS (matches pdf-forge logic) ── */
.a4-page :deep(ul) {
  list-style-type: disc;
  padding-left: 24px;
}
.a4-page :deep(ol) {
  list-style-type: decimal;
  padding-left: 24px;
}

/* table borders */
.a4-page :deep(table) {
  border-collapse: collapse;
}
.a4-page :deep(td),
.a4-page :deep(th) {
  border: 1px solid #e2e8f0;
}

.empty-doc {
  padding: 64px 48px;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
  line-height: 2.2;
}
.empty-doc p:first-child {
  font-weight: 500;
  color: #64748b;
  font-size: 15px;
}
</style>
