export default function Logo({ className = 'h-12', icon = false }: { className?: string; icon?: boolean }) {
  const b = (import.meta.env.BASE_URL || '/')
  return <img src={`${b}brand/${icon ? 'icon-192.png' : 'logo.png'}`} alt="VoteSpeaks – Your Voice. Your Vote. Your Impact." className={className} />
}
