// Turns pasted or uploaded text into guests. One guest per line: Name, Phone, Group, Party size, Email
export function parseGuests(text, defaultParty = 2) {
  const rows = []
  const errors = []
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return
    const cells = line.split(/\t|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, ''))
    if (i === 0 && /^name$/i.test(cells[0])) return // a header row from a spreadsheet
    const [name, phone, grp, party, email] = cells
    if (!name) { errors.push(`Line ${i + 1}: the name is missing`); return }
    const d = String(phone || '').replace(/\D/g, '')
    if (phone && (d.length < 10 || d.length > 13)) { errors.push(`Line ${i + 1}: the phone number for ${name} looks wrong`); return }
    const p = party ? parseInt(party, 10) : defaultParty
    if (party && !(p >= 1 && p <= 20)) { errors.push(`Line ${i + 1}: the party size for ${name} must be from 1 to 20`); return }
    rows.push({ name: name.slice(0, 80), phone: d || null, grp: grp ? grp.slice(0, 40) : null, party_max: p, email: email ? email.slice(0, 120) : null })
  })
  return { rows, errors }
}

export const statusLabel = (g) =>
  g.status === 'attending' ? 'Coming' : g.status === 'maybe' ? 'Maybe' : g.status === 'declined' ? "Can't come" : g.viewed_at ? 'Opened' : g.sent_at ? 'Sent' : 'Not sent'

export function buildMessage(tpl, g, ev, link) {
  const when = ev.starts_at ? new Date(ev.starts_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long' }) : ''
  return tpl.replaceAll('{name}', g.name.split(' ')[0]).replaceAll('{title}', ev.title).replaceAll('{date}', when).replaceAll('{venue}', ev.venue_name || 'our venue').replaceAll('{link}', link)
}
