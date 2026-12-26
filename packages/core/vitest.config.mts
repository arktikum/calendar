import { resolve } from 'node:path'

import { defineConfig } from 'vitest/config'

// Has daylight saving time and is behind UTC, so mistakes with dates come out
process.env.TZ = 'America/New_York'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(process.cwd(), './src'),
      '@tests': resolve(process.cwd(), './tests'),
    },
  },
})
