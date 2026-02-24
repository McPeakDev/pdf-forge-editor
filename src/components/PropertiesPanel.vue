<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useEditorStore } from "../stores/editor";
import { SUPPORTED_CLASSES, CLASS_GROUPS } from "../types/template";
import { ensureBase64ImageSrc } from "../utils/image";

const store = useEditorStore();

// ── Mirror selected node into local reactive copies ─────────────────
const localClasses = ref("");
const localStyle = ref("");
const localText = ref("");
const localSrc = ref("");
const localTag = ref<string>("");
const fileInput = ref<HTMLInputElement | null>(null);

watch(
  () => store.selectedNode,
  (node) => {
    if (!node) return;
    localClasses.value = node.classes;
    localStyle.value = node.inlineStyle;
    localText.value = node.text;
    localSrc.value = node.src ?? "";
    localTag.value = node.tag;
  },
  { immediate: true },
);

async function commit() {
  if (!store.selectedNode) return;

  let srcToSet: string | undefined = localSrc.value || undefined;
  if (localTag.value === "img") {
    try {
      srcToSet = await ensureBase64ImageSrc(localSrc.value || undefined);
    } catch {
      srcToSet = localSrc.value || undefined;
    }
  }

  store.updateNode(store.selectedNode.id, {
    classes: localClasses.value,
    inlineStyle: localStyle.value,
    text: localText.value,
    src: srcToSet,
  });
}

// ── Quick-toggle classes ─────────────────────────────────────────────
function toggleClass(cls: string) {
  const arr = localClasses.value.split(/\s+/).filter(Boolean);
  const idx = arr.indexOf(cls);
  if (idx === -1) arr.push(cls);
  else arr.splice(idx, 1);
  localClasses.value = arr.join(" ");
  commit();
}

function hasClass(cls: string): boolean {
  return localClasses.value.split(/\s+/).includes(cls);
}

// ── Spacing shortcut (p-{n}, m-{n}) ─────────────────────────────────
const SPACING_PREFIXES = [
  { key: "p", label: "Padding" },
  { key: "px", label: "Padding X" },
  { key: "py", label: "Padding Y" },
  { key: "m", label: "Margin" },
  { key: "mb", label: "Margin Bottom" },
  { key: "mt", label: "Margin Top" },
  { key: "ml", label: "Margin Left" },
  { key: "mr", label: "Margin Right" },
  { key: "gap", label: "Gap" },
];

function getSpacing(prefix: string): string {
  const match = localClasses.value.match(
    new RegExp(`(?:^|\\s)${prefix}-(\\d+)(?:\\s|$)`),
  );
  return match ? match[1] : "";
}

function setSpacing(prefix: string, val: string) {
  // Remove existing
  let cls = localClasses.value
    .replace(new RegExp(`\\s?${prefix}-\\d+`, "g"), "")
    .trim();
  if (val !== "") cls = `${cls} ${prefix}-${val}`.trim();
  localClasses.value = cls;
  commit();
}

// ── Grid columns shortcut ────────────────────────────────────────────
function getGridCols(): string {
  const m = localClasses.value.match(/grid-cols-(\d+)/);
  return m ? m[1] : "";
}

function setGridCols(val: string) {
  let cls = localClasses.value.replace(/\s?grid-cols-\d+/g, "").trim();
  if (val) cls = `${cls} grid-cols-${val}`.trim();
  localClasses.value = cls;
  commit();
}

// ── Delete / duplicate / move ────────────────────────────────────────
function deleteNode() {
  if (!store.selectedId) return;
  store.removeNode(store.selectedId);
}

function duplicateNode() {
  if (!store.selectedId) return;
  store.duplicateNode(store.selectedId);
}

function moveUp() {
  if (store.selectedId) store.moveNode(store.selectedId, "up");
}
function moveDown() {
  if (store.selectedId) store.moveNode(store.selectedId, "down");
}

// ── Add child ────────────────────────────────────────────────────────
const addChildTag = ref<string>("div");
function addChild() {
  if (!store.selectedId) return;
  const node = store.makeNode(addChildTag.value as any, {
    text: addChildTag.value === "li" ? "New item" : "",
  });
  store.appendNode(node, store.selectedId);
  store.selectNode(node.id);
}

