import { useEffect, useState } from 'react'
import { useToast } from './Toast.jsx'
import { eventReport, fetchGuests } from '../lib/data'
import { buildMessage, statusLabel } from '../lib/guests'
import { downloadCsv } from '../lib/csv'
import { fmtDateTime, fmtShort, inviteUrl, waLink } from '../lib/format'

// The RSVP report: who is coming, how many people, what they will eat, and who has not replied.
export default function Report({ ev }) {
  const toast = useToast()
  const [r, setR] = useState(null)
  const [guests, setGuests] = useState([])
  const [filter, setFilter] = useState('all')
  const load = () => Promise.all([eventReport(ev.id), fetchGuests(ev.id)]).then(([rep, g]) => { setR(rep); setGuests(g) }).catch((e) => toast(e.message, true))
  useEffect(() => { load() }, [ev.id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return <div className="mu">Loading…</div>

  const t = r.totals
  const people = Number(t.adults) + Number(t.kids)
  const replied = Number(t.attending_rows) + Number(t.maybe_rows) + Number(t.declined_rows)
  const pct = t.invitations ? Math.round((replied / t.invitations) * 100) : 0
  const pending = guests.filter((g) => g.status === 'pending')
  const shown = guests.filter((g) => filter === 'all' || (filter === 'unopened' ? !g.viewed_at : g.status === filter))
  const maxDay = Math.max(1, ...r.byDay.map((d) => Number(d.replies)))
  const maxMeal = Math.max(1, ...r.meals.map((m) => Number(m.people)))

  function exportCsv() {
    downloadCsv(`rsvp-${ev.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.csv`, [
      ['Name', 'Phone', 'Group', 'Status', 'Adults', 'Kids', 'Total people', 'Meal', 'Note', 'Replied at'],
      ...guests.map((g) => [g.name, g.phone || '', g.grp || '', statusLabel(g), g.adults, g.kids, g.adults + g.kids, g.meal || '', g.note || '', g.responded_at ? fmtDateTime(g.responded_at) : '']),
    ])
  }

  return (
    <div className="report">
      <div className="row between noprint"><h2>RSVP report</h2><div className="row"><button onClick={load}>Refresh</button><button onClick={exportCsv}>Download CSV</button><button onClick={() => window.print()}>Print</button></div></div>
      <div className="printonly"><h1>{ev.title}: RSVP report</h1></div>

      <div className="kpis">
        <div className="kpi acc"><span>People coming</span><b>{people}</b><small>{t.adults} adults, {t.kids} kids</small></div>
        <div className="kpi"><span>Invitations</span><b>{t.invitations}</b><small>room for {t.invited_seats}</small></div>
        <div className="kpi"><span>Replied</span><b>{pct}%</b><small>{replied} of {t.invitations}</small></div>
        <div className="kpi"><span>Maybe</span><b>{t.maybe_rows}</b><small>about {t.maybe_people} people</small></div>
        <div className="kpi"><span>Can't come</span><b>{t.declined_rows}</b></div>
        <div className="kpi warn"><span>Still waiting</span><b>{t.pending_rows}</b><small>{Math.max(0, Number(t.invitations) - Number(t.opened))} not opened yet</small></div>
      </div>

      <div className="grid2">
        <div className="card"><h3>Meals (people coming)</h3>
          {!r.meals.length && <p className="mu">No replies yet.</p>}
          {r.meals.map((m) => <div className="bar-row" key={m.meal}><span>{m.meal}</span><div className="bar-track"><i style={{ width: (Number(m.people) / maxMeal) * 100 + '%' }} /></div><b>{m.people}</b></div>)}
        </div>
        <div className="card"><h3>Replies by day</h3>
          {!r.byDay.length && <p className="mu">No replies yet.</p>}
          <div className="bars">{r.byDay.map((d) => <div className="bar" key={d.day} title={`${d.day}: ${d.replies}`}><i style={{ height: Math.max(4, (Number(d.replies) / maxDay) * 100) + '%' }} /><span>{fmtShort(d.day + 'T12:00:00+05:30')}</span></div>)}</div>
        </div>
        <div className="card scroll"><h3>By group</h3>
          <table className="data"><thead><tr><th>Group</th><th>Invited</th><th>Coming</th><th>Can't</th><th>Waiting</th><th>People</th></tr></thead>
            <tbody>{r.groups.map((g) => <tr key={g.group}><td>{g.group}</td><td>{g.invitations}</td><td>{g.attending}</td><td>{g.declined}</td><td>{g.pending}</td><td>{g.people}</td></tr>)}</tbody></table>
        </div>
        <div className="card"><h3>Notes from guests</h3>
          {!r.notes.length && <p className="mu">No notes.</p>}
          {r.notes.map((n, i) => <div className="note" key={i}><b>{n.name}</b> <span className={'status st-' + n.status}>{n.status}</span><p>{n.note}</p></div>)}
        </div>
      </div>

      {pending.length > 0 && (
        <div className="card noprint"><h3>Send a reminder to {pending.length} guest{pending.length === 1 ? '' : 's'}</h3>
          <div className="list">{pending.filter((g) => g.phone).slice(0, 30).map((g) => (
            <div className="sendrow" key={g.id}><div className="grow"><b>{g.name}</b><div className="mu small">{g.phone}</div></div>
              <a className="btn grad" target="_blank" rel="noopener noreferrer" href={waLink(g.phone, buildMessage('Hi {name}, a gentle reminder to RSVP for {title}: {link}', g, ev, inviteUrl(g.token)))}>Remind on WhatsApp</a></div>
          ))}</div>
          {pending.some((g) => !g.phone) && <p className="mu small">Guests without a phone number are not listed. Copy their links on the Send tab.</p>}
        </div>
      )}

      <div className="card"><div className="row between"><h3>Every guest</h3>
        <select className="noprint" aria-label="Filter guests" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Everyone</option><option value="attending">Coming</option><option value="maybe">Maybe</option><option value="declined">Can't come</option><option value="pending">Not replied</option><option value="unopened">Not opened</option></select></div>
        <div className="scroll"><table className="data"><thead><tr><th>Name</th><th>Status</th><th>People</th><th>Meal</th><th>Note</th></tr></thead>
          <tbody>{shown.map((g) => <tr key={g.id}><td>{g.name}</td><td><span className={'status st-' + g.status}>{statusLabel(g)}</span></td><td>{g.status === 'attending' ? g.adults + g.kids : '-'}</td><td>{g.meal || '-'}</td><td>{g.note || ''}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  )
}
