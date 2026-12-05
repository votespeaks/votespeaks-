import { useState, FormEvent, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { siteUrl } from '../lib/utils'
import { usePageMeta } from '../hooks/usePageMeta'

function Shell({ title, children }: any) {
  return <div className="container-x flex justify-center py-12"><div className="card w-full max-w-md p-7"><h1 className="mb-5 text-2xl font-bold">{title}</h1>{children}</div></div>
}
const Msg = ({ e, ok }: { e?: string; ok?: string }) => e ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{e}</p> : ok ? <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{ok}</p> : null
function GoogleBtn() {
  const [err, setErr] = useState('')
  const go = async () => { const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: siteUrl('/dashboard') } }); if (error) setErr('Google sign-in is not enabled yet. Enable the Google provider in Supabase → Authentication → Providers.') }
  return <div className="mt-4"><button type="button" onClick={go} className="btn-outline w-full">Continue with Google</button>{err && <p className="mt-2 text-xs text-ink/60">{err}</p>}</div>
}
export function SignIn() {
  usePageMeta('Sign In'); const nav = useNavigate(); const loc: any = useLocation()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw }); setBusy(false)
    if (error) setErr(error.message === 'Email not confirmed' ? 'Please verify your email first. Check your inbox.' : 'Incorrect email or password.'); else nav(loc.state?.from || '/dashboard') }
  return <Shell title="Sign in to VoteSpeaks"><form onSubmit={submit} className="space-y-4">
    <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
    <div><label className="label">Password</label><input className="input" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></div>
    <Msg e={err} /><button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button></form>
    <GoogleBtn />
    <div className="mt-4 flex justify-between text-sm"><Link to="/forgot-password" className="text-royal">Forgot password?</Link><Link to="/signup" className="text-royal">Create account</Link></div></Shell>
}
export function SignUp() {
  usePageMeta('Create Account'); const [f, setF] = useState({ name: '', email: '', pw: '' }); const [err, setErr] = useState(''); const [ok, setOk] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => { e.preventDefault(); setErr(''); if (f.pw.length < 8) return setErr('Password must be at least 8 characters.'); setBusy(true)
    const { data, error } = await supabase.auth.signUp({ email: f.email, password: f.pw, options: { data: { full_name: f.name }, emailRedirectTo: siteUrl('/dashboard') } }); setBusy(false)
    if (error) return setErr(error.message)
    setOk(data.session ? 'Account created.' : 'Account created. Check your email and click the verification link to continue.') }
  return <Shell title="Create your account"><form onSubmit={submit} className="space-y-4">
    <div><label className="label">Full name</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div>
    <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
    <div><label className="label">Password (min 8 characters)</label><input className="input" type="password" required minLength={8} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} autoComplete="new-password" /></div>
    <Msg e={err} ok={ok} /><button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create Account'}</button>
    <p className="text-xs text-ink/60">By signing up you agree to our <Link to="/terms" className="text-royal">Terms</Link> and <Link to="/privacy" className="text-royal">Privacy Policy</Link>.</p></form>
    <GoogleBtn /><p className="mt-4 text-center text-sm">Already registered? <Link to="/signin" className="text-royal">Sign in</Link></p></Shell>
}
export function ForgotPassword() {
  usePageMeta('Reset Password'); const [email, setEmail] = useState(''); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  const submit = async (e: FormEvent) => { e.preventDefault(); setErr('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: siteUrl('/reset-password') })
    if (error) setErr(error.message); else setMsg('If that email has an account, a reset link is on its way.') }
  return <Shell title="Reset your password"><form onSubmit={submit} className="space-y-4"><div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
    <Msg e={err} ok={msg} /><button className="btn-primary w-full">Send reset link</button></form></Shell>
}
export function ResetPassword() {
  usePageMeta('New Password'); const nav = useNavigate(); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [ready, setReady] = useState(false)
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setReady(!!data.session)); const { data } = supabase.auth.onAuthStateChange((e) => { if (e === 'PASSWORD_RECOVERY') setReady(true) }); return () => data.subscription.unsubscribe() }, [])
  const submit = async (e: FormEvent) => { e.preventDefault(); if (pw.length < 8) return setErr('At least 8 characters.'); const { error } = await supabase.auth.updateUser({ password: pw }); if (error) setErr(error.message); else nav('/dashboard') }
  return <Shell title="Choose a new password">{!ready ? <p className="text-sm">Open this page from the link in your reset email.</p> :
    <form onSubmit={submit} className="space-y-4"><input className="input" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password" /><Msg e={err} /><button className="btn-primary w-full">Update password</button></form>}</Shell>
}
