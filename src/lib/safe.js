// Pictures and music in an invitation may only come from this project's own storage (or be small inline images),
// so an invitation can never make a guest's phone load something from a stranger's website.
const base = (import.meta.env && import.meta.env.VITE_SUPABASE_URL) || ''
export function safeMedia(url) {
  if (typeof url !== 'string') return null
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/i.test(url)) return url
  if (!/^https:\/\//i.test(url)) return null
  if (base) {
    try { return new URL(url).origin === new URL(base).origin && url.includes('/storage/v1/object/public/media/') ? url : null } catch { return null }
  }
  return url // no project address known (local tests)
}
