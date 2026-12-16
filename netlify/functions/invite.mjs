// Opens when someone taps a preview link like /p/<code>.
// It adds a link preview (title, date and place) so WhatsApp and other chat apps show a nice card,
// then sends the person on to the invitation page. It only reads public preview data and never writes anything.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export default async (req, context) => {
  const url = new URL(req.url)
  // The code comes from the link itself (/p/<code>); the other forms are only fallbacks
  const raw = (context && context.params && context.params.token) || (url.pathname.match(/^\/[ip]\/([A-Za-z0-9]+)/) || [])[1] || url.searchParams.get('t') || ''
  const token = String(raw).replace(/[^a-zA-Z0-9]/g, '').slice(0, 64)
  const base = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY

  let ev = null
  if (token && base && key) {
    try {
      const r = await fetch(`${String(base).replace(/\/+$/, '')}/rest/v1/rpc/public_invite_preview`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_token: token }),
      })
      if (r.ok) ev = await r.json()
    } catch { /* if the preview cannot be loaded, the invitation still opens without it */ }
  }

  const origin = url.origin
  const target = token ? `/?${ev && ev.kind === 'open' ? 'o' : 'i'}=${token}` : '/'
  const when = ev && ev.starts_at
    ? new Date(ev.starts_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : ''
  const title = ev ? `You are invited: ${ev.title}` : 'You are invited'
  const desc = ev ? [ev.event_type, when, ev.venue_name, ev.hosts && `Hosted by ${ev.hosts}`].filter(Boolean).join(' · ') : 'Open your invitation and let the hosts know if you can come.'
  const image = ev && ev.photo && /^https:\/\//.test(ev.photo) ? ev.photo : `${origin}/og-default.png`

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jashn">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}"><meta property="og:url" content="${esc(origin + '/p/' + token)}">
<meta name="twitter:card" content="summary_large_image"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body><p>Opening your invitation… <a href="${esc(target)}">Tap here if nothing happens</a>.</p><script>location.replace(${JSON.stringify(target)})</script></body></html>`

  return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } })
}

// OPTIONAL: a link with a personal preview. Share https://your-site/p/<code> instead of /i/<code>.
// (Ordinary /i/<code> links do not need this function: they are a plain redirect, see public/_redirects.)
export const config = { path: '/p/:token' }
