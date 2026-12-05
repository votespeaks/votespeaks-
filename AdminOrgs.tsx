// @path src/pages/admin/AdminOrgs.tsx
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fmtDate, friendlyError } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function AdminOrgs() {
  usePageMeta('Admin Organisations'); const [rows, setRows] = useState<any[] | null>(null); const [msg, setMsg] = useState('')
  const load = () => supabase.from('organisations').select('id,name,org_type,status,created_at').order('created_at', { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const set = async (o: any, s: string) => { if (!confirm(`Set "${o.name}" to ${s}?`)) return; const { error } = await supabase.rpc('admin_set_org_status', { p_org: o.id, p_status: s }); setMsg(error ? friendlyError(error) : ''); load() }
  if (!rows) return <Spinner />
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Organisations ({rows.length})</h1>{msg && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
    {rows.length === 0 ? <div className="card p-8 text-center text-sm">No organisations yet. Organisation sign-up is not built into the app yet, so this list will fill once it is.</div> :
      <div className="space-y-2">{rows.map((o) => <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-3 text-sm"><div><div className="font-semibold">{o.name}</div><div className="text-xs text-ink/60">{o.org_type} · {o.status} · {fmtDate(o.created_at)}</div></div>
        <div className="flex gap-2">{o.status !== 'active' && <button className="btn-primary !py-1.5 text-xs" onClick={() => set(o, 'active')}>{o.status === 'pending' ? 'Approve' : 'Reactivate'}</button>}{o.status !== 'suspended' && <button className="btn-outline !py-1.5 text-xs" onClick={() => set(o, 'suspended')}>Suspend</button>}</div></div>)}</div>}</div>
}
