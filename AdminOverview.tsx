// @path src/pages/admin/AdminOverview.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { fmtDate, money, friendlyError } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function AdminOverview() {
  usePageMeta('Admin Overview'); const [s, setS] = useState<any>(null); const [users, setUsers] = useState<any[]>([]); const [err, setErr] = useState('')
  useEffect(() => {
    supabase.rpc('admin_stats').then(({ data, error }) => { if (error) setErr(friendlyError(error)); else setS(data) })
    supabase.from('profiles').select('id,full_name,email,created_at,role').order('created_at', { ascending: false }).limit(8).then(({ data }) => setUsers(data || []))
  }, [])
  if (err) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}. Make sure 004_admin_and_delete.sql has been run in Supabase.</p>
  if (!s) return <Spinner />
  const cards = [['Registered users', s.users], ['New (7 days)', s.new_users_7d], ['Organisations', s.orgs], ['Total polls', s.polls], ['Active polls', s.active_polls], ['Completed polls', s.completed_polls],
    ['Elections', s.elections], ['Poll votes', s.votes], ['Election ballots', s.ballots], ['Active subscriptions', s.active_subs], ['Verified revenue', money(Number(s.revenue_ngn), 'NGN')], ['Open reports', s.open_reports]]
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Platform overview</h1>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(([l, v]) => <div key={l as string} className="card p-4"><div className="text-2xl font-bold text-navy">{v as any}</div><div className="text-xs text-ink/60">{l}</div></div>)}</div>
    {(s.open_reports > 0 || s.new_messages > 0) && <div className="card flex flex-wrap gap-4 bg-gold/15 p-4 text-sm">{s.open_reports > 0 && <Link to="/admin/polls" className="font-semibold text-navy underline">{s.open_reports} poll report(s) to review</Link>}{s.new_messages > 0 && <Link to="/admin/system" className="font-semibold text-navy underline">{s.new_messages} new support message(s)</Link>}</div>}
    <div className="card p-5"><h2 className="mb-3 text-base">Recent sign-ups</h2><ul className="divide-y divide-navy/10 text-sm">{users.map((u) => <li key={u.id} className="flex justify-between py-2"><span>{u.full_name || '—'} <span className="text-xs text-ink/55">{u.email}</span></span><span className="text-xs text-ink/55">{fmtDate(u.created_at)}</span></li>)}</ul></div></div>
}
