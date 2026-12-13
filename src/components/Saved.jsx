import { useEffect, useState } from 'react'
import VendorCard from './VendorCard.jsx'
import { useToast } from './Toast.jsx'
import { myFavorites, removeFavorite } from '../lib/data'
import { useCategories } from '../lib/hooks'

export default function Saved() {
  const toast = useToast()
  const cats = useCategories()
  const [rows, setRows] = useState(null)
  useEffect(() => { myFavorites().then(setRows).catch((e) => toast(e.message, true)) }, [toast])
  async function unfav(v) {
    setRows((p) => p.filter((x) => x.id !== v.id))
    try { await removeFavorite(v.id) } catch (e) { toast(e.message, true) }
  }
  return (
    <div className="page">
      <h1>Saved vendors</h1>
      {rows === null && <div className="mu">Loading…</div>}
      {rows && !rows.length && <div className="empty card"><b>Nothing saved yet</b><p className="mu">Tap the heart on a vendor to keep them here.</p></div>}
      <div className="vgrid">{(rows || []).map((v) => <VendorCard key={v.id} v={v} cats={cats} onFav={unfav} />)}</div>
    </div>
  )
}
