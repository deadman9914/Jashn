import { useEffect, useRef, useState } from 'react'
import Sheet, { Confirm } from './Sheet.jsx'
import { useToast } from './Toast.jsx'
import Icon from './Icon.jsx'
import { deleteVendor, getVendor, myVendorPrivate, myVendors, saveVendor } from '../lib/data'
import { uploadPhoto } from '../lib/media'
import { useCategories } from '../lib/hooks'
import { go } from '../lib/nav'

const BLANK = { id: null, name: '', category: '', city: '', area: '', description: '', tags: '', price_from: '', price_to: '', packages: [], photos: [], phone: '', email: '', instagram: '', website: '', status: 'draft' }

export default function Business({ user }) {
  const cats = useCategories()
  const toast = useToast()
  const [list, setList] = useState(null)
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const load = () => myVendors(user.id).then(setList).catch((e) => toast(e.message, true))
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function openEditor(id) {
    if (!id) return setEdit({ ...BLANK, category: cats[0] ? cats[0].slug : '' })
    try {
      const [v, pr] = await Promise.all([getVendor(id), myVendorPrivate(id)])
      setEdit({ ...BLANK, ...v, tags: (v.tags || []).join(', '), price_from: v.price_from ?? '', price_to: v.price_to ?? '', area: v.area || '', description: v.description || '', instagram: v.instagram || '', website: v.website || '',
        packages: (v.packages || []).map((p) => ({ ...p, price: String(p.price) })), phone: pr.phone || '', email: pr.email || '' })
    } catch (e) { toast(e.message, true) }
  }

  if (edit) return <Editor v={edit} cats={cats} user={user} onClose={() => { setEdit(null); load() }} />
  return (
    <div className="page">
      <div className="row between"><h1>My business</h1><button className="grad" onClick={() => openEditor(null)}>+ Add a listing</button></div>
      <p className="mu">List your venue or service so people planning events can find you. Customers see your phone and email only after they send an enquiry.</p>
      {list && !list.length && <div className="empty card"><b>No listings yet</b><p className="mu">Add your first listing. It takes about five minutes.</p></div>}
      <div className="list">
        {(list || []).map((v) => (
          <div className="card mine" key={v.id}>
            <div className="mthumb">{v.photos[0] ? <img src={v.photos[0]} alt="" /> : <span>{(cats.find((c) => c.slug === v.category) || {}).icon || '✨'}</span>}</div>
            <div className="grow">
              <b>{v.name}</b>
              <div className="mu small">{(cats.find((c) => c.slug === v.category) || {}).label} · {v.city}</div>
              <span className={'status s-' + (v.status === 'published' ? 'booked' : v.status === 'hidden' ? 'declined' : 'closed')}>{v.status === 'published' ? 'Published' : v.status === 'hidden' ? 'Hidden by admin' : 'Draft'}</span>
            </div>
            <div className="row"><button onClick={() => go('vendor/' + v.id)}>View</button><button onClick={() => openEditor(v.id)}>Edit</button><button className="bad-o" onClick={() => setDel(v)}>Delete</button></div>
          </div>
        ))}
      </div>
      {del && <Confirm title={`Delete ${del.name}?`} message="The listing, its photos and its enquiries are removed." okLabel="Delete" danger onOk={async () => { try { await deleteVendor(del.id); toast('Deleted'); load() } catch (e) { toast(e.message, true) } }} onClose={() => setDel(null)} />}
    </div>
  )
}

