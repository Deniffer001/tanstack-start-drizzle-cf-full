import { createServerFileRoute, getEvent } from '@tanstack/react-start/server'
import { json } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { getDb, dbSchema } from '~/drizzle'

function getEnv(): { DB: any } {
  const event = getEvent() as any
  // Nitro (Cloudflare preset) exposes bindings on event.platform.env
  const env = event?.platform?.env ?? event?.context?.cloudflare?.env
  if (!env || !env.DB) {
    throw new Error('Cloudflare D1 binding `DB` not found in env')
  }
  return env as { DB: any }
}

export const ServerRoute = createServerFileRoute('/api/db/users').methods({
  GET: async () => {
    const db = getDb(getEnv())
    const rows = await db
      .select()
      .from(dbSchema.users)
      .orderBy(desc(dbSchema.users.id))
      .limit(10)

    return json({ count: rows.length, users: rows })
  },
  POST: async ({ request }) => {
    const db = getDb(getEnv())

    let body: any = {}
    try {
      body = await request.json()
    } catch {}

    const name = body?.name ?? 'Demo User'
    const email =
      body?.email ?? `demo_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`

    await db.insert(dbSchema.users).values({
      name,
      email,
      createdAt: new Date(),
    })

    const inserted = await db
      .select()
      .from(dbSchema.users)
      .where(eq(dbSchema.users.email, email))
      .limit(1)

    return json({ inserted: inserted[0] })
  },
})
