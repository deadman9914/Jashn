import { useEffect, useRef, useState } from 'react'
import InviteCard from './InviteCard.jsx'
import Envelope from './Envelope.jsx'
import { useToast } from './Toast.jsx'
import { saveDesign } from '../lib/data'
import { uploadAudio, uploadPhoto } from '../lib/media'
import { TUNES, createPlayer } from '../lib/tunes'
import { DEFAULT_HEADLINES, DEFAULT_SIGNOFFS, LANGS, defaultHeadline, defaultSignoff } from '../lib/i18n'
import { safeMedia } from '../lib/safe'
import { toIso, toLocalInput } from '../lib/format'
import { FONTS, PALETTES, SIZES, TEMPLATES, defaultDesign, resolveDesign, suggestDesign } from '../lib/templates'

// The invitation studio: pick a design, change colours, fonts and words, and see the card as guests will see it.
export default function Studio({ ev, reload, user }) {
  const toast = useToast()
  // keep the design as it is saved (template, palette id, font id, words): resolveDesign() fills in the rest only for display
  const [design, setDesign] = useState(() => ({ ...defaultDesign(), ...(ev.design && ev.design.template ? ev.design : suggestDesign(ev.event_type)) }))
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [replay, setReplay] = useState(0) // changing this restarts the card's animation
  const [envPreview, setEnvPreview] = useState(false)
  const file = useRef(null)
  const galleryFile = useRef(null)
  const audioFile = useRef(null)
  const [preview, setPreview] = useState(null) // the tune being previewed
  const player = useRef(null)
  const stopPreview = () => { if (player.current) { player.current.stop(); player.current = null } setPreview(null) }
  useEffect(() => () => { if (player.current) player.current.stop() }, [])
  const clean = (d) => ({ template: d.template, palette: d.palette || null, font: d.font || null, headline: d.headline, title: d.title, subtitle: d.subtitle, message: d.message, hostLine: d.hostLine, dressCode: d.dressCode, photo: d.photo || null, align: d.align, size: d.size, animate: d.animate !== false, intro: d.intro === 'none' ? 'none' : 'envelope', lang: d.lang || 'en', music: d.music || { type: 'none' }, gallery: d.gallery || [], schedule: d.schedule || [] })
  const set = (patch) => { setDesign((d) => ({ ...d, ...patch })); setDirty(true) }
  const r = resolveDesign(design)

  async function save() {
    setBusy(true)
    try { await saveDesign(ev.id, clean(design)); await reload(); setDirty(false); toast('Design saved') } catch (e) { toast(e.message, true) } finally { setBusy(false) }
  }
  function setLang(l) {
    // the greeting and sign-off follow the language, unless you have written your own
    const patch = { lang: l }
    if (DEFAULT_HEADLINES.includes(design.headline)) patch.headline = defaultHeadline(l)
    if (DEFAULT_SIGNOFFS.includes(design.hostLine)) patch.hostLine = defaultSignoff(l)
    set(patch)
  }
  function togglePreview(id) {
    if (preview === id) return stopPreview()
    stopPreview()
    const p = createPlayer(id)
    if (p.start()) { player.current = p; setPreview(id) }
  }
  const music = design.music || { type: 'none' }
  const setMusic = (m) => { stopPreview(); set({ music: m }) }
  async function pickAudio(f) {
    if (!f) return
    setUploading(true)
    try { setMusic({ type: 'file', url: await uploadAudio(user.id, 'events', f), title: f.name.slice(0, 60) }) } catch (e) { toast(e.message, true) } finally { setUploading(false) }
  }
  async function addGallery(files) {
    const room = 6 - (design.gallery || []).length
    const picked = [...files].slice(0, room)
    setUploading(true)
    for (const f of picked) {
      try { const url = await uploadPhoto(user.id, 'events', f); setDesign((d) => ({ ...d, gallery: [...(d.gallery || []), url] })); setDirty(true) } catch (e) { toast(e.message, true) }
    }
    setUploading(false)
  }
  const schedule = design.schedule || []
  const setRow = (i, patch) => set({ schedule: schedule.map((x, n) => (n === i ? { ...x, ...patch } : x)) })
  async function pickPhoto(f) {
    if (!f) return
    setUploading(true)
    try { set({ photo: await uploadPhoto(user.id, 'events', f) }) } catch (e) { toast(e.message, true) } finally { setUploading(false) }
  }

  return (
    <div className="studio">
      <div className="studio-controls">
        <section className="card">
          <h2>1. Choose a design</h2>
          <div className="tpls">
            {TEMPLATES.map((t) => (
              <button key={t.id} title={t.blurb} className={'tpl' + (design.template === t.id ? ' on' : '')} aria-pressed={design.template === t.id} onClick={() => set({ template: t.id, palette: null, font: null })}>
                <div className="tpl-card"><InviteCard thumb design={{ ...clean(design), template: t.id, palette: null, font: null, photo: null }} event={ev} /></div>
                <span>{t.name}</span><small className="anim-tag">Animated</small>
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>2. Colours and style</h2>
          <div className="swatches" role="radiogroup" aria-label="Colours">
            {PALETTES.map((p) => (
              <button key={p.id} role="radio" aria-checked={r.palette.id === p.id} title={p.name} aria-label={p.name} className={r.palette.id === p.id ? 'on' : ''} onClick={() => set({ palette: p.id })}>
                <i style={{ background: p.bg }} /><i style={{ background: p.acc }} /><i style={{ background: p.soft }} />
              </button>
            ))}
          </div>
          <div className="f2">
            <label>Heading font<select value={r.font.id} onChange={(e) => set({ font: e.target.value })}>{FONTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
            <label>Text size<select value={r.size || 'medium'} onChange={(e) => set({ size: e.target.value })}>{SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
            <label>Alignment<select value={r.align} onChange={(e) => set({ align: e.target.value })}><option value="center">Centre</option><option value="left">Left</option></select></label>
          </div>
        </section>

        <section className="card">
          <h2>3. Your words</h2>
          <p className="mu small">The date, time and venue come from the Details tab.</p>
          <label>Invitation language (what guests see around your words)<select value={r.lang} onChange={(e) => setLang(e.target.value)}>{LANGS.map((l) => <option key={l.id} value={l.id}>{l.native} ({l.name})</option>)}</select></label>
          <label>Greeting<input value={design.headline} onChange={(e) => set({ headline: e.target.value })} maxLength={40} /></label>
          <label>Main title (leave empty to use the event name)<input value={design.title} onChange={(e) => set({ title: e.target.value })} placeholder={ev.title} maxLength={60} /></label>
          <label>Subtitle<input value={design.subtitle} onChange={(e) => set({ subtitle: e.target.value })} maxLength={80} /></label>
          <label>Message<textarea rows="3" value={design.message} onChange={(e) => set({ message: e.target.value })} maxLength={280} placeholder="Join us as we celebrate..." /></label>
          <div className="f2">
            <label>Sign-off<input value={design.hostLine} onChange={(e) => set({ hostLine: e.target.value })} maxLength={40} /></label>
            <label>Dress code (optional)<input value={design.dressCode} onChange={(e) => set({ dressCode: e.target.value })} maxLength={50} /></label>
          </div>
        </section>

        <section className="card">
          <h2>4. Animation</h2>
          <label className="chk"><input type="checkbox" checked={r.animate} onChange={(e) => set({ animate: e.target.checked })} /> Animate the invitation (moving decorations and words that appear one by one)</label>
          <label>When a guest opens their link<select value={r.intro} onChange={(e) => set({ intro: e.target.value })}><option value="envelope">An envelope opens first</option><option value="none">Show the card straight away</option></select></label>
          <div className="row"><button onClick={() => { setEnvPreview(false); setReplay((n) => n + 1) }}>Replay the animation</button>{r.intro === 'envelope' && <button onClick={() => setEnvPreview(true)}>Preview the envelope</button>}</div>
          <p className="mu small">Guests whose phone is set to reduce motion see a still card.</p>
        </section>

        <section className="card">
          <h2>5. Photo (optional)</h2>
          <div className="row">
            <button disabled={uploading} onClick={() => file.current.click()}>{uploading ? 'Uploading…' : design.photo ? 'Change photo' : 'Add a photo'}</button>
            {design.photo && <button className="bad-o" onClick={() => set({ photo: null })}>Remove photo</button>}
          </div>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { pickPhoto(e.target.files[0]); e.target.value = '' }} />
        </section>

        <section className="card">
          <h2>6. Music</h2>
          <p className="mu small">Plays when the guest opens the envelope (or taps the music button). Guests can always pause it.</p>
          <label>Music<select value={music.type} onChange={(e) => setMusic(e.target.value === 'tune' ? { type: 'tune', tune: music.tune || TUNES[0].id } : e.target.value === 'file' ? { type: 'file', url: null } : { type: 'none' })}>
            <option value="none">No music</option><option value="tune">A built-in tune</option><option value="file">My own audio file</option></select></label>
          {music.type === 'tune' && (
            <div className="tunes" role="radiogroup" aria-label="Tune">
              {TUNES.map((tn) => (
                <div key={tn.id} className={'tune' + (music.tune === tn.id ? ' on' : '')}>
                  <button role="radio" aria-checked={music.tune === tn.id} onClick={() => setMusic({ type: 'tune', tune: tn.id })}><b>{tn.name}</b><span className="mu small">{tn.desc}</span></button>
                  <button aria-label={`${preview === tn.id ? 'Stop' : 'Play'} ${tn.name}`} onClick={() => togglePreview(tn.id)}>{preview === tn.id ? '■ Stop' : '▶ Play'}</button>
                </div>
              ))}
            </div>
          )}
          {music.type === 'file' && (
            <div>
              <div className="row"><button disabled={uploading} onClick={() => audioFile.current.click()}>{uploading ? 'Uploading…' : music.url ? 'Change audio file' : 'Choose an audio file'}</button>{music.url && <span className="mu small">{music.title || 'Audio file'}</span>}</div>
              {safeMedia(music.url) && <audio controls src={safeMedia(music.url)} className="audio-prev" />}
              <input ref={audioFile} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav" hidden onChange={(e) => { pickAudio(e.target.files[0]); e.target.value = '' }} />
              <p className="mu small">MP3, M4A, OGG or WAV, up to 4 MB. Only use music you have the right to share.</p>
            </div>
          )}
        </section>

        <section className="card">
          <h2>7. Photo gallery</h2>
          <p className="mu small">Up to 6 photos shown below the invitation, with a full-screen view. Good for a pre-wedding shoot.</p>
          <div className="photos">
            {(design.gallery || []).map((g, i) => <div className="ph" key={g}><img src={g} alt={`Gallery photo ${i + 1}`} /><div className="ph-act"><button aria-label={`Remove gallery photo ${i + 1}`} onClick={() => set({ gallery: design.gallery.filter((x) => x !== g) })}>Remove</button></div></div>)}
            {(design.gallery || []).length < 6 && <button className="ph add" disabled={uploading} onClick={() => galleryFile.current.click()}>{uploading ? 'Uploading…' : '+ Add photos'}</button>}
          </div>
          <input ref={galleryFile} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addGallery(e.target.files); e.target.value = '' }} />
        </section>

        <section className="card">
          <div className="row between"><h2>8. Programme</h2>{schedule.length < 8 && <button onClick={() => set({ schedule: [...schedule, { name: '', starts_at: null, venue: '', note: '' }] })}>+ Add a function</button>}</div>
          <p className="mu small">For weddings with several functions, such as Haldi, Sangeet and the wedding. Guests see the list with an add-to-calendar button for each.</p>
          {schedule.map((s, i) => (
            <div className="sched" key={i}>
              <input placeholder="Function (for example: Sangeet)" aria-label={`Function ${i + 1} name`} value={s.name} onChange={(e) => setRow(i, { name: e.target.value })} maxLength={60} />
              <input type="datetime-local" aria-label={`Function ${i + 1} date and time`} value={toLocalInput(s.starts_at)} onChange={(e) => setRow(i, { starts_at: toIso(e.target.value) })} />
              <input placeholder="Place (optional)" aria-label={`Function ${i + 1} place`} value={s.venue || ''} onChange={(e) => setRow(i, { venue: e.target.value })} maxLength={100} />
              <input placeholder="Note (optional)" aria-label={`Function ${i + 1} note`} value={s.note || ''} onChange={(e) => setRow(i, { note: e.target.value })} maxLength={120} />
              <button className="x" aria-label={`Remove function ${i + 1}`} onClick={() => set({ schedule: schedule.filter((_, n) => n !== i) })}>×</button>
            </div>
          ))}
        </section>
      </div>

      <aside className="studio-preview">
        <div className="preview-wrap">
          {envPreview ? <Envelope design={clean(design)} name="your guest" onOpen={() => { setEnvPreview(false); setReplay((n) => n + 1) }} /> : <InviteCard key={replay} design={clean(design)} event={ev} />}
        </div>
        <div className="row center savebar2">
          <button className="grad" disabled={busy || !dirty} onClick={save}>{dirty ? 'Save design' : 'Saved'}</button>
        </div>
        <p className="mu small center">Guests see this card on their invitation page.</p>
      </aside>
    </div>
  )
}
