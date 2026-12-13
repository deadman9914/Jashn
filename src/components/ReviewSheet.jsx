import { useState } from 'react'
import Sheet from './Sheet.jsx'
import { StarPicker } from './Icon.jsx'
import { submitReview } from '../lib/data'

export default function ReviewSheet({ enquiryId, vendorName, onDone, onClose }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function send() {
    if (!rating) return setErr('Tap a star to rate.')
    setBusy(true); setErr('')
    try { await submitReview(enquiryId, rating, comment.trim()); onDone() } catch (e) { setErr(e.message); setBusy(false) }
  }
  return (
    <Sheet title={`Review ${vendorName}`} onClose={onClose}>
      <p className="mu">Share how it went. Reviews are shown with your first name.</p>
      <StarPicker value={rating} onChange={setRating} />
      <label>Your review (optional)<textarea rows="4" maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      {err && <div className="err">{err}</div>}
      <div className="btns"><button onClick={onClose}>Cancel</button><button className="grad" disabled={busy} onClick={send}>Post review</button></div>
    </Sheet>
  )
}
