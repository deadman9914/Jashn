import { useEffect, useRef, useState } from 'react'
import { resolveDesign } from '../lib/templates'

// An envelope in the invitation's colours. Tapping it opens the flap, then the card is revealed.
export default function Envelope({ design, name, onOpen, onTap, t }) {
  const d = resolveDesign(design)
  const c = d.palette
  const [open, setOpen] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  function openIt() {
    if (open) return
    if (onTap) onTap() // starts the music: sound is only allowed right after a tap
    setOpen(true)
    timer.current = setTimeout(onOpen, 1500)
  }
  const style = { '--bg': c.bg, '--ink': c.ink, '--acc': c.acc, '--soft': c.soft }
  return (
    <div className="env-wrap">
      <div className={'env' + (open ? ' open' : '')} style={style} role="button" tabIndex={0} aria-label="Open the invitation" onClick={openIt} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openIt()}>
        <div className="env-back" /><div className="env-paper" /><div className="env-front" /><div className="env-flap" />{!open && <span className="env-seal" aria-hidden="true">✦</span>}
      </div>
      {name && <p className="greet">{t ? <b>{t('for', { name })}</b> : <>For <b>{name}</b></>}</p>}
      <p className="mu small">{t ? t('tapEnv') : 'Tap the envelope to open'}</p>
    </div>
  )
}
