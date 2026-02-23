<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useEditorStore } from "../stores/editor";
import type { TemplateNode } from "../types/template";

const emit = defineEmits<{ close: [] }>();
const store = useEditorStore();

// ── Configuration ────────────────────────────────────────────────────
const cols = ref(3);
const dataRows = ref(3);
const hasHeader = ref(true);
const headerStyle = ref<"gray" | "dark" | "accent" | "none">("gray");
const stripedRows = ref(false);
const tableClasses = ref("w-full mb-4");

// ── Mock-data presets ─────────────────────────────────────────────────
interface Preset {
  label: string;
  icon: string;
  headers: string[];
  rows: string[][];
}

const PRESETS: Preset[] = [
  {
    label: "Generic",
    icon: "⊞",
    headers: [
      "Column A",
      "Column B",
      "Column C",
      "Column D",
      "Column E",
      "Column F",
      "Column G",
      "Column H",
    ],
    rows: Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => `Row ${r + 1} · Col ${c + 1}`),
    ),
  },
  {
    label: "Invoice",
    icon: "🧾",
    headers: ["Item", "Description", "Qty", "Unit Price", "Total"],
    rows: [
      [
        "Web Development",
        "Frontend & backend implementation",
        "40 hrs",
        "$150.00",
        "$6,000.00",
      ],
      [
        "Design Services",
        "UI/UX design and prototyping",
        "20 hrs",
        "$125.00",
        "$2,500.00",
      ],
      [
        "Hosting (Annual)",
        "Cloud infrastructure, SSL",
        "1 yr",
        "$500.00",
        "$500.00",
      ],
      [
        "Support Retainer",
        "Monthly on-call support",
        "3 mo",
        "$300.00",
        "$900.00",
      ],
    ],
  },
  {
    label: "People",
    icon: "👥",
    headers: ["Name", "Role", "Department", "Email", "Location"],
    rows: [
      [
        "Alice Johnson",
        "Engineering Manager",
        "Engineering",
        "alice@company.com",
        "New York",
      ],
      [
        "Bob Smith",
        "Senior Engineer",
        "Engineering",
        "bob@company.com",
        "Remote",
      ],
      [
        "Carol White",
        "Product Manager",
        "Product",
        "carol@company.com",
        "San Francisco",
      ],
      ["David Brown", "UX Designer", "Design", "david@company.com", "Austin"],
      [
        "Eve Martinez",
        "Data Analyst",
        "Analytics",
        "eve@company.com",
        "Chicago",
      ],
    ],
  },
  {
    label: "Products",
    icon: "📦",
    headers: ["Product", "SKU", "Category", "Stock", "Price", "Status"],
    rows: [
      [
        "Wireless Headphones",
        "WH-1000XM5",
        "Audio",
        "142",
        "$349.99",
        "In Stock",
      ],
      [
        "Mechanical Keyboard",
        "MK-TKL-BL",
        "Peripherals",
        "57",
        "$129.99",
        "In Stock",
      ],
      [
        "USB-C Hub (7-in-1)",
        "HB-7C-GY",
        "Accessories",
        "0",
        "$49.99",
        "Out of Stock",
      ],
      [
        "Laptop Stand",
        "LS-ALU-SLV",
        "Accessories",
        "280",
        "$39.99",
        "In Stock",
      ],
      ["Webcam 4K", "WC-4K-PRO", "Video", "23", "$199.99", "Low Stock"],
    ],
  },
  {
    label: "Financial",
    icon: "💰",
    headers: ["Category", "Q1 Budget", "Q1 Actual", "Variance", "YTD"],
    rows: [
      ["Engineering", "$420,000", "$398,500", "+$21,500", "$398,500"],
      ["Marketing", "$180,000", "$192,300", "-$12,300", "$192,300"],
      ["Sales", "$250,000", "$241,000", "+$9,000", "$241,000"],
      ["Operations", "$95,000", "$91,200", "+$3,800", "$91,200"],
      ["R&D", "$300,000", "$315,000", "-$15,000", "$315,000"],
    ],
  },
  {
    label: "Schedule",
    icon: "📅",
    headers: ["Task", "Owner", "Start", "Due", "Status", "Priority"],
    rows: [
      ["Design review", "Alice", "Feb 24", "Feb 26", "In Progress", "High"],
      ["API integration", "Bob", "Feb 25", "Mar 1", "Planned", "High"],
      ["User testing", "Carol", "Mar 2", "Mar 5", "Planned", "Medium"],
      ["Documentation", "David", "Mar 6", "Mar 10", "Not Started", "Low"],
      ["Staging deploy", "Eve", "Mar 11", "Mar 12", "Not Started", "High"],
    ],
  },
];

const selectedPreset = ref(0);
const preset = computed(() => PRESETS[selectedPreset.value]);

// Sync cols to preset's col count when preset changes
watch(selectedPreset, (idx) => {
  cols.value = Math.min(PRESETS[idx].headers.length, 6);
  dataRows.value = Math.min(PRESETS[idx].rows.length, 5);
});

