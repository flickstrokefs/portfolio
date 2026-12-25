'use client'

import { useEffect, useState } from 'react'

const configuredApi = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
const API = `${configuredApi.replace(/\/+$/, '').replace(/(?:\/api\/v1)+$/i, '')}/api/v1`

export default function AdminPage() {
  const [content, setContent] = useState<any>(null)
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
    if (contentResponse.status === 401) { setStatus('Admin login required.'); return }
    if (contentResponse.ok) setContent(await contentResponse.json())
    if (messagesResponse.ok) setMessages(await messagesResponse.json())
  }
  useEffect(() => { void load() }, [])
  async function saveDraft() {
    try { const response = await fetch(`${API}/admin/content`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }); setStatus(response.ok ? 'Draft saved.' : 'Draft rejected. Check the content shape.') } catch { setStatus('Could not save the draft.') }
  }
  async function publish() { const response = await fetch(`${API}/admin/publish`, { method: 'POST' }); setStatus(response.ok ? 'Published. The repository deployment will rebuild.' : 'Publishing is not configured or the draft is invalid.') }
  const update = (section: string, key: string, value: string) => setContent((current: any) => ({ ...current, [section]: { ...current?.[section], [key]: value } }))
  const updateArrayItem = (section: string, index: number, key: string, value: any) => setContent((current: any) => ({ ...current, [section]: current[section].map((item: any, itemIndex: number) => itemIndex === index ? { ...item, [key]: value } : item) }))
  if (!content) return <main className="admin-page"><header><p className="mono">S / LAB · ADMIN</p><h1>Content control room.</h1></header><section className="admin-editor admin-login"><p>{status || 'Sign in to edit the portfolio.'}</p><button onClick={() => { window.location.href = `${API}/admin/auth/github` }}>Sign in with GitHub</button><p className="mono">The backend must have GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_ALLOWED_USER_ID, and ADMIN_SESSION_SECRET configured.</p></section></main>
  return <main className="admin-page"><header><p className="mono">S / LAB · ADMIN</p><h1>Content control room.</h1><p>Edit current content, save a draft, then publish it.</p><div className="admin-actions"><button onClick={saveDraft}>Save draft</button><button onClick={publish}>Publish</button></div><p role="status">{status}</p></header>
    <section className="admin-editor"><h2>Profile</h2><div className="admin-form-grid">{['name', 'role', 'institution', 'year', 'classification', 'email', 'github', 'linkedin', 'coding'].map(key => <label key={key}>{key}<input value={content.profile?.[key] || ''} onChange={event => update('profile', key, event.target.value)} /></label>)}</div><label>Bio<textarea value={content.profile?.bio || ''} onChange={event => update('profile', 'bio', event.target.value)} /></label></section>
    <section className="admin-editor"><h2>Academic</h2><div className="admin-form-grid">{['programme', 'specialization', 'institution', 'enrollment_start', 'registration_code', 'registration_status', 'record_status', 'cgpa', 'cgpa_scale'].map(key => <label key={key}>{key}<input value={content.academic?.[key] ?? ''} onChange={event => update('academic', key, event.target.value)} /></label>)}</div></section>
    <section className="admin-editor"><h2>Projects</h2>{(content.projects || []).map((project: any, index: number) => <article className="admin-item" key={project.id || index}><div className="admin-form-grid">{['id', 'code', 'title', 'objective', 'contribution', 'outcome', 'learning', 'github', 'liveUrl'].map(key => <label key={key}>{key}<input value={project[key] || ''} onChange={event => updateArrayItem('projects', index, key, event.target.value)} /></label>)}</div><label>Tools (comma separated)<input value={(project.tools || []).join(', ')} onChange={event => updateArrayItem('projects', index, 'tools', event.target.value.split(',').map((tool: string) => tool.trim()).filter(Boolean))} /></label></article>)}<button onClick={() => setContent((current: any) => ({ ...current, projects: [...(current.projects || []), { id: `project-${Date.now()}`, code: 'EXP-NEW', title: '', objective: '', tools: [], contribution: '', outcome: '', learning: '', accent: 'ink', images: null, github: null, liveUrl: null }] }))}>Add new project</button></section>
    <section className="admin-editor"><h2>Skills</h2>{(content.skills || []).map((group: any, index: number) => <article className="admin-item" key={index}><label>Category<input value={group.category || ''} onChange={event => updateArrayItem('skills', index, 'category', event.target.value)} /></label><label>Subtitle<input value={group.subtitle || ''} onChange={event => updateArrayItem('skills', index, 'subtitle', event.target.value)} /></label><label>Skills JSON<textarea value={JSON.stringify(group.skills || [], null, 2)} onChange={event => { try { updateArrayItem('skills', index, 'skills', JSON.parse(event.target.value)) } catch {} }} /></label></article>)}</section>
    <section className="admin-editor"><h2>Achievements, credentials and roadmap</h2><p>Edit these lists in the draft JSON until their dedicated repeatable fields are added.</p><textarea value={JSON.stringify({ achievements: content.achievements, credentials: content.credentials, roadmap: content.roadmap }, null, 2)} onChange={event => { try { const next = JSON.parse(event.target.value); setContent((current: any) => ({ ...current, ...next })) } catch {} }} /></section>
    <section className="admin-messages"><h2>Messages</h2>{messages.length === 0 ? <p>No messages yet.</p> : messages.map(message => <article key={message.id}><div><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></div><p>{message.message}</p><div className="admin-actions"><button onClick={async () => { await fetch(`${API}/admin/messages/${message.id}/read`, { method: 'PATCH' }); await load() }}>{message.is_read ? 'Read' : 'Mark read'}</button><button onClick={async () => { await fetch(`${API}/admin/messages/${message.id}`, { method: 'DELETE' }); await load() }}>Delete</button></div></article>)}</section></main>
}
