// @path src/pages/admin/AdminBilling.tsx
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { fmtDate, money } from '../../lib/utils'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
const num = (v: any) => (v === '' || v == null ? null : Number(v))
export default function AdminBilling() {
  usePageMeta('Admin Billing'); const [tab, setTab] = useState<'plans' | 'subs' | 'pay' | 'orders'>('plans'); const [plans, setPlans] = useState<any[] | null>(null); const [subs, setSubs] = useState<any[]>([]); const [pays, setPays] = useState<any[]>([]); const [orders, setOrders] = useState<any[]>([]); const [msg, setMsg] = useState('')
  const load = async () => {
    const p = await supabase.from('subscription_plans').select('*').order('sort_order'); setPlans((p.data || []).map((x: any) => ({ ...x, _features: (x.features || []).join('\n'), _limit: x.limits?.polls_per_month ?? '' })))
    const s = await supabase.from('subscriptions').select('id,status,current_period_end,created_at,subscription_plans(name),profiles(email)').order('created_at', { ascending: false }).limit(200); setSubs(s.data || [])
    const y = await supabase.from('payments').select('id,provider,reference,amount,currency,status,verified_at,created_at').order('created_at', { ascending: false }).limit(200); setPays(y.data || []); const od = await supabase.from('service_orders').select('id,order_type,status,notes,created_at,profiles(email)').order('created_at', { ascending: false }).limit(200); setOrders(od.data || [])
  }
  useEffect(() => { load() }, [])
  const upd = (id: string, k: string, v: any) => setPlans((ps) => ps!.map((p) => (p.id === id ? { ...p, [k]: v } : p)))
  const save = async (p: any) => {
    const { error } = await supabase.from('subscription_plans').update({ name: p.name, price_ngn: num(p.price_ngn), price_usd: num(p.price_usd), price_gbp: num(p.price_gbp), active: p.active,
      features: p._features.split('\n').map((x: string) => x.trim()).filter(Boolean), limits: { ...(p.limits || {}), polls_per_month: num(p._limit) } }).eq('id', p.id)
    setMsg(error ? error.message : `${p.name} saved.`); if (!error) await supabase.rpc('log_audit', { p_action: 'plan_updated', p_entity: 'subscription_plan', p_entity_id: p.id, p_meta: { name: p.name } })
  }
  if (!plans) return <Spinner />
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Billing</h1>
    <div className="flex gap-1">{([['plans', 'Plans'], ['subs', 'Subscriptions'], ['pay', 'Payments'], ['orders', 'Service orders']] as const).map(([t, l]) => <button key={t} onClick={() => setTab(t)} className={`rounded-full border border-navy/15 px-4 py-1.5 text-sm font-semibold ${tab === t ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{l}</button>)}</div>
    {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}
    {tab === 'plans' && <div className="space-y-3">{plans.map((p) => <div key={p.id} className="card space-y-2 p-4"><div className="flex items-center justify-between"><b>{p.code}</b><label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={p.active} onChange={(e) => upd(p.id, 'active', e.target.checked)} />Active</label></div>
      <div className="grid gap-2 sm:grid-cols-5"><div className="sm:col-span-2"><label className="label">Name</label><input className="input" value={p.name} onChange={(e) => upd(p.id, 'name', e.target.value)} /></div>
        {(['price_ngn', 'price_usd', 'price_gbp'] as const).map((k) => <div key={k}><label className="label">{k.slice(6).toUpperCase()}</label><input className="input" inputMode="decimal" value={p[k] ?? ''} placeholder="—" onChange={(e) => upd(p.id, k, e.target.value)} /></div>)}</div>
      <div className="grid gap-2 sm:grid-cols-4"><div><label className="label">Polls / month</label><input className="input" inputMode="numeric" value={p._limit} onChange={(e) => upd(p.id, '_limit', e.target.value)} /></div>
        <div className="sm:col-span-3"><label className="label">Features (one per line)</label><textarea className="input min-h-[80px]" value={p._features} onChange={(e) => upd(p.id, '_features', e.target.value)} /></div></div>
      <button className="btn-primary" onClick={() => save(p)}>Save {p.name}</button></div>)}
      <p className="text-xs text-ink/60">Prices shown on the public site come from here. Leave a price blank to show “not set”. Limits are stored but not yet enforced by the app.</p></div>}
    {tab === 'subs' && (subs.length === 0 ? <div className="card p-8 text-center text-sm">No subscriptions yet. They appear only after a payment is verified by the payment provider.</div> : <div className="space-y-2">{subs.map((s) => <div key={s.id} className="card flex flex-wrap justify-between gap-2 p-3 text-sm"><span>{s.profiles?.email || '—'} · <b>{s.subscription_plans?.name}</b></span><span className="text-xs text-ink/60">{s.status} · ends {fmtDate(s.current_period_end)}</span></div>)}</div>)}
    {tab === 'orders' && (orders.length === 0 ? <div className="card p-8 text-center text-sm">No service requests yet.</div> : <div className="space-y-2">{orders.map((o) => <div key={o.id} className="card space-y-1 p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><b>{o.order_type.replace(/_/g, ' ')}</b>
      <select className="input !w-auto !py-1.5 text-xs" value={o.status} onChange={async (e) => { const { error } = await supabase.from('service_orders').update({ status: e.target.value }).eq('id', o.id); setMsg(error ? error.message : 'Updated.'); load() }}>{['requested', 'quoted', 'awaiting_payment', 'paid', 'in_progress', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</select></div>
      <div className="text-xs text-ink/60">{o.profiles?.email || '—'} · {fmtDate(o.created_at)}</div>{o.notes && <p className="whitespace-pre-line">{o.notes}</p>}</div>)}<p className="text-xs text-ink/60">Setting an order to “paid” here is a manual record only. Online payment activation will be added once a payment provider is connected and verified.</p></div>)}
    {tab === 'pay' && (pays.length === 0 ? <div className="card p-8 text-center text-sm">No payments. Payment providers (Paystack / Flutterwave / Stripe) are not configured yet, so nothing is recorded or simulated.</div> : <div className="space-y-2">{pays.map((y) => <div key={y.id} className="card flex flex-wrap justify-between gap-2 p-3 text-sm"><span>{y.provider} · {y.reference}</span><span>{money(Number(y.amount), y.currency)} · {y.status}{y.verified_at ? ' · verified' : ' · unverified'}</span></div>)}</div>)}</div>
}
