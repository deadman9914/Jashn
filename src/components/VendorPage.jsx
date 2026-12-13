import { useEffect, useState } from 'react'
import Icon, { Stars } from './Icon.jsx'
import EnquirySheet from './EnquirySheet.jsx'
import ReviewSheet from './ReviewSheet.jsx'
import { useToast } from './Toast.jsx'
import { addFavorite, getVendor, removeFavorite, vendorContact } from '../lib/data'
import { useCategories } from '../lib/hooks'
import { go } from '../lib/nav'
import { fmtDate, inr, priceRange, waLink } from '../lib/format'

export default function VendorPage({ id }) {
  const toast = useToast()
  const cats = useCategories()
  const [v, setV] = useState(null)
  const [contact, setContact] = useState({})
  const [err, setErr] = useState('')
  const [photo, setPhoto] = useState(0)
  const [ask, setAsk] = useState(false)
  const [rate, setRate] = useState(false)

  const load = () => getVendor(id).then((d) => { setV(d); vendorContact(id).then(setContact).catch(() => {}) }).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (err) return <div className="page"><div className="err">{err}</div><button onClick={() => go('discover')}>Back to Discover</button></div>
  if (!v) return <div className="page mu">Loading…</div>
  const cat = cats.find((c) => c.slug === v.category) || { label: v.category, icon: '✨' }

  async function fav() {
    const was = v.is_fav
    setV((p) => ({ ...p, is_fav: !was }))
    try { was ? await removeFavorite(v.id) : await addFavorite(v.id) } catch (e) { toast(e.message, true); setV((p) => ({ ...p, is_fav: was })) }
  }
  async function share() {
    const link = window.location.origin + '/#/vendor/' + v.id
    try { await navigator.clipboard.writeText(link); toast('Link copied') } catch { toast(link) }
  }

  return (
    <div className="page vpage">
      <button className="link back" onClick={() => go('discover')}>← Back</button>
      {v.is_owner && (
        <div className="banner">This is your listing{v.status !== 'published' ? ` (${v.status}, so customers cannot see it yet)` : ''}. <button className="link" onClick={() => go('business')}>Edit it</button></div>
      )}
      <div className="vlayout">
        <div>
          <div className="gallery">
            <div className="gmain" style={v.photos.length ? undefined : { background: 'linear-gradient(135deg,#4c1d95,#be185d)' }}>
              {v.photos.length ? <img src={v.photos[photo]} alt={`${v.name} photo ${photo + 1}`} /> : <span className="vemoji big">{cat.icon}</span>}
            </div>
            {v.photos.length > 1 && <div className="gthumbs">{v.photos.map((p, i) => <button key={p} className={i === photo ? 'on' : ''} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}><img src={p} alt="" /></button>)}</div>}
          </div>

          <section className="card">
            <div className="row between">
              <div><div className="vcat">{cat.icon} {cat.label}</div><h1>{v.name}</h1><div className="mu"><Icon name="pin" size={14} /> {v.area ? v.area + ', ' : ''}{v.city}</div></div>
              <div className="row"><button className={'ico-btn' + (v.is_fav ? ' on' : '')} onClick={fav} aria-label={v.is_fav ? 'Remove from saved' : 'Save vendor'}><Icon name="heart" filled={v.is_fav} /></button><button className="ico-btn" onClick={share} aria-label="Copy link"><Icon name="share" /></button></div>
            </div>
            <div className="row" style={{ marginTop: 8 }}><Stars value={v.rating_avg} count={v.rating_count} size={16} />{v.featured && <span className="tag gold static">Featured</span>}</div>
            {v.description && <p className="desc">{v.description}</p>}
            {v.tags.length > 0 && <div className="row">{v.tags.map((t) => <span className="chip-s" key={t}>{t}</span>)}</div>}
          </section>

          {v.packages.length > 0 && (
            <section className="card"><h2>Packages</h2>
              <div className="pkgs">{v.packages.map((p, i) => <div className="pkg" key={i}><b>{p.name}</b><span className="pprice">{inr(p.price)}</span>{p.details && <p className="mu">{p.details}</p>}</div>)}</div>
            </section>
          )}

          <section className="card"><h2>Reviews</h2>
            {!v.reviews.length && <p className="mu">No reviews yet.</p>}
            {v.reviews.map((r) => (
              <div className="review" key={r.id}><div className="row between"><b>{r.name}</b><span className="mu small">{fmtDate(r.created_at)}</span></div><Stars value={r.rating} count={1} />{r.comment && <p>{r.comment}</p>}</div>
            ))}
            {v.review_enquiry && <button className="grad" onClick={() => setRate(true)}>Write a review</button>}
          </section>
        </div>

        <aside className="vside card">
          <div className="vprice big">{priceRange(v.price_from, v.price_to)}</div>
          {!v.is_owner && <button className="grad big" onClick={() => setAsk(true)}>Request a quote</button>}
          {contact.phone || contact.email ? (
            <div className="contact">
              <b>Contact</b>
              {contact.phone && <div><a href={'tel:' + contact.phone}>{contact.phone}</a> · <a href={waLink(contact.phone, `Hi ${v.name}, I found you on Jashn.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>}
              {contact.email && <div><a href={'mailto:' + contact.email}>{contact.email}</a></div>}
            </div>
          ) : <p className="mu small">Phone and email are shared once you send an enquiry.</p>}
          {v.instagram && <div className="small">Instagram: {v.instagram}</div>}
          {v.website && /^https?:\/\//i.test(v.website) && <div className="small"><a href={v.website} target="_blank" rel="noopener noreferrer">Website</a></div>}
        </aside>
      </div>
      {ask && <EnquirySheet vendor={v} onClose={() => setAsk(false)} />}
      {rate && <ReviewSheet enquiryId={v.review_enquiry} vendorName={v.name} onClose={() => setRate(false)} onDone={() => { setRate(false); toast('Thanks for your review'); load() }} />}
    </div>
  )
}
