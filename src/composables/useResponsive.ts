import { onMounted, onBeforeUnmount, reactive, readonly } from 'vue'

interface Viewport {
  width: number
  height: number
  isLandscape: boolean
  isPortrait: boolean
  isTablet: boolean
}

/**
 * Отслеживание размеров вьюпорта и ориентации.
 * Полезно для canvas-игр и адаптивных раскладок.
 */
export function useResponsive() {
  const state = reactive<Viewport>({
    width: window.innerWidth,
    height: window.innerHeight,
    isLandscape: window.innerWidth >= window.innerHeight,
    isPortrait: window.innerWidth < window.innerHeight,
    isTablet: Math.min(window.innerWidth, window.innerHeight) >= 600,
  })

  function update(): void {
    state.width = window.innerWidth
    state.height = window.innerHeight
    state.isLandscape = state.width >= state.height
    state.isPortrait = !state.isLandscape
    state.isTablet = Math.min(state.width, state.height) >= 600
  }

  onMounted(() => {
    window.addEventListener('resize', update, { passive: true })
    window.addEventListener('orientationchange', update)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', update)
    window.removeEventListener('orientationchange', update)
  })

  return readonly(state)
}
