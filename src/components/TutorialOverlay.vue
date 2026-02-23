<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'

const emit = defineEmits<{ close: [] }>()

interface Step {
  title: string
  body: string
  target: string | null   // CSS selector with data-tour="…" attribute
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

const STEPS: Step[] = [
  {
    title: 'Welcome to PDF Forge Editor 👋',
    body: "This quick tour walks you through the main features. Use the arrows below to navigate, or press Escape to exit at any time.",
    target: null,
    position: 'center',
  },
  {
    title: 'Element Palette',
    body: "Elements are organised into groups — Layout, Typography, Lists, Table, and Media. Click any item to insert it after the currently selected element, or drag it directly onto the canvas.",
    target: '[data-tour="palette"]',
    position: 'right',
  },
  {
    title: 'Table Builder Wizard',
    body: "Click the Table item to open the Table Builder. Choose from six mock-data presets (Invoice, People, Products…), tune column/row counts, header style, and striped rows — then insert with one click.",
    target: '[data-tour="table-wizard"]',
    position: 'right',
  },
  {
    title: 'The A4 Canvas',
    body: "This is your document.  Click any element to select it, or double-click text/table cells to edit inline. Drop elements from the palette directly onto the page. Press Delete to remove the selected element.",
    target: '[data-tour="canvas"]',
    position: 'left',
  },
  {
    title: 'Document Tree',
    body: "The tree shows the full node hierarchy. Click any row to jump to that element, or use the icons to delete or duplicate nodes.",
    target: '[data-tour="tree"]',
    position: 'right',
  },
  {
    title: 'Properties Panel',
    body: "Inspect and edit the selected element here.  Add or remove CSS utility classes, set inline styles, change text content, and use spacing shortcuts to set padding/margin quickly.",
    target: '[data-tour="properties"]',
    position: 'left',
  },
  {
    title: 'Undo & Redo',
    body: "All changes are tracked. Undo with Ctrl+Z (or the button), redo with Ctrl+Y. You can also duplicate the selected element with Ctrl+D.",
    target: '[data-tour="undo-redo"]',
    position: 'bottom',
  },
  {
    title: 'Presets',
    body: "Load a ready-made template to get started fast — Invoice, Quarterly Report, Styled Brochure, All Elements showcase, or a Blank canvas.",
    target: '[data-tour="presets"]',
    position: 'bottom',
  },
  {
    title: 'Export HTML',
    body: "Copy the generated HTML to your clipboard, or download it as a .html file. Use Edit HTML to paste or hand-edit raw markup directly.",
    target: '[data-tour="export"]',
    position: 'bottom',
  },
  {
    title: 'Download PDF Forge',
    body: "Fetch the latest release binaries from GitHub.  Run pdf-forge against your exported HTML to render a pixel-perfect PDF — no browser required.",
    target: '[data-tour="pf-download"]',
    position: 'bottom',
  },
  {
    title: 'Light & Dark Mode',
    body: "Toggle between dark and light themes.  Your preference is saved in localStorage and restored on next visit.",
    target: '[data-tour="theme"]',
    position: 'bottom',
  },
  {
    title: "You're all set! 🎉",
    body: "Start building your template. If you ever need this tour again, click the ? button in the toolbar.",
    target: null,
    position: 'center',
  },
]

const step = ref(0)
const current = computed(() => STEPS[step.value])

// ── Spotlight rect ────────────────────────────────────────────────────
interface Rect { top: number; left: number; width: number; height: number }
const spotRect = ref<Rect | null>(null)
const PADDING = 10

function findRect(): Rect | null {
  if (!current.value.target) return null
  const el = document.querySelector(current.value.target) as HTMLElement | null
  if (!el) return null
  const r = el.getBoundingClientRect()
  return {
    top:    r.top    - PADDING,
    left:   r.left   - PADDING,
    width:  r.width  + PADDING * 2,
    height: r.height + PADDING * 2,
  }
}

async function updateSpot() {
  await nextTick()
  spotRect.value = findRect()
}

watch(step, updateSpot, { immediate: false })
onMounted(updateSpot)

// ── Tooltip position ─────────────────────────────────────────────────
const tooltipStyle = computed(() => {
  const r = spotRect.value
  const pos = current.value.position
  if (!r || pos === 'center') {
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  }
  const TIP_W = 340, TIP_H = 200, MARGIN = 18
  const vw = window.innerWidth, vh = window.innerHeight
  if (pos === 'right') {
    const left = Math.min(r.left + r.width + MARGIN, vw - TIP_W - 8)
    const top  = Math.max(8, Math.min(r.top + r.height / 2 - TIP_H / 2, vh - TIP_H - 8))
    return { top: `${top}px`, left: `${left}px` }
  }
  if (pos === 'left') {
    const left = Math.max(8, r.left - TIP_W - MARGIN)
    const top  = Math.max(8, Math.min(r.top + r.height / 2 - TIP_H / 2, vh - TIP_H - 8))
    return { top: `${top}px`, left: `${left}px` }
  }
  if (pos === 'bottom') {
    const top  = Math.min(r.top + r.height + MARGIN, vh - TIP_H - 8)
    const left = Math.max(8, Math.min(r.left + r.width / 2 - TIP_W / 2, vw - TIP_W - 8))
    return { top: `${top}px`, left: `${left}px` }
  }
  // top
  const top  = Math.max(8, r.top - TIP_H - MARGIN)
  const left = Math.max(8, Math.min(r.left + r.width / 2 - TIP_W / 2, vw - TIP_W - 8))
  return { top: `${top}px`, left: `${left}px` }
})

const spotStyle = computed(() => {
  const r = spotRect.value
  if (!r) return { display: 'none' }
  return {
    top:    `${r.top}px`,
    left:   `${r.left}px`,
    width:  `${r.width}px`,
    height: `${r.height}px`,
  }
})

// ── Keyboard nav ─────────────────────────────────────────────────────
function keyHandler(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
  if (e.key === 'ArrowRight' || e.key === 'Enter') advance()
  if (e.key === 'ArrowLeft') retreat()
}
onMounted(() => document.addEventListener('keydown', keyHandler))
onUnmounted(() => document.removeEventListener('keydown', keyHandler))

function advance() {
  if (step.value < STEPS.length - 1) step.value++
  else emit('close')
}
function retreat() {
  if (step.value > 0) step.value--
}

// resize handler
function onResize() { updateSpot() }
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <Teleport to="body">
    <!-- Dark overlay — click backdrop to close -->
    <div class="tour-backdrop" @click.self="emit('close')">

