import { useEffect, useState } from 'react'
import Sheet from './Sheet.jsx'
import { useToast } from './Toast.jsx'
import { fetchEvents, sendEnquiry } from '../lib/data'
import { go } from '../lib/nav'
import { toLocalInput } from '../lib/format'

// Ask a vendor for a quote. Choosing one of your events fills in the date and guest count.
export default function EnquirySheet({ vendor, onClose }) {
  const toast = useToast()
  const [events, setEvents] = useState([])
  const [f, setF] = useState({ event: '', date: '', guests: '', budget: '', message: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { fetchEvents().then(setEvents).catch(() => {}) }, [])
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  function pickEvent(e) {
    const ev = events.find((x) => String(x.id) === e.target.value)
    setF((p) => ({ ...p, event: e.target.value, date: ev && ev.starts_at ? toLocalInput(ev.starts_at).slice(0, 10) : p.date, guests: ev && ev.guests.length ? String(ev.guests.length * 2) : p.guests }))
  }
  async function send() {
    if (f.message.trim().length < 5) return setErr('Tell the vendor a little about your event.')
    setBusy(true); setErr('')
    try {
      const id = await sendEnquiry({ vendor: vendor.id, event: f.event ? Number(f.event) : null, date: f.date, guests: f.guests, budget: f.budget, message: f.message.trim() })
      toast('Enquiry sent')
      onClose()
      go('enquiry/' + id)
    } catch (e) { setErr(e.message); setBusy(false) }
  }
  return (
    <Sheet title={`Ask ${vendor.name} for a quote`} onClose={onClose}>
      {events.length > 0 && <label>For which event?<select value={f.event} onChange={pickEvent}><option value="">Not linked to an event</option>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label>}
      <div className="f2">
        <label>Event date<input type="date" value={f.date} onChange={set('date')} /></label>
        <label>Guests (approx.)<input type="number" min="1" value={f.guests} onChange={set('guests')} /></label>
        <label>Budget (₹)<input type="number" min="0" value={f.budget} onChange={set('budget')} /></label>
      </div>
      <label>Message<textarea rows="4" value={f.message} onChange={set('message')} placeholder="Tell them about your event and what you need" maxLength={2000} /></label>
      {err && <div className="err">{err}</div>}
      <div className="btns"><button onClick={onClose}>Cancel</button><button className="grad" disabled={busy} onClick={send}>Send enquiry</button></div>
    </Sheet>
  )
}
