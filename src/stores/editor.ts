import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type {
  TemplateDocument,
  TemplateNode,
  TagName,
} from "../types/template";
import { exportHtml } from "../utils/htmlExport";
import { importHtml } from "../utils/htmlImport";
import { ensureBase64ImageSrc } from "../utils/image";

// ---------------------------------------------------------------------------
// Unique-ID generator
// ---------------------------------------------------------------------------
let _counter = 0;
export function uid(): string {
  return `node_${Date.now()}_${_counter++}`;
}

// ---------------------------------------------------------------------------
// Default document (mirrors the pdf-forge invoice template)
// ---------------------------------------------------------------------------
const DEFAULT_DOC: TemplateDocument = {
  title: "My Template",
  pageWidth: 595.28,
  pageHeight: 841.89,
  nodes: [
    {
      id: uid(),
      tag: "div",
      classes: "p-6",
      inlineStyle: "",
      text: "",
      children: [
        {
          id: uid(),
          tag: "h1",
          classes: "text-3xl font-bold mb-4",
          inlineStyle: "color: #1a365d",
          text: "Document Title",
          children: [],
          src: undefined,
        },
        {
          id: uid(),
          tag: "p",
          classes: "mb-4",
          inlineStyle: "",
          text: "Start editing your template. Select any element to modify its properties.",
          children: [],
          src: undefined,
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------
export const useEditorStore = defineStore("editor", () => {
  const doc = ref<TemplateDocument>(JSON.parse(JSON.stringify(DEFAULT_DOC)));
  const selectedId = ref<string | null>(null);

  // ── History (undo/redo) ──────────────────────────────────────────────────
  const history = ref<string[]>([JSON.stringify(doc.value)]);
  const historyIndex = ref(0);

  function snapshot() {
    // Discard future if we branched
    history.value.splice(historyIndex.value + 1);
    history.value.push(JSON.stringify(doc.value));
    historyIndex.value = history.value.length - 1;
  }

  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--;
      doc.value = JSON.parse(history.value[historyIndex.value]);
      selectedId.value = null;
    }
  }

  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++;
      doc.value = JSON.parse(history.value[historyIndex.value]);
      selectedId.value = null;
    }
  }

  const canUndo = computed(() => historyIndex.value > 0);
  const canRedo = computed(() => historyIndex.value < history.value.length - 1);

  // ── Node lookup helpers ──────────────────────────────────────────────────
  function findNode(
    id: string,
    nodes: TemplateNode[] = doc.value.nodes,
  ): TemplateNode | null {
    for (const n of nodes) {
      if (n.id === id) return n;
      const found = findNode(id, n.children);
      if (found) return found;
    }
    return null;
  }

  function findParent(
    id: string,
    nodes: TemplateNode[] = doc.value.nodes,
    parent: TemplateNode | null = null,
  ): TemplateNode | null {
    for (const n of nodes) {
      if (n.id === id) return parent;
      const found = findParent(id, n.children, n);
      if (found !== undefined) return found;
    }
    return undefined as unknown as null;
  }

  // ── Selection ────────────────────────────────────────────────────────────
  const selectedNode = computed(() =>
    selectedId.value ? findNode(selectedId.value) : null,
  );

  function selectNode(id: string | null) {
    selectedId.value = id;
  }

  // ── Mutations ────────────────────────────────────────────────────────────
  function updateNode(id: string, patch: Partial<TemplateNode>) {
    const node = findNode(id);
    if (!node) return;
    Object.assign(node, patch);
    snapshot();
  }

  function makeNode(
    tag: TagName,
    extras: Partial<TemplateNode> = {},
  ): TemplateNode {
    return {
      id: uid(),
      tag,
      classes: extras.classes ?? "",
      inlineStyle: extras.inlineStyle ?? "",
      text: extras.text ?? "",
      children: extras.children ?? [],
      src: extras.src,
    };
  }

  /** Append a new node as the last child of an existing node (or at the root). */
  function appendNode(newNode: TemplateNode, parentId: string | null = null) {
    if (parentId === null) {
      doc.value.nodes.push(newNode);
    } else {
      const parent = findNode(parentId);
      if (parent) parent.children.push(newNode);
    }
    snapshot();
  }

  /** Insert a new node after `afterId` (same parent), or at root. */
  function insertAfter(newNode: TemplateNode, afterId: string) {
    const parent = findParent(afterId);
    const list = parent ? parent.children : doc.value.nodes;
    const idx = list.findIndex((n) => n.id === afterId);
    if (idx !== -1) list.splice(idx + 1, 0, newNode);
    else list.push(newNode);
    snapshot();
  }

  /** Remove a node by id. */
  function removeNode(id: string) {
    function strip(nodes: TemplateNode[]): TemplateNode[] {
      return nodes
        .filter((n) => n.id !== id)
        .map((n) => ({
          ...n,
          children: strip(n.children),
        }));
    }
    doc.value.nodes = strip(doc.value.nodes);
    if (selectedId.value === id) selectedId.value = null;
    snapshot();
  }

  /** Move a node up or down among its siblings. */
  function moveNode(id: string, dir: "up" | "down") {
    const parent = findParent(id);
    const list = parent ? parent.children : doc.value.nodes;
    const idx = list.findIndex((n) => n.id === id);
    if (idx === -1) return;
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    snapshot();
  }

  // ── Duplicate node ───────────────────────────────────────────────────────
  function cloneNode(node: TemplateNode): TemplateNode {
    return {
      ...JSON.parse(JSON.stringify(node)),
      id: uid(),
      children: JSON.parse(JSON.stringify(node.children)).map(
        (c: TemplateNode) => cloneNode(c),
      ),
    };
  }

  function duplicateNode(id: string) {
    const node = findNode(id);
    if (!node) return;
    const clone = cloneNode(node);
    insertAfter(clone, id);
    selectedId.value = clone.id;
  }

  // ── HTML export / import ─────────────────────────────────────────────────
  function getHtml(): string {
    return exportHtml(doc.value);
  }

  async function loadHtml(html: string) {
    const imported = importHtml(html, doc.value.title);

    // Normalize image sources to base64 where possible
    async function normalize(nodes: TemplateNode[]) {
      for (const n of nodes) {
        if (n.tag === "img" && n.src) {
          try {
            // convert remote or non-base64 data: URIs to base64 data URLs
            // fall back to the original value on failure
            // eslint-disable-next-line no-await-in-loop
            const normalized = await ensureBase64ImageSrc(n.src);
            n.src = normalized;
          } catch {
            // ignore and keep original
          }
        }
        if (n.children && n.children.length > 0) await normalize(n.children);
      }
    }

    await normalize(imported.nodes);

    doc.value = imported;
    selectedId.value = null;
    snapshot();
  }

  function loadPreset(name: string) {
    import("../utils/presets.ts").then((m) => {
      const fn = (m as Record<string, () => string>)[name];
      if (fn) loadHtml(fn());
    });
  }

  function newDocument() {
    doc.value = JSON.parse(JSON.stringify(DEFAULT_DOC));
    doc.value.title = "Untitled Template";
    selectedId.value = null;
    snapshot();
  }

  function setTitle(title: string) {
    doc.value.title = title;
    snapshot();
  }

  return {
    doc,
    selectedId,
    selectedNode,
    canUndo,
    canRedo,
    undo,
    redo,
    findNode,
    findParent,
    selectNode,
    updateNode,
    makeNode,
    appendNode,
    insertAfter,
    removeNode,
    moveNode,
    duplicateNode,
    getHtml,
    loadHtml,
    loadPreset,
    newDocument,
    setTitle,
  };
});
