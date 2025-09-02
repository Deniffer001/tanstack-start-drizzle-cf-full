import { createServerFileRoute } from '@tanstack/react-start/server'
import { json } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { getDb, dbSchema } from '~/drizzle'
import { getEvent } from '@tanstack/react-start/server'

function getEnv(): { DB: any } {
  const event = getEvent() as any
  const env = event?.platform?.env ?? event?.context?.cloudflare?.env
  if (!env || !env.DB) {
    throw new Error('Cloudflare D1 binding `DB` not found in env')
  }
  return env as { DB: any }
}

export const ServerRoute = createServerFileRoute('/api/db/users/$id').methods({
  GET: async ({ params }) => {
    const db = getDb(getEnv())
    const id = Number(params.id)
    const rows = await db
      .select()
      .from(dbSchema.users)
      .where(eq(dbSchema.users.id, id))
      .limit(1)

    if (!rows[0]) return json({ error: 'Not found' }, { status: 404 })
    return json(rows[0])
  },
  PUT: async ({ params, request }) => {
    const db = getDb(getEnv())
    const id = Number(params.id)
    const body = (await request.json().catch(() => ({}))) as any
    const updates: any = {}
    if (typeof body.name === 'string') updates.name = body.name
    if (typeof body.email === 'string') updates.email = body.email

    if (Object.keys(updates).length === 0) {
      return json({ error: 'No fields to update' }, { status: 400 })
    }

    await db.update(dbSchema.users).set(updates).where(eq(dbSchema.users.id, id))
    const row = await db
      .select()
      .from(dbSchema.users)
      .where(eq(dbSchema.users.id, id))
      .limit(1)
    if (!row[0]) return json({ error: 'Not found' }, { status: 404 })
    return json(row[0])
  },
  DELETE: async ({ params }) => {
    const db = getDb(getEnv())
    const id = Number(params.id)
    await db.delete(dbSchema.users).where(eq(dbSchema.users.id, id))
    return json({ ok: true })
  },
})

