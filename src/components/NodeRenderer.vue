<script setup lang="ts">
/**
 * NodeRenderer — recursive component that renders a single TemplateNode
 * for the WYSIWYG canvas.  It uses the node's `classes` and `inlineStyle`
 * directly so the preview matches what pdf-forge will produce.
 */
import { computed, ref } from "vue";
import { useEditorStore } from "../stores/editor";
import type { TemplateNode } from "../types/template";

const props = defineProps<{ node: TemplateNode; depth?: number }>();
const store = useEditorStore();

const depth = computed(() => props.depth ?? 0);
const isSelected = computed(() => store.selectedId === props.node.id);

function select(e: MouseEvent) {
  e.stopPropagation();
  store.selectNode(props.node.id);
}

// ── Inline text editing ─────────────────────────────────────────────
const editing = ref(false);
const editContent = ref("");

const TEXT_TAGS = new Set(["h1", "h2", "h3", "p", "li", "td", "th", "span"]);
const canEditText = computed(
  () => TEXT_TAGS.has(props.node.tag) && props.node.children.length === 0,
);

function startEdit(e: MouseEvent) {
  if (!canEditText.value) {
    select(e);
    return;
  }
  e.stopPropagation();
  store.selectNode(props.node.id);
  editContent.value = props.node.text;
  editing.value = true;
}

function commitEdit() {
  store.updateNode(props.node.id, { text: editContent.value });
  editing.value = false;
}

// ── Drag-and-drop reordering ────────────────────────────────────────
const isDragOver = ref(false);

function onDragStart(e: DragEvent) {
  e.stopPropagation();
  e.dataTransfer?.setData("move-node-id", props.node.id);
}

function onDragOver(e: DragEvent) {
  e.preventDefault();
  e.stopPropagation();
  isDragOver.value = true;
}

function onDragLeave() {
  isDragOver.value = false;
}

function onDrop(e: DragEvent) {
  e.preventDefault();
  e.stopPropagation();
  isDragOver.value = false;

  const moveId = e.dataTransfer?.getData("move-node-id");
  if (moveId && moveId !== props.node.id) {
    // Insert moved node after this node
    const movedNode = store.findNode(moveId);
    if (movedNode) {
      store.removeNode(moveId);
      store.insertAfter(JSON.parse(JSON.stringify(movedNode)), props.node.id);
      store.selectNode(moveId);
    }
    return;
  }

  // Drop from element palette
  const paletteData = e.dataTransfer?.getData("palette-item");
  if (paletteData) {
    try {
      const item = JSON.parse(paletteData);
      const node = store.makeNode(item.tag, {
        classes: item.defaultClasses,
        text: item.defaultText,
        children:
          item.defaultChildren?.map((c: TemplateNode) => ({
            ...c,
            id: store.makeNode(c.tag).id,
          })) ?? [],
        src: item.tag === "img" ? "" : undefined,
      });
      store.insertAfter(node, props.node.id);
      store.selectNode(node.id);
    } catch {}
  }
}

// ── Tag colour coding ───────────────────────────────────────────────
const TAG_COLORS: Record<string, string> = {
  div: "#4f8ef7",
  span: "#a78bfa",
  h1: "#f97316",
  h2: "#f97316",
  h3: "#f97316",
  p: "#22d3ee",
  ul: "#4ade80",
  ol: "#4ade80",
  li: "#86efac",
  table: "#fbbf24",
  tr: "#fde68a",
  td: "#fef3c7",
  th: "#fcd34d",
  img: "#f472b6",
};
const tagColor = computed(() => TAG_COLORS[props.node.tag] ?? "#94a3b8");

