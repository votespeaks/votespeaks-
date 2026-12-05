import { Link } from 'react-router-dom'
import { Vote, Link2, BarChart3, Megaphone, Building2, ClipboardList, Search, Users, ShieldCheck, Zap, Globe2, Eye, Church, GraduationCap, HeartHandshake, ArrowRight } from 'lucide-react'
import Logo from '../components/Logo'
import PricingTable from '../components/PricingTable'
import { usePageMeta } from '../hooks/usePageMeta'

const faqs = [
  ['Do voters need an account?', 'It depends on the poll creator. A poll can be open to anyone, or require email verification, phone verification or a registered account.'],
  ['Can someone vote twice?', 'Duplicate votes are blocked on our servers according to each poll’s settings. Anonymous polls use device-based controls, which cannot guarantee the identity of every participant; use verified voting where identity matters.'],
  ['Is a secret ballot really secret?', 'In controlled elections, the record of who voted is stored separately from the ballot choice. Administrators can see who has voted, but not whom they voted for.'],
  ['When can people see results?', 'The creator chooses: always visible, visible after the poll closes, or hidden from the public.'],
  ['Is my data safe?', 'Access is enforced by database security policies, and we collect only what is needed. We do not sell identifiable voter information. See our Privacy Policy.'],
  ['What does it cost?', 'There is a free plan. Paid plans add higher limits, analytics, exports and organisation features. Prices are listed above.'],
]
export default function Home() {
  usePageMeta('VoteSpeaks – Online Polls, Elections & Surveys', 'Create polls, conduct elections, gather opinions and analyse results. VoteSpeaks is the polling and voting platform for individuals and organisations.')
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy-700 to-royal text-white">
        <div className="container-x grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="mb-3 inline-block rounded-full border border-gold/50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold">Polls · Elections · Surveys</p>
            <h1 className="!text-white text-4xl font-extrabold leading-tight sm:text-5xl">VOTESPEAKS</h1>
            <p className="mt-2 font-display text-xl font-semibold text-gold sm:text-2xl">Your Voice. Your Vote. Your Impact.</p>
            <p className="mt-5 max-w-xl text-white/85">Create polls, conduct elections, gather opinions and discover what people truly think. VoteSpeaks makes it simple for individuals and organisations to participate, make decisions and let every voice be heard.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/dashboard/create" className="btn-gold">Create a Poll <ArrowRight size={16} /></Link>
              <Link to="/explore" className="btn border border-white/40 text-white hover:bg-white/10">Explore Polls</Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/80">
              <Link to="/#how" className="hover:text-gold">How It Works</Link><Link to="/#organisations" className="hover:text-gold">For Organisations</Link><Link to="/signin" className="hover:text-gold">Sign In</Link>
            </div>
          </div>
          <div className="flex justify-center"><div className="rounded-3xl bg-white/95 p-4 shadow-2xl"><Logo className="w-full max-w-md" /></div></div>
        </div>
      </section>

      <section id="how" className="container-x py-16">
        <h2 className="text-center text-3xl font-bold">How VoteSpeaks Works</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[[Vote, '1. Create', 'Create your poll or election in a few guided steps.'], [Link2, '2. Share', 'Share your voting link or QR code on WhatsApp, Facebook, Telegram and more.'], [BarChart3, '3. Analyse', 'Watch participation and analyse results as they come in.']].map(([I, t, d]: any) => (
            <div key={t} className="card p-6 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-royal/10 text-royal"><I /></div><h3 className="text-lg">{t}</h3><p className="mt-2 text-sm text-ink/70">{d}</p></div>))}
        </div>
      </section>

      <section className="bg-white py-16"><div className="container-x">
        <h2 className="text-center text-3xl font-bold">What You Can Do</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[[Megaphone, 'Public Polls', 'Ask the world a question and let people vote on any device.'], [Vote, 'Online Elections', 'Run controlled elections for approved voters with secret ballots.'], [ClipboardList, 'Surveys', 'Collect structured feedback with multiple question types.'],
            [Search, 'Opinion Research', 'Understand audiences with clear charts and exportable data.'], [Building2, 'Organisational Voting', 'Give each organisation its own private workspace and roles.'], [Users, 'Audience Engagement', 'Turn your community into active participants.']].map(([I, t, d]: any) => (
            <div key={t} className="card p-6"><I className="text-royal" /><h3 className="mt-3 text-lg">{t}</h3><p className="mt-1 text-sm text-ink/70">{d}</p></div>))}
        </div>
      </div></section>

      <section className="container-x py-16">
        <h2 className="text-center text-3xl font-bold">Why VoteSpeaks?</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[[Zap, 'Easy participation', 'Open a link, tap an option, done. Built for mobile.'], [ShieldCheck, 'Flexible voting options', 'Anonymous, verified or restricted to an approved voter list.'], [Eye, 'Transparent reporting', 'Totals are counted on the server from stored records.'],
            [ShieldCheck, 'Secure access controls', 'Database-level security policies protect every organisation’s data.'], [BarChart3, 'Real-time analytics', 'Live results, participation trends and CSV export.'], [Globe2, 'Global accessibility', 'Time zones and multiple currencies from day one.']].map(([I, t, d]: any, i) => (
            <div key={i} className="flex gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold-600"><I size={22} /></div><div><h3 className="text-base">{t}</h3><p className="text-sm text-ink/70">{d}</p></div></div>))}
        </div>
      </section>

      <section id="organisations" className="bg-navy py-16 text-white"><div className="container-x grid items-center gap-8 md:grid-cols-2">
        <div><h2 className="!text-white text-3xl font-bold">For Organisations</h2>
          <p className="mt-3 text-white/80">Churches, schools, businesses, NGOs and associations use VoteSpeaks to run leadership elections, gather member feedback and make decisions fairly, with approved voter lists, multiple administrators and clear participation reports.</p>
          <Link to="/signup" className="btn-gold mt-6">Get Started</Link></div>
        <div className="grid grid-cols-2 gap-3 text-sm">{[[Church, 'Churches'], [GraduationCap, 'Schools & Universities'], [Building2, 'Businesses'], [HeartHandshake, 'NGOs & Associations']].map(([I, t]: any) => (
          <div key={t} className="rounded-xl bg-white/10 p-4"><I className="mb-2 text-gold" />{t}</div>))}</div>
      </div></section>

      <section id="pricing" className="container-x py-16"><h2 className="mb-8 text-center text-3xl font-bold">Pricing</h2><PricingTable /></section>

      <section id="faq" className="container-x max-w-3xl pb-4"><h2 className="mb-6 text-center text-3xl font-bold">Frequently Asked Questions</h2>
        <div className="space-y-3">{faqs.map(([q, a]) => <details key={q} className="card group p-4"><summary className="cursor-pointer font-semibold text-navy">{q}</summary><p className="mt-2 text-sm text-ink/75">{a}</p></details>)}</div></section>
    </>
  )
}
