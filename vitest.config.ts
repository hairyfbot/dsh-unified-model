import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const srcDirectory = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': srcDirectory,
    },
  },
  test: {
    projects: [
      {
        resolve: {
          alias: {
            '@': srcDirectory,
          },
        },
        test: {
          name: 'unit',
          include: ['test/**/*.test.ts'],
          exclude: ['test/e2e/**', 'test/browser/**'],
          sequence: {
            groupOrder: 0,
          },
        },
      },
      'vitest.e2e.config.ts',
    ],
  },
})
