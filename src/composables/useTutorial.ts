import { ref } from 'vue'

const showTutorial = ref(false)

export function useTutorial() {
  return {
    showTutorial,
    openTutorial:  () => { showTutorial.value = true },
    closeTutorial: () => { showTutorial.value = false },
  }
}
