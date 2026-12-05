import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Trash2, ArrowLeft, ArrowRight, ImagePlus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { uniqueSlug, uploadImage, fmtDate } from '../../lib/utils'
import { usePageMeta } from '../../hooks/usePageMeta'

const CATEGORIES = ['General', 'Entertainment', 'Religion', 'Politics', 'Sports', 'Business', 'Education', 'Technology', 'Community', 'Other']
const TYPES = [['single', 'Single choice'], ['multiple', 'Multiple choice'], ['yes_no', 'Yes / No'], ['image', 'Image voting'], ['candidate', 'Candidates']]
const ZONES = ['Africa/Lagos', 'UTC', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Dubai', 'Asia/Kolkata']
const STEPS = ['Basics', 'Options', 'Settings', 'Schedule', 'Review']

export default function CreatePoll() {
  usePageMeta('Create Poll'); const { user } = useAuth(); const nav = useNavigate(); const [sp] = useSearchParams(); const orgId = sp.get('org') || null
  const [step, setStep] = useState(0); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [f, setF] = useState<any>({ title: '', description: '', category: 'General', image_url: '', poll_type: 'single',
    options: [{ title: '', description: '', image_url: '' }, { title: '', description: '', image_url: '' }],
    visibility: 'public', voter_requirement: 'none', max_choices: 2, anonymous: true, show_results: 'always', realtime_results: false, allow_comments: false,
    starts_at: '', ends_at: '', timezone: 'Africa/Lagos' })
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }))
  const setType = (t: string) => setF((p: any) => ({ ...p, poll_type: t, options: t === 'yes_no' ? [{ title: 'Yes', description: '', image_url: '' }, { title: 'No', description: '', image_url: '' }] : p.options }))
  const setOpt = (i: number, k: string, v: any) => setF((p: any) => ({ ...p, options: p.options.map((o: any, j: number) => (j === i ? { ...o, [k]: v } : o)) }))
  const upload = async (file: File | undefined, cb: (u: string) => void) => { if (!file) return; try { cb(await uploadImage(file, user!.id)) } catch (e: any) { setErr(e.message) } }
  const multi = f.poll_type === 'multiple'
  const validate = () => {
    if (step === 0 && f.title.trim().length < 3) return 'Please enter a poll title (at least 3 characters).'
    if (step === 1) { const t = f.options.map((o: any) => o.title.trim()); if (t.length < 2 || t.some((x: string) => !x)) return 'Add at least two options and fill in every title.'; if (new Set(t.map((x: string) => x.toLowerCase())).size !== t.length) return 'Option titles must be different.'; if (multi && f.max_choices > t.length) return 'Maximum choices cannot exceed the number of options.' }
    if (step === 3 && f.starts_at && f.ends_at && new Date(f.ends_at) <= new Date(f.starts_at)) return 'The closing date must be after the opening date.'
    return ''
  }
  const next = () => { const e = validate(); setErr(e); if (!e) setStep(step + 1) }
  const publish = async (status: 'active' | 'draft') => {
    setBusy(true); setErr('')
    try {
      const { data: poll, error } = await supabase.from('polls').insert({ creator_id: user!.id, org_id: orgId, title: f.title.trim(), slug: uniqueSlug(f.title), description: f.description || null, category: f.category,
        image_url: f.image_url || null, poll_type: f.poll_type, status: 'draft', visibility: f.visibility, starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null,
        ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null, timezone: f.timezone }).select('id,slug').single()
      if (error || !poll) throw error || new Error('Could not create poll')
      const s = await supabase.from('poll_settings').insert({ poll_id: poll.id, voter_requirement: f.voter_requirement, allow_multiple: multi, max_choices: multi ? Number(f.max_choices) : 1,
        anonymous: f.anonymous, show_results: f.show_results, realtime_results: f.realtime_results, allow_comments: f.allow_comments })
      const o = await supabase.from('poll_options').insert(f.options.map((x: any, i: number) => ({ poll_id: poll.id, title: x.title.trim(), description: x.description || null, image_url: x.image_url || null, position: i })))
      if (s.error || o.error) { await supabase.from('polls').delete().eq('id', poll.id); throw s.error || o.error }
      if (status === 'active') { const u = await supabase.from('polls').update({ status: 'active' }).eq('id', poll.id); if (u.error) throw u.error }
      nav(`/dashboard/polls/${poll.id}`)
    } catch (e: any) { setErr(e.message || 'Something went wrong.'); setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">Create a Poll</h1>
      {orgId && <p className="mb-3 rounded-lg bg-royal/10 p-2 text-sm">This poll will be created under your organisation.</p>}
      <ol className="mb-5 flex gap-1 text-xs">{STEPS.map((s, i) => <li key={s} className={`flex-1 rounded-full px-2 py-1.5 text-center font-semibold ${i === step ? 'bg-royal text-white' : i < step ? 'bg-royal/15 text-royal' : 'bg-white text-ink/50'}`}>{i + 1}. {s}</li>)}</ol>
      <div className="card space-y-4 p-5">
        {step === 0 && <>
          <div><label className="label">Poll title</label><input className="input" maxLength={200} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Most influential gospel minister" /></div>
          <div><label className="label">Description</label><textarea className="input min-h-[90px]" value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Category</label><select className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Poll type</label><select className="input" value={f.poll_type} onChange={(e) => setType(e.target.value)}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
          <div><label className="label">Featured image (optional, max 2 MB)</label>{f.image_url && <img src={f.image_url} alt="" className="mb-2 h-32 rounded-lg object-cover" />}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" onChange={(e) => upload(e.target.files?.[0], (u) => set('image_url', u))} /></div></>}
        {step === 1 && <>
          {f.poll_type === 'yes_no' ? <p className="text-sm text-ink/70">Yes / No polls use two fixed options.</p> :
            <>{f.options.map((o: any, i: number) => <div key={i} className="rounded-xl border border-navy/10 p-3">
              <div className="flex gap-2"><input className="input" placeholder={`Option ${i + 1} title`} value={o.title} onChange={(e) => setOpt(i, 'title', e.target.value)} />
                {f.options.length > 2 && <button type="button" className="btn-ghost !px-2 text-red-600" onClick={() => set('options', f.options.filter((_: any, j: number) => j !== i))} aria-label="Remove option"><Trash2 size={16} /></button>}</div>
              <input className="input mt-2" placeholder="Description (optional)" value={o.description} onChange={(e) => setOpt(i, 'description', e.target.value)} />
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-royal"><ImagePlus size={14} />{o.image_url ? 'Photo added. Change' : 'Add photo'}<input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0], (u) => setOpt(i, 'image_url', u))} /></label></div>)}
              {f.options.length < 30 && <button type="button" className="btn-outline" onClick={() => set('options', [...f.options, { title: '', description: '', image_url: '' }])}><Plus size={16} />Add option</button>}</>}
          {multi && <div><label className="label">Maximum choices per voter</label><input type="number" min={2} max={f.options.length} className="input w-28" value={f.max_choices} onChange={(e) => set('max_choices', e.target.value)} /></div>}</>}
        {step === 2 && <>
          <div><label className="label">Visibility</label><select className="input" value={f.visibility} onChange={(e) => set('visibility', e.target.value)}><option value="public">Public (listed, anyone with the link can vote)</option><option value="private">Private (only you / your organisation can open it)</option></select></div>
          <div><label className="label">Who can vote?</label><select className="input" value={f.voter_requirement} onChange={(e) => set('voter_requirement', e.target.value)}><option value="none">Anyone, no registration</option><option value="account">Registered account</option><option value="email">Verified email</option><option value="phone">Verified phone (requires SMS provider in Supabase)</option></select></div>
          <div><label className="label">Results</label><select className="input" value={f.show_results} onChange={(e) => set('show_results', e.target.value)}><option value="always">Visible to everyone</option><option value="after_close">Hidden until the poll closes</option><option value="never">Only I can see results</option></select></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.realtime_results} onChange={(e) => set('realtime_results', e.target.checked)} />Refresh public results automatically</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.anonymous} onChange={(e) => set('anonymous', e.target.checked)} />Anonymous participation (selections are never linked to a voter)</label>
          <p className="text-xs text-ink/60">One vote per voter is always enforced. Comments are not available yet.</p></>}
        {step === 3 && <>
          <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Opens (optional, blank = now)</label><input type="datetime-local" className="input" value={f.starts_at} onChange={(e) => set('starts_at', e.target.value)} /></div>
            <div><label className="label">Closes (optional)</label><input type="datetime-local" className="input" value={f.ends_at} onChange={(e) => set('ends_at', e.target.value)} /></div></div>
          <div><label className="label">Time zone</label><select className="input" value={f.timezone} onChange={(e) => set('timezone', e.target.value)}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select></div>
          <p className="text-xs text-ink/60">Date and time fields use your device’s clock. Voting closes automatically at the closing time.</p></>}
        {step === 4 && <div className="space-y-2 text-sm">
          <h2 className="text-lg font-bold">{f.title}</h2><p className="text-ink/70">{f.description}</p>
          <p><b>Type:</b> {f.poll_type} · <b>Category:</b> {f.category} · <b>Visibility:</b> {f.visibility}</p>
          <p><b>Voters:</b> {f.voter_requirement} · <b>Results:</b> {f.show_results}</p>
          <p><b>Opens:</b> {f.starts_at ? fmtDate(new Date(f.starts_at).toISOString(), f.timezone) : 'Immediately'} · <b>Closes:</b> {f.ends_at ? fmtDate(new Date(f.ends_at).toISOString(), f.timezone) : 'Manually'}</p>
          <ul className="list-disc pl-5">{f.options.map((o: any, i: number) => <li key={i}>{o.title}</li>)}</ul>
          <p className="text-xs text-ink/60">A unique link and QR code are created when you publish.</p></div>}
        {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <div className="flex justify-between pt-2">
          <button className="btn-outline" disabled={step === 0 || busy} onClick={() => { setErr(''); setStep(step - 1) }}><ArrowLeft size={16} />Back</button>
          {step < 4 ? <button className="btn-primary" onClick={next}>Next<ArrowRight size={16} /></button> :
            <div className="flex gap-2"><button className="btn-outline" disabled={busy} onClick={() => publish('draft')}>Save draft</button><button className="btn-gold" disabled={busy} onClick={() => publish('active')}>{busy ? 'Publishing…' : 'Publish'}</button></div>}
        </div></div></div>)
}
