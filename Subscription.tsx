import { FormEvent, useState } from 'react'
import PricingTable from '../../components/PricingTable'
import { supabase, SITE } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { usePageMeta } from '../../hooks/usePageMeta'
const SERVICES = [['pay_per_election', 'Pay-per-election (one-off)'], ['sponsored_poll', 'Sponsored poll'], ['featured_poll', 'Featured poll on Explore'], ['white_label', 'White-label voting for my organisation'], ['custom_election', 'Custom election service'], ['enterprise', 'Enterprise plan']]
export default function Subscription() {
  usePageMeta('Subscription'); const { user } = useAuth(); const [type, setType] = useState('pay_per_election'); const [notes, setNotes] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const request = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setMsg('')
    const { error } = await supabase.from('service_orders').insert({ user_id: user!.id, order_type: type, notes: notes || null, status: 'requested' }); setBusy(false)
    if (error) setMsg(error.message); else { setMsg('Request sent. Our team will contact you with a quote. No payment is taken at this stage.'); setNotes('') } }
  return <div className="space-y-8"><div><h1 className="mb-2 text-2xl font-bold">Subscription</h1>
    <p className="mb-6 rounded-lg bg-gold/15 p-3 text-sm">Online checkout is <b>awaiting payment-provider configuration</b> (Paystack / Flutterwave / Stripe). No plan is activated until a payment is verified by the provider on our server. To upgrade now, <a className="font-semibold underline" href={SITE.whatsappLink} target="_blank" rel="noreferrer">contact us on WhatsApp</a>.</p>
    <PricingTable /></div>
    <form onSubmit={request} className="card max-w-xl space-y-3 p-5"><h2 className="text-base">Request a special service</h2>
      <select className="input" value={type} onChange={(e) => setType(e.target.value)}>{SERVICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <textarea className="input min-h-[90px]" maxLength={2000} placeholder="Tell us what you need (dates, number of voters, organisation…)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      {msg && <p className="rounded-lg bg-royal/10 p-3 text-sm">{msg}</p>}<button className="btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button></form></div>
}
