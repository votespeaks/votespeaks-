import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { supabase, SITE } from '../lib/supabase'
import { money } from '../lib/utils'
export default function PricingTable() {
  const [plans, setPlans] = useState<any[] | null>(null)
  const [cur, setCur] = useState<'NGN' | 'USD' | 'GBP'>('NGN')
  useEffect(() => { supabase.from('subscription_plans').select('*').eq('active', true).order('sort_order').then(({ data }) => setPlans(data || [])) }, [])
  if (!plans) return <p className="text-center text-ink/60">Loading plans…</p>
  const price = (p: any) => (p.code === 'enterprise' ? null : p[`price_${cur.toLowerCase()}`])
  return (
    <div>
      <div className="mb-6 flex justify-center gap-1">
        {(['NGN', 'USD', 'GBP'] as const).map((c) => <button key={c} onClick={() => setCur(c)} className={`rounded-full border border-navy/20 px-4 py-1.5 text-sm font-semibold ${cur === c ? 'bg-navy text-white' : 'bg-white text-navy'}`}>{c}</button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {plans.map((p) => {
          const v = price(p)
          return (
            <div key={p.id} className={`card flex flex-col p-5 ${p.code === 'professional' ? 'ring-2 ring-gold' : ''}`}>
              <h3 className="text-lg">{p.name}</h3>
              <div className="mt-2 text-2xl font-bold text-navy">{p.code === 'enterprise' ? 'Custom' : v == null ? <span className="text-base font-medium text-ink/60">Price in {cur} not set yet</span> : v === 0 ? 'Free' : money(v, cur)}
                {v ? <span className="text-sm font-medium text-ink/60"> /mo</span> : null}</div>
              <ul className="my-4 flex-1 space-y-2 text-sm">{(p.features || []).map((f: string) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-royal" />{f}</li>)}</ul>
              {p.code === 'enterprise' ? <a href={`${SITE.whatsappLink}?text=${encodeURIComponent('Hello VoteSpeaks, I need an Enterprise plan.')}`} target="_blank" rel="noreferrer" className="btn-outline">Contact Sales</a>
                : <Link to={p.code === 'free' ? '/signup' : '/dashboard/subscription'} className={p.code === 'free' ? 'btn-outline' : 'btn-primary'}>{p.code === 'free' ? 'Start Free' : 'Choose Plan'}</Link>}
            </div>)
        })}
      </div>
    </div>
  )
}
