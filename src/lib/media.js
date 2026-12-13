import { supabase } from './supabase'

// Shrinks a photo and saves it again as a JPEG. This also removes hidden data such as GPS location.
export async function prepareImage(file, max = 1400) {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read that photo'))), 'image/jpeg', 0.84))
}

// Uploads one photo to your own folder in the "media" bucket and returns its public address
export async function uploadPhoto(userId, folder, file) {
  const blob = await prepareImage(file)
  const path = `${userId}/${folder}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw new Error(error.message)
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}

// Uploads the host's own audio file (up to 4 MB) and returns its public address
export async function uploadAudio(userId, folder, file) {
  const ext = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav' }[file.type]
  if (!ext) throw new Error('Please choose an MP3, M4A, OGG or WAV audio file.')
  if (file.size > 4 * 1024 * 1024) throw new Error('That audio file is larger than 4 MB. Choose a shorter one.')
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type })
  if (error) throw new Error(error.message)
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}
