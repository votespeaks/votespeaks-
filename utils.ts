import { supabase } from './supabase'
export const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
export const siteUrl = (path: string) => `${window.location.origin}${base}${path}`
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60)
export const uniqueSlug = (title: string) => `${slugify(title) || 'poll'}-${Math.random().toString(36).slice(2, 6)}`
export const fmtDate = (d?: string | null, tz = 'Africa/Lagos') =>
  d ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: tz }).format(new Date(d)) : '—'
export const money = (n: number | null, currency = 'NGN') =>
  n == null ? 'Custom' : new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : currency === 'GBP' ? 'en-GB' : 'en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
export function deviceKey() {
  let k = localStorage.getItem('vs_device')
  if (!k) { k = crypto.randomUUID() + crypto.randomUUID().slice(0, 8); localStorage.setItem('vs_device', k) }
  return k
}
const ERR: Record<string, string> = {
  poll_not_open: 'This poll is not open for voting right now.', already_voted: 'You have already voted in this poll.',
  login_required: 'Please sign in to vote in this poll.', email_verification_required: 'Please verify your email address before voting.',
  phone_verification_required: 'Please verify your phone number before voting.', invalid_choice_count: 'Please choose the allowed number of options.',
  invalid_option: 'That option is not valid for this poll.', voter_key_required: 'Could not identify your device. Please refresh and try again.',
  election_not_open: 'This election is not open for voting.', forbidden: 'You do not have permission to do that.', plan_limit_reached: 'You have reached your plan’s monthly poll limit. Upgrade your plan to create more polls.', owns_organisation: 'This user owns an organisation that has other members. Resolve that first.', already_requested: 'A deletion request is already pending.', survey_not_open: 'This survey is not open.', missing_required: 'Please answer all required questions.', invalid_answer: 'One of the answers is not valid.', already_responded: 'You have already responded to this survey.', already_member: 'That person is already a member.', already_invited: 'An invitation is already pending for that email.', invalid_email: 'Enter a valid email address.', cannot_remove_owner: 'The owner cannot be removed.', cannot_change_self: 'You cannot change your own role or status.', cannot_delete_active_poll: 'An active poll that already has votes cannot be deleted. Close it first.', cannot_delete_active_election: 'Close the election before deleting it.', invalid_role: 'Invalid role.', invalid_status: 'Invalid status.', not_eligible: 'You are not on the eligible voters list.', invalid_candidate: 'Invalid candidate.',
}
export const friendlyError = (e: any) => ERR[e?.message] || e?.message || 'Something went wrong. Please try again.'
export async function uploadImage(file: File, uid: string, bucket: 'poll-images' | 'avatars' = 'poll-images') {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Only JPG, PNG or WebP images are allowed.')
  if (file.size > 2 * 1024 * 1024) throw new Error('Image must be 2 MB or smaller.')
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${uid}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href)
}
