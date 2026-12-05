// @path src/pages/admin/AdminLayout.tsx
import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, ListChecks, CreditCard, Settings as Cog, ArrowLeft } from 'lucide-react'
import Logo from '../../components/Logo'
const nav = [[LayoutDashboard, 'Overview', '/admin', true], [Users, 'Users', '/admin/users'], [Building2, 'Organisations', '/admin/orgs'], [ListChecks, 'Polls & Elections', '/admin/polls'], [CreditCard, 'Billing', '/admin/billing'], [Cog, 'System', '/admin/system']] as any[]
export default function AdminLayout() {
  const cls = ({ isActive }: any) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-gold text-navy' : 'text-white/85 hover:bg-white/10'}`
  return (
    <div className="min-h-screen bg-mist md:flex">
      <aside className="hidden w-60 shrink-0 flex-col bg-navy p-4 md:flex">
        <div className="mb-6 rounded-xl bg-white p-2"><Logo className="h-12 w-auto" /></div>
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gold">Super Admin</p>
        <nav className="flex-1 space-y-1">{nav.map(([I, l, to, end]) => <NavLink key={to} to={to} end={end} className={cls}><I size={18} />{l}</NavLink>)}</nav>
        <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white"><ArrowLeft size={16} />My dashboard</Link>
      </aside>
      <div className="min-w-0 flex-1">
        <nav className="flex gap-1 overflow-x-auto bg-navy px-2 py-2 md:hidden">{nav.map(([I, l, to, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }: any) => `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${isActive ? 'bg-gold text-navy' : 'bg-white/10 text-white'}`}><I size={14} />{l}</NavLink>)}<Link to="/dashboard" className="flex shrink-0 items-center rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">Exit</Link></nav>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>)
}
