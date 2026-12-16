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

// The invitation code from the address: /?i=<code> (a guest's own link), /?o=<code> (the group link) or /i/<code>
export function invitesFromUrl(loc = window.location) {
  const q = new URLSearchParams(loc.search)
  const fromPath = (loc.pathname.match(/^\/i\/([A-Za-z0-9]+)/) || [])[1] || null
  // a code in ?i= or /i/ may be a guest's own code or the group link's code, so the page tries both
  const any = q.get('i') || fromPath
  return { guest: any, open: q.get('o') || any }
}