// ── Map Tailwind colour classes to CSS for the preview ──────────────
const TAILWIND_COLOR_MAP: Record<string, string> = {
  "text-red-500": "color:#ef4444",
  "text-red-700": "color:#b91c1c",
  "text-blue-500": "color:#3b82f6",
  "text-blue-700": "color:#1d4ed8",
  "text-green-500": "color:#22c55e",
  "text-green-700": "color:#15803d",
  "text-gray-500": "color:#6b7280",
  "text-gray-700": "color:#374151",
  "bg-gray-100": "background:#f3f4f6",
  "bg-gray-200": "background:#e5e7eb",
  "bg-gray-300": "background:#d1d5db",
  "bg-blue-500": "background:#3b82f6",
  "bg-red-500": "background:#ef4444",
  "text-left": "text-align:left",
  "text-center": "text-align:center",
  "text-right": "text-align:right",
  "font-bold": "font-weight:700",
  "font-normal": "font-weight:400",
  italic: "font-style:italic",
  underline: "text-decoration:underline",
  "text-xs": "font-size:12px",
  "text-sm": "font-size:14px",
  "text-base": "font-size:16px",
  "text-lg": "font-size:18px",
  "text-xl": "font-size:20px",
  "text-2xl": "font-size:24px",
  "text-3xl": "font-size:30px",
  "text-4xl": "font-size:36px",
  "w-full": "width:100%",
  "w-1/2": "width:50%",
  "w-1/3": "width:33.33%",
  "w-2/3": "width:66.66%",
  "w-1/4": "width:25%",
  "w-3/4": "width:75%",
  "flex-1": "flex:1",
  flex: "display:flex",
  "flex-col": "flex-direction:column",
  "flex-row": "flex-direction:row",
  "flex-wrap": "flex-wrap:wrap",
  "items-center": "align-items:center",
  "items-start": "align-items:flex-start",
  "items-end": "align-items:flex-end",
  "justify-center": "justify-content:center",
  "justify-between": "justify-content:space-between",
  "justify-end": "justify-content:flex-end",
  hidden: "display:none",
};

function spacingValue(n: number) {
  return `${n * 4}px`;
}

function classesToCss(classes: string): string {
  const parts: string[] = [];
  for (const cls of classes.split(/\s+/)) {
    if (!cls) continue;
    if (TAILWIND_COLOR_MAP[cls]) {
      parts.push(TAILWIND_COLOR_MAP[cls]);
      continue;
    }
    // Spacing: p-{n}, m-{n}, px-{n}, etc.
    const spacingMatch = cls.match(/^([pm][xytblr]?)-(\d+(?:\.\d+)?)$/);
    if (spacingMatch) {
      const [, prefix, val] = spacingMatch;
      const px = spacingValue(parseFloat(val));
      const map: Record<string, string[]> = {
        p: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
        px: ["padding-left", "padding-right"],
        py: ["padding-top", "padding-bottom"],
        pt: ["padding-top"],
        pr: ["padding-right"],
        pb: ["padding-bottom"],
        pl: ["padding-left"],
        m: ["margin-top", "margin-right", "margin-bottom", "margin-left"],
        mx: ["margin-left", "margin-right"],
        my: ["margin-top", "margin-bottom"],
        mt: ["margin-top"],
        mr: ["margin-right"],
        mb: ["margin-bottom"],
        ml: ["margin-left"],
      };
      (map[prefix] ?? []).forEach((prop) => parts.push(`${prop}:${px}`));
      continue;
    }
    // Gap: gap-{n}
    const gapMatch = cls.match(/^gap-(\d+)$/);
    if (gapMatch) {
      parts.push(`gap:${spacingValue(parseInt(gapMatch[1]))}`);
      continue;
    }
    // Width: w-{n}
    const wMatch = cls.match(/^w-(\d+)$/);
    if (wMatch) {
      parts.push(`width:${spacingValue(parseInt(wMatch[1]))}`);
      continue;
    }
  }
  return parts.join(";");
}

const computedStyleStr = computed(() => {
  const fromClasses = classesToCss(props.node.classes);
  const inline = props.node.inlineStyle;
  return [fromClasses, inline].filter(Boolean).join(";");
});

// ── list item marker ────────────────────────────────────────────────
// (Handled via CSS list-style on the preview page)

// Table-structure elements must NOT be draggable — it suppresses dblclick in browsers
const TABLE_STRUCT = new Set(["table", "tr", "td", "th"]);
const isDraggable = computed(() => !TABLE_STRUCT.has(props.node.tag));
</script>

