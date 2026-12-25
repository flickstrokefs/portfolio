'use client'

import { useEffect, useState } from 'react'

const configuredApi = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
const API = `${configuredApi.replace(/\/+$/, '').replace(/(?:\/api\/v1)+$/i, '')}/api/v1`
const adminFetch = (input: RequestInfo | URL, init: RequestInit = {}) => fetch(input, { ...init, credentials: 'include' })

export default function AdminPage() {
  const [content, setContent] = useState<any>(null)
  const [messages, setMessages] = useState<Array<{ id: number; name: string; email: string; message: string; is_read: boolean }>>([])
  const [repos, setRepos] = useState<Array<{ id: string; name: string; full_name: string; description: string | null; html_url: string; private: boolean }>>([])
  const [status, setStatus] = useState('')
  const [jsonOpen, setJsonOpen] = useState<Record<string, boolean>>({})
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>({})
  const [skillDrafts, setSkillDrafts] = useState<Record<number, string>>({})
  async function load() {
    let contentResponse: Response
    let messagesResponse: Response
    try {
      ;[contentResponse, messagesResponse] = await Promise.all([adminFetch(`${API}/admin/content`), adminFetch(`${API}/admin/messages`)] )
    } catch {
      setStatus(`Cannot reach the backend at ${API}. Start the backend container on port 8000.`)
      return
    }
    if (contentResponse.status === 401) { setStatus('Admin login required.'); return }
    if (contentResponse.ok) {
      setContent(await contentResponse.json())
      setSkillDrafts({})
    }
    if (messagesResponse.ok) setMessages(await messagesResponse.json())
    const reposResponse = await adminFetch(`${API}/admin/github/repos`)
    if (reposResponse.ok) setRepos(await reposResponse.json())
  }
  useEffect(() => { void load() }, [])
  async function saveDraft() {
    try { const response = await adminFetch(`${API}/admin/content`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }); setStatus(response.ok ? 'Draft saved.' : 'Draft rejected. Check the content shape.') } catch { setStatus('Could not save the draft.') }
  }
  async function publish() { const response = await adminFetch(`${API}/admin/publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }); setStatus(response.ok ? 'Published. The repository deployment will rebuild.' : (await response.json().catch(() => null))?.detail || 'Publishing failed. Check the backend configuration.') }
  const update = (section: string, key: string, value: string) => setContent((current: any) => ({ ...current, [section]: { ...current?.[section], [key]: value } }))
  const updateArrayItem = (section: string, index: number, key: string, value: any) => setContent((current: any) => ({ ...current, [section]: current[section].map((item: any, itemIndex: number) => itemIndex === index ? { ...item, [key]: value } : item) }))
  const openJson = (section: string) => { setJsonOpen(current => ({ ...current, [section]: !current[section] })); setJsonDrafts(current => ({ ...current, [section]: JSON.stringify(content[section], null, 2) })) }
  const applyJsonSection = (section: string) => { try { setContent((current: any) => ({ ...current, [section]: JSON.parse(jsonDrafts[section]) })); setStatus(`${section} JSON applied.`) } catch { setStatus(`${section} JSON is invalid. Fix it before saving.`) } }
  const isShown = (repo: { id: string }) => (content?.projects || []).some((project: any) => String(project.repoId || project.id) === repo.id && project.visible !== false)
  const toggleRepo = (repo: { id: string; name: string; description: string | null; html_url: string }) => setContent((current: any) => {
    const projects = current.projects || []
    const existingIndex = projects.findIndex((project: any) => String(project.repoId || project.id) === repo.id)
    if (existingIndex < 0) return { ...current, projects: [...projects, { id: repo.id, repoId: repo.id, code: `GH-${repo.id}`, title: repo.name, objective: repo.description || '', tools: [], contribution: '', outcome: '', learning: '', accent: 'ink', github: repo.html_url, liveUrl: null, visible: true }] }
    return { ...current, projects: projects.map((project: any, index: number) => index === existingIndex ? { ...project, visible: project.visible === false } : project) }
  })
  if (!content) return <main className="admin-page"><header><p className="mono">S / LAB · ADMIN</p><h1>Content control room.</h1></header><section className="admin-editor admin-login"><p>{status || 'Sign in to edit the portfolio.'}</p><button className="admin-login-button" onClick={() => { window.location.href = `${API}/admin/auth/github` }}>Sign in with GitHub</button><p className="mono">The backend must have GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_ALLOWED_USER_ID, and ADMIN_SESSION_SECRET configured.</p></section></main>
  return <main className="admin-page"><header><p className="mono">S / LAB · ADMIN</p><h1>Content control room.</h1><p>Edit current content, save a draft, then publish it.</p><div className="admin-actions"><button onClick={saveDraft}>Save draft</button><button onClick={publish}>Publish</button></div><p role="status">{status}</p></header>
    <section className="admin-editor"><h2>Profile</h2><div className="admin-form-grid">{['name', 'role', 'institution', 'year', 'classification', 'email', 'github', 'linkedin', 'coding'].map(key => <label key={key}>{key}<input value={content.profile?.[key] || ''} onChange={event => update('profile', key, event.target.value)} /></label>)}</div><label>Bio<textarea value={content.profile?.bio || ''} onChange={event => update('profile', 'bio', event.target.value)} /></label></section>
    <section className="admin-editor"><h2>Academic</h2><div className="admin-form-grid">{['programme', 'specialization', 'institution', 'enrollment_start', 'registration_code', 'registration_status', 'record_status', 'cgpa', 'cgpa_scale'].map(key => <label key={key}>{key}<input value={content.academic?.[key] ?? ''} onChange={event => update('academic', key, event.target.value)} /></label>)}</div></section>
    <section className="admin-editor"><h2>GitHub repositories</h2><p className="admin-help">New repositories stay hidden until you click Show. The publish target is set separately by GITHUB_REPOSITORY.</p>{repos.length === 0 ? <p>No repositories loaded. Configure GITHUB_REPO_TOKEN with repository metadata read access.</p> : <div className="repo-picker">{repos.map(repo => <label className="repo-picker-row" key={repo.id}><input type="checkbox" checked={isShown(repo)} onChange={() => toggleRepo(repo)} /><span><strong>{repo.full_name}</strong><small>{repo.description || 'No description'}{repo.private ? ' · private' : ''}</small></span><a href={repo.html_url} target="_blank" rel="noreferrer">open</a></label>)}</div>}</section>
    <section className="admin-editor"><h2>Projects</h2>{(content.projects || []).map((project: any, index: number) => <article className="admin-item" key={`project-editor-${index}`}><div className="admin-form-grid">{['id', 'code', 'title', 'objective', 'contribution', 'outcome', 'learning', 'github', 'liveUrl'].map(key => <label key={key}>{key}<input value={project[key] || ''} onChange={event => updateArrayItem('projects', index, key, event.target.value)} /></label>)}</div><label>Tools (comma separated)<input value={(project.tools || []).join(', ')} onChange={event => updateArrayItem('projects', index, 'tools', event.target.value.split(',').map((tool: string) => tool.trim()).filter(Boolean))} /></label></article>)}<button onClick={() => setContent((current: any) => ({ ...current, projects: [...(current.projects || []), { id: `project-${Date.now()}`, code: 'EXP-NEW', title: '', objective: '', tools: [], contribution: '', outcome: '', learning: '', accent: 'ink', images: null, github: null, liveUrl: null, visible: true }] }))}>Add new project</button></section>
    <section className="admin-editor"><h2>Skills</h2>{(content.skills || []).map((group: any, index: number) => <article className="admin-item" key={index}><label>Category<input value={group.category || ''} onChange={event => updateArrayItem('skills', index, 'category', event.target.value)} /></label><label>Subtitle<input value={group.subtitle || ''} onChange={event => updateArrayItem('skills', index, 'subtitle', event.target.value)} /></label><label>Skills JSON<textarea value={skillDrafts[index] ?? JSON.stringify(group.skills || [], null, 2)} onChange={event => setSkillDrafts(current => ({ ...current, [index]: event.target.value }))} onBlur={() => { try { updateArrayItem('skills', index, 'skills', JSON.parse(skillDrafts[index] ?? '')) ; setSkillDrafts(current => { const next = { ...current }; delete next[index]; return next }) } catch { setStatus('Skills JSON is invalid. Fix it before saving.') } }} /></label></article>)}</section>
    <section className="admin-editor"><h2>Raw JSON</h2><p className="admin-help">Edit the normal fields above. Use “Show JSON” when you need the complete stored object. JSON can be typed freely and is applied when you leave the editor.</p><div className="admin-json-grid">{['profile', 'academic', 'projects', 'skills', 'achievements', 'credentials', 'roadmap'].map(section => <div className="admin-json-card" key={section}><div className="admin-json-heading"><span className="mono">{section}</span><span className="admin-json-count">{Array.isArray(content[section]) ? `${content[section].length} items` : 'object'}</span><button type="button" onClick={() => openJson(section)}>{jsonOpen[section] ? 'Hide JSON' : 'Show JSON'}</button></div>{jsonOpen[section] && <><textarea aria-label={`${section} JSON`} value={jsonDrafts[section] ?? JSON.stringify(content[section], null, 2)} onChange={event => setJsonDrafts(current => ({ ...current, [section]: event.target.value }))} onBlur={() => applyJsonSection(section)} spellCheck={false} /><button type="button" className="admin-apply-json" onClick={() => applyJsonSection(section)}>Apply JSON</button></>}</div>)}</div></section>
    <section className="admin-messages"><h2>Messages</h2>{messages.length === 0 ? <p>No messages yet.</p> : messages.map(message => <article key={message.id}><div><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></div><p>{message.message}</p><div className="admin-actions"><button onClick={async () => { await adminFetch(`${API}/admin/messages/${message.id}/read`, { method: 'PATCH' }); await load() }}>{message.is_read ? 'Read' : 'Mark read'}</button><button onClick={async () => { await adminFetch(`${API}/admin/messages/${message.id}`, { method: 'DELETE' }); await load() }}>Delete</button></div></article>)}</section></main>
}
