import { FormEvent, ReactNode, useState } from 'react'
import { Mail, MessageCircle } from 'lucide-react'
import { supabase, SITE } from '../lib/supabase'
import { usePageMeta } from '../hooks/usePageMeta'
import PricingTable from '../components/PricingTable'

const Page = ({ title, children }: { title: string; children: ReactNode }) => <div className="container-x max-w-3xl py-12"><h1 className="mb-6 text-3xl font-bold">{title}</h1><div className="card space-y-4 p-6 text-sm leading-relaxed text-ink/85">{children}</div></div>
export const Pricing = () => { usePageMeta('Pricing'); return <div className="container-x py-12"><h1 className="mb-8 text-center text-3xl font-bold">Pricing</h1><PricingTable /></div> }
export const About = () => { usePageMeta('About VoteSpeaks'); return <Page title="About VoteSpeaks"><p>VoteSpeaks is a polling, voting and survey platform that helps individuals and organisations gather opinions and make decisions, from public polls to controlled organisational elections.</p><p>We are building for global participation, starting in Nigeria.</p></Page> }
export function Contact() {
  usePageMeta('Contact Us'); const [f, setF] = useState({ full_name: '', email: '', subject: '', message: '' }); const [state, setState] = useState<'idle' | 'ok' | 'err'>('idle'); const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const { error } = await supabase.from('support_messages').insert(f); setBusy(false); setState(error ? 'err' : 'ok'); if (!error) setF({ full_name: '', email: '', subject: '', message: '' }) }
  return <div className="container-x grid max-w-4xl gap-6 py-12 md:grid-cols-2">
    <div><h1 className="text-3xl font-bold">Contact Us</h1><div className="mt-5 space-y-3 text-sm">
      <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 text-royal"><Mail size={16} />{SITE.email}</a>
      <a href={SITE.whatsappLink} target="_blank" rel="noreferrer" className="btn-outline w-fit"><MessageCircle size={16} />WhatsApp {SITE.whatsapp}</a></div></div>
    <form onSubmit={submit} className="card space-y-3 p-6">
      <div><label className="label">Full name</label><input className="input" required minLength={2} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
      <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><label className="label">Subject</label><input className="input" required minLength={2} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
      <div><label className="label">Message</label><textarea className="input min-h-[120px]" required minLength={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
      {state === 'ok' && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Message received. We will reply by email.</p>}
      {state === 'err' && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Could not send. Please email or WhatsApp us instead.</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send Message'}</button></form></div>
}
export const Help = () => { usePageMeta('Help Centre'); return <Page title="Help Centre">
  <h3 className="font-semibold">How do I create a poll?</h3><p>Sign in, open Dashboard → Create Poll and follow the five steps.</p>
  <h3 className="font-semibold">How do I share my poll?</h3><p>After publishing, open the poll in My Polls to copy its link, share to WhatsApp, Telegram, Facebook or X, or download the QR code.</p>
  <h3 className="font-semibold">Why can’t I vote?</h3><p>The poll may be closed, not yet open, or require sign-in or email verification. You can also only vote once per poll.</p>
  <h3 className="font-semibold">Still stuck?</h3><p>Email {SITE.email} or message us on WhatsApp {SITE.whatsapp}.</p></Page> }
export const Privacy = () => { usePageMeta('Privacy Policy'); return <Page title="Privacy Policy">
  <p className="rounded-lg bg-gold/15 p-3 text-xs">Draft for review: have a qualified lawyer approve this policy against the Nigeria Data Protection Act and other applicable laws before launch.</p>
  <p><b>What we collect.</b> Account details (name, email, optional phone and photo), polls you create, and the votes and responses you submit. We do not collect more than needed to run the service.</p>
  <p><b>Votes.</b> In secret elections, the record that you voted is stored separately from your ballot choice. Organisers cannot see how an individual voted.</p>
  <p><b>Use.</b> To operate the platform, prevent duplicate voting and abuse, provide support and process payments. We do not sell identifiable voter information.</p>
  <p><b>Your rights.</b> You may request access, correction or deletion of your data, or account deletion, by emailing {SITE.email}.</p>
  <p><b>Cookies/storage.</b> We use essential browser storage for sign-in and to help prevent duplicate votes on a device.</p></Page> }
export const Terms = () => { usePageMeta('Terms of Service'); return <Page title="Terms of Service">
  <p className="rounded-lg bg-gold/15 p-3 text-xs">Draft for review: have a qualified lawyer approve these terms before launch.</p>
  <p>By using VoteSpeaks you agree to use it lawfully and not to create polls that are unlawful, hateful, deceptive or that harass others. We may suspend polls or accounts that breach these terms.</p>
  <p>Poll and election creators are responsible for the legitimacy of their polls and for informing participants how their data is used. VoteSpeaks is not certified for legally binding public elections.</p>
  <p>Paid features are activated only after payment is verified by our payment provider.</p></Page> }
