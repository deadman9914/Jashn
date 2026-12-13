import { Stars } from './Icon.jsx'
import Icon from './Icon.jsx'
import { go } from '../lib/nav'
import { priceRange } from '../lib/format'

const HUES = [265, 320, 20, 190, 150, 45]
export default function VendorCard({ v, cats, onFav }) {
  const cat = cats.find((c) => c.slug === v.category) || { label: v.category, icon: '✨' }
  return (
    <article className="vcard" onClick={() => go('vendor/' + v.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && go('vendor/' + v.id)}>
      <div className="vcover" style={v.cover ? undefined : { background: `linear-gradient(135deg, hsl(${HUES[v.id % 6]} 60% 28%), hsl(${HUES[(v.id + 2) % 6]} 60% 40%))` }}>
        {v.cover ? <img src={v.cover} alt="" loading="lazy" /> : <span className="vemoji">{cat.icon}</span>}
        {v.featured && <span className="tag gold">Featured</span>}
        {onFav && <button className={'heart' + (v.is_fav ? ' on' : '')} aria-label={v.is_fav ? 'Remove from saved' : 'Save vendor'} aria-pressed={v.is_fav} onClick={(e) => { e.stopPropagation(); onFav(v) }}><Icon name="heart" size={18} filled={v.is_fav} /></button>}
      </div>
      <div className="vbody">
        <div className="vcat">{cat.icon} {cat.label}</div>
        <b className="vname">{v.name}</b>
        <div className="mu small"><Icon name="pin" size={13} /> {v.area ? v.area + ', ' : ''}{v.city}</div>
        <div className="vfoot"><Stars value={v.rating_avg} count={v.rating_count} /><span className="vprice">{priceRange(v.price_from, v.price_to)}</span></div>
      </div>
    </article>
  )
}
