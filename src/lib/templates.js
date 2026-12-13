import { langOf } from './i18n'

// The invitation designs. A design is saved with the event as a small piece of JSON:
// { template, palette, font, headline, title, subtitle, message, hostLine, dressCode, photo, align, size, animate, intro, lang, music, gallery, schedule }

export const EVENT_TYPES = ['Wedding', 'Engagement', 'Haldi', 'Mehendi', 'Sangeet', 'Reception', 'Birthday', 'Baby shower', 'Anniversary', 'Housewarming', 'Corporate', 'Festival', 'Other']
export const MEALS = ['Veg', 'Non-veg', 'Jain', 'Vegan', 'No preference']

export const PALETTES = [
  { id: 'maroon-gold', name: 'Maroon & gold', bg: '#4a0e1a', ink: '#f8e9c6', acc: '#d4a63f', soft: '#7a2233' },
  { id: 'ivory-rose', name: 'Ivory & rose', bg: '#fff6f0', ink: '#5a2a35', acc: '#d6677a', soft: '#f9d6dc' },
  { id: 'sage', name: 'Sage garden', bg: '#f2f5ee', ink: '#2f4a3a', acc: '#6f9a78', soft: '#d8e5d3' },
  { id: 'navy-gold', name: 'Midnight & gold', bg: '#0f1b3d', ink: '#f6f0dc', acc: '#e0b84e', soft: '#22336b' },
  { id: 'sunset', name: 'Sunset', bg: '#fff1e6', ink: '#5b2a10', acc: '#f06a22', soft: '#ffd8b8' },
  { id: 'lavender', name: 'Lavender', bg: '#f3eeff', ink: '#3b2a66', acc: '#8b5cf6', soft: '#dccffc' },
  { id: 'ocean', name: 'Ocean', bg: '#eaf7f7', ink: '#12404a', acc: '#0fa3a3', soft: '#c4e8e8' },
  { id: 'mono', name: 'Black & white', bg: '#ffffff', ink: '#161616', acc: '#161616', soft: '#e6e6e6' },
  { id: 'haldi', name: 'Haldi yellow', bg: '#fff4b8', ink: '#5a2a00', acc: '#e08a00', soft: '#ffd34d' },
  { id: 'rosegold', name: 'Rose gold', bg: '#fff0ec', ink: '#5b2c2c', acc: '#c9808a', soft: '#f7cfc7' },
  { id: 'festive', name: 'Festive purple', bg: '#2b0a3d', ink: '#ffeccb', acc: '#ffb703', soft: '#6a1b9a' },
  { id: 'sangeet', name: 'Sangeet', bg: '#7a0f4b', ink: '#fff3d6', acc: '#ffb703', soft: '#c2185b' },
  { id: 'neon', name: 'Neon night', bg: '#0a0a1f', ink: '#ffffff', acc: '#22d3ee', soft: '#d946ef' },
]

export const FONTS = [
  { id: 'playfair', name: 'Classic serif', head: '"Playfair Display", Georgia, serif', kind: 'serif' },
  { id: 'script', name: 'Elegant script', head: '"Great Vibes", "Brush Script MT", cursive', kind: 'script' },
  { id: 'cormorant', name: 'Fine serif', head: '"Cormorant Garamond", Georgia, serif', kind: 'serif' },
  { id: 'poppins', name: 'Modern sans', head: 'Poppins, "Segoe UI", sans-serif', kind: 'sans' },
  { id: 'pacifico', name: 'Playful', head: 'Pacifico, "Comic Sans MS", cursive', kind: 'script' },
  { id: 'bebas', name: 'Bold caps', head: '"Bebas Neue", Impact, sans-serif', kind: 'caps' },
]

