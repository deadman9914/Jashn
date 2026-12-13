import { useCallback, useEffect, useState } from 'react'
import { Confirm } from './Sheet.jsx'
import { useToast } from './Toast.jsx'
import Studio from './Studio.jsx'
import Guests from './Guests.jsx'
import Send from './Send.jsx'
import Report from './Report.jsx'
import { deleteEvent, eventEnquiries, fetchEvent, saveEvent, setEventStatus } from '../lib/data'
import { EVENT_TYPES } from '../lib/templates'
import { go } from '../lib/nav'
import { inr, toIso, toLocalInput } from '../lib/format'

const TABS = [['details', 'Details'], ['design', 'Design'], ['guests', 'Guests'], ['send', 'Send'], ['replies', 'RSVPs'], ['vendors', 'Vendors']]
const STATUS = { draft: 'Draft', published: 'Invites live', closed: 'RSVPs closed' }

export default function EventPage({ id, tab, user }) {
  const toast = useToast()
  const [ev, setEv] = useState(null)
  const [err, setErr] = useState('')
  const load = useCallback(() => fetchEvent(id).then(setEv).catch((e) => setErr(e.message)), [id])
  useEffect(() => { load() }, [load])
  if (err) return <div className="page"><div className="err">{err}</div><button onClick={() => go('events')}>Back to events</button></div>
  if (!ev) return <div className="page mu">Loading…</div>
  const current = TABS.some(([k]) => k === tab) ? tab : 'details'

  async function setStatus(s) {
    if (s === 'published' && (!ev.title || !ev.starts_at)) return toast('Add a date and time on the Details tab first.', true)
    try { await setEventStatus(id, s); await load(); toast(s === 'published' ? 'Your invitations are live' : s === 'closed' ? 'RSVPs closed' : 'Moved back to draft') } catch (e) { toast(e.message, true) }
  }

  return (
    <div className="page evpage">
      <button className="link back" onClick={() => go('events')}>← My events</button>
      <div className="row between evhead">
        <div><h1>{ev.title}</h1><span className={'status s-' + (ev.status === 'published' ? 'booked' : ev.status === 'closed' ? 'closed' : 'new')}>{STATUS[ev.status]}</span></div>
        <div className="row">
          {ev.status === 'draft' && <button className="grad" onClick={() => setStatus('published')}>Publish invitations</button>}
          {ev.status === 'published' && <button onClick={() => setStatus('closed')}>Close RSVPs</button>}
          {ev.status !== 'draft' && <button onClick={() => setStatus(ev.status === 'closed' ? 'published' : 'draft')}>{ev.status === 'closed' ? 'Reopen RSVPs' : 'Back to draft'}</button>}
        </div>
      </div>
      <div className="etabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={current === k} className={current === k ? 'on' : ''} onClick={() => go(`event/${id}/${k}`)}>{l}</button>)}</div>
      {current === 'details' && <Details ev={ev} reload={load} />}
      {current === 'design' && <Studio ev={ev} reload={load} user={user} />}
      {current === 'guests' && <Guests ev={ev} />}
      {current === 'send' && <Send ev={ev} reload={load} onPublish={() => setStatus('published')} />}
      {current === 'replies' && <Report ev={ev} />}
      {current === 'vendors' && <EventVendors ev={ev} />}
    </div>
  )
}

function Details({ ev, reload }) {
  const toast = useToast()
  const [f, setF] = useState({ ...ev, start: toLocalInput(ev.starts_at), rsvp_deadline: ev.rsvp_deadline || '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [del, setDel] = useState(false)
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  async function save() {
    if (f.title.trim().length < 2) return setErr('Give your event a name.')
    if (f.map_url && !/^https?:\/\//i.test(f.map_url)) return setErr('The map link must start with http:// or https://')
    setBusy(true); setErr('')
    try { await saveEvent({ ...f, starts_at: toIso(f.start), rsvp_deadline: f.rsvp_deadline || null }); await reload(); toast('Saved') } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  return (
    <div className="card">
      <div className="f2">
        <label>Event name<input value={f.title} onChange={set('title')} maxLength={120} /></label>
        <label>Type<select value={f.event_type} onChange={set('event_type')}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Date and time (India time)<input type="datetime-local" value={f.start} onChange={set('start')} /></label>
        <label>RSVP by (optional)<input type="date" value={f.rsvp_deadline} onChange={set('rsvp_deadline')} /></label>
        <label>Venue name<input value={f.venue_name || ''} onChange={set('venue_name')} maxLength={120} /></label>
        <label>Venue address<input value={f.venue_address || ''} onChange={set('venue_address')} maxLength={250} /></label>
        <label>Google Maps link (optional)<input value={f.map_url || ''} onChange={set('map_url')} placeholder="https://maps.google.com/..." /></label>
        <label>Hosts (shown on the invite)<input value={f.hosts || ''} onChange={set('hosts')} placeholder="For example: The Sharma family" maxLength={120} /></label>
        <label>Most people one invitation can bring<select value={f.max_party} onChange={set('max_party')}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      </div>
      <label className="chk"><input type="checkbox" checked={f.ask_meal} onChange={(e) => setF({ ...f, ask_meal: e.target.checked })} /> Ask guests for a meal preference</label>
      <label className="chk"><input type="checkbox" checked={f.ask_note} onChange={(e) => setF({ ...f, ask_note: e.target.checked })} /> Let guests leave a note</label>
      {err && <div className="err">{err}</div>}
      <div className="row"><button className="grad" disabled={busy} onClick={save}>Save details</button><button className="bad-o" onClick={() => setDel(true)}>Delete event</button></div>
      {del && <Confirm title="Delete this event?" message="The invitation, the guest list and all RSVPs are removed for good." okLabel="Delete" danger onClose={() => setDel(false)} onOk={async () => { try { await deleteEvent(ev.id); toast('Event deleted'); go('events') } catch (e) { toast(e.message, true) } }} />}
    </div>
  )
}

function EventVendors({ ev }) {
  const [rows, setRows] = useState(null)
  useEffect(() => { eventEnquiries(ev.id).then(setRows).catch(() => setRows([])) }, [ev.id])
  const booked = (rows || []).filter((r) => r.status === 'booked')
  const total = booked.reduce((a, r) => a + (r.quote || 0), 0)
  return (
    <div className="card">
      <div className="row between"><h2>Vendors for this event</h2><button className="grad" onClick={() => go('discover')}>Find vendors</button></div>
      <p className="mu small">Enquiries you send with this event selected appear here.</p>
      {rows && !rows.length && <p className="mu">No enquiries yet.</p>}
      {(rows || []).map((r) => <button key={r.id} className="enq" onClick={() => go('enquiry/' + r.id)}><div className="row between"><b>{r.vendors.name}</b><span className={'status s-' + r.status}>{r.status}</span></div><div className="mu small">{r.quote != null ? 'Quote ' + inr(r.quote) : 'No quote yet'}</div></button>)}
      {booked.length > 0 && <div className="quote">Booked so far: <b>{inr(total)}</b> across {booked.length} vendor{booked.length > 1 ? 's' : ''}</div>}
    </div>
  )
}
