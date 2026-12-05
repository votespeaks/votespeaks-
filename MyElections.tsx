// @path src/pages/dashboard/MyElections.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Vote, PlusCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { fmtDate } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'

export default function MyElections() {
  usePageMeta('My Elections'); const { user } = useAuth(); const [rows, setRows] = useState<any[] | null>(null)
  useEffect(() => { if (user) supabase.from('elections').select('id,title,slug,status,starts_at,ends_at,timezone,is_secret,created_at').eq('creator_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])) }, [user?.id])
  if (!rows) return <Spinner />
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">My Elections</h1><Link to="/dashboard/elections/new" className="btn-primary"><PlusCircle size={16} />New Election</Link></div>
      {rows.length === 0 ? <div className="card p-10 text-center text-sm"><Vote className="mx-auto mb-2 text-royal" />No elections yet. Create one, add candidates, then register your voters.</div> :
        <div className="space-y-3">{rows.map((e) => (
          <Link key={e.id} to={`/dashboard/elections/${e.id}`} className="card flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-mist">
            <div><div className="font-semibold text-navy">{e.title}</div><div className="text-xs text-ink/55">{e.is_secret ? 'Secret ballot' : 'Open ballot'} · {fmtDate(e.starts_at, e.timezone)} → {fmtDate(e.ends_at, e.timezone)}</div></div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.status === 'active' ? 'bg-green-100 text-green-800' : e.status === 'closed' ? 'bg-navy/10 text-navy' : 'bg-gold/20 text-gold-600'}`}>{e.status}</span>
          </Link>))}</div>}
    </div>)
}
