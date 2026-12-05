import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { Check, Flag, Lock, Clock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { deviceKey, friendlyError, fmtDate, siteUrl } from '../lib/utils'
import { useAuth } from '../hooks/useAuth'
import { usePageMeta } from '../hooks/usePageMeta'
import ShareBox from '../components/ShareBox'
import { Spinner } from '../components/Guards'

export default function PollPage() {
  const { slug } = useParams(); const { user } = useAuth(); const loc = useLocation()
  const [poll, setPoll] = useState<any>(null); const [missing, setMissing] = useState(false)
  const [sel, setSel] = useState<string[]>([]); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [done, setDone] = useState(false); const [results, setResults] = useState<any[]>([]); const [reported, setReported] = useState(false)
  usePageMeta(poll?.title || 'Poll', poll?.description?.slice(0, 150))
  const settings = poll ? (Array.isArray(poll.poll_settings) ? poll.poll_settings[0] : poll.poll_settings) : null
  const options = poll ? [...(poll.poll_options || [])].sort((a: any, b: any) => a.position - b.position) : []

  const loadResults = useCallback(async (id: string) => { const { data } = await supabase.rpc('poll_results', { p_poll_id: id }); setResults(data || []) }, [])
  useEffect(() => {
    supabase.from('polls').select('*, poll_settings(*), poll_options(*)').eq('slug', slug).maybeSingle().then(({ data }) => {
      if (!data) return setMissing(true)
      setPoll(data); setDone(localStorage.getItem('voted_' + data.id) === '1'); loadResults(data.id)
    })
  }, [slug])
  useEffect(() => { // live-ish updates: refresh every 8s when the creator enabled realtime results
    if (!poll || !settings?.realtime_results) return
    const t = setInterval(() => loadResults(poll.id), 8000); return () => clearInterval(t)
  }, [poll?.id, settings?.realtime_results])

  if (missing) return <div className="container-x py-24 text-center"><h1 className="text-2xl">Poll not found</h1><p className="mt-2 text-ink/70">It may be private, suspended or removed.</p><Link to="/explore" className="btn-primary mt-6">Explore polls</Link></div>
  if (!poll || !settings) return <Spinner />

  const now = Date.now(); const started = !poll.starts_at || new Date(poll.starts_at).getTime() <= now
  const ended = poll.status === 'closed' || (poll.ends_at && new Date(poll.ends_at).getTime() < now)
  const open = poll.status === 'active' && started && !ended
  const single = !settings.allow_multiple
  const toggle = (id: string) => setSel(single ? [id] : sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < settings.max_choices ? [...sel, id] : sel)
  const needLogin = settings.voter_requirement !== 'none' && !user
  const total = results.reduce((s, r) => s + Number(r.votes), 0)

  const vote = async () => {
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('cast_poll_vote', { p_poll_id: poll.id, p_option_ids: sel, p_voter_key: deviceKey() })
    setBusy(false)
    if (error) { if (error.message === 'already_voted') { localStorage.setItem('voted_' + poll.id, '1'); setDone(true) } return setErr(friendlyError(error)) }
    localStorage.setItem('voted_' + poll.id, '1'); setDone(true); loadResults(poll.id) // confirmed only after the server acknowledged
  }
  const report = async () => { const reason = prompt('Why are you reporting this poll?'); if (!reason || reason.length < 3) return
    const { error } = await supabase.from('poll_reports').insert({ poll_id: poll.id, reason, reporter_id: user?.id ?? null }); if (!error) setReported(true) }
  const resultsHidden = results.length === 0 && options.length > 0

  return (
    <div className="container-x grid gap-6 py-8 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-5">
        <div className="card overflow-hidden">
          {poll.image_url && <img src={poll.image_url} alt="" className="h-56 w-full object-cover" />}
          <div className="p-6">
            <span className="rounded-full bg-royal/10 px-2 py-0.5 text-xs font-semibold text-royal">{poll.category || 'General'}</span>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{poll.title}</h1>
            {poll.description && <p className="mt-2 whitespace-pre-line text-ink/75">{poll.description}</p>}
            <p className="mt-3 flex flex-wrap items-center gap-x-4 text-xs text-ink/60"><span className="flex items-center gap-1"><Clock size={12} />Opens {fmtDate(poll.starts_at || poll.created_at, poll.timezone)}</span><span>Closes {fmtDate(poll.ends_at, poll.timezone)}</span><span>Time zone: {poll.timezone}</span></p>
          </div>
        </div>

        {open && !done && (
          <div className="card p-6">
            <h2 className="mb-1 text-lg">{single ? 'Choose one option' : `Choose up to ${settings.max_choices} options`}</h2>
            <div className="mt-3 space-y-2">{options.map((o: any) => { const on = sel.includes(o.id); return (
              <button key={o.id} type="button" onClick={() => toggle(o.id)} aria-pressed={on} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${on ? 'border-royal bg-royal/5 ring-1 ring-royal' : 'border-navy/15 hover:bg-mist'}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${single ? 'rounded-full' : 'rounded'} border ${on ? 'border-royal bg-royal text-white' : 'border-navy/30'}`}>{on && <Check size={14} />}</span>
                {o.image_url && <img src={o.image_url} alt="" className="h-12 w-12 rounded-lg object-cover" />}
                <span><span className="block font-medium">{o.title}</span>{o.description && <span className="block text-xs text-ink/60">{o.description}</span>}</span></button>) })}</div>
            {needLogin ? <div className="mt-4 rounded-lg bg-gold/15 p-3 text-sm"><Lock size={14} className="mr-1 inline" />This poll requires you to sign in{settings.voter_requirement === 'email' ? ' with a verified email' : ''}. <Link to="/signin" state={{ from: loc.pathname }} className="font-semibold text-royal">Sign in</Link> or <Link to="/signup" className="font-semibold text-royal">create an account</Link>.</div>
              : <button className="btn-primary mt-4 w-full" disabled={!sel.length || busy} onClick={vote}>{busy ? 'Submitting…' : 'Submit Vote'}</button>}
            {err && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            {settings.voter_requirement === 'none' && <p className="mt-3 text-xs text-ink/55">This poll does not require registration, so the identity of every participant cannot be guaranteed.</p>}
          </div>)}
        {done && <div className="card border-green-200 bg-green-50 p-5 text-green-900"><Check className="mr-1 inline" size={18} />Your vote has been recorded. Thank you for participating.</div>}
        {!open && <div className="card p-5 text-sm">{!started ? `Voting opens ${fmtDate(poll.starts_at, poll.timezone)}.` : poll.status === 'suspended' ? 'This poll has been suspended.' : 'Voting has closed.'}</div>}

        <div className="card p-6">
          <h2 className="mb-3 text-lg">Results {total > 0 && <span className="text-sm font-normal text-ink/60">· {total} vote{total === 1 ? '' : 's'}</span>}</h2>
          {resultsHidden ? <p className="text-sm text-ink/70">{settings.show_results === 'never' ? 'The creator has chosen not to show results publicly.' : 'Results will be visible after voting closes.'}</p> :
            <div className="space-y-3">{results.map((r) => { const pct = total ? Math.round((Number(r.votes) / total) * 1000) / 10 : 0; return (
              <div key={r.option_id}><div className="mb-1 flex justify-between text-sm"><span className="font-medium">{r.title}</span><span>{r.votes} · {pct}%</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-gradient-to-r from-royal to-gold" style={{ width: `${pct}%` }} /></div></div>) })}</div>}
        </div>
      </div>
      <aside className="space-y-5">
        <ShareBox url={siteUrl(`/poll/${poll.slug}`)} title={poll.title} />
        <button onClick={report} disabled={reported} className="btn-ghost w-full text-xs"><Flag size={14} />{reported ? 'Reported. Thank you.' : 'Report this poll'}</button>
      </aside>
    </div>)
}