// ── Derived header/cell data ─────────────────────────────────────────
const effectiveHeaders = computed(() =>
  preset.value.headers.slice(0, cols.value),
);

const effectiveRows = computed(() =>
  preset.value.rows.slice(0, dataRows.value).map((r) => r.slice(0, cols.value)),
);

// ── Header style mapping ─────────────────────────────────────────────
function headerClasses(): string {
  const base = "p-2 text-left";
  if (headerStyle.value === "gray") return `${base} bg-gray-200`;
  if (headerStyle.value === "dark") return `${base} bg-gray-700 text-white`;
  if (headerStyle.value === "accent") return `${base} bg-blue-700 text-white`;
  return `${base}`;
}

function headerInlineStyle(): string {
  if (headerStyle.value === "dark") return "background:#374151; color:#fff";
  if (headerStyle.value === "accent") return "background:#1d4ed8; color:#fff";
  return "";
}

// ── Build TemplateNode tree ─────────────────────────────────────────
function buildTable(): TemplateNode {
  const rows: TemplateNode[] = [];

  if (hasHeader.value) {
    rows.push({
      id: store.makeNode("tr").id,
      tag: "tr",
      classes: "",
      inlineStyle: "",
      text: "",
      children: effectiveHeaders.value.map((h) => ({
        id: store.makeNode("th").id,
        tag: "th" as const,
        classes: headerClasses(),
        inlineStyle: headerInlineStyle(),
        text: h,
        children: [],
      })),
    });
  }

  effectiveRows.value.forEach((row, ri) => {
    const isEven = ri % 2 === 1;
    rows.push({
      id: store.makeNode("tr").id,
      tag: "tr",
      classes: "",
      inlineStyle: "",
      text: "",
      children: row.map((cell) => ({
        id: store.makeNode("td").id,
        tag: "td" as const,
        classes: "p-2",
        inlineStyle: stripedRows.value && isEven ? "background:#f9fafb" : "",
        text: cell,
        children: [],
      })),
    });
  });

  return {
    id: store.makeNode("table").id,
    tag: "table",
    classes: tableClasses.value,
    inlineStyle: "",
    text: "",
    children: rows,
  };
}

function insert() {
  const node = buildTable();
  if (store.selectedId) {
    store.insertAfter(node, store.selectedId);
  } else {
    store.appendNode(node, null);
  }
  store.selectNode(node.id);
  emit("close");
}
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('close')">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">⊞ Insert Table</span>
          <button class="modal-close" @click="emit('close')">✕</button>
        </div>

        <div class="modal-body">
          <!-- Left: config -->
          <div class="config-col">
            <!-- Preset selector -->
            <div class="field-row">
              <span class="field-label">Mock Data</span>
              <div class="preset-chips">
                <button
                  v-for="(p, i) in PRESETS"
                  :key="p.label"
                  class="preset-chip"
                  :class="{ active: selectedPreset === i }"
                  @click="selectedPreset = i"
                >
                  <span>{{ p.icon }}</span>
                  <span>{{ p.label }}</span>
                </button>
              </div>
            </div>

            <div class="divider" />

            <!-- Dimensions -->
            <div class="field-row inline-row">
              <label class="field-label">Columns</label>
              <div class="stepper">
                <button @click="cols = Math.max(1, cols - 1)">−</button>
                <span>{{ cols }}</span>
                <button
                  @click="cols = Math.min(preset.headers.length, cols + 1)"
                >
                  +
                </button>
              </div>
            </div>

            <div class="field-row inline-row">
              <label class="field-label">Data Rows</label>
              <div class="stepper">
                <button @click="dataRows = Math.max(0, dataRows - 1)">−</button>
                <span>{{ dataRows }}</span>
                <button
                  @click="dataRows = Math.min(preset.rows.length, dataRows + 1)"
                >
                  +
                </button>
              </div>
            </div>

            <div class="divider" />

            <!-- Header row -->
            <div class="field-row inline-row">
              <label class="field-label">Header row</label>
              <label class="toggle">
                <input type="checkbox" v-model="hasHeader" />
                <span class="toggle-track" />
              </label>
            </div>

            <div v-if="hasHeader" class="field-row">
              <label class="field-label">Header style</label>
              <div class="style-chips">
                <button
                  v-for="s in ['gray', 'dark', 'accent', 'none'] as const"
                  :key="s"
                  class="style-chip"
                  :class="{ active: headerStyle === s }"
                  @click="headerStyle = s"
                >
                  {{ s }}
                </button>
              </div>
            </div>

            <div class="divider" />

            <!-- Striped rows -->
            <div class="field-row inline-row">
              <label class="field-label">Striped rows</label>
              <label class="toggle">
                <input type="checkbox" v-model="stripedRows" />
                <span class="toggle-track" />
              </label>
            </div>

            <!-- Table classes -->
            <div class="field-row">
              <label class="field-label">Table classes</label>
              <input
                type="text"
                v-model="tableClasses"
                placeholder="w-full mb-4 …"
                class="text-input"
              />
            </div>
          </div>

          <!-- Right: live preview -->
          <div class="preview-col">
            <div class="preview-label">
              Preview ({{ cols }} col ×
              {{ (hasHeader ? 1 : 0) + dataRows }} row)
            </div>
            <div class="preview-scroll">
              <table class="preview-table">
                <tbody>
                  <tr v-if="hasHeader">
                    <th
                      v-for="(h, ci) in effectiveHeaders"
                      :key="ci"
                      class="preview-th"
                      :class="`header-${headerStyle}`"
                    >
                      {{ h }}
                    </th>
                  </tr>
                  <tr
                    v-for="(row, ri) in effectiveRows"
                    :key="ri"
                    :class="{ 'striped-even': stripedRows && ri % 2 === 1 }"
                  >
                    <td v-for="(cell, ci) in row" :key="ci" class="preview-td">
                      {{ cell }}
                    </td>
                  </tr>
                  <tr v-if="dataRows === 0 && !hasHeader">
                    <td class="preview-empty">No rows configured</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="emit('close')">Cancel</button>
          <button class="primary" @click="insert()">Insert Table</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  width: 820px;
  max-width: 98vw;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
  background: var(--surface2);
}
.modal-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}
.modal-close {
  background: transparent;
  border: none;
  color: var(--text-dim);
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
  line-height: 1;
}
.modal-close:hover {
  background: var(--border);
  color: var(--text);
}

