// @path src/pages/SurveyPage.tsx
import { useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { Check, Lock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { deviceKey, friendlyError, fmtDate } from '../lib/utils'
import { usePageMeta } from '../hooks/usePageMeta'
import { Spinner } from '../components/Guards'
export default function SurveyPage() {
  const { slug } = useParams(); const { user, loading } = useAuth(); const loc = useLocation()
  const [s, setS] = useState<any>(null); const [qs, setQs] = useState<any[]>([]); const [missing, setMissing] = useState(false); const [ans, setAns] = useState<Record<string, any>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [done, setDone] = useState(false)
  usePageMeta(s?.title || 'Survey', s?.description?.slice(0, 150))
  useEffect(() => { supabase.from('surveys').select('*').eq('slug', slug).maybeSingle().then(async ({ data }) => {
    if (!data) return setMissing(true); setS(data); setDone(localStorage.getItem('resp_' + data.id) === '1')
    const { data: q } = await supabase.from('survey_questions').select('*').eq('survey_id', data.id).order('position'); setQs(q || []) }) }, [slug])
  if (missing) return <div className="container-x py-24 text-center"><h1 className="text-2xl">Survey not found</h1></div>
  if (!s || loading) return <Spinner />
  const now = Date.now(); const open = s.status === 'active' && (!s.starts_at || new Date(s.starts_at).getTime() <= now) && (!s.ends_at || new Date(s.ends_at).getTime() >= now)
  const set = (id: string, v: any) => setAns((p) => ({ ...p, [id]: v }))
  const toggle = (id: string, c: string) => { const cur: string[] = ans[id] || []; set(id, cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]) }
  const submit = async () => {
    setErr(''); for (const q of qs) { const v = ans[q.id]; if (q.required && (v == null || v === '' || (Array.isArray(v) && !v.length))) return setErr(`Please answer: “${q.prompt}”`) }
    setBusy(true); const payload = qs.filter((q) => ans[q.id] != null && ans[q.id] !== '').map((q) => ({ question_id: q.id, answer: ans[q.id] }))
    const { error } = await supabase.rpc('submit_survey', { p_survey_id: s.id, p_answers: payload, p_device_key: deviceKey() }); setBusy(false)
    if (error) { if (error.message === 'already_responded') { localStorage.setItem('resp_' + s.id, '1'); setDone(true) } return setErr(error.message === 'already_responded' ? 'You have already responded to this survey.' : friendlyError(error)) }
    localStorage.setItem('resp_' + s.id, '1'); setDone(true)
  }
  return (
    <div className="container-x max-w-2xl space-y-5 py-8">
      <div className="card p-6"><h1 className="text-2xl font-bold">{s.title}</h1>{s.description && <p className="mt-2 whitespace-pre-line text-ink/75">{s.description}</p>}{s.ends_at && <p className="mt-2 text-xs text-ink/60">Closes {fmtDate(s.ends_at)}</p>}</div>
      {done ? <div className="card border-green-200 bg-green-50 p-5 text-green-900"><Check size={18} className="mr-1 inline" />Thank you. Your response has been recorded.</div>
        : !open ? <div className="card p-5 text-sm">{s.status === 'suspended' ? 'This survey has been suspended.' : s.status === 'draft' ? 'This survey is not open yet.' : 'This survey is closed.'}</div>
        : s.login_required && !user ? <div className="card p-6 text-center"><Lock className="mx-auto mb-2 text-royal" /><p className="text-sm">This survey requires you to sign in.</p><div className="mt-3 flex justify-center gap-2"><Link to="/signin" state={{ from: loc.pathname }} className="btn-primary">Sign In</Link><Link to="/signup" className="btn-outline">Create account</Link></div></div>
        : <div className="space-y-4">{qs.map((q, i) => <div key={q.id} className="card space-y-2 p-5"><label className="font-semibold">{i + 1}. {q.prompt}{q.required && <span className="text-red-600"> *</span>}</label>
          {q.question_type === 'text' && <textarea className="input min-h-[80px]" maxLength={2000} value={ans[q.id] || ''} onChange={(e) => set(q.id, e.target.value)} />}
          {(q.question_type === 'single' || q.question_type === 'yes_no') && <div className="space-y-1">{(q.choices || []).map((c: string) => <label key={c} className="flex items-center gap-2 text-sm"><input type="radio" name={q.id} checked={ans[q.id] === c} onChange={() => set(q.id, c)} />{c}</label>)}</div>}
          {q.question_type === 'multiple' && <div className="space-y-1">{(q.choices || []).map((c: string) => <label key={c} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={(ans[q.id] || []).includes(c)} onChange={() => toggle(q.id, c)} />{c}</label>)}</div>}
          {q.question_type === 'rating' && <div className="flex gap-2">{[1, 2, 3, 4, 5].map((r) => <button key={r} type="button" onClick={() => set(q.id, r)} aria-pressed={ans[q.id] === r} className={`h-11 w-11 rounded-full border text-sm font-semibold ${ans[q.id] === r ? 'border-royal bg-royal text-white' : 'border-navy/20 bg-white text-navy'}`}>{r}</button>)}</div>}</div>)}
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
          <button className="btn-primary w-full" disabled={busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit response'}</button></div>}
    </div>)
}
