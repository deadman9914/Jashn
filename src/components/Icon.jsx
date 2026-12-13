const P = {
  discover: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4',
  events: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  chat: 'M20 12a8 8 0 0 1-11.7 7L4 20l1.1-3.8A8 8 0 1 1 20 12z',
  heart: 'M12 20s-7-4.6-9-9.2C1.6 7.4 3.7 4 7 4c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.300 0 5.400 3.400 4 6.800-2 4.600-9 9.200-9 9.200z',
  business: 'M4 8h16v12H4z M9 8V5h6v3 M4 13h16',
  admin: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
  plus: 'M12 5v14 M5 12h14',
  share: 'M12 15V3 M7 8l5-5 5 5 M5 14v6h14v-6',
  copy: 'M9 9h10v11H9z M5 15V4h10',
  star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900 6.800 19.700l1-5.900L3.500 9.700l5.900-.8z',
  pin: 'M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11z M12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M4 12H2 M22 12h-2 M5 5l1.500 1.500 M17.500 17.500L19 19 M19 5l-1.500 1.500 M6.500 17.500L5 19',
  moon: 'M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z',
}
export default function Icon({ name, size = 20, filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  )
}

export function Stars({ value, count, size = 14 }) {
  if (!count) return <span className="mu small">New</span>
  return <span className="stars" title={`${Number(value).toFixed(1)} out of 5`}><Icon name="star" size={size} filled /> <b>{Number(value).toFixed(1)}</b> <span className="mu">({count})</span></span>
}

export function StarPicker({ value, onChange }) {
  return (
    <div className="picker" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} className={n <= value ? 'on' : ''} onClick={() => onChange(n)}><Icon name="star" size={26} filled={n <= value} /></button>
      ))}
    </div>
  )
}
