// Every call to the database lives here. Errors come back with a readable message so screens can show them as they are.
import { supabase } from './supabase'

function friendly(error) {
  const m = error.message || 'Something went wrong'
  if (/row-level security/i.test(m)) return 'You are not allowed to do that.'
  if (/duplicate key/i.test(m)) return 'That already exists.'
  if (/violates check constraint/i.test(m)) return 'Please check the values you entered.'
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'No connection. Check the internet and try again.'
  return m
}
async function run(promise) {
  const { data, error } = await promise
  if (error) throw new Error(friendly(error))
  return data
}
const rpc = (name, args) => run(supabase.rpc(name, args))

// ---- marketplace ----
export const fetchCategories = () => run(supabase.from('categories').select('slug, label, icon').order('sort'))
export const searchVendors = (f) =>
  rpc('search_vendors', { p_q: f.q || '', p_category: f.category || '', p_city: f.city || '', p_min: f.min || null, p_max: f.max || null, p_sort: f.sort || 'featured', p_limit: f.limit || 24, p_offset: f.offset || 0 })
export const vendorCities = () => rpc('vendor_cities')
export const getVendor = (id) => rpc('get_vendor', { p_id: id })
export const vendorContact = (id) => rpc('vendor_contact', { p_vendor: id })
export const myVendorPrivate = (id) => rpc('my_vendor_private', { p_vendor: id })
export const myFavorites = () => rpc('my_favorites')
export const addFavorite = (id) => run(supabase.from('favorites').insert({ vendor_id: id }))
export const removeFavorite = (id) => run(supabase.from('favorites').delete().eq('vendor_id', id))
export async function myVendors(uid) {
  return run(supabase.from('vendors').select('id, name, category, city, status, featured, rating_avg, rating_count, photos').eq('owner_id', uid).order('created_at'))
}
export const saveVendor = (v) => rpc('save_vendor', { p: v })
export const deleteVendor = (id) => rpc('delete_vendor', { p_id: id })

// ---- enquiries and reviews ----
export const sendEnquiry = (a) => rpc('send_enquiry', { p_vendor: a.vendor, p_event: a.event || null, p_date: a.date || null, p_guests: a.guests ? Number(a.guests) : null, p_budget: a.budget ? Number(a.budget) : null, p_message: a.message })
export const myEnquiries = () => rpc('my_enquiries')
export const enquiryThread = (id) => rpc('enquiry_thread', { p_id: id })
export const replyEnquiry = (id, body) => rpc('reply_enquiry', { p_id: id, p_body: body })
export const setEnquiryStatus = (id, status, quote) => rpc('set_enquiry_status', { p_id: id, p_status: status, p_quote: quote ?? null })
export const submitReview = (enquiryId, rating, comment) => rpc('submit_review', { p_enquiry: enquiryId, p_rating: rating, p_comment: comment || null })

// ---- events, guests, report ----
export const fetchEvents = () => run(supabase.from('events').select('id, title, event_type, starts_at, venue_name, status, rsvp_deadline, guests(status, adults, kids)').order('starts_at', { ascending: true, nullsFirst: false }))
export const fetchEvent = (id) => run(supabase.from('events').select('*').eq('id', id).single())
export async function saveEvent(e) {
  const row = {
    title: e.title.trim(), event_type: e.event_type, starts_at: e.starts_at || null, venue_name: e.venue_name || null, venue_address: e.venue_address || null,
    map_url: e.map_url || null, hosts: e.hosts || null, rsvp_deadline: e.rsvp_deadline || null, max_party: Number(e.max_party) || 4, ask_meal: Boolean(e.ask_meal), ask_note: Boolean(e.ask_note),
  }
  if (e.id) { await run(supabase.from('events').update(row).eq('id', e.id)); return e.id }
  const d = await run(supabase.from('events').insert(row).select('id').single())
  return d.id
}
export const saveDesign = (id, design) => run(supabase.from('events').update({ design }).eq('id', id))
export const setEventStatus = (id, status) => run(supabase.from('events').update({ status }).eq('id', id))
export const deleteEvent = (id) => run(supabase.from('events').delete().eq('id', id))
export const fetchGuests = (eventId) => run(supabase.from('guests').select('id, name, phone, email, grp, party_max, token, status, adults, kids, meal, note, source, sent_at, viewed_at, responded_at').eq('event_id', eventId).order('id'))
export const addGuests = (eventId, rows) => run(supabase.from('guests').insert(rows.map((g) => ({ event_id: eventId, name: g.name, phone: g.phone || null, email: g.email || null, grp: g.grp || null, party_max: g.party_max || 2 }))))
export const updateGuest = (id, patch) => run(supabase.from('guests').update(patch).eq('id', id))
export const deleteGuest = (id) => run(supabase.from('guests').delete().eq('id', id))
export const markSent = (ids) => run(supabase.from('guests').update({ sent_at: new Date().toISOString() }).in('id', ids))
export const eventReport = (id) => rpc('event_report', { p_event: id })
export const eventEnquiries = (eventId) => run(supabase.from('enquiries').select('id, vendor_id, status, quote, vendors(name, category)').eq('event_id', eventId))

// ---- invitations seen by guests (no login) ----
export const getInvite = (token) => rpc('get_invite', { p_token: token })
export const submitRsvp = (a) => rpc('submit_rsvp', { p_token: a.token, p_status: a.status, p_adults: a.adults, p_kids: a.kids, p_meal: a.meal || null, p_note: a.note || null })
export const getOpenEvent = (token) => rpc('get_open_event', { p_open_token: token })
export const submitOpenRsvp = (a) => rpc('submit_open_rsvp', { p_open_token: a.token, p_name: a.name, p_phone: a.phone || null, p_status: a.status, p_adults: a.adults, p_kids: a.kids, p_meal: a.meal || null, p_note: a.note || null })

// ---- profile, admin ----
export const fetchProfile = (uid) => run(supabase.from('profiles').select('name').eq('id', uid).single())
export const saveProfileName = (uid, name) => run(supabase.from('profiles').update({ name }).eq('id', uid))
export const deleteMyAccount = () => rpc('delete_my_account')
export async function checkAdmin() { const { data } = await supabase.rpc('is_admin'); return data === true }
export const adminVendors = () => rpc('admin_vendors')
export const adminSetVendor = (id, status, featured) => rpc('admin_set_vendor', { p_id: id, p_status: status, p_featured: featured })
export const adminReviews = () => rpc('admin_reviews')
export const adminDeleteReview = (id) => rpc('admin_delete_review', { p_id: id })
