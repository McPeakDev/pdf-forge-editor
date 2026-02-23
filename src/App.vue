<script setup lang="ts">
import { ref } from "vue";
import Toolbar from "./components/Toolbar.vue";
import ElementPalette from "./components/ElementPalette.vue";
import DocumentTree from "./components/DocumentTree.vue";
import EditorCanvas from "./components/EditorCanvas.vue";
import PropertiesPanel from "./components/PropertiesPanel.vue";
import SplashScreen from "./components/SplashScreen.vue";
import TutorialOverlay from "./components/TutorialOverlay.vue";
import { useTheme } from "./composables/useTheme";
import { useTutorial } from "./composables/useTutorial";

// Initialise theme
useTheme();

const { showTutorial, openTutorial, closeTutorial } = useTutorial();

const showSplash = ref(true);

function onSplashDone() {
  showSplash.value = false;
}
</script>

<template>
  <div class="app-shell">
    <SplashScreen v-if="showSplash" @done="onSplashDone" />
    <TutorialOverlay v-if="showTutorial" @close="closeTutorial" />
    <Toolbar />

    <div class="workspace">
      <!-- Left sidebar: palette + tree -->
      <div class="left-sidebar">
        <ElementPalette />
        <DocumentTree />
      </div>

      <!-- Central canvas -->
      <EditorCanvas />

      <!-- Right sidebar: properties -->
      <PropertiesPanel />
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.workspace {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.left-sidebar {
  width: var(--sidebar-w);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
  border-right: 1px solid var(--border);
  background: var(--surface);
}

/* ElementPalette takes fixed height, tree fills the rest */
.left-sidebar > :first-child {
  flex-shrink: 0;
  max-height: 55%;
  overflow-y: auto;
}
.left-sidebar > :last-child {
  flex: 1;
  min-height: 0;
}
</style>
