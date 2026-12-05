// @path src/pages/dashboard/CreateElection.tsx
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Trash2, ImagePlus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { uniqueSlug, uploadImage } from '../../lib/utils'
import { usePageMeta } from '../../hooks/usePageMeta'

const ZONES = ['Africa/Lagos', 'UTC', 'Europe/London', 'America/New_York', 'Africa/Johannesburg', 'Africa/Nairobi', 'Asia/Dubai']
export default function CreateElection() {
  usePageMeta('Create Election'); const { user } = useAuth(); const nav = useNavigate(); const [sp] = useSearchParams(); const orgId = sp.get('org') || null
  const [f, setF] = useState<any>({ title: '', description: '', is_secret: true, results_public: false, starts_at: '', ends_at: '', timezone: 'Africa/Lagos',
    candidates: [{ name: '', bio: '', photo_url: '' }, { name: '', bio: '', photo_url: '' }] })
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }))
  const setC = (i: number, k: string, v: any) => setF((p: any) => ({ ...p, candidates: p.candidates.map((c: any, j: number) => (j === i ? { ...c, [k]: v } : c)) }))
  const photo = async (i: number, file?: File) => { if (!file) return; try { setC(i, 'photo_url', await uploadImage(file, user!.id)) } catch (e: any) { setErr(e.message) } }
  const submit = async () => {
    setErr('')
    if (f.title.trim().length < 3) return setErr('Please enter an election title.')
    const names = f.candidates.map((c: any) => c.name.trim()); if (names.length < 2 || names.some((n: string) => !n)) return setErr('Add at least two candidates and fill in every name.')
    if (f.starts_at && f.ends_at && new Date(f.ends_at) <= new Date(f.starts_at)) return setErr('The closing time must be after the opening time.')
    setBusy(true)
    const { data: el, error } = await supabase.from('elections').insert({ creator_id: user!.id, org_id: orgId, title: f.title.trim(), slug: uniqueSlug(f.title), description: f.description || null,
      is_secret: f.is_secret, results_public: f.results_public, status: 'draft', starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null,
      ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null, timezone: f.timezone }).select('id').single()
    if (error || !el) { setBusy(false); return setErr(error?.message || 'Could not create election.') }
    const c = await supabase.from('election_candidates').insert(f.candidates.map((x: any, i: number) => ({ election_id: el.id, name: x.name.trim(), bio: x.bio || null, photo_url: x.photo_url || null, position: i })))
    if (c.error) { await supabase.from('elections').delete().eq('id', el.id); setBusy(false); return setErr(c.error.message) }
    nav(`/dashboard/elections/${el.id}`)
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Create an Election</h1>
      {orgId && <p className="rounded-lg bg-royal/10 p-2 text-sm">This election will be created under your organisation.</p>}
      <div className="card space-y-4 p-5">
        <div><label className="label">Election title</label><input className="input" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. 2027 Church Council Election" /></div>
        <div><label className="label">Description</label><textarea className="input min-h-[80px]" value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.is_secret} onChange={(e) => set('is_secret', e.target.checked)} /><span><b>Secret ballot.</b> Who voted is recorded separately from the choice. Administrators can see who has voted, never whom they voted for.</span></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.results_public} onChange={(e) => set('results_public', e.target.checked)} />Show results to eligible voters after the election closes</label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Opens (blank = when you open it)</label><input type="datetime-local" className="input" value={f.starts_at} onChange={(e) => set('starts_at', e.target.value)} /></div>
          <div><label className="label">Closes</label><input type="datetime-local" className="input" value={f.ends_at} onChange={(e) => set('ends_at', e.target.value)} /></div></div>
        <div><label className="label">Time zone</label><select className="input" value={f.timezone} onChange={(e) => set('timezone', e.target.value)}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select></div>
      </div>
      <div className="card space-y-3 p-5"><h2 className="text-base">Candidates</h2>
        {f.candidates.map((c: any, i: number) => (
          <div key={i} className="rounded-xl border border-navy/10 p-3">
            <div className="flex gap-2"><input className="input" placeholder={`Candidate ${i + 1} name`} value={c.name} onChange={(e) => setC(i, 'name', e.target.value)} />
              {f.candidates.length > 2 && <button className="btn-ghost !px-2 text-red-600" onClick={() => set('candidates', f.candidates.filter((_: any, j: number) => j !== i))} aria-label="Remove"><Trash2 size={16} /></button>}</div>
            <textarea className="input mt-2" placeholder="Short biography (optional)" value={c.bio} onChange={(e) => setC(i, 'bio', e.target.value)} />
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-royal">{c.photo_url ? <img src={c.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" /> : <ImagePlus size={14} />}{c.photo_url ? 'Change photo' : 'Add photo'}
              <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => photo(i, e.target.files?.[0])} /></label></div>))}
        <button className="btn-outline" onClick={() => set('candidates', [...f.candidates, { name: '', bio: '', photo_url: '' }])}><Plus size={16} />Add candidate</button>
      </div>
      {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <button className="btn-gold w-full" disabled={busy} onClick={submit}>{busy ? 'Creating…' : 'Create election (as draft)'}</button>
      <p className="text-xs text-ink/60">Next you will register voters, then open voting. This is software for organisational voting; it has not been independently security-audited or certified for legally binding public elections.</p>
    </div>)
}