.modal-body {
  display: flex;
  gap: 0;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* ── Config column ── */
.config-col {
  width: 260px;
  flex-shrink: 0;
  padding: 14px 16px;
  border-right: 1px solid var(--border);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.field-row.inline-row {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.field-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-dim);
}

.divider {
  height: 1px;
  background: var(--border);
  margin: 2px 0;
}

.text-input {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 4px;
  padding: 5px 8px;
  font-size: 12px;
  width: 100%;
}
.text-input:focus {
  border-color: var(--accent);
  outline: none;
}

/* Preset chips */
.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.preset-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  font-size: 11px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-dim);
  cursor: pointer;
  transition: all 0.12s;
}
.preset-chip:hover,
.preset-chip.active {
  border-color: var(--accent);
  color: var(--text);
  background: rgba(79, 142, 247, 0.12);
}
.preset-chip.active {
  color: var(--accent);
}

/* Style chips */
.style-chips {
  display: flex;
  gap: 4px;
}
.style-chip {
  flex: 1;
  padding: 3px 0;
  font-size: 11px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 3px;
  color: var(--text-dim);
  text-align: center;
  cursor: pointer;
  text-transform: capitalize;
}
.style-chip.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

/* Stepper */
.stepper {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid var(--border);
  border-radius: 4px;
  overflow: hidden;
}
.stepper button {
  background: var(--surface2);
  border: none;
  color: var(--text);
  width: 26px;
  height: 26px;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  border-radius: 0;
  line-height: 1;
}
.stepper button:hover {
  background: var(--border);
}
.stepper span {
  min-width: 30px;
  text-align: center;
  font-size: 12px;
  padding: 0 4px;
  color: var(--text);
  background: var(--bg);
}

/* Toggle */
.toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}
.toggle input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.toggle-track {
  width: 32px;
  height: 17px;
  background: var(--border);
  border-radius: 999px;
  transition: background 0.2s;
  position: relative;
}
.toggle-track::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}
.toggle input:checked + .toggle-track {
  background: var(--accent);
}
.toggle input:checked + .toggle-track::after {
  transform: translateX(15px);
}

/* ── Preview column ── */
.preview-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 14px 16px;
  gap: 10px;
  overflow: hidden;
}

.preview-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-dim);
}

.preview-scroll {
  flex: 1;
  overflow: auto;
  background: #fff;
  border-radius: 5px;
  border: 1px solid var(--border);
  padding: 12px;
}

.preview-table {
  border-collapse: collapse;
  width: 100%;
  font-size: 12px;
  color: #0f172a;
}

.preview-th {
  padding: 7px 10px;
  text-align: left;
  font-weight: 600;
  background: #e5e7eb;
  white-space: nowrap;
}
.preview-th.header-dark {
  background: #374151;
  color: #fff;
}
.preview-th.header-accent {
  background: #1d4ed8;
  color: #fff;
}
.preview-th.header-none {
  background: transparent;
  border-bottom: 2px solid #d1d5db;
}

.preview-td {
  padding: 6px 10px;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-table tr.striped-even .preview-td {
  background: #f9fafb;
}

.preview-empty {
  padding: 24px;
  text-align: center;
  color: #9ca3af;
  font-style: italic;
}

/* ── Footer ── */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--border);
  background: var(--surface2);
}
</style>
