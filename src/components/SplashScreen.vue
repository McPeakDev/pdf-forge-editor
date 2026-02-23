<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{ done: [] }>()

const visible = ref(true)
const leaving = ref(false)

// "PDF Forge" split into individual letter spans for stagger
const word1 = 'PDF'.split('')
const word2 = 'Forge'.split('')

function dismiss() {
  if (leaving.value) return
  leaving.value = true
  setTimeout(() => {
    visible.value = false
    emit('done')
  }, 600)
}

onMounted(() => {
  // Auto-dismiss after 2.8 s (letters finish at ~1.5 s, linger briefly)
  setTimeout(dismiss, 2800)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="splash" :class="{ leaving }">
      <!-- Background glow orb -->
      <div class="orb" />

      <!-- Logo -->
      <div class="logo-wrap">
        <svg class="logo-svg" width="56" height="56" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.4">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <line x1="10" y1="9"  x2="8" y2="9" />
        </svg>
      </div>

      <!-- Headline letters -->
      <div class="headline">
        <span class="word">
          <span
            v-for="(ch, i) in word1"
            :key="'p'+i"
            class="letter"
            :style="`animation-delay:${0.3 + i * 0.07}s`"
          >{{ ch }}</span>
        </span>
        <span class="gap" />
        <span class="word accent">
          <span
            v-for="(ch, i) in word2"
            :key="'f'+i"
            class="letter"
            :style="`animation-delay:${0.55 + i * 0.07}s`"
          >{{ ch }}</span>
        </span>
      </div>

      <!-- Sub-tagline -->
      <p class="tagline">Template Designer</p>

      <!-- Progress bar -->
      <div class="bar-track"><div class="bar-fill" /></div>

      <!-- Skip hint -->
      <button class="skip" @click="dismiss">Skip ↵</button>
    </div>
  </Teleport>
</template>

<style scoped>
.splash {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #0d0f14;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  animation: splash-in 0.35s ease both;
  transition: opacity 0.55s ease, transform 0.55s ease;
}
.splash.leaving {
  opacity: 0;
  transform: scale(1.04);
  pointer-events: none;
}

@keyframes splash-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* ── Glow orb ── */
.orb {
  position: absolute;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(78,142,247,0.18) 0%, transparent 70%);
  pointer-events: none;
  animation: orb-pulse 3s ease-in-out infinite;
}
@keyframes orb-pulse {
  0%,100% { transform: scale(1);   opacity: 0.7; }
  50%      { transform: scale(1.1); opacity: 1;   }
}

/* ── Logo ── */
.logo-wrap {
  color: #4e8ef7;
  margin-bottom: 28px;
  animation: logo-drop 0.55s cubic-bezier(0.34,1.56,0.64,1) 0.1s both;
}
@keyframes logo-drop {
  from { opacity:0; transform: translateY(-24px) scale(0.7); }
  to   { opacity:1; transform: translateY(0) scale(1); }
}
.logo-svg { filter: drop-shadow(0 0 18px rgba(78,142,247,0.55)); }

/* ── Headline ── */
.headline {
  display: flex;
  align-items: baseline;
  gap: 0;
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
  color: #eef2ff;
  margin-bottom: 12px;
  font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
}
.gap { display: inline-block; width: 0.32em; }

.word.accent .letter { color: #4e8ef7; }

.letter {
  display: inline-block;
  opacity: 0;
  animation: letter-rise 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
}
@keyframes letter-rise {
  from { opacity:0; transform: translateY(20px) scale(0.8); }
  to   { opacity:1; transform: translateY(0) scale(1); }
}

/* ── Tagline ── */
.tagline {
  font-size: 13px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #4a5580;
  margin-bottom: 48px;
  animation: fade-up 0.5s ease 0.9s both;
}
@keyframes fade-up {
  from { opacity:0; transform: translateY(8px); }
  to   { opacity:1; transform: translateY(0); }
}

/* ── Progress bar ── */
.bar-track {
  width: 220px;
  height: 2px;
  background: rgba(78,142,247,0.15);
  border-radius: 99px;
  overflow: hidden;
  animation: fade-up 0.4s ease 1s both;
}
.bar-fill {
  height: 100%;
  width: 0%;
  background: #4e8ef7;
  border-radius: 99px;
  /* fills over 2.8s total minus ~1s for letters/tagline = runs 1.8s from 1s delay */
  animation: bar-grow 1.7s linear 1.05s both;
}
@keyframes bar-grow {
  from { width: 0%; }
  to   { width: 100%; }
}

/* ── Skip ── */
.skip {
  position: absolute;
  bottom: 28px;
  right: 32px;
  font-size: 11px;
  color: #3a4060;
  background: transparent;
  border: 1px solid #2a3050;
  border-radius: 5px;
  padding: 4px 10px;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s;
  animation: fade-up 0.4s ease 1.2s both;
}
.skip:hover { color: #6b7fb8; border-color: #4a5580; }
</style>
