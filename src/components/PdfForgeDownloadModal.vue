<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{ close: [] }>()

interface Asset {
  name: string
  size: number
  browser_download_url: string
  content_type: string
}

interface Release {
  tag_name: string
  name: string
  published_at: string
  html_url: string
  body: string
  assets: Asset[]
}

const loading = ref(true)
const error = ref<string | null>(null)
const release = ref<Release | null>(null)

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

function fileIcon(name: string): string {
  if (name.endsWith('.exe')) return '🪟'
  if (name.endsWith('.msi')) return '🪟'
  if (name.endsWith('.dmg') || name.endsWith('.pkg')) return ''
  if (name.endsWith('.deb') || name.endsWith('.rpm') || name.endsWith('.AppImage')) return '🐧'
  if (name.endsWith('.tar.gz') || name.endsWith('.zip') || name.endsWith('.tar.xz')) return '📦'
  if (name.endsWith('.dll') || name.endsWith('.so') || name.endsWith('.dylib')) return '🔗'
  if (name.endsWith('.h')) return '📄'
  return '⬇'
}

onMounted(async () => {
  try {
    const res = await fetch('https://api.github.com/repos/McPeakDev/pdf-forge/releases/latest')
    if (!res.ok) throw new Error(`GitHub API returned ${res.status}`)
    release.value = await res.json()
  } catch (e: any) {
    error.value = e?.message ?? 'Unknown error'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('close')">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            PDF Forge — Latest Release
          </span>
          <button class="close-btn" @click="emit('close')">✕</button>
        </div>

        <div class="modal-body">
          <!-- Loading -->
          <div v-if="loading" class="state-row">
            <span class="spinner"></span> Fetching latest release…
          </div>

          <!-- Error -->
          <div v-else-if="error" class="state-row error">
            ⚠ {{ error }}
            <a href="https://github.com/McPeakDev/pdf-forge/releases" target="_blank">
              Open releases on GitHub ↗
            </a>
          </div>

          <!-- Release info -->
          <template v-else-if="release">
            <div class="release-meta">
              <span class="release-tag">{{ release.tag_name }}</span>
              <span class="release-name">{{ release.name }}</span>
              <span class="release-date">{{ formatDate(release.published_at) }}</span>
              <a class="gh-link" :href="release.html_url" target="_blank">View on GitHub ↗</a>
            </div>

            <div v-if="release.assets.length === 0" class="state-row">
              No binary assets in this release.
            </div>

            <div class="asset-list">
              <a
                v-for="asset in release.assets"
                :key="asset.name"
                class="asset-item"
                :href="asset.browser_download_url"
                download
              >
                <span class="asset-icon">{{ fileIcon(asset.name) }}</span>
                <span class="asset-info">
                  <span class="asset-name">{{ asset.name }}</span>
                  <span class="asset-size">{{ formatSize(asset.size) }}</span>
                </span>
                <span class="asset-dl">⬇</span>
              </a>
            </div>
          </template>
        </div>

        <div class="modal-footer">
          <button @click="emit('close')">Close</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.65);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  width: 560px;
  max-width: 95vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0,0,0,0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--surface2);
  flex-shrink: 0;
}
.modal-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 600;
  font-size: 13px;
  color: var(--text);
}
.close-btn {
  background: transparent;
  border: none;
  color: var(--text-dim);
  font-size: 14px;
  padding: 2px 6px;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-footer {
  padding: 10px 16px;
  border-top: 1px solid var(--border);
  background: var(--surface2);
  display: flex;
  justify-content: flex-end;
}

/* Loading / error */
.state-row {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-dim);
  font-size: 13px;
  padding: 24px 0;
  justify-content: center;
}
.state-row.error { color: var(--danger); flex-direction: column; gap: 8px; }
.state-row a { color: var(--accent); text-decoration: none; }
.state-row a:hover { text-decoration: underline; }

.spinner {
  width: 16px; height: 16px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Release metadata row */
.release-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-dim);
}
.release-tag {
  background: var(--accent);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
  letter-spacing: 0.02em;
}
.release-name {
  font-weight: 600;
  font-size: 13px;
  color: var(--text);
}
.release-date {
  font-size: 11px;
  color: var(--text-dim);
}
.gh-link {
  margin-left: auto;
  font-size: 11px;
  color: var(--accent);
  text-decoration: none;
}
.gh-link:hover { text-decoration: underline; }

/* Asset list */
.asset-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.asset-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 6px;
  text-decoration: none;
  transition: background 0.1s, border-color 0.1s;
}
.asset-item:hover {
  background: var(--surface3);
  border-color: var(--accent);
}

.asset-icon { font-size: 18px; flex-shrink: 0; }

.asset-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.asset-name {
  font-size: 12px;
  color: var(--text);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.asset-size {
  font-size: 10px;
  color: var(--text-dim);
}

.asset-dl {
  color: var(--accent);
  font-size: 14px;
  flex-shrink: 0;
}
</style>
