// @path src/pages/admin/AdminSystem.tsx
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fmtDate } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function AdminSystem() {
  usePageMeta('Admin System'); const [tab, setTab] = useState<'settings' | 'messages' | 'privacy' | 'audit'>('settings'); const [msg, setMsg] = useState('')
  const [contact, setContact] = useState({ email: '', whatsapp: '' }); const [note, setNote] = useState({ text: '', active: false }); const [loaded, setLoaded] = useState(false)
  const [messages, setMessages] = useState<any[]>([]); const [dels, setDels] = useState<any[]>([]); const [logs, setLogs] = useState<any[]>([])
  const load = async () => {
    const { data } = await supabase.from('platform_settings').select('key,value'); const get = (k: string) => (data || []).find((r: any) => r.key === k)?.value
    const c = get('contact'); if (c) setContact({ email: c.email || '', whatsapp: c.whatsapp || '' }); const a = get('announcement'); if (a) setNote({ text: a.text || '', active: !!a.active }); setLoaded(true)
    const m = await supabase.from('support_messages').select('*').order('created_at', { ascending: false }).limit(100); setMessages(m.data || [])
    const l = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200); setLogs(l.data || []); const d = await supabase.from('deletion_requests').select('id,status,created_at,user_id,profiles(email,full_name)').order('created_at', { ascending: false }).limit(100); setDels(d.data || [])
  }
  useEffect(() => { load() }, [])
  const put = async (key: string, value: any) => {
    const { error } = await supabase.from('platform_settings').upsert({ key, value, is_public: true, updated_at: new Date().toISOString() }); setMsg(error ? error.message : 'Saved.')
    if (!error) await supabase.rpc('log_audit', { p_action: 'setting_updated', p_entity: 'platform_setting', p_entity_id: key, p_meta: {} })
  }
  const saveContact = () => put('contact', { email: contact.email.trim(), whatsapp: contact.whatsapp.trim(), whatsapp_link: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` })
  const purge = async (r: any) => { if (!confirm(`PERMANENTLY delete ${r.profiles?.email} and all their polls, elections and surveys? This cannot be undone.`)) return; const { error } = await supabase.rpc('admin_delete_user', { p_user: r.user_id }); setMsg(error ? (error.message === 'owns_organisation' ? 'This user owns an organisation that has other members. Resolve that first.' : error.message) : 'Account deleted.'); load() }
  const dismiss = async (id: string) => { await supabase.rpc('admin_dismiss_deletion', { p_id: id }); load() }
  const handled = async (id: string) => { await supabase.from('support_messages').update({ status: 'handled' }).eq('id', id); load() }
  if (!loaded) return <Spinner />
  return <div className="space-y-4"><h1 className="text-2xl font-bold">System</h1>
    <div className="flex gap-1">{([['settings', 'Settings'], ['messages', 'Messages'], ['privacy', 'Privacy'], ['audit', 'Audit log']] as const).map(([t, l]) => <button key={t} onClick={() => setTab(t)} className={`rounded-full border border-navy/15 px-4 py-1.5 text-sm font-semibold ${tab === t ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{l}</button>)}</div>
    {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
    {tab === 'settings' && <div className="space-y-4">
      <div className="card space-y-3 p-5"><h2 className="text-base">Platform announcement</h2><p className="text-xs text-ink/60">Shown as a banner at the top of the public website.</p>
        <textarea className="input" value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} placeholder="e.g. Scheduled maintenance on Saturday 10pm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={note.active} onChange={(e) => setNote({ ...note, active: e.target.checked })} />Show banner</label>
        <button className="btn-primary" onClick={() => put('announcement', note)}>Save announcement</button></div>
      <div className="card space-y-3 p-5"><h2 className="text-base">Contact information</h2>
        <div><label className="label">Support email</label><input className="input" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
        <div><label className="label">WhatsApp number (with country code)</label><input className="input" value={contact.whatsapp} onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })} /></div>
        <button className="btn-primary" onClick={saveContact}>Save contact info</button><p className="text-xs text-ink/60">Updates the footer, WhatsApp button and Contact page.</p></div></div>}
    {tab === 'messages' && (messages.length === 0 ? <div className="card p-8 text-center text-sm">No messages.</div> : <div className="space-y-2">{messages.map((m) => <div key={m.id} className="card space-y-1 p-3 text-sm">
      <div className="flex justify-between gap-2"><b>{m.subject}</b><span className="text-xs text-ink/55">{m.status} · {fmtDate(m.created_at)}</span></div><div className="text-xs text-ink/60">{m.full_name} · {m.email}</div><p className="whitespace-pre-line">{m.message}</p>
      <div className="flex gap-2 pt-1"><a className="btn-outline !py-1.5 text-xs" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>Reply by email</a>{m.status === 'new' && <button className="btn-ghost !py-1.5 text-xs" onClick={() => handled(m.id)}>Mark handled</button>}</div></div>)}</div>)}
    {tab === 'privacy' && (dels.length === 0 ? <div className="card p-8 text-center text-sm">No account deletion requests.</div> : <div className="space-y-2">{dels.map((r) => <div key={r.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><div className="font-semibold">{r.profiles?.full_name || '—'} <span className="text-xs text-ink/55">{r.profiles?.email}</span></div><div className="text-xs text-ink/60">{r.status} · {fmtDate(r.created_at)}</div></div>
      {r.status === 'pending' && <div className="flex gap-1"><button className="btn-danger !py-1.5 text-xs" onClick={() => purge(r)}>Delete account & data</button><button className="btn-outline !py-1.5 text-xs" onClick={() => dismiss(r.id)}>Dismiss</button></div>}</div>)}</div>)}
    {tab === 'audit' && (logs.length === 0 ? <div className="card p-8 text-center text-sm">No audit records yet.</div> : <div className="card divide-y divide-navy/10 text-xs">{logs.map((l) => <div key={l.id} className="p-3"><div className="flex justify-between gap-2"><b>{l.action}</b><span className="text-ink/55">{fmtDate(l.created_at)}</span></div><div className="text-ink/60">{l.entity} {l.entity_id} · actor {String(l.actor_id || '').slice(0, 8)}</div>{l.meta && Object.keys(l.meta).length > 0 && <div className="text-ink/50">{JSON.stringify(l.meta)}</div>}</div>)}</div>)}</div>
}
