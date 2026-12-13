import { useEffect } from 'react'

// A pop-up panel. Closes with Escape or a tap outside it.
export default function Sheet({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="sheet" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'sh' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sh-head"><h2>{title}</h2><button className="x" onClick={onClose} aria-label="Close">×</button></div>
        {children}
      </div>
    </div>
  )
}

export function Confirm({ title, message, okLabel = 'OK', danger, onOk, onClose }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mu">{message}</p>
      <div className="btns"><button onClick={onClose}>Cancel</button><button className={danger ? 'bad' : 'grad'} onClick={async () => { onClose(); await onOk() }}>{okLabel}</button></div>
    </Sheet>
  )
}
