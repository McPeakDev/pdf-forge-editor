<script setup lang="ts">
import { ref } from "vue";
import { useEditorStore } from "../stores/editor";
import type { TemplateNode } from "../types/template";
import TableBuilderModal from "./TableBuilderModal.vue";

const store = useEditorStore();
const showTableModal = ref(false);

// ── Palette definitions ───────────────────────────────────────────────
interface PaletteEntry {
  label: string;
  icon: string;
  tag: string;
  classes?: string;
  text?: string;
  children?: TemplateNode[];
  /** When true, open the Table Builder modal instead of inserting directly. */
  modal?: "table";
}

interface PaletteGroup {
  label: string;
  items: PaletteEntry[];
}

const GROUPS: PaletteGroup[] = [
  {
    label: "Layout",
    items: [
      { label: "Div", icon: "▣", tag: "div", classes: "p-2" },
      { label: "Flex Row", icon: "↔", tag: "div", classes: "flex gap-4" },
      {
        label: "Flex Col",
        icon: "↕",
        tag: "div",
        classes: "flex flex-col gap-2",
      },
      {
        label: "Grid 2",
        icon: "⊟",
        tag: "div",
        classes: "grid grid-cols-2 gap-4",
      },
      {
        label: "Grid 3",
        icon: "⊞",
        tag: "div",
        classes: "grid grid-cols-3 gap-4",
      },
    ],
  },
  {
    label: "Typography",
    items: [
      {
        label: "H1",
        icon: "H¹",
        tag: "h1",
        classes: "text-3xl font-bold mb-4",
        text: "Heading 1",
      },
      {
        label: "H2",
        icon: "H²",
        tag: "h2",
        classes: "text-2xl font-bold mb-2",
        text: "Heading 2",
      },
      {
        label: "H3",
        icon: "H³",
        tag: "h3",
        classes: "text-xl font-bold mb-2",
        text: "Heading 3",
      },
      {
        label: "Paragraph",
        icon: "¶",
        tag: "p",
        classes: "mb-4",
        text: "Add your text here.",
      },
      {
        label: "Span",
        icon: "S",
        tag: "span",
        classes: "",
        text: "Inline text",
      },
    ],
  },
  {
    label: "Lists",
    items: [
      {
        label: "Bullets",
        icon: "•",
        tag: "ul",
        classes: "mb-4",
        children: [
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "Item one",
            children: [],
          },
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "Item two",
            children: [],
          },
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "Item three",
            children: [],
          },
        ],
      },
      {
        label: "Numbered",
        icon: "①",
        tag: "ol",
        classes: "mb-4",
        children: [
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "First item",
            children: [],
          },
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "Second item",
            children: [],
          },
          {
            id: "",
            tag: "li",
            classes: "",
            inlineStyle: "",
            text: "Third item",
            children: [],
          },
        ],
      },
    ],
  },
  {
    label: "Table",
    items: [{ label: "Table…", icon: "⊞", tag: "table", modal: "table" }],
  },
  {
    label: "Media",
    items: [
      { label: "Image", icon: "\u{1F5BC}", tag: "img", classes: "", text: "" },
    ],
  },
];

function hydrateIds(items: TemplateNode[]): TemplateNode[] {
  return items.map((c) => ({
    ...c,
    id: store.makeNode(c.tag as any).id,
    children: hydrateIds(c.children),
  }));
}

function addEntry(entry: PaletteEntry) {
  if (entry.modal === "table") {
    showTableModal.value = true;
    return;
  }

  const children = hydrateIds(entry.children ?? []);
  const node = store.makeNode(entry.tag as any, {
    classes: entry.classes ?? "",
    text: entry.text ?? "",
    children,
    src: entry.tag === "img" ? "" : undefined,
  });

  if (store.selectedId) {
    store.insertAfter(node, store.selectedId);
  } else {
    store.appendNode(node, null);
  }
  store.selectNode(node.id);
}

