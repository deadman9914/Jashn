import { useEffect, useState } from 'react'
import InviteCard from './InviteCard.jsx'
import Envelope from './Envelope.jsx'
import { MusicButton, useMusic } from './MusicPlayer.jsx'
import { getInvite, getOpenEvent, submitOpenRsvp, submitRsvp } from '../lib/data'
import { LANGS, daysToGo, dateTime, langOf, makeT, shortDate } from '../lib/i18n'
import { MEALS, resolveDesign } from '../lib/templates'
import { calendarLink, calendarUrl } from '../lib/format'
import { safeMedia } from '../lib/safe'

// What a guest sees when they open their link. No login is needed.
export default function PublicInvite({ guestToken, openToken }) {
  const savedKey = 'jashn-open-' + openToken
  const [token, setToken] = useState(guestToken || null)
  const [data, setData] = useState(undefined) // undefined = loading, null = not found
  const [err, setErr] = useState('')
  const [opened, setOpened] = useState(false)
  const [lang, setLang] = useState(null) // the guest's own choice; otherwise the host's
  const [zoom, setZoom] = useState(null)

  useEffect(() => {
    let live = true
    async function load() {
      try {
        let t = token
        if (!t && openToken) { try { t = localStorage.getItem(savedKey) } catch { /* ignore */ } }
        if (t) { const d = await getInvite(t); if (d) { if (live) { setToken(t); setData({ mode: 'guest', ...d }) } return } }
        if (openToken) { const d = await getOpenEvent(openToken); if (live) setData(d ? { mode: 'open', event: d.event, party_max: d.max_party } : null); return }
        if (live) setData(null)
      } catch (e) { if (live) { setErr(e.message); setData(null) } }
    }
    load()
    return () => { live = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const design = data ? resolveDesign(data.event.design) : null
  const music = useMusic(design && design.music)
  const activeLang = langOf(lang || (design && design.lang))
  const t = makeT(activeLang)

  if (data === undefined) return <div className="auth"><div className="mu">{t('loading')}</div></div>
  if (data === null) return <div className="auth"><div className="card auth-card"><div className="brand"><span className="logo">✦</span><b>Jashn</b></div><h1>{t('notFoundTitle')}</h1><p className="mu">{err || t('notFoundBody')}</p></div></div>

  const ev = data.event
  const switcher = (
    <div className="langs" role="group" aria-label={t('language')}>
      {LANGS.map((l) => <button key={l.id} className={activeLang === l.id ? 'on' : ''} aria-pressed={activeLang === l.id} onClick={() => setLang(l.id)}>{l.native}</button>)}
    </div>
  )
  // an envelope opens first, unless the host turned it off, the guest already replied, or their device asks for less motion
  const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const answered = data.guest && data.guest.status !== 'pending'
  if (design.intro === 'envelope' && !reduced && !answered && !opened) {
    return <div className="pub"><div className="pub-in">{switcher}<Envelope design={ev.design} name={data.guest ? data.guest.name : ''} t={t} onTap={music.start} onOpen={() => setOpened(true)} /></div><MusicButton ctl={music} t={t} /></div>
  }

  const map = ev.map_url || (ev.venue_name ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([ev.venue_name, ev.venue_address].filter(Boolean).join(' ')) : null)
  const cal = calendarUrl(ev)
  const days = ev.starts_at ? daysToGo(ev.starts_at) : null
  const schedule = [...design.schedule].filter((s) => s && s.name && s.starts_at).sort((a, b) => a.starts_at.localeCompare(b.starts_at))
  const gallery = design.gallery.map(safeMedia).filter(Boolean)
  const cardDesign = { ...ev.design, lang: activeLang }

  return (
    <div className="pub">
      <div className="pub-in">
        {switcher}
        {data.mode === 'guest' && <p className="greet">{t('greeting', { name: data.guest.name })}</p>}
        <div className={opened ? 'reveal' : ''}><InviteCard design={cardDesign} event={ev} /></div>
        {days !== null && days >= 0 && <div className="countdown card">{days === 0 ? t('today') : days === 1 ? t('countdownOne') : t('countdown', { n: days })}</div>}
        <div className="card pub-actions">
          {map && <a className="btn" href={map} target="_blank" rel="noopener noreferrer">{t('directions')}</a>}
          {cal && <a className="btn" href={cal} target="_blank" rel="noopener noreferrer">{t('calendar')}</a>}
        </div>

        {schedule.length > 0 && (
          <section className="card prog">
            <h2>{t('programme')}</h2>
            {schedule.map((s, i) => (
              <div className="prog-row" key={i}>
                <div><b>{s.name}</b><div className="mu small">{dateTime(s.starts_at, activeLang)}{s.venue ? ` · ${s.venue}` : ''}</div>{s.note && <div className="small">{s.note}</div>}</div>
                <a className="btn" href={calendarLink(`${ev.title}: ${s.name}`, s.starts_at, s.venue || ev.venue_name)} target="_blank" rel="noopener noreferrer" aria-label={`${t('calendar')}: ${s.name}`}>＋</a>
              </div>
            ))}
          </section>
        )}

        {gallery.length > 0 && (
          <section className="card">
            <h2>{t('gallery')}</h2>
            <div className="gal">{gallery.map((g, i) => <button key={g} onClick={() => setZoom(i)} aria-label={`${t('gallery')} ${i + 1}`}><img src={g} alt="" loading="lazy" /></button>)}</div>
          </section>
        )}

        <RsvpForm key={guestToken || openToken} data={data} ev={ev} t={t} lang={activeLang} token={token} openToken={openToken} onToken={(tk) => { setToken(tk); try { localStorage.setItem(savedKey, tk) } catch { /* ignore */ } }} />
        <p className="made small">{t('made')}</p>
      </div>
      <MusicButton ctl={music} t={t} />
      {zoom !== null && <Lightbox photos={gallery} index={zoom} setIndex={setZoom} />}
    </div>
  )
}

function Lightbox({ photos, index, setIndex }) {
  const go = (d) => setIndex((index + d + photos.length) % photos.length)
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') setIndex(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setIndex(null)}>
      <img src={photos[index]} alt="" onClick={(e) => e.stopPropagation()} />
      {photos.length > 1 && <><button className="lb-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1) }}>‹</button><button className="lb-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1) }}>›</button></>}
      <button className="lb-close" aria-label="Close" onClick={() => setIndex(null)}>×</button>
    </div>
  )
}

