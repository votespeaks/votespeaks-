import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Download, ExternalLink, Trash2, Printer } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { supabase } from '../../lib/supabase'
import { downloadCsv, fmtDate, siteUrl, friendlyError } from '../../lib/utils'
import ShareBox from '../../components/ShareBox'
import { Spinner } from '../../components/Guards'
import { usePageMeta } from '../../hooks/usePageMeta'
const COLORS = ['#1769D2', '#D4AF37', '#102A56', '#5B9BE8', '#b8962c', '#7C8FB5', '#2E8B57', '#C0504D']
export default function PollManage() {
  const { id } = useParams(); const nav = useNavigate(); const [poll, setPoll] = useState<any>(null); const [rows, setRows] = useState<any[]>([]); const [trend, setTrend] = useState<any[]>([]); const [participants, setParticipants] = useState(0)
  usePageMeta(poll?.title ? `Results: ${poll.title}` : 'Poll results')
  const load = async () => {
    const { data: p } = await supabase.from('polls').select('*').eq('id', id).maybeSingle(); setPoll(p); if (!p) return
    const { data: r } = await supabase.rpc('poll_results', { p_poll_id: id }); setRows((r || []).map((x: any) => ({ ...x, votes: Number(x.votes) })))
    const { count } = await supabase.from('voters').select('id', { count: 'exact', head: true }).eq('poll_id', id); setParticipants(count || 0)
    const { data: v } = await supabase.from('votes').select('created_at').eq('poll_id', id).order('created_at').limit(10000)
    const byDay: Record<string, number> = {}; (v || []).forEach((x) => { const d = x.created_at.slice(0, 10); byDay[d] = (byDay[d] || 0) + 1 })
    setTrend(Object.entries(byDay).map(([date, votes]) => ({ date, votes })))
  }
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t) }, [id])
  if (poll === null) return <Spinner />
  if (!poll?.id) return <p>Poll not found.</p>
  const total = rows.reduce((s, r) => s + r.votes, 0)
  const del = async () => { if (!confirm(poll.status === 'draft' ? 'Delete this draft poll?' : 'Permanently delete this poll and all its votes? This cannot be undone.')) return; const { error } = await supabase.rpc('delete_my_poll', { p_poll: id }); if (error) alert(friendlyError(error)); else nav('/dashboard/polls') }
  const exportCsv = () => downloadCsv(`${poll.slug}-results.csv`, [['Option', 'Votes', 'Percent'], ...rows.map((r) => [r.title, r.votes, total ? ((r.votes / total) * 100).toFixed(1) + '%' : '0%']), [], ['Total votes', total], ['Participants', participants]])
  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold">{poll.title}</h1><p className="text-xs text-ink/60">Status: {poll.status} · opens {fmtDate(poll.starts_at || poll.created_at, poll.timezone)} · closes {fmtDate(poll.ends_at, poll.timezone)} ({poll.timezone})</p></div>
      <div className="flex gap-2"><Link to={`/poll/${poll.slug}`} className="btn-outline"><ExternalLink size={16} />Open public page</Link><button onClick={() => window.print()} className="btn-outline"><Printer size={16} />PDF</button><button onClick={exportCsv} className="btn-outline"><Download size={16} />Excel / CSV</button><button onClick={del} className="btn-outline text-red-600"><Trash2 size={16} />Delete</button></div></div>
    {poll.status === 'draft' && <p className="rounded-lg bg-gold/15 p-3 text-sm">This poll is a draft and is not visible to voters yet.</p>}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3"><div className="card p-4"><div className="text-2xl font-bold text-navy">{total}</div><div className="text-xs text-ink/60">Total votes</div></div><div className="card p-4"><div className="text-2xl font-bold text-navy">{participants}</div><div className="text-xs text-ink/60">Participants</div></div></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card p-4"><h2 className="mb-2 text-base">Votes per option</h2><div className="h-64"><ResponsiveContainer><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="title" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="votes" fill="#1769D2" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
      <div className="card p-4"><h2 className="mb-2 text-base">Share of votes</h2><div className="h-64"><ResponsiveContainer><PieChart><Pie data={rows} dataKey="votes" nameKey="title" innerRadius={55} outerRadius={90}>{rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div></div>
      <div className="card p-4 lg:col-span-2"><h2 className="mb-2 text-base">Voting activity over time</h2>{trend.length === 0 ? <p className="text-sm text-ink/60">No votes yet.</p> : <div className="h-56"><ResponsiveContainer><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="votes" stroke="#D4AF37" strokeWidth={3} /></LineChart></ResponsiveContainer></div>}</div>
    </div>
    <div className="card overflow-x-auto p-4"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-ink/60"><th className="pb-2">Option</th><th>Votes</th><th>%</th></tr></thead><tbody>{rows.map((r) => <tr key={r.option_id} className="border-t border-navy/10"><td className="py-2">{r.title}</td><td>{r.votes}</td><td>{total ? ((r.votes / total) * 100).toFixed(1) : 0}%</td></tr>)}</tbody></table></div>
    {poll.status !== 'draft' && <ShareBox url={siteUrl(`/poll/${poll.slug}`)} title={poll.title} />}
  </div>
}
