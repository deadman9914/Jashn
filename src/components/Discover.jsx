import { useEffect, useState } from 'react'
import VendorCard from './VendorCard.jsx'
import { useToast } from './Toast.jsx'
import { addFavorite, removeFavorite, searchVendors, vendorCities } from '../lib/data'
import { useCategories } from '../lib/hooks'
import { go } from '../lib/nav'

const PAGE = 24
export default function Discover() {
  const toast = useToast()
  const cats = useCategories()
  const [f, setF] = useState({ q: '', category: '', city: '', min: '', max: '', sort: 'featured' })
  const [rows, setRows] = useState(null)
  const [more, setMore] = useState(false)
  const [cities, setCities] = useState([])
  const [err, setErr] = useState('')
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  useEffect(() => { vendorCities().then(setCities).catch(() => {}) }, [])
  useEffect(() => {
    let live = true
    const t = setTimeout(() => {
      searchVendors({ ...f, min: f.min ? Number(f.min) : null, max: f.max ? Number(f.max) : null, limit: PAGE })
        .then((r) => { if (live) { setRows(r); setMore(r.length === PAGE); setErr('') } })
        .catch((e) => live && setErr(e.message))
    }, 250)
    return () => { live = false; clearTimeout(t) }
  }, [f])

  async function loadMore() {
    try {
      const r = await searchVendors({ ...f, min: f.min ? Number(f.min) : null, max: f.max ? Number(f.max) : null, limit: PAGE, offset: rows.length })
      setRows((p) => [...p, ...r]); setMore(r.length === PAGE)
    } catch (e) { toast(e.message, true) }
  }
  async function fav(v) {
    setRows((p) => p.map((x) => (x.id === v.id ? { ...x, is_fav: !x.is_fav } : x)))
    try { v.is_fav ? await removeFavorite(v.id) : await addFavorite(v.id) } catch (e) { toast(e.message, true); setRows((p) => p.map((x) => (x.id === v.id ? { ...x, is_fav: v.is_fav } : x))) }
  }

  return (
    <div className="page">
      <section className="hero card">
        <div>
          <h1>Everything for your celebration</h1>
          <p className="mu">Find venues, photographers and planners. Then design an invitation and track every RSVP.</p>
        </div>
        <button className="grad" onClick={() => go('events')}>Design an invitation</button>
      </section>

      <div className="chips" role="tablist" aria-label="Categories">
        <button className={!f.category ? 'on' : ''} onClick={() => set('category', '')}>All</button>
        {cats.map((c) => <button key={c.slug} className={f.category === c.slug ? 'on' : ''} onClick={() => set('category', c.slug)}>{c.icon} {c.label}</button>)}
      </div>

      <div className="filters">
        <input className="grow" placeholder="Search by name or style" aria-label="Search vendors" value={f.q} onChange={(e) => set('q', e.target.value)} />
        <select aria-label="City" value={f.city} onChange={(e) => set('city', e.target.value)}><option value="">All cities</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="number" min="0" placeholder="Min budget ₹" aria-label="Minimum budget" value={f.min} onChange={(e) => set('min', e.target.value)} />
        <input type="number" min="0" placeholder="Max budget ₹" aria-label="Maximum budget" value={f.max} onChange={(e) => set('max', e.target.value)} />
        <select aria-label="Sort" value={f.sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="featured">Recommended</option><option value="rating">Top rated</option><option value="new">Newest</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option>
        </select>
      </div>

      {err && <div className="err">{err}</div>}
      {rows === null && !err && <div className="mu">Loading…</div>}
      {rows && !rows.length && <div className="empty card"><b>No vendors match yet</b><p className="mu">Try clearing a filter. Vendors can list their business under the Business tab.</p></div>}
      <div className="vgrid">{(rows || []).map((v) => <VendorCard key={v.id} v={v} cats={cats} onFav={fav} />)}</div>
      {more && <div className="center"><button onClick={loadMore}>Show more</button></div>}
    </div>
  )
}
