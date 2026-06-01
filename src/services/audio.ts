import { APP_CONFIG } from '@/config/app.config'

/**
 * Сервис озвучки.
 *
 * Архитектура многослойная:
 *   1) реплики (say): если есть mp3-клип с нужным id — играем его, иначе синтез речи (Web Speech).
 *   2) звуки (sfx): если есть mp3 — играем, иначе синтезируем приятный звук через WebAudio.
 *
 * Когда появятся реальные mp3 — просто положи их в src/assets/audio/, имена ниже.
 *   audio/<lineId>.mp3   — реплики (например audio/praise-1.mp3)
 *   audio/sfx/<name>.mp3  — звуки (pop, success, sparkle, tap, soft)
 */

export type Sfx = 'pop' | 'success' | 'sparkle' | 'tap' | 'soft'

// автоподхват mp3/ogg/wav из assets/audio
const CLIP_FILES = import.meta.glob('../assets/audio/**/*.{mp3,ogg,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const CLIP_MAP: Record<string, string> = {}
for (const p in CLIP_FILES) {
  const key = p.replace(/^\.\.\/assets\/audio\//, '').replace(/\.[^.]+$/, '')
  CLIP_MAP[key] = CLIP_FILES[p]
}

class AudioServiceImpl {
  private ctx: AudioContext | null = null
  private unlocked = false
  private currentClip: HTMLAudioElement | null = null
  private ruVoice: SpeechSynthesisVoice | null = null
  private musicTimer: number | null = null
  private musicWanted = false
  private noteIdx = 0

  muted = false
  voiceOn = true
  volume = 1

  /**
   * Разблокировка звука. ОБЯЗАТЕЛЬНО вызвать в ответ на первый жест пользователя
   * (iOS/Android блокируют автозвук и речь без взаимодействия).
   */
  unlock(): void {
    if (this.unlocked) return
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AC()
      void this.ctx.resume()
    } catch {
      /* нет WebAudio — не страшно */
    }
    // «прогрев» синтеза речи на iOS
    if ('speechSynthesis' in window) {
      try {
        const warm = new SpeechSynthesisUtterance(' ')
        warm.volume = 0
        window.speechSynthesis.speak(warm)
        this.pickVoice()
        window.speechSynthesis.onvoiceschanged = () => this.pickVoice()
      } catch {
        /* noop */
      }
    }
    this.unlocked = true
    if (this.musicWanted && !this.muted) this.startMusic()
  }

  private pickVoice(): void {
    if (!('speechSynthesis' in window)) return
    const voices = window.speechSynthesis.getVoices()
    this.ruVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('ru')) ?? null
  }

  // --- управление из настроек ---
  setMuted(m: boolean): void {
    this.muted = m
    if (m) {
      this.stopAll()
      this.stopMusic()
    } else if (this.musicWanted) {
      this.startMusic()
    }
  }
  setVoiceOn(v: boolean): void {
    this.voiceOn = v
    if (!v) this.stopSpeak()
  }
  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v))
  }

  // ============================================================
  //  Фоновая музыка: мягкий пентатонический луп (WebAudio)
  // ============================================================
  setMusicOn(on: boolean): void {
    this.musicWanted = on
    if (on && this.unlocked && !this.muted) this.startMusic()
    else this.stopMusic()
  }

  private startMusic(): void {
    if (this.musicTimer !== null || !this.ctx) return
    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 440.0]
    const tick = (): void => {
      const ctx = this.ctx
      if (!ctx) return
      const f = notes[this.noteIdx % notes.length]
      this.noteIdx++
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f
      const g = ctx.createGain()
      const vol = 0.05 * this.volume
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(vol, t + 0.3)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6)
      osc.connect(g).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 1.7)
    }
    tick()
    this.musicTimer = window.setInterval(tick, 820)
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  stopSpeak(): void {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }
  stopAll(): void {
    this.stopSpeak()
    this.currentClip?.pause()
    this.currentClip = null
  }

  /**
   * Сказать реплику. clipKey — id строки озвучки (для mp3). Если клипа нет — синтез текста.
   */
  say(text: string, clipKey?: string): void {
    if (this.muted || !this.voiceOn) return
    const clip = clipKey ? CLIP_MAP[clipKey] : undefined
    if (clip) {
      this.playUrl(clip)
      return
    }
    this.speak(text)
  }

  private speak(text: string): void {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = APP_CONFIG.tts.lang
    u.rate = APP_CONFIG.tts.rate
    u.pitch = APP_CONFIG.tts.pitch
    u.volume = this.volume
    if (this.ruVoice) u.voice = this.ruVoice
    window.speechSynthesis.speak(u)
  }

  private playUrl(url: string): void {
    try {
      this.currentClip?.pause()
      const a = new Audio(url)
      a.volume = this.volume
      void a.play().catch(() => {})
      this.currentClip = a
    } catch {
      /* noop */
    }
  }

  // ============================================================
  //  Звуковые эффекты: mp3 если есть, иначе синтез через WebAudio
  // ============================================================
  sfx(name: Sfx): void {
    if (this.muted) return
    const clip = CLIP_MAP[`sfx/${name}`]
    if (clip) {
      this.playUrl(clip)
      return
    }
    this.synth(name)
  }

  private synth(name: Sfx): void {
    const ctx = this.ctx
    if (!ctx) return
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    const v = 0.18 * this.volume

    const tone = (freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = v) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(vol, start + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(g).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    }

    switch (name) {
      case 'pop': {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(720, now)
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.12)
        g.gain.setValueAtTime(v, now)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
        osc.connect(g).connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.16)
        break
      }
      case 'success':
        // мажорное трезвучие до-ми-соль
        ;[523.25, 659.25, 783.99].forEach((f, i) => tone(f, now + i * 0.09, 0.32))
        break
      case 'sparkle':
        ;[1046, 1318, 1568, 2093].forEach((f, i) => tone(f, now + i * 0.06, 0.18, 'sine', v * 0.7))
        break
      case 'tap':
        tone(440, now, 0.08, 'sine', v * 0.6)
        break
      case 'soft':
        // мягкий доброжелательный сигнал «попробуй ещё» (НЕ резкий)
        tone(392, now, 0.18, 'sine', v * 0.6)
        tone(330, now + 0.12, 0.22, 'sine', v * 0.6)
        break
    }
  }
}

export const AudioService = new AudioServiceImpl()
