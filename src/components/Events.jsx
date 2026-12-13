import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { useToast } from './Toast.jsx'
import { fetchEvents, saveDesign, saveEvent } from '../lib/data'
import { EVENT_TYPES, defaultDesign, suggestDesign } from '../lib/templates'
import { go } from '../lib/nav'
import { fmtDate, fmtTime, toIso } from '../lib/format'

const STATUS = { draft: 'Draft', published: 'Invites live', closed: 'RSVPs closed' }

export default function Events() {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [adding, setAdding] = useState(false)
  useEffect(() => { fetchEvents().then(setRows).catch((e) => toast(e.message, true)) }, [toast])
  return (
    <div className="page">
      <div className="row between"><h1>My events</h1><button className="grad" onClick={() => setAdding(true)}>+ New event</button></div>
      {rows && !rows.length && <div className="empty card"><b>Plan your first event</b><p className="mu">Create an event, design a beautiful invitation, add your guests and share it on WhatsApp. Replies come back to you as a live report.</p><button className="grad" onClick={() => setAdding(true)}>Create an event</button></div>}
      <div className="vgrid">
        {(rows || []).map((e) => {
          const replied = e.guests.filter((g) => g.status !== 'pending').length
          const people = e.guests.filter((g) => g.status === 'attending').reduce((a, g) => a + g.adults + g.kids, 0)
          return (
            <article className="card evcard" key={e.id} onClick={() => go('event/' + e.id)} tabIndex={0} onKeyDown={(k) => k.key === 'Enter' && go('event/' + e.id)}>
              <div className="row between"><span className="vcat">{e.event_type}</span><span className={'status s-' + (e.status === 'published' ? 'booked' : e.status === 'closed' ? 'closed' : 'new')}>{STATUS[e.status]}</span></div>
              <b className="vname">{e.title}</b>
              <div className="mu small">{e.starts_at ? `${fmtDate(e.starts_at)}, ${fmtTime(e.starts_at)}` : 'Date not set'}{e.venue_name ? ` · ${e.venue_name}` : ''}</div>
              <div className="evstats"><span><b>{e.guests.length}</b> invited</span><span><b>{replied}</b> replied</span><span><b>{people}</b> coming</span></div>
            </article>
          )
        })}
      </div>
      {adding && <NewEvent onClose={() => setAdding(false)} />}
    </div>
  )
}

function NewEvent({ onClose }) {
  const toast = useToast()
  const [f, setF] = useState({ title: '', event_type: 'Wedding', start: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function create() {
    if (f.title.trim().length < 2) return setErr('Give your event a name.')
    setBusy(true); setErr('')
    try {
      const id = await saveEvent({ title: f.title, event_type: f.event_type, starts_at: toIso(f.start), max_party: 4, ask_meal: true, ask_note: true })
      const sd = suggestDesign(f.event_type)
      await saveDesign(id, { ...defaultDesign(sd.template), palette: sd.palette || null })
      toast('Event created')
      go('event/' + id + '/design')
    } catch (e) { setErr(e.message); setBusy(false) }
  }
  return (
    <Sheet title="New event" onClose={onClose}>
      <label>Event name<input autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="For example: Priya and Arjun's wedding" maxLength={120} /></label>
      <label>Type<select value={f.event_type} onChange={(e) => setF({ ...f, event_type: e.target.value })}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label>Date and time (India time)<input type="datetime-local" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label>
      {err && <div className="err">{err}</div>}
      <div className="btns"><button onClick={onClose}>Cancel</button><button className="grad" disabled={busy} onClick={create}>Create and design invite</button></div>
    </Sheet>
  )
}
