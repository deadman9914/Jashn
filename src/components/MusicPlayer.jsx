import { useCallback, useEffect, useRef, useState } from 'react'
import { TUNES, createPlayer } from '../lib/tunes'
import { safeMedia } from '../lib/safe'

// Plays the invitation's music: one of the built-in tunes, or the host's own audio file.
// Browsers only allow sound after a tap, so "start" is called from the envelope tap or the music button.
export function useMusic(music) {
  const [playing, setPlaying] = useState(false)
  const ref = useRef(null)
  const url = music && music.type === 'file' ? safeMedia(music.url) : null
  const tune = music && music.type === 'tune' && TUNES.some((t) => t.id === music.tune) ? music.tune : null
  const available = Boolean(url || tune)

  const stop = useCallback(() => { if (ref.current) { ref.current.stop(); ref.current = null } setPlaying(false) }, [])
  const start = useCallback(() => {
    if (ref.current || !(url || tune)) return
    if (url) {
      const a = new Audio(url); a.loop = true; a.volume = 0.7
      ref.current = { stop: () => a.pause() }
      a.play().then(() => setPlaying(true)).catch(() => { ref.current = null; setPlaying(false) })
    } else {
      const p = createPlayer(tune)
      if (p.start()) { ref.current = p; setPlaying(true) }
    }
  }, [url, tune])
  useEffect(() => () => { if (ref.current) { ref.current.stop(); ref.current = null } }, [])
  return { available, playing, start, stop, toggle: () => (playing ? stop() : start()) }
}

export function MusicButton({ ctl, t }) {
  if (!ctl.available) return null
  return (
    <button className={'music-btn' + (ctl.playing ? ' on' : '')} onClick={ctl.toggle} aria-pressed={ctl.playing} aria-label={ctl.playing ? t('pauseMusic') : t('playMusic')} title={ctl.playing ? t('pauseMusic') : t('playMusic')}>
      <span aria-hidden="true">{ctl.playing ? '♪' : '♫'}</span>
      {ctl.playing && <i className="eq" aria-hidden="true"><b /><b /><b /></i>}
    </button>
  )
}
