// @path src/pages/dashboard/SurveyManage.tsx
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Download, ExternalLink, Trash2, Play, Square, Printer } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { downloadCsv, fmtDate, friendlyError, siteUrl } from '../../lib/utils'
import ShareBox from '../../components/ShareBox'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function SurveyManage() {
  const { id } = useParams(); const nav = useNavigate(); const [s, setS] = useState<any>(null); const [qs, setQs] = useState<any[]>([]); const [count, setCount] = useState(0); const [answers, setAnswers] = useState<any[]>([]); const [msg, setMsg] = useState('')
  usePageMeta(s?.title || 'Survey')
  const load = async () => {
    const { data: sv } = await supabase.from('surveys').select('*').eq('id', id).maybeSingle(); setS(sv || false); if (!sv) return
    const { data: q } = await supabase.from('survey_questions').select('*').eq('survey_id', id).order('position'); setQs(q || [])
    const { count: c } = await supabase.from('survey_responses').select('id', { count: 'exact', head: true }).eq('survey_id', id); setCount(c || 0)
    let all: any[] = []; for (let from = 0; from < 20000; from += 1000) { const { data } = await supabase.from('survey_answers').select('question_id,answer,response_id,survey_responses!inner(survey_id,created_at)').eq('survey_responses.survey_id', id).range(from, from + 999); all = all.concat(data || []); if (!data || data.length < 1000) break }
    setAnswers(all)
  }
  useEffect(() => { load() }, [id])
  if (s === null) return <Spinner />
  if (s === false) return <p>Survey not found.</p>
  const setStatus = async (status: string) => { if (!confirm(status === 'closed' ? 'Close this survey? Responses will stop.' : 'Publish this survey now?')) return; const { error } = await supabase.from('surveys').update({ status }).eq('id', id); setMsg(error ? friendlyError(error) : ''); load() }
  const del = async () => { if (!confirm('Permanently delete this survey and all responses? This cannot be undone.')) return; const { error } = await supabase.rpc('delete_my_survey', { p_id: id }); if (error) setMsg(friendlyError(error)); else nav('/dashboard/surveys') }
  const exportCsv = () => { const byResp: Record<string, any> = {}; answers.forEach((a) => { (byResp[a.response_id] ||= { at: a.survey_responses?.created_at, a: {} }).a[a.question_id] = Array.isArray(a.answer) ? a.answer.join('; ') : String(a.answer) })
    downloadCsv(`${s.slug}-responses.csv`, [['Submitted at', ...qs.map((q) => q.prompt)], ...Object.values(byResp).map((r: any) => [r.at || '', ...qs.map((q) => r.a[q.id] ?? '')])]) }
  const forQ = (qid: string) => answers.filter((a) => a.question_id === qid)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><Link to="/dashboard/surveys" className="text-xs text-royal">← My Surveys</Link><h1 className="text-2xl font-bold">{s.title}</h1><p className="text-xs text-ink/60">{s.status} · {count} response{count === 1 ? '' : 's'} · closes {fmtDate(s.ends_at)}{s.login_required ? ' · sign-in required' : ''}</p></div>
        <div className="flex flex-wrap gap-2">{s.status !== 'active' && s.status !== 'suspended' && <button className="btn-gold" onClick={() => setStatus('active')}><Play size={16} />{s.status === 'closed' ? 'Reopen' : 'Publish'}</button>}
          {s.status === 'active' && <button className="btn-danger" onClick={() => setStatus('closed')}><Square size={16} />Close</button>}
          {s.status !== 'draft' && <Link to={`/survey/${s.slug}`} className="btn-outline"><ExternalLink size={16} />Open</Link>}<button className="btn-outline" onClick={() => window.print()}><Printer size={16} />PDF</button><button className="btn-outline" onClick={exportCsv}><Download size={16} />Excel / CSV</button>
          {s.status !== 'suspended' && <button className="btn-outline text-red-600" onClick={del}><Trash2 size={16} />Delete</button>}</div></div>
      {s.status === 'suspended' && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">This survey was suspended by VoteSpeaks. Contact support.</p>}
      {msg && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {qs.map((q, i) => { const a = forQ(q.id); const n = a.length; return (
        <div key={q.id} className="card space-y-2 p-4"><div className="flex justify-between gap-2"><b className="text-sm">{i + 1}. {q.prompt}</b><span className="text-xs text-ink/55">{n} answer{n === 1 ? '' : 's'}</span></div>
          {(q.question_type === 'single' || q.question_type === 'yes_no' || q.question_type === 'multiple') && (q.choices || []).map((c: string) => { const k = a.filter((x) => (Array.isArray(x.answer) ? x.answer.includes(c) : x.answer === c)).length; const pct = n ? Math.round((k / n) * 1000) / 10 : 0
            return <div key={c}><div className="mb-0.5 flex justify-between text-xs"><span>{c}</span><span>{k} · {pct}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-gradient-to-r from-royal to-gold" style={{ width: `${pct}%` }} /></div></div> })}
          {q.question_type === 'rating' && (n === 0 ? null : <div className="text-sm">Average <b>{(a.reduce((t, x) => t + Number(x.answer), 0) / n).toFixed(2)}</b> / 5 · {[5, 4, 3, 2, 1].map((r) => `${r}★ ${a.filter((x) => Number(x.answer) === r).length}`).join('  ')}</div>)}
          {q.question_type === 'text' && <ul className="max-h-60 space-y-1 overflow-y-auto text-sm">{a.slice(0, 100).map((x, k) => <li key={k} className="rounded bg-mist px-2 py-1">{String(x.answer)}</li>)}{n === 0 && <li className="text-ink/50">No answers yet.</li>}</ul>}</div>) })}
      {s.status !== 'draft' && <ShareBox url={siteUrl(`/survey/${s.slug}`)} title={s.title} heading="Share this survey" />}
    </div>)
}
