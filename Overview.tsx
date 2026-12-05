import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Vote, Activity, CheckCircle2, Users, PlusCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { fmtDate } from '../../lib/utils'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function Overview() {
  usePageMeta('Dashboard'); const { profile, user } = useAuth()
  const [polls, setPolls] = useState<any[]>([]); const [votes, setVotes] = useState(0); const [sub, setSub] = useState<any>(null); const [ready, setReady] = useState(false)
  useEffect(() => { if (!user) return
    ;(async () => {
      const { data } = await supabase.from('polls').select('id,title,slug,status,ends_at,created_at').eq('creator_id', user.id).order('created_at', { ascending: false }); setPolls(data || [])
      const ids = (data || []).map((p) => p.id)
      if (ids.length) { const { count } = await supabase.from('votes').select('id', { count: 'exact', head: true }).in('poll_id', ids); setVotes(count || 0) }
      const { data: s } = await supabase.from('subscriptions').select('status,subscription_plans(name)').eq('user_id', user.id).eq('status', 'active').limit(1).maybeSingle(); setSub(s); setReady(true)
    })() }, [user?.id])
  const live = (p: any) => p.status === 'active' && !(p.ends_at && new Date(p.ends_at) < new Date())
  const active = polls.filter(live).length; const completed = polls.filter((p) => p.status === 'closed' || (p.status === 'active' && !live(p))).length
  const stats = [[Vote, 'Polls created', polls.length], [Activity, 'Active polls', active], [CheckCircle2, 'Completed', completed], [Users, 'Votes received', votes]] as any[]
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Welcome{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</h1><Link to="/dashboard/create" className="btn-primary"><PlusCircle size={16} />Create Poll</Link></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{stats.map(([I, l, v]) => <div key={l} className="card p-4"><I className="text-royal" size={20} /><div className="mt-2 text-2xl font-bold text-navy">{ready ? v : '…'}</div><div className="text-xs text-ink/60">{l}</div></div>)}</div>
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card p-5 lg:col-span-2"><h2 className="mb-3 text-base">Recent activity</h2>
        {polls.length === 0 ? <p className="text-sm text-ink/60">You have not created any polls yet.</p> : <ul className="divide-y divide-navy/10">{polls.slice(0, 6).map((p) => <li key={p.id} className="flex items-center justify-between py-2.5 text-sm"><Link to={`/dashboard/polls/${p.id}`} className="font-medium text-royal">{p.title}</Link><span className="text-xs text-ink/55">{p.status} · {fmtDate(p.created_at)}</span></li>)}</ul>}</div>
      <div className="card p-5"><h2 className="mb-2 text-base">Subscription</h2><p className="text-sm">{sub ? `${sub.subscription_plans?.name} plan (active)` : 'Free plan'}</p><Link to="/dashboard/subscription" className="btn-outline mt-3">View plans</Link></div>
    </div></div>
}
