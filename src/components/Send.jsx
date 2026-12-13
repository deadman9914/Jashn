import { useEffect, useState } from 'react'
import { useToast } from './Toast.jsx'
import { fetchGuests, markSent } from '../lib/data'
import { buildMessage, statusLabel } from '../lib/guests'
import { inviteUrl, waLink } from '../lib/format'

const DEFAULT_MSG = 'Hi {name}! You are invited to {title} on {date} at {venue}. See the invitation and let us know if you can come: {link}'

export default function Send({ ev, onPublish }) {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [tpl, setTpl] = useState(DEFAULT_MSG)
  const [filter, setFilter] = useState('unsent')
  const load = () => fetchGuests(ev.id).then(setRows).catch((e) => toast(e.message, true))
  useEffect(() => { load() }, [ev.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const live = ev.status !== 'draft'
  const openLink = inviteUrl(ev.open_token)
  const shown = (rows || []).filter((g) => (filter === 'all' ? true : filter === 'unsent' ? !g.sent_at && g.status === 'pending' : g.status === 'pending'))
  const msgFor = (g) => buildMessage(tpl, g, ev, inviteUrl(g.token))

  async function copy(text, label = 'Link copied') {
    try { await navigator.clipboard.writeText(text); toast(label) } catch { toast(text) }
  }
  async function sent(g) { try { await markSent([g.id]); load() } catch { /* a missed "sent" mark is harmless */ } }
  const copyAll = () => copy((rows || []).map((g) => `${g.name}\t${inviteUrl(g.token)}`).join('\n'), 'All links copied')

  return (
    <div className="send">
      {!live && (
        <div className="banner">Your invitations are not live yet, so guests cannot open their links. <button className="grad" onClick={onPublish}>Publish invitations</button></div>
      )}

      <div className="card">
        <h2>One link for a group chat</h2>
        <p className="mu small">Post this in a WhatsApp group. Each person types their own name and replies. Their answers appear in your report.</p>
        <div className="linkbox"><input readOnly aria-label="Group invitation link" value={openLink} onFocus={(e) => e.target.select()} /><button onClick={() => copy(openLink)}>Copy</button>
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`You are invited to ${ev.title}! RSVP here: ${openLink}`)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a></div>
      </div>

      <div className="card">
        <h2>Personal invitations</h2>
        <p className="mu small">Each guest gets their own link, so you know exactly who has opened it and replied.</p>
        <label>Message<textarea rows="3" aria-label="Message" value={tpl} onChange={(e) => setTpl(e.target.value)} /></label>
        <p className="mu small">You can use {'{name}'}, {'{title}'}, {'{date}'}, {'{venue}'} and {'{link}'}.</p>
        <div className="row between">
          <div className="seg2">{[['unsent', 'Not sent'], ['pending', 'Not replied'], ['all', 'Everyone']].map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
          <button onClick={copyAll} disabled={!rows || !rows.length}>Copy all links</button>
        </div>
        {rows && !rows.length && <p className="mu">Add guests on the Guests tab first.</p>}
        <div className="list">
          {shown.map((g) => (
            <div className="sendrow" key={g.id}>
              <div className="grow"><b>{g.name}</b><div className="mu small">{g.phone || 'No phone'}{g.grp ? ` · ${g.grp}` : ''}</div></div>
              <span className={'status st-' + g.status}>{statusLabel(g)}</span>
              <div className="row">
                {g.phone ? <a className="btn grad" href={waLink(g.phone, msgFor(g))} target="_blank" rel="noopener noreferrer" onClick={() => sent(g)}>WhatsApp</a> : <button disabled>WhatsApp</button>}
                <button onClick={() => { copy(inviteUrl(g.token)); sent(g) }}>Copy link</button>
                {g.email && <a className="btn" href={`mailto:${g.email}?subject=${encodeURIComponent('You are invited: ' + ev.title)}&body=${encodeURIComponent(msgFor(g))}`} onClick={() => sent(g)}>Email</a>}
              </div>
            </div>
          ))}
          {rows && rows.length > 0 && !shown.length && <p className="mu">Nobody here. Switch the filter to see everyone.</p>}
        </div>
      </div>
    </div>
  )
}