function RsvpForm({ data, ev, t, lang, token, openToken, onToken }) {
  const guest = data.guest
  const max = guest ? guest.party_max : data.party_max
  const answered = guest && guest.status !== 'pending'
  const [f, setF] = useState({
    status: answered ? guest.status : '', adults: answered && guest.status !== 'declined' ? guest.adults : 1, kids: answered ? guest.kids : 0,
    meal: (answered && guest.meal) || '', note: (answered && guest.note) || '', name: '', phone: '',
  })
  const [done, setDone] = useState(answered ? { status: guest.status } : null)
  const [editing, setEditing] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const coming = f.status === 'attending' || f.status === 'maybe'

  async function submit() {
    if (!f.status) return setErr(t('errStatus'))
    if (!guest && !f.name.trim()) return setErr(t('errName'))
    if (coming && Number(f.adults) + Number(f.kids) < 1) return setErr(t('errCount'))
    if (coming && Number(f.adults) + Number(f.kids) > max) return setErr(t('errMax', { n: max }))
    if (coming && ev.ask_meal && !f.meal) return setErr(t('errMeal'))
    setBusy(true); setErr('')
    try {
      const body = { status: f.status, adults: coming ? Number(f.adults) : 0, kids: coming ? Number(f.kids) : 0, meal: coming && ev.ask_meal ? f.meal : null, note: f.note.trim() }
      if (guest) await submitRsvp({ token, ...body })
      else { const r = await submitOpenRsvp({ token: openToken, name: f.name.trim(), phone: f.phone, ...body }); onToken(r.token) }
      setDone({ status: f.status }); setEditing(false)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  if (ev.closed && !done) return <div className="card"><h2>{t('closedTitle')}</h2><p className="mu">{t('closedBody')}</p></div>
  if (done && !editing) {
    return (
      <div className="card thanks">
        <h2>{done.status === 'declined' ? t('thanksNo') : t('thanks')}</h2>
        <p className="mu">{done.status === 'attending' ? t('hopeYes') : done.status === 'maybe' ? t('hopeMaybe') : t('sorry')}</p>
        {!ev.closed && <button onClick={() => setEditing(true)}>{t('change')}</button>}
      </div>
    )
  }
  return (
    <div className="card rsvp">
      <h2>{t('willCome')}</h2>
      {ev.rsvp_deadline && <p className="mu small">{t('replyBy', { date: shortDate(ev.rsvp_deadline + 'T12:00:00+05:30', lang) })}</p>}
      {!guest && <div className="f2"><label>{t('yourName')}<input value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={80} /></label><label>{t('phoneOpt')}<input inputMode="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></label></div>}
      <div className="seg3" role="radiogroup" aria-label={t('willCome')}>
        {[['attending', t('yes')], ['maybe', t('maybe')], ['declined', t('no')]].map(([k, l]) => <button key={k} role="radio" aria-checked={f.status === k} className={f.status === k ? 'on ' + k : ''} onClick={() => set('status', k)}>{l}</button>)}
      </div>
      {coming && (
        <>
          <div className="f2">
            <label>{t('adults')}<select value={f.adults} onChange={(e) => set('adults', e.target.value)}>{Array.from({ length: max + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>
            <label>{t('children')}<select value={f.kids} onChange={(e) => set('kids', e.target.value)}>{Array.from({ length: max + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>
          </div>
          <p className="mu small">{t('covers', { n: max })}</p>
          {ev.ask_meal && <label>{t('meal')}<select value={f.meal} onChange={(e) => set('meal', e.target.value)}><option value="">{t('mealChoose')}</option>{MEALS.map((m) => <option key={m} value={m}>{t('meals')[m]}</option>)}</select></label>}
        </>
      )}
      {ev.ask_note && f.status && <label>{t('note')}<textarea rows="3" maxLength={300} value={f.note} onChange={(e) => set('note', e.target.value)} /></label>}
      {err && <div className="err">{err}</div>}
      <button className="grad big" disabled={busy} onClick={submit}>{t('send')}</button>
    </div>
  )
}
