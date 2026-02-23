<script setup lang="ts">
/**
 * TreeNode — recursive node row used by DocumentTree.
 */
import { defineComponent, h, type PropType } from "vue";
import { useEditorStore } from "../stores/editor";
import type { TemplateNode } from "../types/template";

const props = defineProps<{
  node: TemplateNode;
  depth?: number;
  collapsed: Set<string>;
}>();

const emit = defineEmits<{ toggle: [id: string] }>();

const store = useEditorStore();

const ICONS: Record<string, string> = {
  div: "▣",
  h1: "H₁",
  h2: "H₂",
  h3: "H₃",
  p: "¶",
  span: "S",
  ul: "•",
  ol: "1.",
  li: "—",
  table: "⊞",
  tr: "═",
  td: "☐",
  th: "▦",
  img: "🖼",
};
</script>

<template>
  <div class="tree-node">
    <div
      class="tree-row"
      :class="{ selected: store.selectedId === node.id }"
      :style="`padding-left:${12 + (depth ?? 0) * 14}px`"
      @click="store.selectNode(node.id)"
    >
      <span
        v-if="node.children.length > 0"
        class="tree-arrow"
        @click.stop="emit('toggle', node.id)"
        >{{ collapsed.has(node.id) ? "▸" : "▾" }}</span
      >
      <span v-else class="tree-arrow-placeholder" />

      <span class="tree-icon">{{ ICONS[node.tag] ?? "?" }}</span>
      <span class="tree-label">
        {{
          node.text
            ? node.text.substring(0, 18) + (node.text.length > 18 ? "…" : "")
            : `<${node.tag}>`
        }}
      </span>
      <span class="tree-tag">{{ node.tag }}</span>
    </div>

    <template v-if="node.children.length > 0 && !collapsed.has(node.id)">
      <TreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="(depth ?? 0) + 1"
        :collapsed="collapsed"
        @toggle="emit('toggle', $event)"
      />
    </template>
  </div>
</template>

<style>
.tree-node {
}

.tree-row {
  display: flex;
  align-items: center;
  gap: 5px;
  padding-top: 3px;
  padding-right: 8px;
  padding-bottom: 3px;
  cursor: pointer;
  border-radius: 3px;
  font-size: 11px;
  color: var(--text);
  transition: background 0.1s;
}
.tree-row:hover {
  background: var(--surface2);
}
.tree-row.selected {
  background: rgba(79, 142, 247, 0.18);
  color: #7ab5ff;
}

.tree-arrow {
  width: 12px;
  font-size: 10px;
  color: var(--text-dim);
  cursor: pointer;
  user-select: none;
}
.tree-arrow-placeholder {
  width: 12px;
  display: inline-block;
}

.tree-icon {
  font-size: 11px;
  min-width: 14px;
  text-align: center;
}
.tree-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tree-tag {
  font-size: 9px;
  font-family: monospace;
  color: var(--text-dim);
}
</style>
