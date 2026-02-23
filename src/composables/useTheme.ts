import { ref, watch } from 'vue'

type Theme = 'dark' | 'light'

// Module-level singleton so all consumers share the same ref
const theme = ref<Theme>(
  (localStorage.getItem('pf-theme') as Theme | null) ?? 'dark'
)

// Sync to DOM attribute whenever theme changes
watch(
  theme,
  (val) => {
    localStorage.setItem('pf-theme', val)
    document.documentElement.setAttribute('data-theme', val)
  },
  { immediate: true }
)

export function useTheme() {
  return {
    theme,
    toggleTheme: () => {
      theme.value = theme.value === 'dark' ? 'light' : 'dark'
    },
  }
}
