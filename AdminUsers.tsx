// @path src/pages/admin/AdminUsers.tsx
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fmtDate, friendlyError } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
const ROLES = [['super_admin', 'Super Administrator'], ['org_admin', 'Organisation Administrator'], ['poll_creator', 'Poll Creator'], ['election_admin', 'Election Administrator'], ['registered_voter', 'Registered Voter'], ['user', 'Ordinary User']]
export default function AdminUsers() {
  usePageMeta('Admin Users'); const [rows, setRows] = useState<any[] | null>(null); const [q, setQ] = useState(''); const [msg, setMsg] = useState('')
  const load = () => supabase.from('profiles').select('id,full_name,email,phone,role,status,created_at').order('created_at', { ascending: false }).limit(500).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const role = async (u: any, r: string) => { if (r === u.role || !confirm(`Change ${u.email} to ${r}?`)) return; const { error } = await supabase.rpc('admin_set_user_role', { p_user: u.id, p_role: r }); setMsg(error ? friendlyError(error) : 'Role updated.'); load() }
  const status = async (u: any) => { const s = u.status === 'active' ? 'suspended' : 'active'; if (!confirm(`${s === 'suspended' ? 'Suspend' : 'Reactivate'} ${u.email}?`)) return; const { error } = await supabase.rpc('admin_set_user_status', { p_user: u.id, p_status: s }); setMsg(error ? friendlyError(error) : 'Status updated.'); load() }
  if (!rows) return <Spinner />
  const shown = rows.filter((u) => `${u.full_name || ''} ${u.email || ''}`.toLowerCase().includes(q.toLowerCase()))
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Users ({rows.length})</h1>
    <input className="input max-w-sm" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
    {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
    <p className="text-xs text-ink/60">Role and status changes are performed by secure, audited server functions. You cannot change your own role or status.</p>
    <div className="space-y-2">{shown.map((u) => <div key={u.id} className="card flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
      <div className="min-w-0"><div className="font-semibold">{u.full_name || '—'} {u.status === 'suspended' && <span className="ml-1 rounded bg-red-100 px-1.5 text-xs text-red-700">suspended</span>}</div><div className="text-xs text-ink/60">{u.email} · joined {fmtDate(u.created_at)}</div></div>
      <div className="flex items-center gap-2"><select className="input !w-auto !py-1.5 text-xs" value={u.role} onChange={(e) => role(u, e.target.value)}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className={u.status === 'active' ? 'btn-outline !py-1.5 text-xs' : 'btn-primary !py-1.5 text-xs'} onClick={() => status(u)}>{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button></div></div>)}</div></div>
}
