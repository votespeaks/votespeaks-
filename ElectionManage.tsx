// @path src/pages/dashboard/ElectionManage.tsx
import { useEffect, useState, ChangeEvent, FormEvent } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Download, Upload, Trash2, ExternalLink, Play, Square, UserPlus, Printer } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { downloadCsv, fmtDate, siteUrl, friendlyError } from '../../lib/utils'
import ShareBox from '../../components/ShareBox'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'

function parseCsv(text: string) {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = [] }
    else cur += c
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row); return rows
}
const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)

export default function ElectionManage() {
  const { id } = useParams(); const nav = useNavigate(); const [el, setEl] = useState<any>(null); const [cands, setCands] = useState<any[]>([]); const [voters, setVoters] = useState<any[]>([]); const [results, setResults] = useState<any[]>([])
  const [tab, setTab] = useState<'voters' | 'candidates' | 'results'>('voters'); const [q, setQ] = useState(''); const [filter, setFilter] = useState<'all' | 'voted' | 'not'>('all')
  const [msg, setMsg] = useState(''); const [nv, setNv] = useState({ full_name: '', email: '', phone: '', voter_ref: '' }); const [busy, setBusy] = useState(false)
  usePageMeta(el?.title || 'Election')
  const load = async () => {
    const { data: e } = await supabase.from('elections').select('*').eq('id', id).maybeSingle(); setEl(e || false); if (!e) return
    const { data: c } = await supabase.from('election_candidates').select('*').eq('election_id', id).order('position'); setCands(c || [])
    const { data: v } = await supabase.from('election_eligible_voters').select('*').eq('election_id', id).order('full_name'); setVoters(v || [])
    if (e.status === 'closed' || (e.ends_at && new Date(e.ends_at) <= new Date())) { const { data: r } = await supabase.rpc('election_results', { p_election_id: id }); setResults((r || []).map((x: any) => ({ ...x, votes: Number(x.votes) }))) }
  }
  useEffect(() => { load() }, [id])
  if (el === null) return <Spinner />
  if (el === false) return <p>Election not found.</p>
  const draft = el.status === 'draft' || el.status === 'scheduled'
  const voted = voters.filter((v) => v.has_voted).length; const eligible = voters.filter((v) => v.eligible).length
  const shown = voters.filter((v) => (filter === 'all' || (filter === 'voted') === v.has_voted) && `${v.full_name} ${v.email || ''} ${v.voter_ref || ''}`.toLowerCase().includes(q.toLowerCase()))

  const delElection = async () => { if (!confirm('Permanently delete this election, its voter list and all ballots? This cannot be undone.')) return; const { error } = await supabase.rpc('delete_my_election', { p_el: id }); if (error) setMsg(friendlyError(error)); else nav('/dashboard/elections') }
  const setStatus = async (status: 'active' | 'closed') => {
    if (status === 'active') { if (cands.length < 2) return setMsg('Add at least two candidates first.'); if (eligible < 1) return setMsg('Register at least one eligible voter first.')
      if (!confirm('Open voting now? After this, the voter list and candidates are locked in the app.')) return }
    else if (!confirm('Close the election now? Voting will stop and results will be available.')) return
    const patch: any = { status }; if (status === 'active' && !el.starts_at) patch.starts_at = new Date().toISOString()
    const { error } = await supabase.from('elections').update(patch).eq('id', id); setMsg(error ? error.message : '')
    if (!error) await supabase.rpc('log_audit', { p_action: status === 'active' ? 'election_opened' : 'election_closed', p_entity: 'election', p_entity_id: String(id) })
    load()
  }
  const addVoter = async (e: FormEvent) => { e.preventDefault(); setMsg('')
    if (!emailOk(nv.email)) return setMsg('Enter a valid email. Voters sign in with this email to vote.')
    const { error } = await supabase.from('election_eligible_voters').insert({ election_id: id, full_name: nv.full_name.trim(), email: nv.email.trim().toLowerCase(), phone: nv.phone || null, voter_ref: nv.voter_ref || null })
    if (error) return setMsg(error.code === '23505' ? 'That voter (email or reference) is already registered.' : error.message)
    setNv({ full_name: '', email: '', phone: '', voter_ref: '' }); load() }
  const importCsv = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0]; ev.target.value = ''; if (!file) return; setBusy(true); setMsg('')
    const rows = parseCsv(await file.text()); if (!rows.length) { setBusy(false); return setMsg('The file is empty.') }
    const head = rows[0].map((h) => h.trim().toLowerCase()); const hasHead = head.some((h) => ['name', 'full_name', 'fullname', 'email'].includes(h))
    const idx = (names: string[], d: number) => { const i = head.findIndex((h) => names.includes(h)); return hasHead ? i : d }
    const iN = idx(['name', 'full_name', 'fullname'], 0), iE = idx(['email', 'e-mail'], 1), iP = idx(['phone', 'phone_number', 'mobile'], 2), iR = idx(['ref', 'voter_ref', 'reference', 'id', 'voter_id'], 3)
    let added = 0, skipped = 0; const seen = new Set<string>(); const good: any[] = []
    for (const r of hasHead ? rows.slice(1) : rows) {
      const name = (r[iN] || '').trim(), email = (r[iE] || '').trim().toLowerCase()
      if (!name || !emailOk(email) || seen.has(email)) { skipped++; continue }; seen.add(email)
      good.push({ election_id: id, full_name: name, email, phone: (iP >= 0 && r[iP]) ? r[iP].trim() : null, voter_ref: (iR >= 0 && r[iR]) ? r[iR].trim() : null })
    }
    for (let i = 0; i < good.length; i += 50) {
      const chunk = good.slice(i, i + 50); const { error } = await supabase.from('election_eligible_voters').insert(chunk)
      if (!error) { added += chunk.length; continue }
      for (const row of chunk) { const { error: e2 } = await supabase.from('election_eligible_voters').insert(row); if (e2) skipped++; else added++ }
    }
    setBusy(false); setMsg(`Import finished: ${added} added, ${skipped} skipped (invalid, duplicate or already registered).`); load() }
  const removeVoter = async (vid: string) => { if (!confirm('Remove this voter?')) return; const { error } = await supabase.from('election_eligible_voters').delete().eq('id', vid); setMsg(error ? error.message : ''); load() }
  const toggleEligible = async (v: any) => { await supabase.from('election_eligible_voters').update({ eligible: !v.eligible }).eq('id', v.id); load() }
  const delCand = async (cid: string) => { if (!confirm('Remove this candidate?')) return; const { error } = await supabase.from('election_candidates').delete().eq('id', cid); setMsg(error ? error.message : ''); load() }
  const exportVoters = () => downloadCsv(`${el.slug}-participation.csv`, [['Name', 'Email', 'Phone', 'Reference', 'Eligible', 'Voted'], ...voters.map((v) => [v.full_name, v.email || '', v.phone || '', v.voter_ref || '', v.eligible ? 'Yes' : 'No', v.has_voted ? 'Yes' : 'No'])])
  const exportResults = () => downloadCsv(`${el.slug}-results.csv`, [['Candidate', 'Votes'], ...results.map((r) => [r.name, r.votes]), [], ['Eligible voters', eligible], ['Voted', voted], ['Turnout', eligible ? ((voted / eligible) * 100).toFixed(1) + '%' : '0%']])
  const total = results.reduce((s, r) => s + r.votes, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><Link to="/dashboard/elections" className="text-xs text-royal">← My Elections</Link><h1 className="text-2xl font-bold">{el.title}</h1>
          <p className="text-xs text-ink/60">{el.status} · {el.is_secret ? 'secret ballot' : 'open ballot'} · {fmtDate(el.starts_at, el.timezone)} → {fmtDate(el.ends_at, el.timezone)} ({el.timezone})</p></div>
        <div className="flex flex-wrap gap-2">
          {draft && <button className="btn-gold" onClick={() => setStatus('active')}><Play size={16} />Open voting</button>}
          {el.status === 'active' && <button className="btn-danger" onClick={() => setStatus('closed')}><Square size={16} />Close election</button>}
          <Link to={`/election/${el.slug}`} className="btn-outline"><ExternalLink size={16} />Voter page</Link>
          {el.status !== 'active' && <button className="btn-outline text-red-600" onClick={delElection}><Trash2 size={16} />Delete</button>}</div></div>
      {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
      <div className="grid grid-cols-3 gap-3">{[['Eligible', eligible], ['Voted', voted], ['Turnout', eligible ? `${((voted / eligible) * 100).toFixed(0)}%` : '—']].map(([l, v]) => <div key={l as string} className="card p-3 text-center"><div className="text-xl font-bold text-navy">{v}</div><div className="text-xs text-ink/60">{l}</div></div>)}</div>
      <div className="flex gap-1">{(['voters', 'candidates', 'results'] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${tab === t ? 'bg-navy text-white' : 'bg-white text-navy border border-navy/15'}`}>{t}</button>)}</div>

      {tab === 'voters' && <div className="space-y-4">
        {draft && <div className="card space-y-3 p-4"><h2 className="text-base">Register voters</h2>
          <form onSubmit={addVoter} className="grid gap-2 sm:grid-cols-4"><input className="input" required placeholder="Full name" value={nv.full_name} onChange={(e) => setNv({ ...nv, full_name: e.target.value })} />
            <input className="input" required type="email" placeholder="Email (used to sign in)" value={nv.email} onChange={(e) => setNv({ ...nv, email: e.target.value })} />
            <input className="input" placeholder="Phone (optional)" value={nv.phone} onChange={(e) => setNv({ ...nv, phone: e.target.value })} />
            <input className="input" placeholder="Voter reference (optional)" value={nv.voter_ref} onChange={(e) => setNv({ ...nv, voter_ref: e.target.value })} />
            <button className="btn-primary sm:col-span-4"><UserPlus size={16} />Add voter</button></form>
          <label className="btn-outline w-fit cursor-pointer"><Upload size={16} />{busy ? 'Importing…' : 'Import CSV'}<input type="file" hidden accept=".csv,text/csv" disabled={busy} onChange={importCsv} /></label>
          <p className="text-xs text-ink/60">CSV columns: name, email, phone, reference (header row optional). Email is required: each voter must sign up or sign in with that same email and verify it before voting.</p></div>}
        <div className="card p-4"><div className="mb-3 flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="Search voters" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value as any)}><option value="all">All</option><option value="voted">Voted</option><option value="not">Not voted</option></select>
          <button className="btn-outline" onClick={exportVoters}><Download size={16} />Export CSV</button></div>
          {el.is_secret && <p className="mb-2 text-xs text-ink/60">Secret ballot: you can see who has voted, never how they voted.</p>}
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-ink/60"><th className="pb-2">Name</th><th>Email</th><th>Status</th><th /></tr></thead><tbody>
            {shown.map((v) => <tr key={v.id} className="border-t border-navy/10"><td className="py-2">{v.full_name}{v.voter_ref && <span className="block text-xs text-ink/50">{v.voter_ref}</span>}</td><td className="text-xs">{v.email}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${v.has_voted ? 'bg-green-100 text-green-800' : 'bg-navy/10 text-navy'}`}>{v.has_voted ? 'Voted' : 'Not voted'}</span>{!v.eligible && <span className="ml-1 text-xs text-red-600">ineligible</span>}</td>
              <td className="whitespace-nowrap text-right">{draft && <><button className="btn-ghost !px-2 text-xs" onClick={() => toggleEligible(v)}>{v.eligible ? 'Disable' : 'Enable'}</button><button className="btn-ghost !px-2 text-red-600" onClick={() => removeVoter(v.id)} aria-label="Remove"><Trash2 size={15} /></button></>}</td></tr>)}
            {shown.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-ink/50">No voters to show.</td></tr>}</tbody></table></div></div></div>}

      {tab === 'candidates' && <div className="grid gap-3 sm:grid-cols-2">{cands.map((c) => <div key={c.id} className="card flex items-start gap-3 p-4">
        {c.photo_url ? <img src={c.photo_url} alt="" className="h-14 w-14 rounded-full object-cover" /> : <div className="h-14 w-14 rounded-full bg-navy/10" />}
        <div className="flex-1"><div className="font-semibold">{c.name}</div><p className="text-xs text-ink/65">{c.bio}</p></div>{draft && <button className="btn-ghost !px-2 text-red-600" onClick={() => delCand(c.id)} aria-label="Remove"><Trash2 size={15} /></button>}</div>)}</div>}

      {tab === 'results' && (!(el.status === 'closed' || (el.ends_at && new Date(el.ends_at) <= new Date())) ? <div className="card p-5 text-sm">Results are hidden from everyone, including administrators, until the election is closed.</div> :
        <div className="card space-y-3 p-5"><div className="flex items-center justify-between"><h2 className="text-base">Final results · {total} ballot{total === 1 ? '' : 's'}</h2><span className="flex gap-2"><button className="btn-outline" onClick={() => window.print()}><Printer size={16} />PDF</button><button className="btn-outline" onClick={exportResults}><Download size={16} />Excel / CSV</button></span></div>
          {results.map((r) => { const pct = total ? Math.round((r.votes / total) * 1000) / 10 : 0; return <div key={r.candidate_id}><div className="mb-1 flex justify-between text-sm"><span className="font-medium">{r.name}</span><span>{r.votes} · {pct}%</span></div><div className="h-3 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-gradient-to-r from-royal to-gold" style={{ width: `${pct}%` }} /></div></div> })}</div>)}
      <ShareBox url={siteUrl(`/election/${el.slug}`)} title={el.title} heading="Voter link" />
    </div>)
}
