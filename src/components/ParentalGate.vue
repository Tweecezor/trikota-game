<script setup lang="ts">
import { ref } from 'vue'
import { shuffle } from '@/services/levels'

/**
 * Родительский гейт: простой пример на сложение — ребёнок 2–4 лет не решит,
 * а взрослый пройдёт за секунду. Требование детских app-сторов.
 */
const emit = defineEmits<{ unlock: []; cancel: [] }>()

const a = ref(0)
const b = ref(0)
const options = ref<number[]>([])

function generate(): void {
  a.value = 2 + Math.floor(Math.random() * 5) // 2..6
  b.value = 2 + Math.floor(Math.random() * 5)
  const correct = a.value + b.value
  const wrong = new Set<number>()
  while (wrong.size < 2) {
    const delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3))
    const w = correct + delta
    if (w > 0 && w !== correct) wrong.add(w)
  }
  options.value = shuffle([correct, ...wrong])
}

function pick(n: number): void {
  if (n === a.value + b.value) emit('unlock')
  else generate() // не угадал — новый пример (без наказаний)
}

generate()
</script>

<template>
  <div class="gate">
    <div class="gate__card pop-in">
      <p class="gate__hint">Только для взрослых</p>
      <p class="gate__q">Сколько будет {{ a }} + {{ b }}?</p>
      <div class="gate__opts">
        <button v-for="n in options" :key="n" class="btn" @click="pick(n)">{{ n }}</button>
      </div>
      <button class="gate__cancel" @click="emit('cancel')">Отмена</button>
    </div>
  </div>
</template>

<style scoped>
.gate {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 59, 42, 0.5);
  padding: var(--space-2);
}
.gate__card {
  background: var(--c-white);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  max-width: min(92vw, 460px);
}
.gate__hint {
  font-size: var(--fs-sm);
  color: var(--c-text-soft);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.gate__q {
  font-size: var(--fs-lg);
  font-weight: 900;
}
.gate__opts {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
  justify-content: center;
}
.gate__cancel {
  font-size: var(--fs-sm);
  color: var(--c-text-soft);
  text-decoration: underline;
  background: none;
  padding: var(--space-1);
}
</style>
