import PricingTable from '../../components/PricingTable'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function Subscription() {
  usePageMeta('Subscription')
  return <div><h1 className="mb-2 text-2xl font-bold">Subscription</h1>
    <p className="mb-6 rounded-lg bg-gold/15 p-3 text-sm">Online checkout is <b>awaiting payment-provider configuration</b> (Paystack / Flutterwave / Stripe). No plan is activated until a payment is verified by the provider on our server. To upgrade now, contact us on WhatsApp.</p>
    <PricingTable /></div>
}
