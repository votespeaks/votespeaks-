import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Check, Facebook, Send, MessageCircle, Twitter, Download } from 'lucide-react'
export default function ShareBox({ url, title, heading = 'Share this poll' }: { url: string; title: string; heading?: string }) {
  const [qr, setQr] = useState(''); const [copied, setCopied] = useState(false)
  useEffect(() => { QRCode.toDataURL(url, { width: 360, margin: 1, color: { dark: '#102A56' } }).then(setQr) }, [url])
  const t = encodeURIComponent(`${title} – vote on VoteSpeaks`); const u = encodeURIComponent(url)
  const items = [
    { n: 'WhatsApp', h: `https://wa.me/?text=${t}%20${u}`, i: <MessageCircle size={16} /> },
    { n: 'Facebook', h: `https://www.facebook.com/sharer/sharer.php?u=${u}`, i: <Facebook size={16} /> },
    { n: 'Telegram', h: `https://t.me/share/url?url=${u}&text=${t}`, i: <Send size={16} /> },
    { n: 'X', h: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, i: <Twitter size={16} /> },
  ]
  const copy = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <div className="card p-5">
      <h3 className="mb-3 text-base font-semibold">{heading}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((s) => <a key={s.n} href={s.h} target="_blank" rel="noreferrer" className="btn-outline !py-2">{s.i}{s.n}</a>)}
        <button onClick={copy} className="btn-outline !py-2">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy Link'}</button>
      </div>
      <p className="mt-2 text-xs text-ink/60">Instagram has no share link: copy the link and paste it into your bio or story.</p>
      <div className="mt-4 flex items-center gap-4">
        {qr && <img src={qr} alt="QR code for this poll" className="h-32 w-32 rounded-lg border border-navy/10" />}
        {qr && <a href={qr} download="votespeaks-poll-qr.png" className="btn-ghost"><Download size={16} />Download QR</a>}
      </div>
    </div>
  )
}