<template>
  <component
    :is="node.tag === 'img' ? 'div' : node.tag"
    :data-node-id="node.id"
    :class="[
      'node-wrapper',
      { 'is-selected': isSelected, 'drag-over': isDragOver },
    ]"
    :style="computedStyleStr"
    :draggable="isDraggable"
    @click.stop="select"
    @dblclick.stop="startEdit"
    @dragstart.stop="isDraggable ? onDragStart($event) : undefined"
    @dragover.stop="onDragOver"
    @dragleave.stop="onDragLeave"
    @drop.stop="onDrop"
  >
    <!-- Selection badge -->
    <span
      v-if="isSelected"
      class="sel-badge"
      :style="`border-color:${tagColor};color:${tagColor}`"
    >
      &lt;{{ node.tag }}&gt;
    </span>

    <!-- Image: render actual <img> when src available, otherwise show placeholder -->
    <template v-if="node.tag === 'img'">
      <template v-if="node.src">
        <!-- The outer wrapper <div> already carries computedStyleStr (width/height).
             The inner <img> should fill that container rather than re-applying
             the same dimensions, which can conflict with img-element's height:auto. -->
        <img
          :src="node.src"
          :alt="node.text || ''"
          class="img-element"
          @click.stop="select"
          draggable="false"
        />
      </template>
      <template v-else>
        <div class="img-placeholder">
          <span style="font-size: 18px">🖼</span>
          <span
            style="
              font-size: 10px;
              color: #888;
              word-break: break-all;
              max-width: 120px;
            "
          >
            No src set
          </span>
        </div>
      </template>
    </template>

    <!-- Inline text editor -->
    <template v-else-if="editing && canEditText">
      <input
        v-if="
          node.tag !== 'p' &&
          node.tag !== 'li' &&
          node.tag !== 'td' &&
          node.tag !== 'th'
        "
        v-model="editContent"
        class="inline-input"
        :style="computedStyleStr"
        @blur="commitEdit"
        @keydown.enter.prevent="commitEdit"
        @keydown.esc="editing = false"
        autofocus
      />
      <textarea
        v-else
        v-model="editContent"
        class="inline-textarea"
        :style="computedStyleStr"
        @blur="commitEdit"
        @keydown.esc="editing = false"
        autofocus
      />
    </template>

    <!-- Text content with inline children -->
    <template v-else-if="canEditText || node.tag === 'span'">
      <template v-if="node.children.length > 0">
        <NodeRenderer
          v-for="child in node.children"
          :key="child.id"
          :node="child"
          :depth="depth + 1"
        />
      </template>
      <template v-else>{{ node.text }}</template>
    </template>

    <!-- Recursive children -->
    <template v-else>
      <NodeRenderer
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
      />
      <div v-if="node.children.length === 0" class="empty-block">
        Empty {{ node.tag }} — drop or select to add children
      </div>
    </template>
  </component>
</template>

<style scoped>
.node-wrapper {
  position: relative;
  cursor: pointer;
  box-sizing: border-box;
  /* invisible ring by default so layout doesn't jump */
  box-shadow: 0 0 0 1px transparent;
  border-radius: 1px;
  transition: box-shadow 0.1s;
}

.node-wrapper:hover {
  box-shadow: 0 0 0 1px rgba(78, 142, 247, 0.35);
}

.node-wrapper.is-selected {
  box-shadow: 0 0 0 2px #4e8ef7 !important;
}

.node-wrapper.drag-over {
  box-shadow: 0 0 0 2px #f59e0b !important;
  background: rgba(245, 158, 11, 0.04) !important;
}

/* ── Selection badge ──
   Sits inside the top-left corner so it never requires overflow:visible
   on parent elements. */
.sel-badge {
  position: absolute;
  top: 2px;
  left: 2px;
  font-size: 9px;
  font-family: "Cascadia Code", "Fira Code", monospace;
  background: #4e8ef7;
  color: #fff;
  padding: 1px 5px;
  border-radius: 3px;
  z-index: 100;
  pointer-events: none;
  white-space: nowrap;
  line-height: 1.5;
  opacity: 0.9;
  letter-spacing: 0.03em;
}

/* ── Inline text editors ── */
.inline-input,
.inline-textarea {
  width: 100%;
  font: inherit;
  background: rgba(78, 142, 247, 0.06);
  border: 1.5px solid #4e8ef7;
  /* Explicit dark colour so the field is always legible on the white page */
  color: #111827;
  padding: 3px 6px;
  border-radius: 3px;
  outline: none;
  box-sizing: border-box;
  box-shadow: 0 0 0 3px rgba(78, 142, 247, 0.12);
}
.inline-textarea {
  resize: none;
  min-height: 2.4em;
  line-height: 1.5;
}

/* Image preview styles */
.img-element {
  max-width: 100%;
  height: auto;
  display: block;
}

.img-placeholder {
  display: flex;
  gap: 8px;
  align-items: center;
  color: #6b7280;
}

/* ── Image placeholder ── */
.img-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1.5px dashed #cbd5e1;
  background: rgba(148, 163, 184, 0.04);
  padding: 14px;
  min-height: 60px;
  border-radius: 4px;
  color: #94a3b8;
  font-size: 11px;
}

/* ── Empty container placeholder ── */
.empty-block {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  font-size: 11px;
  color: #94a3b8;
  border: 1.5px dashed #cbd5e1;
  border-radius: 4px;
  background: rgba(148, 163, 184, 0.03);
  user-select: none;
  letter-spacing: 0.01em;
}
</style>
