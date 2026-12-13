/* Jashn service worker.
 *
 * Deliberately tiny. It makes the app installable and shows a friendly page when the device has no
 * internet. It does NOT cache app code or any Supabase call, so a new deploy is picked up straight
 * away and an RSVP is never saved or shown from an old copy.
 * To force every device to refresh this worker, change VERSION.
 */
const VERSION = 'jashn-v1'
const OFFLINE_URL = '/offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll([OFFLINE_URL, '/icons/icon-192.png']))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  // Only page loads are handled: try the network, and fall back to the offline page if it fails.
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)))
  }
})
