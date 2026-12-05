import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X, Mail, MessageCircle, Phone } from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../hooks/useAuth'
import { SITE, supabase } from '../lib/supabase'

function Header() {
  const { user } = useAuth(); const [open, setOpen] = useState(false); const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  const links = [['Explore Polls', '/explore'], ['How It Works', '/#how'], ['For Organisations', '/#organisations'], ['Pricing', '/pricing'], ['Contact', '/contact']]
  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-white/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" aria-label="VoteSpeaks home"><Logo className="h-11 w-auto" /></Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links.map(([l, h]) => <NavLink key={h} to={h} className="text-sm font-medium text-ink/80 hover:text-royal">{l}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? <Link to="/dashboard" className="btn-primary">Dashboard</Link> : <><Link to="/signin" className="btn-ghost">Sign In</Link><Link to="/signup" className="btn-primary">Get Started</Link></>}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="border-t border-navy/10 bg-white md:hidden"><div className="container-x flex flex-col gap-1 py-3">
        {links.map(([l, h]) => <Link key={h} to={h} className="rounded-lg px-3 py-2.5 font-medium hover:bg-mist">{l}</Link>)}
        {user ? <Link to="/dashboard" className="btn-primary mt-2">Dashboard</Link> : <div className="mt-2 grid grid-cols-2 gap-2"><Link to="/signin" className="btn-outline">Sign In</Link><Link to="/signup" className="btn-primary">Get Started</Link></div>}
      </div></div>}
    </header>
  )
}
function Footer() {
  return (
    <footer className="mt-16 bg-navy text-white/80">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="inline-block rounded-xl bg-white p-2"><Logo className="h-14 w-auto" /></div>
          <p className="mt-4 max-w-sm text-sm">Create polls, conduct elections, gather opinions and let every voice be heard.</p>
          <div className="mt-4 space-y-1 text-sm">
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-gold"><Mail size={16} />{SITE.email}</a>
            <a href={SITE.whatsappLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold"><Phone size={16} />WhatsApp: {SITE.whatsapp}</a>
          </div>
        </div>
        <div><h4 className="mb-3 font-semibold text-gold">Platform</h4><ul className="space-y-2 text-sm">
          <li><Link to="/explore">Explore Polls</Link></li><li><Link to="/pricing">Pricing</Link></li><li><Link to="/dashboard/create">Create a Poll</Link></li><li><Link to="/help">Help Centre</Link></li></ul></div>
        <div><h4 className="mb-3 font-semibold text-gold">Company</h4><ul className="space-y-2 text-sm">
          <li><Link to="/about">About VoteSpeaks</Link></li><li><Link to="/contact">Contact</Link></li><li><Link to="/privacy">Privacy Policy</Link></li><li><Link to="/terms">Terms of Service</Link></li></ul>
          <p className="mt-4 text-xs text-white/50">Social media links will be added when the official accounts are created.</p></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} VoteSpeaks. All rights reserved.</div>
    </footer>
  )
}
export function WhatsAppButton() {
  return <a href={SITE.whatsappLink} target="_blank" rel="noreferrer" aria-label="Chat with VoteSpeaks on WhatsApp"
    className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"><MessageCircle size={28} /></a>
}
export default function Layout() {
  const { hash, pathname } = useLocation()
  const [note, setNote] = useState<any>(null); const [, force] = useState(0)
  useEffect(() => { supabase.from('platform_settings').select('key,value').eq('is_public', true).then(({ data }) => {
    (data || []).forEach((r: any) => { if (r.key === 'contact') Object.assign(SITE, { email: r.value.email || SITE.email, whatsapp: r.value.whatsapp || SITE.whatsapp, whatsappLink: r.value.whatsapp_link || SITE.whatsappLink }); if (r.key === 'announcement') setNote(r.value) }); force((x) => x + 1) }) }, [])
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50)
    else window.scrollTo(0, 0)
  }, [hash, pathname])
  return <div className="flex min-h-screen flex-col">{note?.active && note?.text && <div className="bg-gold px-4 py-2 text-center text-sm font-medium text-navy">{note.text}</div>}<Header /><main className="flex-1"><Outlet /></main><Footer /><WhatsAppButton /></div>
}
