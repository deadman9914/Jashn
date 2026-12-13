import { useCallback, useEffect, useRef, useState } from 'react'
import ReviewSheet from './ReviewSheet.jsx'
import { useToast } from './Toast.jsx'
import { enquiryThread, replyEnquiry, setEnquiryStatus } from '../lib/data'
import { go } from '../lib/nav'
import { ago, fmtDate, fmtDateTime, inr } from '../lib/format'

const LABEL = { new: 'New', replied: 'Replied', booked: 'Booked', declined: 'Declined', closed: 'Closed' }
const Status = ({ s }) => <span className={'status s-' + s}>{LABEL[s]}</span>

export default function Enquiries({ openId, enq, reload }) {
  if (openId) return <Thread id={openId} reload={reload} />
  return <List enq={enq} />
}

function List({ enq }) {
  const hasVendor = enq.some((e) => e.as_vendor)
  const [tab, setTab] = useState(null)
  const shown = tab || (hasVendor ? 'received' : 'sent')
  const rows = enq.filter((e) => (shown === 'received' ? e.as_vendor : !e.as_vendor))
  return (
    <div className="page">
      <h1>Enquiries</h1>
      {hasVendor && (
        <div className="seg2">
          <button className={shown === 'received' ? 'on' : ''} onClick={() => setTab('received')}>Received (for my business)</button>
          <button className={shown === 'sent' ? 'on' : ''} onClick={() => setTab('sent')}>Sent by me</button>
        </div>
      )}
      {!rows.length && <div className="empty card"><b>{shown === 'received' ? 'No enquiries yet' : 'You have not asked any vendor yet'}</b><p className="mu">{shown === 'received' ? 'Make sure your listing is published.' : 'Open a vendor and tap Request a quote.'}</p></div>}
      <div className="list">
        {rows.map((e) => (
          <button key={e.id} className={'enq' + (e.as_vendor && e.status === 'new' ? ' unread' : '')} onClick={() => go('enquiry/' + e.id)}>
            <div className="row between"><b>{e.other_name}</b><Status s={e.status} /></div>
            <div className="mu small">{e.event_title ? `For ${e.event_title}` : 'Enquiry'}{e.event_date ? ` · ${fmtDate(e.event_date)}` : ''}{e.guests ? ` · ${e.guests} guests` : ''}</div>
            <div className="snip">{e.last_mine ? 'You: ' : ''}{e.last_body}</div>
            <div className="mu small">{ago(e.last_message_at)}{e.quote != null ? ` · Quote ${inr(e.quote)}` : ''}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

function Thread({ id, reload }) {
  const toast = useToast()
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  const [text, setText] = useState('')
  const [quote, setQuote] = useState('')
  const [busy, setBusy] = useState(false)
  const [rate, setRate] = useState(false)
  const end = useRef(null)

  const load = useCallback(() => enquiryThread(id).then((x) => { setD(x); setErr('') }).catch((e) => setErr(e.message)), [id])
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t) }, [load])
  useEffect(() => { if (end.current) end.current.scrollIntoView({ block: 'end' }) }, [d && d.messages.length])

  if (err && !d) return <div className="page"><div className="err">{err}</div><button onClick={() => go('enquiries')}>Back</button></div>
  if (!d) return <div className="page mu">Loading…</div>
  const q = d.enquiry

  async function act(fn, done) {
    setBusy(true)
    try { await fn(); await load(); reload(); if (done) toast(done) } catch (e) { toast(e.message, true) } finally { setBusy(false) }
  }
  const send = () => text.trim() && act(async () => { await replyEnquiry(id, text.trim()); setText('') })
  const status = (s) => act(() => setEnquiryStatus(id, s, s === 'booked' && quote !== '' ? Number(quote) : null), s === 'booked' ? 'Marked as booked' : 'Updated')

  return (
    <div className="page thread">
      <button className="link back" onClick={() => go('enquiries')}>← All enquiries</button>
      <div className="card">
        <div className="row between"><div><h1>{q.as_vendor ? q.customer_name : q.vendor_name}</h1><div className="mu small">{q.event_date ? fmtDate(q.event_date) + ' · ' : ''}{q.guests ? q.guests + ' guests · ' : ''}{q.budget != null ? 'Budget ' + inr(q.budget) : ''}</div></div><Status s={q.status} /></div>
        {q.quote != null && <div className="quote">Quote: <b>{inr(q.quote)}</b></div>}
        {!q.as_vendor && <button className="link" onClick={() => go('vendor/' + q.vendor_id)}>View vendor page</button>}
        {q.as_vendor && q.status !== 'closed' && q.status !== 'declined' && (
          <div className="row actions">
            <input type="number" min="0" placeholder="Quote ₹ (optional)" aria-label="Quote" value={quote} onChange={(e) => setQuote(e.target.value)} />
            {q.status !== 'booked' && <button className="grad" disabled={busy} onClick={() => status('booked')}>Mark as booked</button>}
            <button disabled={busy} onClick={() => status('declined')}>Decline</button>
            <button disabled={busy} onClick={() => status('closed')}>Close</button>
          </div>
        )}
        {!q.as_vendor && q.status === 'booked' && !q.reviewed && <button className="grad" onClick={() => setRate(true)}>Review {q.vendor_name}</button>}
        {!q.as_vendor && q.status !== 'closed' && q.status !== 'booked' && <button className="link" disabled={busy} onClick={() => status('closed')}>Close this enquiry</button>}
      </div>

      <div className="msgs" aria-live="polite">
        {d.messages.map((m) => <div key={m.id} className={'msg ' + (m.mine ? 'me' : 'them')}><p>{m.body}</p><small>{fmtDateTime(m.created_at)}</small></div>)}
        <div ref={end} />
      </div>
      <div className="composer">
        <textarea rows="2" placeholder="Write a message" aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
        <button className="grad" disabled={busy || !text.trim()} onClick={send}>Send</button>
      </div>
      {rate && <ReviewSheet enquiryId={id} vendorName={q.vendor_name} onClose={() => setRate(false)} onDone={() => { setRate(false); toast('Thanks for your review'); load(); reload() }} />}
    </div>
  )
}
