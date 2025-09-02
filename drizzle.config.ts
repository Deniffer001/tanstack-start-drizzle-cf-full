import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/drizzle/schema.ts',
  out: './drizzle/migrations',
  driver: 'd1',
  dbCredentials: {
    wranglerConfigPath: './wrangler.jsonc',
    dbName: 'tanstack-d1-test',
  },
})

