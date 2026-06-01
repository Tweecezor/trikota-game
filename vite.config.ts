import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * SPA-фолбэк для GitHub Pages: на статике нет серверного fallback,
 * поэтому глубокая ссылка при перезагрузке отдаёт 404.
 * Копируем index.html -> 404.html (gh-pages отдаёт его, дальше роутер сам разрулит).
 */
function spa404Fallback(): Plugin {
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    closeBundle() {
      const dist = fileURLToPath(new URL('./dist', import.meta.url))
      const index = `${dist}/index.html`
      if (existsSync(index)) copyFileSync(index, `${dist}/404.html`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  // На gh-pages (проектная страница) игра живёт в подпути /trikota-game/.
  // Локально (dev) — в корне, чтобы было удобно.
  const base = command === 'build' ? '/trikota-game/' : '/'

  return {
    base,
    plugins: [
      vue(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icons/icon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'Три Кота — Развивайка',
          short_name: 'Три Кота',
          description: 'Развивающие мини-игры для детей 2–4 лет',
          lang: 'ru',
          dir: 'ltr',
          theme_color: '#FFD23F',
          background_color: '#FFF6E5',
          display: 'standalone',
          orientation: 'any',
          start_url: base,
          scope: base,
          categories: ['education', 'kids', 'games'],
          icons: [
            { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,jpeg,woff2,mp3,ogg,json}'],
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          navigateFallback: `${base}index.html`,
        },
        devOptions: {
          enabled: false,
        },
      }),
      spa404Fallback(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: true,
      port: 8090,
    },
  }
})
