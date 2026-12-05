// @path src/pages/dashboard/OrgManage.tsx
import { FormEvent, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Trash2, Download, PlusCircle, UserPlus, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { downloadCsv, fmtDate, friendlyError, uploadImage } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
import { ORG_TYPES, roleLabel } from './Organisations'

export default function OrgManage() {
  const { id } = useParams(); const { user } = useAuth()
  const [org, setOrg] = useState<any>(null); const [role, setRole] = useState(''); const [tab, setTab] = useState<'members' | 'polls' | 'elections' | 'settings'>('polls'); const [msg, setMsg] = useState('')
  const [members, setMembers] = useState<any[]>([]); const [invs, setInvs] = useState<any[]>([]); const [polls, setPolls] = useState<any[]>([]); const [els, setEls] = useState<any[]>([])
  const [inv, setInv] = useState({ email: '', role: 'election_admin' }); const [s, setS] = useState<any>({})
  usePageMeta(org?.name || 'Organisation')
  const isOwner = role === 'owner'; const canAdmin = role === 'owner' || role === 'admin'; const canCreate = org?.status === 'active' && ['owner', 'admin', 'election_admin'].includes(role)
  const load = async () => {
    const { data: o } = await supabase.from('organisations').select('*').eq('id', id).maybeSingle(); setOrg(o || false); if (!o) return; setS({ name: o.name, description: o.description || '', org_type: o.org_type, logo_url: o.logo_url || '' })
    const { data: m } = await supabase.from('organisation_members').select('member_role').eq('org_id', id).eq('user_id', user!.id).maybeSingle(); const r = m?.member_role || ''; setRole(r)
    if (r === 'owner' || r === 'admin') {
      const ml = await supabase.rpc('org_members_list', { p_org: id }); setMembers(ml.data || [])
      const iv = await supabase.from('organisation_invitations').select('*').eq('org_id', id).eq('status', 'pending').order('created_at', { ascending: false }); setInvs(iv.data || [])
    }
    const p = await supabase.from('polls').select('id,title,slug,status,created_at').eq('org_id', id).order('created_at', { ascending: false })
    const rows = await Promise.all((p.data || []).map(async (x: any) => { const { count } = await supabase.from('votes').select('id', { count: 'exact', head: true }).eq('poll_id', x.id); return { ...x, votes: count || 0 } })); setPolls(rows)
    const e = await supabase.from('elections').select('id,title,status,created_at').eq('org_id', id).order('created_at', { ascending: false }); const ids = (e.data || []).map((x: any) => x.id)
    const v = ids.length ? (await supabase.from('election_eligible_voters').select('election_id,has_voted,eligible').in('election_id', ids)).data || [] : []
    setEls((e.data || []).map((x: any) => ({ ...x, eligible: v.filter((r: any) => r.election_id === x.id && r.eligible).length, voted: v.filter((r: any) => r.election_id === x.id && r.has_voted).length })))
  }
  useEffect(() => { if (user) load() }, [id, user?.id])
  if (org === null) return <Spinner />
  if (org === false || !role) return <p>Organisation not found, or you are not a member.</p>
  const act = async (fn: string, args: any, ask?: string) => { if (ask && !confirm(ask)) return; const { error } = await supabase.rpc(fn, args); setMsg(error ? friendlyError(error) : 'Done.'); load() }
  const invite = async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase.rpc('invite_to_org', { p_org: id, p_email: inv.email, p_role: inv.role }); setMsg(error ? friendlyError(error) : `Invitation sent. ${inv.email} will see it under Organisations after signing in with that email.`); if (!error) setInv({ ...inv, email: '' }); load() }
  const save = async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase.from('organisations').update({ name: s.name.trim(), description: s.description || null, org_type: s.org_type, logo_url: s.logo_url || null }).eq('id', id); setMsg(error ? error.message : 'Saved.'); load() }
  const logo = async (file?: File) => { if (!file) return; try { setS({ ...s, logo_url: await uploadImage(file, user!.id, 'avatars') }) } catch (e: any) { setMsg(e.message) } }
  const exportReport = () => downloadCsv(`${org.slug}-participation.csv`, [['Type', 'Title', 'Status', 'Votes / Eligible', 'Voted'], ...polls.map((p) => ['Poll', p.title, p.status, p.votes, '']), ...els.map((x) => ['Election', x.title, x.status, x.eligible, x.voted])])
  const tabs = [['polls', 'Polls'], ['elections', 'Elections'], ...(canAdmin ? [['members', 'Members']] : []), ...(canAdmin ? [['settings', 'Settings']] : [])] as [string, string][]
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3"><Link to="/dashboard/organisations" className="text-xs text-royal">← Organisations</Link></div>
      <div className="flex items-center gap-3">{org.logo_url && <img src={org.logo_url} alt="" className="h-14 w-14 rounded-xl object-cover" />}<div><h1 className="text-2xl font-bold">{org.name}</h1><p className="text-xs text-ink/60">{roleLabel(role)} · {org.org_type} · {org.status === 'pending' ? 'awaiting approval' : org.status}</p></div></div>
      {org.status === 'pending' && <p className="rounded-lg bg-gold/15 p-3 text-sm">This organisation is awaiting approval by the VoteSpeaks team. You can invite administrators now; creating polls and elections unlocks after approval.</p>}
      {org.status === 'suspended' && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">This organisation is suspended. Contact support.</p>}
      {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
      <div className="flex flex-wrap gap-1">{tabs.map(([t, l]) => <button key={t} onClick={() => setTab(t as any)} className={`rounded-full border border-navy/15 px-4 py-1.5 text-sm font-semibold ${tab === t ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{l}</button>)}
        <button className="btn-outline ml-auto !py-1.5 text-xs" onClick={exportReport}><Download size={14} />Participation report (CSV)</button></div>

      {tab === 'polls' && <div className="space-y-3">{canCreate && <Link to={`/dashboard/create?org=${id}`} className="btn-primary w-fit"><PlusCircle size={16} />New organisation poll</Link>}
        {polls.length === 0 ? <div className="card p-8 text-center text-sm">No organisation polls yet.</div> : polls.map((p) => <Link key={p.id} to={`/dashboard/polls/${p.id}`} className="card flex flex-wrap justify-between gap-2 p-3 text-sm hover:bg-mist"><span className="font-semibold text-navy">{p.title}</span><span className="text-xs text-ink/60">{p.status} · {p.votes} votes · {fmtDate(p.created_at)}</span></Link>)}</div>}
      {tab === 'elections' && <div className="space-y-3">{canCreate && <Link to={`/dashboard/elections/new?org=${id}`} className="btn-primary w-fit"><PlusCircle size={16} />New organisation election</Link>}
        {els.length === 0 ? <div className="card p-8 text-center text-sm">No organisation elections yet.</div> : els.map((x) => <Link key={x.id} to={`/dashboard/elections/${x.id}`} className="card flex flex-wrap justify-between gap-2 p-3 text-sm hover:bg-mist"><span className="font-semibold text-navy">{x.title}</span><span className="text-xs text-ink/60">{x.status} · voted {x.voted}/{x.eligible}</span></Link>)}</div>}

      {tab === 'members' && canAdmin && <div className="space-y-4">
        <form onSubmit={invite} className="card grid gap-2 p-4 sm:grid-cols-4"><input className="input sm:col-span-2" type="email" required placeholder="Email address to invite" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} />
          <select className="input" value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value })}>{isOwner && <option value="admin">Administrator</option>}<option value="election_admin">Election administrator</option><option value="reporting_officer">Reporting officer</option><option value="member">Member</option></select>
          <button className="btn-primary"><UserPlus size={16} />Invite</button>
          <p className="text-xs text-ink/60 sm:col-span-4">Administrators manage people and content. Election administrators manage polls and elections. Reporting officers can view results only. The invited person signs up or signs in with that email and accepts under Organisations.</p></form>
        {invs.length > 0 && <div className="card p-4"><h2 className="mb-2 text-base">Pending invitations</h2>{invs.map((i) => <div key={i.id} className="flex items-center justify-between py-1 text-sm"><span>{i.email} · {roleLabel(i.member_role)}</span><button className="btn-ghost !px-2 text-xs" onClick={() => act('revoke_org_invitation', { p_id: i.id })}><X size={14} />Revoke</button></div>)}</div>}
        <div className="card divide-y divide-navy/10">{members.map((m) => <div key={m.user_id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><div className="font-semibold">{m.full_name || '—'}</div><div className="text-xs text-ink/60">{m.email}</div></div>
          <div className="flex items-center gap-1">{m.member_role === 'owner' || !isOwner ? <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-semibold">{roleLabel(m.member_role)}</span> :
            <><select className="input !w-auto !py-1.5 text-xs" value={m.member_role} onChange={(e) => act('set_org_member_role', { p_org: id, p_user: m.user_id, p_role: e.target.value })}><option value="admin">Administrator</option><option value="election_admin">Election administrator</option><option value="reporting_officer">Reporting officer</option><option value="member">Member</option></select>
              <button className="btn-ghost !px-2 text-red-600" aria-label="Remove member" onClick={() => act('remove_org_member', { p_org: id, p_user: m.user_id }, `Remove ${m.full_name || m.email} from this organisation?`)}><Trash2 size={15} /></button></>}</div></div>)}</div></div>}

      {tab === 'settings' && canAdmin && <form onSubmit={save} className="card max-w-xl space-y-3 p-5">
        <div><label className="label">Name</label><input className="input" required value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></div>
        <div><label className="label">Type</label><select className="input" value={s.org_type} onChange={(e) => setS({ ...s, org_type: e.target.value })}>{ORG_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div><label className="label">Description</label><textarea className="input" value={s.description} onChange={(e) => setS({ ...s, description: e.target.value })} /></div>
        <div><label className="label">Logo</label>{s.logo_url && <img src={s.logo_url} alt="" className="mb-2 h-16 w-16 rounded-lg object-cover" />}<input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" onChange={(e) => logo(e.target.files?.[0])} /></div>
        <button className="btn-primary">Save changes</button>
        {!isOwner && <p className="text-xs text-ink/60">Leaving: ask the owner to remove you, or use the button below.</p>}
        {role !== 'owner' && <button type="button" className="btn-outline text-red-600" onClick={() => act('remove_org_member', { p_org: id, p_user: user!.id }, 'Leave this organisation?')}>Leave organisation</button>}</form>}
    </div>)
}
