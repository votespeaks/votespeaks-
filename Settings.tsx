import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { uploadImage, friendlyError } from '../../lib/utils'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function Settings() {
  usePageMeta('Account Settings'); const { user, profile, refreshProfile } = useAuth()
  const [name, setName] = useState(profile?.full_name || ''); const [phone, setPhone] = useState(profile?.phone || ''); const [pw, setPw] = useState(''); const [msg, setMsg] = useState(''); const [delPending, setDelPending] = useState(false)
  useEffect(() => { if (user) supabase.from('deletion_requests').select('id').eq('user_id', user.id).eq('status', 'pending').maybeSingle().then(({ data }) => setDelPending(!!data)) }, [user?.id])
  const reqDelete = async () => { if (!confirm('Request deletion of your account and data? The VoteSpeaks team will review and process it.')) return; const { error } = await supabase.rpc('request_account_deletion'); if (error) setMsg(friendlyError(error)); else { setDelPending(true); setMsg('Deletion requested. We will confirm by email once it is processed.') } }
  const cancelDelete = async () => { await supabase.rpc('cancel_account_deletion'); setDelPending(false); setMsg('Deletion request cancelled.') }
  const save = async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase.from('profiles').update({ full_name: name, phone }).eq('id', user!.id); setMsg(error ? error.message : 'Profile saved.'); refreshProfile() }
  const photo = async (f?: File) => { if (!f) return; try { const url = await uploadImage(f, user!.id, 'avatars'); await supabase.from('profiles').update({ avatar_url: url }).eq('id', user!.id); refreshProfile(); setMsg('Photo updated.') } catch (e: any) { setMsg(e.message) } }
  const changePw = async (e: FormEvent) => { e.preventDefault(); if (pw.length < 8) return setMsg('Password must be at least 8 characters.'); const { error } = await supabase.auth.updateUser({ password: pw }); setMsg(error ? error.message : 'Password changed.'); setPw('') }
  return <div className="max-w-xl space-y-6"><h1 className="text-2xl font-bold">Account Settings</h1>{msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
    <form onSubmit={save} className="card space-y-3 p-5">
      <div className="flex items-center gap-3">{profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover" /> : <div className="h-14 w-14 rounded-full bg-navy/10" />}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => photo(e.target.files?.[0])} className="text-sm" /></div>
      <div><label className="label">Full name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label">Email</label><input className="input bg-mist" value={user?.email || ''} disabled /></div>
      <div><label className="label">Phone (optional)</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <button className="btn-primary">Save profile</button></form>
    <form onSubmit={changePw} className="card space-y-3 p-5"><h2 className="text-base">Change password</h2><input className="input" type="password" minLength={8} placeholder="New password" value={pw} onChange={(e) => setPw(e.target.value)} /><button className="btn-outline">Change password</button></form>
    <div className="card space-y-2 p-5 text-sm"><h2 className="text-base">Delete account</h2><p>You can ask us to permanently delete your account, your polls, elections and surveys. Organisation content is handed to the organisation owner.</p>{delPending ? <><p className="rounded-lg bg-gold/15 p-2">A deletion request is pending.</p><button className="btn-outline" onClick={cancelDelete}>Cancel request</button></> : <button className="btn-outline text-red-600" onClick={reqDelete}>Request account deletion</button>}</div></div>
}