function onDragStart(e: DragEvent, entry: PaletteEntry) {
  if (entry.modal) return; // no drag for modal items
  e.dataTransfer?.setData(
    "palette-item",
    JSON.stringify({
      label: entry.label,
      icon: entry.icon,
      tag: entry.tag,
      defaultClasses: entry.classes ?? "",
      defaultText: entry.text ?? "",
      defaultChildren: entry.children ?? [],
    }),
  );
}

// Collapse state for groups
const collapsed = ref<Set<string>>(new Set());
function toggleGroup(label: string) {
  collapsed.value.has(label)
    ? collapsed.value.delete(label)
    : collapsed.value.add(label);
}
</script>

<template>
  <aside class="palette" data-tour="palette">
    <div class="palette-title">Elements</div>

    <div class="palette-body">
      <div v-for="group in GROUPS" :key="group.label" class="palette-group">
        <button class="group-header" @click="toggleGroup(group.label)">
          <span class="group-arrow">{{
            collapsed.has(group.label) ? "▸" : "▾"
          }}</span>
          <span>{{ group.label }}</span>
          <span class="group-count">{{ group.items.length }}</span>
        </button>

        <div v-if="!collapsed.has(group.label)" class="group-items">
          <button
            v-for="item in group.items"
            :key="item.label"
            class="palette-item"
            :class="{ 'has-modal': item.modal }"
            :data-tour="item.modal === 'table' ? 'table-wizard' : undefined"
            :title="item.modal ? 'Opens table builder' : item.label"
            :draggable="!item.modal"
            @dragstart="onDragStart($event, item)"
            @click="addEntry(item)"
          >
            <span class="item-icon">{{ item.icon }}</span>
            <span class="item-label">{{ item.label }}</span>
            <span v-if="item.modal" class="item-badge">wizard</span>
          </button>
        </div>
      </div>
    </div>

    <div class="palette-footer">Click or drag to insert after selection.</div>
  </aside>

  <TableBuilderModal v-if="showTableModal" @close="showTableModal = false" />
</template>

<style scoped>
.palette {
  background: var(--surface);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.palette-title {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-dim);
  padding: 8px 12px 6px;
  border-bottom: 1px solid var(--border);
  background: var(--surface2);
  flex-shrink: 0;
}

.palette-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.palette-group {
  border-bottom: 1px solid var(--border);
}

.group-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: transparent;
  border: none;
  border-radius: 0;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  text-align: left;
}
.group-header:hover {
  background: var(--surface2);
  color: var(--text);
}

.group-arrow {
  font-size: 9px;
  min-width: 10px;
  color: var(--text-dim);
}

.group-count {
  margin-left: auto;
  font-size: 10px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 0 5px;
  color: var(--text-dim);
}

.group-items {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  padding: 4px 6px 8px;
}

.palette-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 4px 6px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 5px;
  cursor: grab;
  font-size: 11px;
  color: var(--text);
  transition:
    background 0.1s,
    border-color 0.1s;
  text-align: center;
  position: relative;
}
.palette-item:hover {
  background: rgba(79, 142, 247, 0.1);
  border-color: var(--accent);
}
.palette-item:active {
  cursor: grabbing;
}
.palette-item.has-modal {
  cursor: pointer;
}

.item-icon {
  font-size: 14px;
  line-height: 1;
}
.item-label {
  font-size: 10px;
  color: var(--text-dim);
  line-height: 1;
}
.item-badge {
  position: absolute;
  top: 3px;
  right: 3px;
  font-size: 8px;
  background: var(--accent);
  color: #fff;
  border-radius: 3px;
  padding: 1px 3px;
  line-height: 1.2;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.palette-footer {
  font-size: 10px;
  color: var(--text-dim);
  padding: 6px 10px;
  border-top: 1px solid var(--border);
  line-height: 1.5;
  flex-shrink: 0;
  background: var(--surface2);
}
</style>