export const TEMPLATES = [
  { id: 'royal', name: 'Royal Gold', types: ['Wedding', 'Engagement', 'Anniversary'], palette: 'maroon-gold', font: 'playfair', decor: 'royal', photo: 'arch', blurb: 'Glowing gold border and a slowly turning mandala' },
  { id: 'blush', name: 'Blush Florals', types: ['Engagement', 'Wedding', 'Baby shower'], palette: 'ivory-rose', font: 'script', decor: 'floral', photo: 'round', blurb: 'Flowers bloom and petals drift down' },
  { id: 'sangeet', name: 'Sangeet Nights', types: ['Wedding', 'Engagement', 'Festival'], palette: 'sangeet', font: 'playfair', decor: 'mandala', photo: 'arch', blurb: 'Swinging bunting, garlands and falling marigolds' },
  { id: 'hearts', name: 'Rose Gold Hearts', types: ['Anniversary', 'Engagement', 'Wedding'], palette: 'rosegold', font: 'script', decor: 'hearts', photo: 'round', blurb: 'Rising hearts, glitter and flowing ribbons' },
  { id: 'garden', name: 'Sage Garden', types: ['Wedding', 'Engagement', 'Anniversary'], palette: 'sage', font: 'cormorant', decor: 'leaves', photo: 'arch', blurb: 'Vines grow in and fireflies glow' },
  { id: 'minimal', name: 'Modern Minimal', types: ['Other', 'Corporate', 'Birthday', 'Wedding'], palette: 'mono', font: 'poppins', decor: 'minimal', photo: 'rect', blurb: 'Clean lines with a calm orbiting dot' },
  { id: 'confetti', name: 'Confetti Party', types: ['Birthday', 'Festival', 'Other'], palette: 'sunset', font: 'pacifico', decor: 'confetti', photo: 'round', blurb: 'Confetti rains down under swinging bunting' },
  { id: 'balloons', name: 'Balloon Bash', types: ['Birthday', 'Baby shower'], palette: 'ocean', font: 'pacifico', decor: 'balloons', photo: 'round', blurb: 'Balloons float up the sides' },
  { id: 'nursery', name: 'Little Star', types: ['Baby shower', 'Birthday'], palette: 'lavender', font: 'cormorant', decor: 'stars', photo: 'round', blurb: 'A rocking moon, twinkling stars and drifting clouds' },
  { id: 'diwali', name: 'Festival of Lights', types: ['Festival', 'Other'], palette: 'festive', font: 'playfair', decor: 'diwali', photo: 'round', blurb: 'Twinkling lights, swinging lanterns and flickering diyas' },
  { id: 'neon', name: 'Neon Party', types: ['Birthday', 'Corporate', 'Other'], palette: 'neon', font: 'bebas', decor: 'neon', photo: 'rect', blurb: 'A glowing frame, a disco ball and dancing bars' },
  { id: 'gala', name: 'Midnight Gala', types: ['Corporate', 'Anniversary', 'Festival', 'Other'], palette: 'navy-gold', font: 'bebas', decor: 'gala', photo: 'rect', blurb: 'Fireworks, spotlights and a shimmering title' },
]

export const SIZES = [{ id: 'small', label: 'Small', scale: 0.86 }, { id: 'medium', label: 'Medium', scale: 1 }, { id: 'large', label: 'Large', scale: 1.14 }]

export const defaultDesign = (templateId = 'royal') => ({
  template: templateId, palette: null, font: null, headline: 'You are invited', title: '', subtitle: '', message: '', hostLine: 'With love,', dressCode: '', photo: null, align: 'center', size: 'medium', animate: true, intro: 'envelope', lang: 'en', music: { type: 'none' }, gallery: [], schedule: [],
})

// A sensible first design for each kind of event
const SUGGEST = {
  Wedding: { template: 'royal' }, Engagement: { template: 'blush' }, Haldi: { template: 'sangeet', palette: 'haldi' }, Mehendi: { template: 'garden' },
  Sangeet: { template: 'sangeet' }, Reception: { template: 'gala' }, Birthday: { template: 'confetti' }, 'Baby shower': { template: 'nursery' },
  Anniversary: { template: 'hearts' }, Housewarming: { template: 'diwali' }, Corporate: { template: 'minimal' }, Festival: { template: 'diwali' }, Other: { template: 'minimal' },
}
export const suggestDesign = (type) => ({ ...(SUGGEST[type] || SUGGEST.Other) })
export const suggestTemplate = (type) => suggestDesign(type).template

// Fills in everything the design leaves out
export function resolveDesign(design) {
  const d = { ...defaultDesign(), ...(design || {}) }
  const tpl = TEMPLATES.find((t) => t.id === d.template) || TEMPLATES[0]
  const palette = PALETTES.find((p) => p.id === (d.palette || tpl.palette)) || PALETTES[0]
  const font = FONTS.find((f) => f.id === (d.font || tpl.font)) || FONTS[0]
  const size = SIZES.find((s) => s.id === d.size) || SIZES[1]
  return {
    ...d, tpl, palette, font, scale: size.scale, align: d.align === 'left' ? 'left' : 'center', animate: d.animate !== false, intro: d.intro === 'none' ? 'none' : 'envelope',
    lang: langOf(d.lang), music: d.music && typeof d.music === 'object' ? d.music : { type: 'none' }, gallery: Array.isArray(d.gallery) ? d.gallery.slice(0, 6) : [], schedule: Array.isArray(d.schedule) ? d.schedule.slice(0, 8) : [],
  }
}
