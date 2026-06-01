/**
 * Тактильная отдача (вибрация). Работает на Android/части устройств;
 * на iOS Safari Vibration API недоступен — тогда просто no-op.
 */
class HapticsImpl {
  enabled = true

  setEnabled(v: boolean): void {
    this.enabled = v
  }

  private buzz(pattern: number | number[]): void {
    if (!this.enabled) return
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern)
      } catch {
        /* noop */
      }
    }
  }

  /** Лёгкое касание. */
  tap(): void {
    this.buzz(10)
  }
  /** Лопнул шарик. */
  pop(): void {
    this.buzz(12)
  }
  /** Правильный ответ — радостный паттерн. */
  success(): void {
    this.buzz([15, 40, 15])
  }
  /** Большая награда. */
  celebrate(): void {
    this.buzz([20, 60, 20, 60, 30])
  }
}

export const Haptics = new HapticsImpl()
