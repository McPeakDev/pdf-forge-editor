<script setup lang="ts">
import { ref } from "vue";
import { useEditorStore } from "../stores/editor";
import TreeNode from "./TreeNode.vue";

const store = useEditorStore();
const collapsed = ref<Set<string>>(new Set());

function toggle(id: string) {
  collapsed.value.has(id)
    ? collapsed.value.delete(id)
    : collapsed.value.add(id);
}
</script>

<template>
  <div class="tree-panel" data-tour="tree">
    <div class="section-title">Tree</div>
    <div class="tree-scroll">
      <TreeNode
        v-for="node in store.doc.nodes"
        :key="node.id"
        :node="node"
        :depth="0"
        :collapsed="collapsed"
        @toggle="toggle"
      />
      <div v-if="store.doc.nodes.length === 0" class="tree-empty">
        — empty —
      </div>
    </div>
  </div>
</template>

<style scoped>
.tree-panel {
  background: var(--surface);
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.tree-scroll {
  overflow-y: auto;
  flex: 1;
}

.tree-empty {
  padding: 10px 14px;
  font-size: 11px;
  color: var(--text-dim);
}
</style>
