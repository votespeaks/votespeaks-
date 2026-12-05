import { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { LayoutDashboard, PlusCircle, ListChecks, CreditCard, Settings as Cog, LogOut, LifeBuoy, Vote, ShieldCheck, Building2, Bell, ClipboardList } from 'lucide-react'
import Logo from '../../components/Logo'
import { WhatsAppButton } from '../../components/Layout'
import { useAuth } from '../../hooks/useAuth'
const nav = [[LayoutDashboard, 'Overview', '/dashboard', true], [PlusCircle, 'Create Poll', '/dashboard/create'], [ListChecks, 'My Polls', '/dashboard/polls'], [Vote, 'My Elections', '/dashboard/elections'], [Building2, 'Organisations', '/dashboard/organisations'], [ClipboardList, 'My Surveys', '/dashboard/surveys'], [CreditCard, 'Subscription', '/dashboard/subscription'], [Cog, 'Settings', '/dashboard/settings']] as any[]
export default function DashboardLayout() {
  const { profile, user, signOut } = useAuth(); const go = useNavigate(); const loc = useLocation(); const [unread, setUnread] = useState(0)
  useEffect(() => { if (user) supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).is('read_at', null).then(({ count }) => setUnread(count || 0)) }, [user?.id, loc.pathname])
  const item = ({ isActive }: any) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-royal text-white' : 'text-ink/80 hover:bg-navy/5'}`
  return (
    <div className="min-h-screen bg-mist md:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-navy/10 bg-white p-4 md:flex">
        <Link to="/"><Logo className="mb-6 h-14 w-auto" /></Link>
        <nav className="flex-1 space-y-1">{nav.map(([I, l, to, end]) => <NavLink key={to} to={to} end={end} className={item}><I size={18} />{l}</NavLink>)}
          <Link to="/help" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/80 hover:bg-navy/5"><LifeBuoy size={18} />Help & Support</Link>
          {profile?.role === 'super_admin' && <Link to="/admin" className="flex items-center gap-3 rounded-lg bg-gold/20 px-3 py-2.5 text-sm font-semibold text-navy"><ShieldCheck size={18} />Admin Panel</Link>}</nav>
        <button onClick={async () => { await signOut(); go('/') }} className="btn-ghost justify-start"><LogOut size={18} />Sign out</button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-navy/10 bg-white px-4 py-3">
          <Link to="/" className="md:hidden"><Logo className="h-9 w-auto" /></Link>
          <span className="hidden text-sm text-ink/60 md:block">{profile?.role === 'super_admin' ? 'Super Administrator' : 'Account'}</span>
          <span className="flex items-center gap-3"><Link to="/dashboard/notifications" className="relative" aria-label="Notifications"><Bell size={20} className="text-navy" />{unread > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{unread}</span>}</Link><span className="text-sm font-medium">{profile?.full_name || user?.email}</span></span>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-navy/10 bg-white px-2 py-2 md:hidden">{nav.map(([I, l, to, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${isActive ? 'bg-royal text-white' : 'bg-mist text-navy'}`}><I size={14} />{l}</NavLink>)}{profile?.role === 'super_admin' && <Link to="/admin" className="flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-navy"><ShieldCheck size={14} />Admin</Link>}</nav>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
      <WhatsAppButton />
    </div>)
}