function Editor({ v, cats, user, onClose }) {
  const toast = useToast()
  const [f, setF] = useState(v)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(0)
  const file = useRef(null)
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const setPkg = (i, k, val) => setF((p) => ({ ...p, packages: p.packages.map((x, n) => (n === i ? { ...x, [k]: val } : x)) }))

  async function addPhotos(files) {
    const room = 10 - f.photos.length
    const picked = [...files].slice(0, room)
    setUploading(picked.length)
    for (const fl of picked) {
      try { const url = await uploadPhoto(user.id, 'vendors', fl); setF((p) => ({ ...p, photos: [...p.photos, url] })) } catch (e) { toast(e.message, true) }
      setUploading((n) => n - 1)
    }
  }

  async function save(status) {
    if (f.name.trim().length < 2) return setErr('Enter your business name.')
    if (!f.category) return setErr('Choose a category.')
    if (f.city.trim().length < 2) return setErr('Enter your city.')
    if (f.price_from !== '' && f.price_to !== '' && Number(f.price_to) < Number(f.price_from)) return setErr('The highest price cannot be below the lowest price.')
    if (f.packages.some((p) => !p.name.trim() || p.price === '')) return setErr('Every package needs a name and a price.')
    setBusy(true); setErr('')
    try {
      await saveVendor({ ...f, status, tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean), price_from: f.price_from === '' ? null : Number(f.price_from), price_to: f.price_to === '' ? null : Number(f.price_to), packages: f.packages.map((p) => ({ name: p.name.trim(), price: Number(p.price), details: (p.details || '').trim() })) })
      toast(status === 'published' ? 'Published' : 'Saved as a draft')
      onClose()
    } catch (e) { setErr(e.message); setBusy(false) }
  }

  return (
    <div className="page editor">
      <button className="link back" onClick={onClose}>← My business</button>
      <h1>{f.id ? 'Edit listing' : 'New listing'}</h1>
      <div className="card">
        <h2>About your business</h2>
        <div className="f2">
          <label>Business name<input value={f.name} onChange={set('name')} maxLength={80} /></label>
          <label>Category<select value={f.category} onChange={set('category')}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.icon} {c.label}</option>)}</select></label>
          <label>City<input value={f.city} onChange={set('city')} maxLength={60} /></label>
          <label>Area (optional)<input value={f.area} onChange={set('area')} maxLength={80} /></label>
        </div>
        <label>Describe what you offer<textarea rows="5" value={f.description} onChange={set('description')} maxLength={2000} /></label>
        <label>Tags, separated by commas (for example: candid, destination, traditional)<input value={f.tags} onChange={set('tags')} /></label>
        <div className="f2">
          <label>Lowest price (₹)<input type="number" min="0" value={f.price_from} onChange={set('price_from')} /></label>
          <label>Highest price (₹)<input type="number" min="0" value={f.price_to} onChange={set('price_to')} /></label>
        </div>
      </div>

      <div className="card">
        <h2>Photos</h2>
        <p className="mu small">Up to 10. The first photo is your cover. Photos are shrunk and location data is removed.</p>
        <div className="photos">
          {f.photos.map((p, i) => (
            <div className="ph" key={p}><img src={p} alt={`Photo ${i + 1}`} />{i === 0 && <span className="tag">Cover</span>}
              <div className="ph-act">{i > 0 && <button onClick={() => setF((x) => ({ ...x, photos: [p, ...x.photos.filter((y) => y !== p)] }))}>Make cover</button>}<button aria-label={`Remove photo ${i + 1}`} onClick={() => setF((x) => ({ ...x, photos: x.photos.filter((y) => y !== p) }))}>Remove</button></div></div>
          ))}
          {f.photos.length < 10 && <button className="ph add" disabled={uploading > 0} onClick={() => file.current.click()}><Icon name="plus" /> {uploading ? 'Uploading…' : 'Add photos'}</button>}
        </div>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }} />
      </div>

      <div className="card">
        <div className="row between"><h2>Packages</h2>{f.packages.length < 6 && <button onClick={() => setF((p) => ({ ...p, packages: [...p.packages, { name: '', price: '', details: '' }] }))}>+ Add package</button>}</div>
        {!f.packages.length && <p className="mu small">Optional. For example Silver, Gold and Platinum, each with a price and what is included.</p>}
        {f.packages.map((p, i) => (
          <div className="pkg-edit" key={i}>
            <input placeholder="Package name" value={p.name} onChange={(e) => setPkg(i, 'name', e.target.value)} maxLength={40} />
            <input type="number" min="0" placeholder="Price ₹" value={p.price} onChange={(e) => setPkg(i, 'price', e.target.value)} />
            <input className="grow" placeholder="What is included" value={p.details || ''} onChange={(e) => setPkg(i, 'details', e.target.value)} maxLength={200} />
            <button className="x" aria-label="Remove package" onClick={() => setF((x) => ({ ...x, packages: x.packages.filter((_, n) => n !== i) }))}>×</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Contact</h2>
        <p className="mu small">Shared only with customers who send you an enquiry.</p>
        <div className="f2">
          <label>Phone / WhatsApp<input inputMode="tel" value={f.phone} onChange={set('phone')} /></label>
          <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
          <label>Instagram<input value={f.instagram} onChange={set('instagram')} placeholder="@yourname" /></label>
          <label>Website<input value={f.website} onChange={set('website')} placeholder="https://" /></label>
        </div>
      </div>
      {err && <div className="err">{err}</div>}
      <div className="row savebar">
        <button disabled={busy} onClick={() => save('draft')}>Save as draft</button>
        <button className="grad" disabled={busy} onClick={() => save('published')}>{f.status === 'published' ? 'Save and keep published' : 'Publish listing'}</button>
      </div>
    </div>
  )
}
