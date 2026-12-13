import { useEffect, useRef, useState } from 'react'
import Sheet, { Confirm } from './Sheet.jsx'
import { useToast } from './Toast.jsx'
import { addGuests, deleteGuest, fetchGuests, updateGuest } from '../lib/data'
import { parseGuests, statusLabel } from '../lib/guests'

const GROUPS = ['Family', 'Friends', 'Relatives', 'Colleagues', 'Neighbours']
const BLANK = { name: '', phone: '', email: '', grp: '', party_max: 2 }

export default function Guests({ ev }) {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [f, setF] = useState(BLANK)
  const [bulk, setBulk] = useState('')
  const [report, setReport] = useState(null)
  const [q, setQ] = useState('')
  const [grp, setGrp] = useState('')
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const file = useRef(null)
  const load = () => fetchGuests(ev.id).then(setRows).catch((e) => toast(e.message, true))
  useEffect(() => { load() }, [ev.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const groups = [...new Set([...GROUPS, ...(rows || []).map((g) => g.grp).filter(Boolean)])]
  const shown = (rows || []).filter((g) => (!grp || g.grp === grp) && (g.name.toLowerCase().includes(q.trim().toLowerCase()) || (g.phone || '').includes(q.trim())))
  const seats = (rows || []).reduce((a, g) => a + g.party_max, 0)

  async function addOne() {
    const d = f.phone.replace(/\D/g, '')
    if (!f.name.trim()) return setErr('Enter the guest\'s name.')
    if (f.phone && (d.length < 10 || d.length > 13)) return setErr('The phone number looks wrong. Use 10 digits, or leave it empty.')
    setBusy(true); setErr('')
    try { await addGuests(ev.id, [{ ...f, name: f.name.trim(), phone: d || null, grp: f.grp || null, party_max: Number(f.party_max) }]); setF({ ...BLANK, grp: f.grp }); await load(); toast('Guest added') } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  function preview(text) {
    setBulk(text)
    setReport(text.trim() ? parseGuests(text, ev.max_party > 1 ? 2 : 1) : null)
  }
  async function importBulk() {
    if (!report || !report.rows.length) return
    setBusy(true)
    try { await addGuests(ev.id, report.rows); toast(`${report.rows.length} guests added`); setBulk(''); setReport(null); await load() } catch (e) { toast(e.message, true) } finally { setBusy(false) }
  }
  async function readFile(fl) {
    if (!fl) return
    preview(await fl.text())
  }
  async function saveEdit() {
    const d = String(edit.phone || '').replace(/\D/g, '')
    if (!edit.name.trim()) return toast('Enter a name', true)
    if (edit.phone && (d.length < 10 || d.length > 13)) return toast('The phone number looks wrong', true)
    try { await updateGuest(edit.id, { name: edit.name.trim(), phone: d || null, email: edit.email || null, grp: edit.grp || null, party_max: Number(edit.party_max) }); setEdit(null); load() } catch (e) { toast(e.message, true) }
  }

  return (
    <div className="guests">
      <div className="card">
        <h2>Add a guest</h2>
        <div className="addrow">
          <input placeholder="Name" aria-label="Guest name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} onKeyDown={(e) => e.key === 'Enter' && addOne()} />
          <input placeholder="Phone (for WhatsApp)" aria-label="Guest phone" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <input placeholder="Group" aria-label="Guest group" list="groups" value={f.grp} onChange={(e) => setF({ ...f, grp: e.target.value })} maxLength={40} />
          <datalist id="groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
          <select aria-label="People this invitation covers" value={f.party_max} onChange={(e) => setF({ ...f, party_max: e.target.value })}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}</select>
          <button className="grad" disabled={busy} onClick={addOne}>Add</button>
        </div>
        {err && <div className="err">{err}</div>}
        <details className="bulk">
          <summary>Add many guests at once</summary>
          <p className="mu small">One guest per line: <code>Name, Phone, Group, Party size</code>. Paste from a spreadsheet, or upload a CSV file.</p>
          <textarea rows="5" aria-label="Paste guests" value={bulk} onChange={(e) => preview(e.target.value)} placeholder={'Ravi Kumar, 9876543210, Family, 4\nMeera Shah, 9123456780, Friends, 2'} />
          <div className="row"><button onClick={() => file.current.click()}>Upload CSV</button><input ref={file} type="file" accept=".csv,text/csv,text/plain" hidden onChange={(e) => { readFile(e.target.files[0]); e.target.value = '' }} />
            {report && <button className="grad" disabled={busy || !report.rows.length} onClick={importBulk}>Add {report.rows.length} guest{report.rows.length === 1 ? '' : 's'}</button>}</div>
          {report && report.errors.length > 0 && <ul className="err small">{report.errors.slice(0, 6).map((e) => <li key={e}>{e}</li>)}{report.errors.length > 6 && <li>and {report.errors.length - 6} more</li>}</ul>}
        </details>
      </div>

      <div className="card">
        <div className="row between"><h2>Guest list</h2><span className="mu">{(rows || []).length} invitations · room for {seats} people</span></div>
        <div className="row">
          <input className="grow" placeholder="Search name or phone" aria-label="Search guests" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Filter by group" value={grp} onChange={(e) => setGrp(e.target.value)}><option value="">All groups</option>{groups.map((g) => <option key={g}>{g}</option>)}</select>
        </div>
        {rows && !rows.length && <p className="mu">No guests yet. Add your first guest above.</p>}
        <div className="scroll">
          <table className="data">
            <thead><tr><th>Name</th><th>Phone</th><th>Group</th><th>Covers</th><th>Status</th><th /></tr></thead>
            <tbody>
              {shown.map((g) => (
                <tr key={g.id}>
                  <td>{g.name}{g.source === 'open' && <span className="tag static small"> via group link</span>}</td><td>{g.phone || <span className="mu">-</span>}</td><td>{g.grp || <span className="mu">-</span>}</td><td>{g.party_max}</td>
                  <td><span className={'status st-' + g.status}>{statusLabel(g)}</span></td>
                  <td className="acts"><button onClick={() => setEdit({ ...g })}>Edit</button><button className="bad-o" onClick={() => setDel(g)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {edit && (
        <Sheet title="Edit guest" onClose={() => setEdit(null)}>
          <label>Name<input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
          <div className="f2">
            <label>Phone<input value={edit.phone || ''} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></label>
            <label>Email<input value={edit.email || ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></label>
            <label>Group<input list="groups" value={edit.grp || ''} onChange={(e) => setEdit({ ...edit, grp: e.target.value })} /></label>
            <label>Covers<select value={edit.party_max} onChange={(e) => setEdit({ ...edit, party_max: e.target.value })}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          </div>
          <div className="btns"><button onClick={() => setEdit(null)}>Cancel</button><button className="grad" onClick={saveEdit}>Save</button></div>
        </Sheet>
      )}
      {del && <Confirm title={`Remove ${del.name}?`} message="Their invitation link stops working and their reply is deleted." okLabel="Remove" danger onClose={() => setDel(null)} onOk={async () => { try { await deleteGuest(del.id); load() } catch (e) { toast(e.message, true) } }} />}
    </div>
  )
}