      <!-- Spotlight hole (box-shadow technique) -->
      <div
        v-if="spotRect"
        class="spot-hole"
        :style="spotStyle"
      />

      <!-- Tooltip card -->
      <div class="tour-card" :style="tooltipStyle">
        <!-- Progress dots -->
        <div class="progress-dots">
          <span
            v-for="(_, i) in STEPS"
            :key="i"
            class="dot"
            :class="{ active: i === step, done: i < step }"
            @click="step = i"
          />
        </div>

        <div class="card-body">
          <h3 class="card-title">{{ current.title }}</h3>
          <p class="card-text">{{ current.body }}</p>
        </div>

        <div class="card-footer">
          <span class="step-counter">{{ step + 1 }} / {{ STEPS.length }}</span>
          <div class="nav-btns">
            <button class="nav-btn" :disabled="step === 0" @click="retreat">← Back</button>
            <button class="nav-btn primary" @click="advance">
              {{ step === STEPS.length - 1 ? 'Finish ✓' : 'Next →' }}
            </button>
          </div>
        </div>

        <!-- Close X -->
        <button class="card-close" @click="emit('close')" title="Close tour">✕</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tour-backdrop {
  position: fixed;
  inset: 0;
  z-index: 8000;
  /* The overlay is nearly-blank; the spotlight div provides the shadow cutout */
  pointer-events: all;
}

/* Spotlight: a transparent box with a massive box-shadow in all directions */
.spot-hole {
  position: fixed;
  border-radius: 7px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.62);
  pointer-events: none;
  transition: top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease;
  z-index: 8001;
  outline: 2px solid rgba(78, 142, 247, 0.7);
  outline-offset: 0;
}

/* ── Tooltip card ── */
.tour-card {
  position: fixed;
  width: 340px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(78,142,247,0.15);
  z-index: 8100;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: top 0.3s ease, left 0.3s ease;
}

.progress-dots {
  display: flex;
  gap: 5px;
  padding: 10px 14px 0;
  justify-content: center;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--border);
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
  flex-shrink: 0;
}
.dot.done    { background: var(--accent-dim); }
.dot.active  { background: var(--accent); transform: scale(1.4); }
.dot:hover   { background: var(--accent); }

.card-body {
  padding: 14px 16px 8px;
  flex: 1;
}
.card-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 8px;
  line-height: 1.3;
}
.card-text {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--text-dim);
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-top: 1px solid var(--border-dim);
  background: var(--surface2);
}
.step-counter {
  font-size: 10px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
.nav-btns {
  display: flex;
  gap: 6px;
}
.nav-btn {
  font-size: 11px;
  padding: 4px 12px;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface3);
  color: var(--text);
  cursor: pointer;
}
.nav-btn:disabled { opacity: 0.3; pointer-events: none; }
.nav-btn:hover:not(:disabled) { background: var(--surface); border-color: var(--accent); }
.nav-btn.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
  font-weight: 600;
}
.nav-btn.primary:hover { background: var(--accent-dim); border-color: var(--accent-dim); }

.card-close {
  position: absolute;
  top: 8px;
  right: 10px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 12px;
  padding: 2px 5px;
  cursor: pointer;
  line-height: 1;
}
.card-close:hover { color: var(--text); }
</style>
