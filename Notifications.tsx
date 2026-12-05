// @path src/pages/dashboard/Notifications.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { fmtDate } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function Notifications() {
  usePageMeta('Notifications'); const { user } = useAuth(); const [rows, setRows] = useState<any[] | null>(null)
  const load = () => supabase.from('notifications').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(100).then(({ data }) => setRows(data || []))
  useEffect(() => { if (user) load() }, [user?.id])
  const read = async (id: string) => { await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id); load() }
  const readAll = async () => { await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user!.id).is('read_at', null); load() }
  if (!rows) return <Spinner />
  return <div className="max-w-2xl space-y-4"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Notifications</h1>{rows.some((r) => !r.read_at) && <button className="btn-outline !py-1.5 text-xs" onClick={readAll}>Mark all read</button>}</div>
    {rows.length === 0 ? <div className="card p-10 text-center text-sm"><Bell className="mx-auto mb-2 text-royal" />You have no notifications.</div> :
      <div className="space-y-2">{rows.map((n) => <div key={n.id} className={`card p-3 text-sm ${n.read_at ? 'opacity-70' : 'border-royal'}`}><div className="flex justify-between gap-2"><b>{n.title}</b><span className="text-xs text-ink/55">{fmtDate(n.created_at)}</span></div>{n.body && <p className="text-ink/75">{n.body}</p>}
        <div className="mt-1 flex gap-3 text-xs">{n.link && <Link to={n.link} className="text-royal" onClick={() => read(n.id)}>Open</Link>}{!n.read_at && <button className="text-ink/60" onClick={() => read(n.id)}>Mark read</button>}</div></div>)}</div>}</div>
}