function onUploadClick() {
  fileInput.value?.click();
}

function onFileSelected(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    localSrc.value = reader.result as string;
    await commit();
  };
  reader.readAsDataURL(file);
}

// ── Groups ───────────────────────────────────────────────────────────
const openGroups = ref<Set<string>>(new Set(CLASS_GROUPS));
function toggleGroup(g: string) {
  openGroups.value.has(g)
    ? openGroups.value.delete(g)
    : openGroups.value.add(g);
}

function classesInGroup(group: string) {
  return SUPPORTED_CLASSES.filter((c) => c.group === group);
}

const TEXT_TAGS = new Set(["h1", "h2", "h3", "p", "li", "td", "th", "span"]);
const hasText = computed(() => TEXT_TAGS.has(localTag.value));
</script>

<template>
  <aside class="props-panel" data-tour="properties">
    <!-- No selection ──────────────────────────────────────────────── -->
    <div v-if="!store.selectedNode" class="no-selection">
      <div style="font-size: 24px; margin-bottom: 10px; opacity: 0.4">↖</div>
      <p style="font-weight: 500; color: var(--text-dim); margin-bottom: 6px">
        Nothing selected
      </p>
      <p>Click any element on the canvas to inspect and edit its properties.</p>
    </div>

    <!-- Selection ──────────────────────────────────────────────────── -->
    <template v-else>
      <div
        class="section-title"
        style="
          display: flex;
          justify-content: space-between;
          align-items: center;
        "
      >
        <span>Properties</span>
        <span class="tag-badge">{{ store.selectedNode.tag }}</span>
      </div>

      <!-- ── Actions ──────────────────────────────────────────────── -->
      <div class="prop-section">
        <div class="action-row">
          <button @click="moveUp()" title="Move up">↑</button>
          <button @click="moveDown()" title="Move down">↓</button>
          <button @click="duplicateNode()" title="Duplicate">⊕ Dupe</button>
          <button class="danger" @click="deleteNode()" title="Delete node">
            ✕ Del
          </button>
        </div>
      </div>

      <!-- ── Text content ─────────────────────────────────────────── -->
      <div v-if="hasText" class="prop-section">
        <div class="prop-group-title">Text Content</div>
        <label>Content</label>
        <textarea v-model="localText" @input="commit" />
      </div>

      <!-- ── Image src ─────────────────────────────────────────────── -->
      <div v-if="localTag === 'img'" class="prop-section">
        <div class="prop-group-title">Image</div>
        <label>src (URL or data URI)</label>
        <input
          type="text"
          v-model="localSrc"
          @input="commit"
          placeholder="https://…"
        />
        <div style="display:flex;gap:8px;align-items:center;margin-top:6px">
          <button class="secondary" @click="onUploadClick()">Upload image</button>
          <small style="color:var(--text-dim);font-size:12px">or paste a URL / data URI above</small>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display:none"
          @change="onFileSelected"
        />
        <label style="margin-top: 6px">Inline style (width/height)</label>
        <input
          type="text"
          v-model="localStyle"
          @input="commit"
          placeholder="width:100px; height:60px"
        />
      </div>

      <!-- ── Classes (raw) ──────────────────────────────────────────── -->
      <div class="prop-section">
        <div class="prop-group-title">CSS Classes</div>
        <label>All classes</label>
        <input
          type="text"
          v-model="localClasses"
          @input="commit"
          placeholder="flex p-4 font-bold …"
        />
      </div>

      <!-- ── Inline style ──────────────────────────────────────────── -->
      <div v-if="localTag !== 'img'" class="prop-section">
        <div class="prop-group-title">Inline Style</div>
        <input
          type="text"
          v-model="localStyle"
          @input="commit"
          placeholder="color: #f00; …"
        />
      </div>

      <!-- ── Spacing shortcuts ────────────────────────────────────── -->
      <div class="prop-section">
        <div class="prop-group-title">Spacing Shortcuts</div>
        <div class="spacing-grid">
          <template v-for="sp in SPACING_PREFIXES" :key="sp.key">
            <label>{{ sp.label }}</label>
            <select
              :value="getSpacing(sp.key)"
              @change="
                setSpacing(sp.key, ($event.target as HTMLSelectElement).value)
              "
            >
              <option value="">—</option>
              <option
                v-for="n in [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20]"
                :key="n"
                :value="n"
              >
                {{ n }}
              </option>
            </select>
          </template>
        </div>
      </div>

      <!-- ── Grid columns ─────────────────────────────────────────── -->
      <div class="prop-section">
        <div class="prop-group-title">Grid Columns</div>
        <select
          :value="getGridCols()"
          @change="setGridCols(($event.target as HTMLSelectElement).value)"
        >
          <option value="">— none —</option>
          <option v-for="n in [1, 2, 3, 4, 5, 6]" :key="n" :value="n">
            {{ n }}
          </option>
        </select>
      </div>

      <!-- ── Class toggles by group ────────────────────────────────── -->
      <div class="prop-section">
        <div class="prop-group-title">Class Toggles</div>
        <div v-for="group in CLASS_GROUPS" :key="group" class="class-group">
          <button class="group-toggle" @click="toggleGroup(group)">
            {{ openGroups.has(group) ? "▾" : "▸" }} {{ group }}
          </button>
          <div v-if="openGroups.has(group)" class="class-chips">
            <button
              v-for="opt in classesInGroup(group)"
              :key="opt.value"
              class="class-chip"
              :class="{ active: hasClass(opt.value) }"
              @click="toggleClass(opt.value)"
              :title="opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- ── Add child element ─────────────────────────────────────── -->
      <div class="prop-section">
        <div class="prop-group-title">Add Child</div>
        <div class="add-child-row">
          <select v-model="addChildTag">
            <option
              v-for="t in [
                'div',
                'p',
                'h1',
                'h2',
                'h3',
                'span',
                'ul',
                'ol',
                'li',
                'table',
                'tr',
                'td',
                'th',
                'img',
              ]"
              :key="t"
              :value="t"
            >
              {{ t }}
            </option>
          </select>
          <button class="primary" @click="addChild()">+ Add</button>
        </div>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.props-panel {
  width: var(--props-w);
  background: var(--surface);
  border-left: 1px solid var(--border);
  overflow-y: auto;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

.no-selection {
  padding: 24px 14px;
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.8;
  text-align: center;
}

/* ── Sections ── */
.prop-section {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border-dim);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.prop-group-title {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 600;
  color: var(--text-muted);
}

/* ── Action buttons ── */
.action-row {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.action-row button {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  padding: 5px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Spacing grid ── */
.spacing-grid {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 3px 8px;
  align-items: center;
}
.spacing-grid label {
  font-size: 10.5px;
  color: var(--text-dim);
  text-transform: none;
  letter-spacing: 0;
  margin: 0;
  white-space: nowrap;
}
.spacing-grid select {
  font-size: 11px;
  padding: 3px 4px;
}

/* ── Class groups ── */
.class-group {
}

.group-toggle {
  width: 100%;
  text-align: left;
  background: var(--surface2);
  border: 1px solid var(--border-dim);
  border-radius: 4px;
  font-size: 10.5px;
  color: var(--text-dim);
  padding: 4px 8px;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
  gap: 5px;
}
.group-toggle:hover {
  color: var(--text);
  border-color: var(--border);
}

.class-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  padding-bottom: 4px;
}

.class-chip {
  font-size: 10px;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--surface2);
  border: 1px solid var(--border-dim);
  color: var(--text-dim);
  cursor: pointer;
  transition:
    background 0.1s,
    border-color 0.1s,
    color 0.1s;
  line-height: 1.5;
}
.class-chip.active {
  background: rgba(78, 142, 247, 0.15);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 500;
}
.class-chip:hover {
  border-color: var(--border);
  color: var(--text);
}

/* ── Add child ── */
.add-child-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.add-child-row select {
  flex: 1;
}
</style>
