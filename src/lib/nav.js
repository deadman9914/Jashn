import { useEffect, useState } from 'react'

// Pages live in the address bar after the #, for example #/vendor/12 or #/event/5/guests
export const go = (path) => { window.location.hash = '#/' + path }

export function parse(hash) {
  const [page, a, b] = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const id = /^\d+$/.test(a || '') ? Number(a) : null
  return { page: page || 'discover', id, tab: b || '' }
}

export function useRoute() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const fn = () => { setHash(window.location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', fn)
    return () => window.removeEventListener('hashchange', fn)
  }, [])
  return parse(hash)
}

export function useTheme() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('jashn-theme') || 'dark' } catch { return 'dark' } })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('jashn-theme', theme) } catch { /* ignore */ }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}
