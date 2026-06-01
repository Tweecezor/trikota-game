// Генерация PNG-иконок PWA из public/icons/icon.svg.
// Запуск: node scripts/gen-icons.mjs
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const svg = readFileSync(join(root, 'public/icons/icon.svg'))
const out = (rel) => join(root, 'public', rel)

const targets = [
  ['icons/icon-192.png', 192],
  ['icons/icon-512.png', 512],
  ['icons/icon-512-maskable.png', 512], // фон заливает весь холст — безопасно для maskable
  ['apple-touch-icon.png', 180],
]

for (const [file, size] of targets) {
  await sharp(svg, { density: 512 })
    .resize(size, size, { fit: 'contain' })
    .png()
    .toFile(out(file))
  console.log('✓', file, `${size}x${size}`)
}
console.log('Иконки сгенерированы.')
