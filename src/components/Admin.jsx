import { useEffect, useState } from 'react'
import { useToast } from './Toast.jsx'
import { adminDeleteReview, adminReviews, adminSetVendor, adminVendors } from '../lib/data'
import { fmtDate } from '../lib/format'

export default function Admin() {
  const toast = useToast()
  const [tab, setTab] = useState('vendors')
  const [vendors, setVendors] = useState([])
  const [reviews, setReviews] = useState([])
  const load = () => Promise.all([adminVendors(), adminReviews()]).then(([v, r]) => { setVendors(v); setReviews(r) }).catch((e) => toast(e.message, true))
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  async function setV(v, status, featured) { try { await adminSetVendor(v.id, status, featured); toast('Updated'); load() } catch (e) { toast(e.message, true) } }
  return (
    <div className="page">
      <h1>Admin</h1>
      <div className="seg2"><button className={tab === 'vendors' ? 'on' : ''} onClick={() => setTab('vendors')}>Vendors ({vendors.length})</button><button className={tab === 'reviews' ? 'on' : ''} onClick={() => setTab('reviews')}>Reviews ({reviews.length})</button></div>
      {tab === 'vendors' && (
        <div className="card scroll"><table className="data"><thead><tr><th>Vendor</th><th>Owner</th><th>Category</th><th>Rating</th><th>Status</th><th>Featured</th></tr></thead>
          <tbody>{vendors.map((v) => (
            <tr key={v.id}><td>{v.name}<div className="mu small">{v.city}</div></td><td>{v.owner}</td><td>{v.category}</td><td>{v.rating_count ? `${v.rating_avg} (${v.rating_count})` : '-'}</td>
              <td><select aria-label={`Status of ${v.name}`} value={v.status} onChange={(e) => setV(v, e.target.value, v.featured)}><option value="draft">Draft</option><option value="published">Published</option><option value="hidden">Hidden</option></select></td>
              <td><label className="switch"><input type="checkbox" checked={v.featured} aria-label={`${v.name} featured`} onChange={(e) => setV(v, v.status, e.target.checked)} /><i /></label></td></tr>
          ))}</tbody></table></div>
      )}
      {tab === 'reviews' && (
        <div className="card">{!reviews.length && <p className="mu">No reviews.</p>}
          {reviews.map((r) => <div className="review" key={r.id}><div className="row between"><b>{r.vendor}</b><span className="mu small">{r.rating}/5 · {fmtDate(r.created_at)}</span></div><p>{r.comment || '(no comment)'}</p>
            <button className="bad-o" onClick={async () => { try { await adminDeleteReview(r.id); toast('Review deleted'); load() } catch (e) { toast(e.message, true) } }}>Delete review</button></div>)}</div>
      )}
    </div>
  )
}
