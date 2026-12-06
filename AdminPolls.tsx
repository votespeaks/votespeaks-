// @path src/pages/admin/AdminPolls.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { fmtDate, friendlyError } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function AdminPolls() {
  usePageMeta('Admin Polls'); const [tab, setTab] = useState<'polls' | 'elections' | 'surveys' | 'reports'>('polls'); const [q, setQ] = useState(''); const [msg, setMsg] = useState('')
  const [polls, setPolls] = useState<any[] | null>(null); const [els, setEls] = useState<any[]>([]); const [svs, setSvs] = useState<any[]>([]); const [reports, setReports] = useState<any[]>([])
  const load = async () => {
    const p = await supabase.from('polls').select('id,title,slug,status,visibility,created_at,featured,sponsored').order('created_at', { ascending: false }).limit(300); setPolls(p.data || [])
    const e = await supabase.from('elections').select('id,title,slug,status,created_at').order('created_at', { ascending: false }).limit(300); setEls(e.data || []); const sv = await supabase.from('surveys').select('id,title,slug,status,created_at').order('created_at', { ascending: false }).limit(300); setSvs(sv.data || [])
    const r = await supabase.from('poll_reports').select('id,reason,status,created_at,polls(id,title,slug,status)').order('created_at', { ascending: false }).limit(200); setReports(r.data || [])
  }
  useEffect(() => { load() }, [])
  const run = async (fn: string, args: any, ask: string) => { if (!confirm(ask)) return; const { error } = await supabase.rpc(fn, args); setMsg(error ? friendlyError(error) : 'Done.'); load() }
  if (!polls) return <Spinner />
  const f = (x: any[]) => x.filter((r) => (r.title || '').toLowerCase().includes(q.toLowerCase()))
  const open = reports.filter((r) => r.status === 'open').length
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Polls & Elections</h1>
    <div className="flex flex-wrap gap-1">{(['polls', 'elections', 'surveys', 'reports'] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full border border-navy/15 px-4 py-1.5 text-sm font-semibold capitalize ${tab === t ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{t}{t === 'reports' && open ? ` (${open})` : ''}</button>)}</div>
    {tab !== 'reports' && <input className="input max-w-sm" placeholder="Search by title" value={q} onChange={(e) => setQ(e.target.value)} />}
    {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
    {tab === 'polls' && <div className="space-y-2">{f(polls).map((p) => <div key={p.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
      <div className="min-w-0"><Link to={`/poll/${p.slug}`} className="font-semibold text-royal">{p.title}</Link><div className="text-xs text-ink/60">{p.status} · {p.visibility} · {fmtDate(p.created_at)}</div></div>
      <div className="flex flex-wrap gap-1">{p.status !== 'suspended' ? <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_set_poll_status', { p_poll: p.id, p_status: 'suspended' }, 'Suspend this poll?')}>Suspend</button> : <button className="btn-primary !py-1.5 text-xs" onClick={() => run('admin_set_poll_status', { p_poll: p.id, p_status: 'active' }, 'Reactivate this poll?')}>Reactivate</button>}
        {p.status === 'active' && <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_set_poll_status', { p_poll: p.id, p_status: 'closed' }, 'Close this poll?')}>Close</button>}
        <button className="btn-ghost !py-1.5 text-xs" onClick={() => run('admin_set_poll_flags', { p_poll: p.id, p_featured: !p.featured, p_sponsored: p.sponsored }, p.featured ? 'Remove from featured?' : 'Feature this poll on Explore?')}>{p.featured ? '★ Unfeature' : '☆ Feature'}</button>
        <button className="btn-ghost !py-1.5 text-xs" onClick={() => run('admin_set_poll_flags', { p_poll: p.id, p_featured: p.featured, p_sponsored: !p.sponsored }, p.sponsored ? 'Remove sponsored label?' : 'Mark as sponsored?')}>{p.sponsored ? 'Unsponsor' : 'Sponsor'}</button>
        <button className="btn-danger !py-1.5 text-xs" onClick={() => run('admin_delete_poll', { p_poll: p.id }, 'Permanently delete this poll and all its votes? This cannot be undone.')}>Delete</button></div></div>)}</div>}
    {tab === 'elections' && <div className="space-y-2">{f(els).map((e) => <div key={e.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><div className="font-semibold">{e.title}</div><div className="text-xs text-ink/60">{e.status} · {fmtDate(e.created_at)}</div></div>
      <div className="flex gap-1">{e.status !== 'suspended' ? <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_set_election_status', { p_el: e.id, p_status: 'suspended' }, 'Suspend this election?')}>Suspend</button> : <button className="btn-primary !py-1.5 text-xs" onClick={() => run('admin_set_election_status', { p_el: e.id, p_status: 'active' }, 'Reactivate this election?')}>Reactivate</button>}
        {e.status === 'active' && <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_set_election_status', { p_el: e.id, p_status: 'closed' }, 'Close this election?')}>Close</button>}</div></div>)}</div>}
    {tab === 'surveys' && <div className="space-y-2">{f(svs).map((v) => <div key={v.id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><Link to={`/survey/${v.slug}`} className="font-semibold text-royal">{v.title}</Link><div className="text-xs text-ink/60">{v.status} · {fmtDate(v.created_at)}</div></div>
      <div className="flex gap-1">{v.status !== 'suspended' ? <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_set_survey_status', { p_survey: v.id, p_status: 'suspended' }, 'Suspend this survey?')}>Suspend</button> : <button className="btn-primary !py-1.5 text-xs" onClick={() => run('admin_set_survey_status', { p_survey: v.id, p_status: 'active' }, 'Reactivate this survey?')}>Reactivate</button>}</div></div>)}</div>}
    {tab === 'reports' && (reports.length === 0 ? <div className="card p-8 text-center text-sm">No reports.</div> : <div className="space-y-2">{reports.map((r) => <div key={r.id} className="card space-y-2 p-3 text-sm">
      <div className="flex justify-between gap-2"><Link to={`/poll/${r.polls?.slug}`} className="font-semibold text-royal">{r.polls?.title || '(deleted poll)'}</Link><span className="text-xs text-ink/55">{r.status} · {fmtDate(r.created_at)}</span></div>
      <p className="text-ink/80">“{r.reason}”</p>
      {r.status === 'open' && <div className="flex gap-1"><button className="btn-danger !py-1.5 text-xs" onClick={() => run('admin_resolve_report', { p_report: r.id, p_status: 'actioned', p_suspend: true }, 'Suspend the poll and mark as actioned?')}>Suspend poll</button>
        <button className="btn-outline !py-1.5 text-xs" onClick={() => run('admin_resolve_report', { p_report: r.id, p_status: 'dismissed', p_suspend: false }, 'Dismiss this report?')}>Dismiss</button></div>}</div>)}</div>)}</div>
}
