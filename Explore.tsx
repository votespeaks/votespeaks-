import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Clock, Vote } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { fmtDate } from '../lib/utils'
import { usePageMeta } from '../hooks/usePageMeta'
import { Spinner } from '../components/Guards'
export default function Explore() {
  usePageMeta('Explore Polls', 'Browse and vote in public polls on VoteSpeaks.')
  const [polls, setPolls] = useState<any[] | null>(null); const [q, setQ] = useState('')
  useEffect(() => { supabase.from('polls').select('id,title,slug,description,category,image_url,ends_at,starts_at,status,timezone,featured,sponsored').eq('visibility', 'public').in('status', ['active', 'closed']).order('featured', { ascending: false }).order('created_at', { ascending: false }).limit(60).then(({ data }) => setPolls(data || [])) }, [])
  const shown = (polls || []).filter((p) => (p.title + ' ' + (p.category || '')).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Explore Polls</h1>
      <div className="relative mt-5 max-w-md"><Search size={16} className="absolute left-3 top-3 text-ink/40" /><input className="input pl-9" placeholder="Search polls or categories" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!polls ? <Spinner /> : shown.length === 0 ? <div className="card mt-8 p-10 text-center"><Vote className="mx-auto mb-2 text-royal" /><p>No public polls yet. <Link className="text-royal" to="/dashboard/create">Create the first one.</Link></p></div> :
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => {
          const closed = p.status === 'closed' || (p.ends_at && new Date(p.ends_at) < new Date())
          return <Link key={p.id} to={`/poll/${p.slug}`} className="card overflow-hidden transition hover:-translate-y-0.5">
            {p.image_url ? <img src={p.image_url} alt="" loading="lazy" className="h-40 w-full object-cover" /> : <div className="h-40 bg-gradient-to-br from-navy to-royal" />}
            <div className="p-4"><div className="mb-1 flex items-center justify-between text-xs"><span className="rounded-full bg-royal/10 px-2 py-0.5 font-semibold text-royal">{p.category || 'General'}</span>{p.sponsored ? <span className="rounded-full bg-gold/25 px-2 py-0.5 font-semibold text-gold-600">Sponsored</span> : p.featured ? <span className="rounded-full bg-gold/25 px-2 py-0.5 font-semibold text-gold-600">Featured</span> : null}<span className={closed ? 'text-ink/50' : 'text-green-700'}>{closed ? 'Closed' : 'Open'}</span></div>
              <h3 className="line-clamp-2 text-base font-semibold">{p.title}</h3>
              {p.ends_at && <p className="mt-2 flex items-center gap-1 text-xs text-ink/60"><Clock size={12} />{closed ? 'Closed' : 'Closes'} {fmtDate(p.ends_at, p.timezone)}</p>}</div></Link>})}</div>}
    </div>)
}
