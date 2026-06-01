<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { AudioService } from '@/services/audio'
import { sample } from '@/services/levels'
import { GREETINGS } from '@/config/phrases.config'
import CharacterHelper from '@/components/CharacterHelper.vue'

const router = useRouter()
const greeting = sample(GREETINGS)

function play(): void {
  AudioService.sfx('tap')
  router.push('/map')
}

onMounted(() => {
  // прозвучит, как только звук разблокирован (после первого касания)
  setTimeout(() => AudioService.say(greeting), 400)
})
</script>

<template>
  <div class="screen splash">
    <button class="splash__settings btn btn--round btn--ghost" @click="router.push('/settings')" aria-label="Настройки">
      ⚙️
    </button>

    <div class="screen__body">
      <h1 class="splash__logo">🐱 Три Кота</h1>
      <p class="splash__sub">Развивайка</p>

      <CharacterHelper :speech="greeting" size="clamp(140px, 38vmin, 320px)" />

      <button class="btn btn--accent splash__play" @click="play">▶️ Играть</button>

      <button class="splash__rewards btn btn--ghost" @click="router.push('/rewards')">🏆 Мои награды</button>
    </div>
  </div>
</template>

<style scoped>
.splash {
  align-items: center;
}
.splash__settings {
  position: absolute;
  top: calc(var(--safe-t) + var(--space-2));
  right: calc(var(--safe-r) + var(--space-2));
  width: var(--tap);
  height: var(--tap);
  min-width: 0;
  min-height: 0;
  font-size: var(--fs-lg);
  z-index: 2;
}
.splash__logo {
  font-size: var(--fs-xl);
  font-weight: 900;
  color: var(--c-accent);
  text-shadow: 0 3px 0 rgba(255, 255, 255, 0.7);
}
.splash__sub {
  font-size: var(--fs-md);
  font-weight: 800;
  color: var(--c-text-soft);
  margin-top: calc(-1 * var(--space-1));
}
.splash__play {
  font-size: var(--fs-lg);
  padding: var(--space-2) var(--space-4);
}
.splash__rewards {
  font-size: var(--fs-sm);
}
</style>
