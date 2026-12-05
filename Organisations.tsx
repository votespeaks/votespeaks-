// @path src/pages/dashboard/Organisations.tsx
import { FormEvent, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Plus, Check, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { friendlyError, uniqueSlug, uploadImage } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'

export const ORG_TYPES = [['church', 'Church'], ['school', 'School'], ['university', 'University'], ['company', 'Company'], ['ngo', 'NGO'], ['association', 'Association'], ['cooperative', 'Cooperative'], ['community', 'Community'], ['other', 'Other']]
export const roleLabel = (r: string) => ({ owner: 'Owner', admin: 'Administrator', election_admin: 'Election administrator', reporting_officer: 'Reporting officer', member: 'Member' } as any)[r] || r

export default function Organisations() {
  usePageMeta('Organisations'); const { user } = useAuth()
  const [orgs, setOrgs] = useState<any[] | null>(null); const [invs, setInvs] = useState<any[]>([]); const [msg, setMsg] = useState(''); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ name: '', org_type: 'church', description: '', logo_url: '' })
  const load = async () => {
    const { data } = await supabase.from('organisation_members').select('member_role, organisations(id,name,org_type,status,logo_url)').eq('user_id', user!.id); setOrgs(data || [])
    const r = await supabase.rpc('my_pending_invitations'); setInvs(r.data || [])
  }
  useEffect(() => { if (user) load() }, [user?.id])
  const create = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setMsg('')
    const { data, error } = await supabase.from('organisations').insert({ name: f.name.trim(), slug: uniqueSlug(f.name), org_type: f.org_type, description: f.description || null, logo_url: f.logo_url || null, owner_id: user!.id, status: 'pending' }).select('id').single()
    setBusy(false); if (error) return setMsg(error.message)
    setShow(false); setF({ name: '', org_type: 'church', description: '', logo_url: '' }); setMsg(`Organisation created. It is awaiting approval by the VoteSpeaks team. You can invite people now; polls and elections open once it is approved.`); load(); void data }
  const logo = async (file?: File) => { if (!file) return; try { setF({ ...f, logo_url: await uploadImage(file, user!.id, 'avatars') }) } catch (e: any) { setMsg(e.message) } }
  const answer = async (id: string, ok: boolean) => { const { error } = await supabase.rpc(ok ? 'accept_org_invitation' : 'decline_org_invitation', { p_id: id }); setMsg(error ? friendlyError(error) : ok ? 'You joined the organisation.' : 'Invitation declined.'); load() }
  if (!orgs) return <Spinner />
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Organisations</h1><button className="btn-primary" onClick={() => setShow(!show)}><Plus size={16} />New organisation</button></div>
      {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
      {invs.length > 0 && <div className="card space-y-2 border-gold p-4"><h2 className="text-base">Invitations</h2>{invs.map((i) => <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>Join <b>{i.org_name}</b> as {roleLabel(i.member_role).toLowerCase()}</span>
        <span className="flex gap-1"><button className="btn-primary !py-1.5 text-xs" onClick={() => answer(i.id, true)}><Check size={14} />Accept</button><button className="btn-outline !py-1.5 text-xs" onClick={() => answer(i.id, false)}><X size={14} />Decline</button></span></div>)}</div>}
      {show && <form onSubmit={create} className="card space-y-3 p-5">
        <div><label className="label">Organisation name</label><input className="input" required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Type</label><select className="input" value={f.org_type} onChange={(e) => setF({ ...f, org_type: e.target.value })}>{ORG_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div><label className="label">Description (optional)</label><textarea className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <div><label className="label">Logo (optional, max 2 MB)</label>{f.logo_url && <img src={f.logo_url} alt="" className="mb-2 h-16 w-16 rounded-lg object-cover" />}<input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" onChange={(e) => logo(e.target.files?.[0])} /></div>
        <button className="btn-gold" disabled={busy}>{busy ? 'Creating…' : 'Create organisation'}</button><p className="text-xs text-ink/60">New organisations are reviewed before they can create polls or elections.</p></form>}
      {orgs.length === 0 ? <div className="card p-10 text-center text-sm"><Building2 className="mx-auto mb-2 text-royal" />You are not part of any organisation yet. Create one for your church, school, company or association, or accept an invitation.</div> :
        <div className="grid gap-3 sm:grid-cols-2">{orgs.map((m) => { const o = m.organisations; return o ? (
          <Link key={o.id} to={`/dashboard/organisations/${o.id}`} className="card flex items-center gap-3 p-4 hover:bg-mist">
            {o.logo_url ? <img src={o.logo_url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy/10 text-navy"><Building2 size={22} /></div>}
            <div className="min-w-0"><div className="truncate font-semibold text-navy">{o.name}</div><div className="text-xs text-ink/60">{roleLabel(m.member_role)} · <span className={o.status === 'active' ? 'text-green-700' : o.status === 'suspended' ? 'text-red-600' : 'text-gold-600'}>{o.status === 'pending' ? 'awaiting approval' : o.status}</span></div></div></Link>) : null })}</div>}
    </div>)
}
