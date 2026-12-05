// @path src/pages/dashboard/CreateSurvey.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { uniqueSlug } from '../../lib/utils'
import { usePageMeta } from '../../hooks/usePageMeta'
const TYPES = [['text', 'Short text'], ['single', 'Single choice'], ['multiple', 'Multiple choice'], ['rating', 'Rating (1–5)'], ['yes_no', 'Yes / No']]
const blank = () => ({ question_type: 'single', prompt: '', choices: ['', ''], required: false })
export default function CreateSurvey() {
  usePageMeta('Create Survey'); const { user } = useAuth(); const nav = useNavigate()
  const [f, setF] = useState<any>({ title: '', description: '', login_required: false, starts_at: '', ends_at: '', questions: [blank()] }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }))
  const setQ = (i: number, patch: any) => setF((p: any) => ({ ...p, questions: p.questions.map((q: any, j: number) => (j === i ? { ...q, ...patch } : q)) }))
  const move = (i: number, d: number) => setF((p: any) => { const a = [...p.questions]; const j = i + d; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return { ...p, questions: a } })
  const hasChoices = (t: string) => t === 'single' || t === 'multiple'
  const submit = async (status: 'draft' | 'active') => {
    setErr('')
    if (f.title.trim().length < 3) return setErr('Please enter a survey title.')
    if (!f.questions.length) return setErr('Add at least one question.')
    for (const [i, q] of f.questions.entries()) { if (q.prompt.trim().length < 2) return setErr(`Question ${i + 1} needs text.`); if (hasChoices(q.question_type)) { const c = q.choices.map((x: string) => x.trim()).filter(Boolean); if (c.length < 2 || new Set(c.map((x: string) => x.toLowerCase())).size !== c.length) return setErr(`Question ${i + 1} needs at least two different choices.`) } }
    if (f.starts_at && f.ends_at && new Date(f.ends_at) <= new Date(f.starts_at)) return setErr('The closing time must be after the opening time.')
    setBusy(true)
    const { data: s, error } = await supabase.from('surveys').insert({ creator_id: user!.id, title: f.title.trim(), slug: uniqueSlug(f.title), description: f.description || null, login_required: f.login_required, status: 'draft',
      starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null, ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null }).select('id').single()
    if (error || !s) { setBusy(false); return setErr(error?.message || 'Could not create survey.') }
    const qs = await supabase.from('survey_questions').insert(f.questions.map((q: any, i: number) => ({ survey_id: s.id, question_type: q.question_type, prompt: q.prompt.trim(), required: q.required, position: i,
      choices: hasChoices(q.question_type) ? q.choices.map((x: string) => x.trim()).filter(Boolean) : q.question_type === 'yes_no' ? ['Yes', 'No'] : [] })))
    if (qs.error) { await supabase.from('surveys').delete().eq('id', s.id); setBusy(false); return setErr(qs.error.message) }
    if (status === 'active') { const u = await supabase.from('surveys').update({ status: 'active' }).eq('id', s.id); if (u.error) { setBusy(false); return setErr(u.error.message) } }
    nav(`/dashboard/surveys/${s.id}`)
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4"><h1 className="text-2xl font-bold">Create a Survey</h1>
      <div className="card space-y-3 p-5">
        <div><label className="label">Survey title</label><input className="input" value={f.title} onChange={(e) => set('title', e.target.value)} /></div>
        <div><label className="label">Description</label><textarea className="input min-h-[80px]" value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.login_required} onChange={(e) => set('login_required', e.target.checked)} />Respondents must sign in</label>
        <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Opens (optional)</label><input type="datetime-local" className="input" value={f.starts_at} onChange={(e) => set('starts_at', e.target.value)} /></div><div><label className="label">Closes (optional)</label><input type="datetime-local" className="input" value={f.ends_at} onChange={(e) => set('ends_at', e.target.value)} /></div></div></div>
      {f.questions.map((q: any, i: number) => <div key={i} className="card space-y-3 p-4">
        <div className="flex items-center justify-between"><b className="text-sm">Question {i + 1}</b><div className="flex"><button className="btn-ghost !px-2" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={15} /></button><button className="btn-ghost !px-2" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
          {f.questions.length > 1 && <button className="btn-ghost !px-2 text-red-600" onClick={() => set('questions', f.questions.filter((_: any, j: number) => j !== i))} aria-label="Remove"><Trash2 size={15} /></button>}</div></div>
        <input className="input" placeholder="Question text" value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} />
        <div className="flex flex-wrap items-center gap-3"><select className="input !w-auto" value={q.question_type} onChange={(e) => setQ(i, { question_type: e.target.value })}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={q.required} onChange={(e) => setQ(i, { required: e.target.checked })} />Required</label></div>
        {hasChoices(q.question_type) && <div className="space-y-2">{q.choices.map((c: string, k: number) => <div key={k} className="flex gap-2"><input className="input" placeholder={`Choice ${k + 1}`} value={c} onChange={(e) => setQ(i, { choices: q.choices.map((x: string, m: number) => (m === k ? e.target.value : x)) })} />
          {q.choices.length > 2 && <button className="btn-ghost !px-2 text-red-600" onClick={() => setQ(i, { choices: q.choices.filter((_: any, m: number) => m !== k) })} aria-label="Remove choice"><Trash2 size={14} /></button>}</div>)}
          {q.choices.length < 20 && <button className="btn-outline !py-1.5 text-xs" onClick={() => setQ(i, { choices: [...q.choices, ''] })}><Plus size={14} />Add choice</button>}</div>}</div>)}
      {f.questions.length < 50 && <button className="btn-outline" onClick={() => set('questions', [...f.questions, blank()])}><Plus size={16} />Add question</button>}
      {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="flex gap-2"><button className="btn-outline" disabled={busy} onClick={() => submit('draft')}>Save draft</button><button className="btn-gold flex-1" disabled={busy} onClick={() => submit('active')}>{busy ? 'Saving…' : 'Publish survey'}</button></div></div>)
}
