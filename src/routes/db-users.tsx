import { createFileRoute } from '@tanstack/react-router'
import * as React from 'react'

type User = { id: number; name: string; email: string; created_at?: number; createdAt?: string | number | Date }

export const Route = createFileRoute('/db-users')({
  loader: async () => {
    const res = await fetch('/api/db/users')
    if (!res.ok) throw new Error('Failed to load users')
    const data = (await res.json()) as { users: Array<User> }
    return data
  },
  component: Page,
})

function Page() {
  const { users } = Route.useLoaderData() as { users: Array<User> }
  const [list, setList] = React.useState(users)

  async function refresh() {
    const res = await fetch('/api/db/users')
    const data = await res.json()
    setList(data.users)
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const body = Object.fromEntries(fd.entries())
    await fetch('/api/db/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    e.currentTarget.reset()
    await refresh()
  }

  async function onUpdate(id: number, name: string, email: string) {
    await fetch(`/api/db/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    })
    await refresh()
  }

  async function onDelete(id: number) {
    await fetch(`/api/db/users/${id}`, { method: 'DELETE' })
    await refresh()
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Users (D1 + Drizzle)</h1>

      <form onSubmit={onCreate} className="flex gap-2 items-end">
        <div>
          <label className="block text-sm">Name</label>
          <input name="name" className="border px-2 py-1 rounded" placeholder="Name" required />
        </div>
        <div>
          <label className="block text-sm">Email</label>
          <input name="email" className="border px-2 py-1 rounded" placeholder="email@example.com" required />
        </div>
        <button className="bg-blue-600 text-white px-3 py-1 rounded" type="submit">
          Create
        </button>
      </form>

      <table className="min-w-full border text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1 text-left">ID</th>
            <th className="border px-2 py-1 text-left">Name</th>
            <th className="border px-2 py-1 text-left">Email</th>
            <th className="border px-2 py-1">Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((u) => (
            <EditableRow key={u.id} user={u} onUpdate={onUpdate} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EditableRow({
  user,
  onUpdate,
  onDelete,
}: {
  user: User
  onUpdate: (id: number, name: string, email: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
}) {
  const [name, setName] = React.useState(user.name)
  const [email, setEmail] = React.useState(user.email)
  return (
    <tr>
      <td className="border px-2 py-1">{user.id}</td>
      <td className="border px-2 py-1">
        <input className="border px-2 py-1 rounded w-48" value={name} onChange={(e) => setName(e.target.value)} />
      </td>
      <td className="border px-2 py-1">
        <input className="border px-2 py-1 rounded w-64" value={email} onChange={(e) => setEmail(e.target.value)} />
      </td>
      <td className="border px-2 py-1 text-center">
        <button className="bg-green-600 text-white px-2 py-1 rounded mr-2" onClick={() => onUpdate(user.id, name, email)}>
          Save
        </button>
        <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => onDelete(user.id)}>
          Delete
        </button>
      </td>
    </tr>
  )
}

