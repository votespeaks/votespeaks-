import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy as CopyIcon, XCircle, Trash2, Eye } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { fmtDate, uniqueSlug, friendlyError } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function MyPolls() {
  usePageMeta('My Polls'); const { user } = useAuth(); const [polls, setPolls] = useState<any[] | null>(null); const [msg, setMsg] = useState('')
  const load = () => supabase.from('polls').select('id,title,slug,status,ends_at,created_at,timezone').eq('creator_id', user!.id).order('created_at', { ascending: false }).then(({ data }) => setPolls(data || []))
  useEffect(() => { if (user) load() }, [user?.id])
  const close = async (id: string) => { if (!confirm('Close this poll now? Voting will stop.')) return; const { error } = await supabase.from('polls').update({ status: 'closed' }).eq('id', id); setMsg(error ? error.message : ''); load() }
  const del = async (id: string, status: string) => { if (!confirm(status === 'draft' ? 'Delete this draft poll permanently?' : 'Permanently delete this poll and all its votes? This cannot be undone.')) return; const { error } = await supabase.rpc('delete_my_poll', { p_poll: id }); setMsg(error ? friendlyError(error) : ''); load() }
  const dup = async (p: any) => {
    const { data: full } = await supabase.from('polls').select('*, poll_settings(*), poll_options(*)').eq('id', p.id).single(); if (!full) return
    const s = Array.isArray(full.poll_settings) ? full.poll_settings[0] : full.poll_settings
    const { data: np, error } = await supabase.from('polls').insert({ creator_id: user!.id, org_id: full.org_id, title: `${full.title} (copy)`, slug: uniqueSlug(full.title), description: full.description, category: full.category, image_url: full.image_url, poll_type: full.poll_type, visibility: full.visibility, timezone: full.timezone, status: 'draft' }).select('id').single()
    if (error || !np) return setMsg(error?.message || 'Could not duplicate.')
    const { poll_id, ...rest } = s || {}; await supabase.from('poll_settings').insert({ ...rest, poll_id: np.id })
    await supabase.from('poll_options').insert((full.poll_options || []).map((o: any) => ({ poll_id: np.id, title: o.title, description: o.description, image_url: o.image_url, position: o.position })))
    load()
  }
  if (!polls) return <Spinner />
  return <div><div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">My Polls</h1><Link to="/dashboard/create" className="btn-primary">New Poll</Link></div>
    {msg && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
    {polls.length === 0 ? <div className="card p-10 text-center text-sm">No polls yet.</div> :
      <div className="space-y-3">{polls.map((p) => <div key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0"><Link to={`/dashboard/polls/${p.id}`} className="font-semibold text-navy">{p.title}</Link><p className="text-xs text-ink/55">{p.status} · created {fmtDate(p.created_at, p.timezone)} · closes {fmtDate(p.ends_at, p.timezone)}</p></div>
        <div className="flex gap-1"><Link to={`/dashboard/polls/${p.id}`} className="btn-ghost !px-2" title="View results"><Eye size={16} /></Link>
          <button className="btn-ghost !px-2" title="Duplicate" onClick={() => dup(p)}><CopyIcon size={16} /></button>
          {p.status === 'active' && <button className="btn-ghost !px-2" title="Close poll" onClick={() => close(p.id)}><XCircle size={16} /></button>}
          <button className="btn-ghost !px-2 text-red-600" title="Delete poll" onClick={() => del(p.id, p.status)}><Trash2 size={16} /></button></div></div>)}</div>}</div>
}
