// Dates and money are shown in India time and Indian number style, whatever the device's own settings are.
const TZ = 'Asia/Kolkata'
const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export const inr = (n) => '₹' + whole.format(Number(n) || 0)
export function priceRange(from, to) {
  if (from == null && to == null) return 'Price on request'
  if (from != null && to != null && from !== to) return `${inr(from)} to ${inr(to)}`
  return `From ${inr(from ?? to)}`
}
export const digits = (s) => String(s || '').replace(/\D/g, '')

const fmt = (t, o) => new Date(t).toLocaleString('en-IN', { timeZone: TZ, ...o })
export const fmtDate = (t) => fmt(t, { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtLongDate = (t) => fmt(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const fmtTime = (t) => fmt(t, { hour: 'numeric', minute: '2-digit', hour12: true })
export const fmtDateTime = (t) => fmt(t, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
export const fmtShort = (t) => fmt(t, { day: 'numeric', month: 'short' })
export function ago(t) {
  const s = (Date.now() - new Date(t).getTime()) / 1000
  if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min ago'
  if (s < 86400) return Math.round(s / 3600) + ' h ago'
  return Math.round(s / 86400) + ' days ago'
}
export const initials = (n) => (n || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase()

// <input type="datetime-local"> values are treated as India time
export const toIso = (local) => (local ? new Date(local + ':00+05:30').toISOString() : null)
export function toLocalInput(iso) {
  if (!iso) return ''
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso))
  const g = (t) => p.find((x) => x.type === t).value
  return `${g('year')}-${g('month')}-${g('day')}T${g('hour')}:${g('minute')}`
}
export const todayIST = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())

// Links
export const waLink = (phone, text) => {
  const d = digits(phone)
  const num = d.length === 10 ? '91' + d : d
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`
}
// The address works on its own: it is just the home page with the code after it, so it needs no Netlify rule or function.
export const inviteUrl = (token) => `${window.location.origin}/?i=${token}`
export function calendarUrl(ev) {
  if (!ev.starts_at) return null
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const start = new Date(ev.starts_at)
  const end = new Date(start.getTime() + 3 * 3600e3)
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev.title) +
    '&dates=' + f(start) + '/' + f(end) + '&location=' + encodeURIComponent([ev.venue_name, ev.venue_address].filter(Boolean).join(', '))
}

// A "add to Google Calendar" link for any title, start time and place
export function calendarLink(title, startsAt, place) {
  if (!startsAt) return null
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const start = new Date(startsAt)
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + f(start) + '/' + f(new Date(start.getTime() + 3 * 3600e3)) + '&location=' + encodeURIComponent(place || '')
}
