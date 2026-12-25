'use client'

import { useEffect, useState } from 'react'

const configuredApi = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
const API = `${configuredApi.replace(/\/+$/, '').replace(/(?:\/api\/v1)+$/i, '')}/api/v1`

export default function AdminPage() {
  const [content, setContent] = useState('')
  const [messages, setMessages] = useState<Array<{ id: number; name: string; email: string; message: string; is_read: boolean }>>([])
  const [status, setStatus] = useState('')
  async function load() {
    let contentResponse: Response
    let messagesResponse: Response
    try {
      ;[contentResponse, messagesResponse] = await Promise.all([fetch(`${API}/admin/content`), fetch(`${API}/admin/messages`)])
    } catch {
      setStatus(`Cannot reach the backend at ${API}. Start the backend container on port 8000.`)
      return
    }
    if (contentResponse.status === 401) { window.location.href = `${API}/admin/auth/github`; return }
    if (contentResponse.ok) setContent(JSON.stringify(await contentResponse.json(), null, 2))
    if (messagesResponse.ok) setMessages(await messagesResponse.json())
  }
  useEffect(() => { void load() }, [])
  async function saveDraft() {
    try { const response = await fetch(`${API}/admin/content`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(JSON.parse(content)) }); setStatus(response.ok ? 'Draft saved.' : 'Draft rejected. Check the content shape.') } catch { setStatus('The editor contains invalid JSON.') }
  }
  async function publish() { const response = await fetch(`${API}/admin/publish`, { method: 'POST' }); setStatus(response.ok ? 'Published. The repository deployment will rebuild.' : 'Publishing is not configured or the draft is invalid.') }
  return <main className="admin-page"><header><p className="mono">S / LAB · ADMIN</p><h1>Content control room.</h1><p>Edit a draft, save it, then publish when it is ready.</p></header><section className="admin-editor"><label className="mono" htmlFor="content-json">CONTENT.JSON</label><textarea id="content-json" value={content} onChange={event => setContent(event.target.value)} spellCheck={false} /><div className="admin-actions"><button onClick={saveDraft}>Save draft</button><button onClick={publish}>Publish</button></div><p role="status">{status}</p></section><section className="admin-messages"><h2>Messages</h2>{messages.length === 0 ? <p>No messages yet.</p> : messages.map(message => <article key={message.id}><div><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></div><p>{message.message}</p><div className="admin-actions"><button onClick={async () => { await fetch(`${API}/admin/messages/${message.id}/read`, { method: 'PATCH' }); await load() }}>{message.is_read ? 'Read' : 'Mark read'}</button><button onClick={async () => { await fetch(`${API}/admin/messages/${message.id}`, { method: 'DELETE' }); await load() }}>Delete</button></div></article>)}</section></main>
}
