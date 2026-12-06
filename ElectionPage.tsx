// @path src/pages/ElectionPage.tsx
import { useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { Check, Lock, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { friendlyError, fmtDate } from '../lib/utils'
import { usePageMeta } from '../hooks/usePageMeta'
import { Spinner } from '../components/Guards'

export default function ElectionPage() {
  const { slug } = useParams(); const { user, loading } = useAuth(); const loc = useLocation()
  const [el, setEl] = useState<any>(null); const [cands, setCands] = useState<any[]>([]); const [missing, setMissing] = useState(false)
  const [sel, setSel] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [done, setDone] = useState(false); const [results, setResults] = useState<any[]>([])
  usePageMeta(el?.title || 'Election')
  useEffect(() => {
    if (loading || !user) return
    supabase.from('elections').select('*').eq('slug', slug).maybeSingle().then(async ({ data }) => {
      if (!data) return setMissing(true)
      setEl(data); setDone(localStorage.getItem('voted_el_' + data.id + user.id) === '1')
      const { data: c } = await supabase.from('election_candidates').select('*').eq('election_id', data.id).order('position'); setCands(c || [])
      if ((data.status === 'closed' || (data.ends_at && new Date(data.ends_at) <= new Date())) && data.results_public) { const { data: r } = await supabase.rpc('election_results', { p_election_id: data.id }); setResults((r || []).map((x: any) => ({ ...x, votes: Number(x.votes) }))) }
    })
  }, [slug, user?.id, loading])
  if (loading) return <Spinner />
  if (!user) return <div className="container-x max-w-md py-16 text-center"><Lock className="mx-auto mb-3 text-royal" /><h1 className="text-2xl font-bold">Sign in to vote</h1>
    <p className="mt-2 text-sm text-ink/70">This is a restricted election. Sign in (or sign up) with the email address you were registered with, and verify it.</p>
    <div className="mt-5 flex justify-center gap-2"><Link to="/signin" state={{ from: loc.pathname }} className="btn-primary">Sign In</Link><Link to="/signup" className="btn-outline">Create account</Link></div></div>
  if (missing) return <div className="container-x max-w-md py-16 text-center"><h1 className="text-2xl font-bold">Election not available</h1><p className="mt-2 text-sm text-ink/70">Either it doesn’t exist, or the email you are signed in with ({user.email}) is not on the voter list. Check with the organiser that they used this exact email.</p></div>
  if (!el) return <Spinner />
  const now = Date.now(); const started = !el.starts_at || new Date(el.starts_at).getTime() <= now; const ended = el.status === 'closed' || (el.ends_at && new Date(el.ends_at).getTime() < now)
  const open = el.status === 'active' && started && !ended; const verified = !!user.email_confirmed_at
  const vote = async () => {
    const c = cands.find((x) => x.id === sel); if (!c || !confirm(`Confirm your vote for ${c.name}? You cannot change it afterwards.`)) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('cast_election_ballot', { p_election_id: el.id, p_candidate_id: sel }); setBusy(false)
    if (error) { if (error.message === 'already_voted') { localStorage.setItem('voted_el_' + el.id + user.id, '1'); setDone(true) } return setErr(friendlyError(error)) }
    localStorage.setItem('voted_el_' + el.id + user.id, '1'); setDone(true)
  }
  const total = results.reduce((s, r) => s + r.votes, 0)
  return (
    <div className="container-x max-w-2xl space-y-5 py-8">
      <div className="card p-6"><h1 className="text-2xl font-bold">{el.title}</h1>{el.description && <p className="mt-2 whitespace-pre-line text-ink/75">{el.description}</p>}
        <p className="mt-3 text-xs text-ink/60">Opens {fmtDate(el.starts_at, el.timezone)} · Closes {fmtDate(el.ends_at, el.timezone)} ({el.timezone})</p>
        {el.is_secret && <p className="mt-2 flex items-center gap-1 text-xs text-green-800"><ShieldCheck size={14} />Secret ballot: your choice is stored separately from your identity.</p>}</div>
      {done ? <div className="card border-green-200 bg-green-50 p-5 text-green-900"><Check size={18} className="mr-1 inline" />Your ballot has been recorded. Thank you for voting.</div>
        : open ? <div className="card p-6">
          {!verified && <p className="mb-3 rounded-lg bg-gold/15 p-3 text-sm">Please verify your email address (check your inbox for the confirmation link) before voting.</p>}
          <h2 className="mb-3 text-lg">Choose one candidate</h2>
          <div className="space-y-2">{cands.map((c) => <button key={c.id} onClick={() => setSel(c.id)} aria-pressed={sel === c.id} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${sel === c.id ? 'border-royal bg-royal/5 ring-1 ring-royal' : 'border-navy/15 hover:bg-mist'}`}>
            {c.photo_url ? <img src={c.photo_url} alt="" className="h-14 w-14 rounded-full object-cover" /> : <div className="h-14 w-14 rounded-full bg-navy/10" />}
            <span><span className="block font-semibold">{c.name}</span>{c.bio && <span className="block text-xs text-ink/65">{c.bio}</span>}</span></button>)}</div>
          <button className="btn-primary mt-4 w-full" disabled={!sel || busy || !verified} onClick={vote}>{busy ? 'Submitting…' : 'Cast my vote'}</button>
          {err && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}</div>
        : <div className="card p-5 text-sm">{!started ? `Voting opens ${fmtDate(el.starts_at, el.timezone)}.` : el.status === 'suspended' ? 'This election has been suspended.' : el.status === 'draft' ? 'Voting has not been opened yet.' : 'Voting has closed.'}</div>}
      {results.length > 0 && <div className="card space-y-3 p-6"><h2 className="text-lg">Results · {total} ballot{total === 1 ? '' : 's'}</h2>
        {results.map((r) => { const pct = total ? Math.round((r.votes / total) * 1000) / 10 : 0; return <div key={r.candidate_id}><div className="mb-1 flex justify-between text-sm"><span>{r.name}</span><span>{r.votes} · {pct}%</span></div><div className="h-3 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-gradient-to-r from-royal to-gold" style={{ width: `${pct}%` }} /></div></div> })}</div>}
    </div>)
}
