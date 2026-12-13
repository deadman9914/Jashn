import { resolveDesign } from '../lib/templates'
import { longDate, makeT, timeOnly } from '../lib/i18n'
import { safeMedia } from '../lib/safe'

// ---------- helpers ----------
const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }
const hash = (str) => [...String(str)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
const starPoints = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}` }).join(' ')
const spark = (cx, cy, r) => `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`
const HEART = 'M0 10C-22-4-16-22 0-10C16-22 22-4 0 10Z'
// "A" marks something that moves. The class says how (see invite.css). A still position is set inline, and is used when animation is off.
const A = (cls, dur, delay, style) => ({ className: 'a ' + cls, style: { animationDuration: dur + 's', animationDelay: delay + 's', ...style } })
const many = (n, seed, fn) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => fn(r, i)) }

const Flower = ({ x, y, r, c1, c2, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="0" cy={-r * 0.62} rx={r * 0.28} ry={r * 0.5} fill={c1} stroke={c2} strokeWidth="1" transform={`rotate(${i * 45})`} />)}
    <circle r={r * 0.2} fill={c2} />
  </g>
)

// rings of petals and rays that turn slowly
const Mandala = ({ c, cx, cy, big = 190, speed = 90, colors }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <g {...A('a-spin', speed, 0)}>
      {Array.from({ length: 24 }, (_, i) => <line key={i} x1="0" y1={-big * 0.63} x2="0" y2={-big} stroke={colors ? colors[i % colors.length] : c.acc} opacity=".3" strokeWidth="1.4" transform={`rotate(${i * 15})`} />)}
      <circle r={big} fill="none" stroke={c.acc} opacity=".25" strokeDasharray="3 9" />
      <circle r={big * 0.63} fill="none" stroke={c.acc} opacity=".25" />
    </g>
    <g {...A('a-spin', speed * 0.7, 0, { animationDirection: 'reverse' })}>
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="0" cy={-big * 0.45} rx={big * 0.05} ry={big * 0.14} fill={colors ? colors[i % colors.length] : 'none'} fillOpacity=".18" stroke={c.acc} opacity=".35" transform={`rotate(${i * 30})`} />)}
    </g>
  </g>
)

// ---------- decorations: drawn as SVG on a 500 x 700 card ----------
function Decor({ kind, c, seed }) {
  if (kind === 'royal') {
    return (
      <>
        <defs><radialGradient id="glow-royal"><stop offset="0" stopColor={c.soft} stopOpacity=".85" /><stop offset="1" stopColor={c.soft} stopOpacity="0" /></radialGradient></defs>
        <circle cx="250" cy="280" r="260" fill="url(#glow-royal)" {...A('a-breathe', 7, 0)} />
        <Mandala c={c} cx={250} cy={300} />
        <rect x="18" y="18" width="464" height="664" rx="6" fill="none" stroke={c.acc} strokeWidth="3" pathLength="1000" {...A('a-draw', 2.6, 0.1)} />
        <rect x="32" y="32" width="436" height="636" rx="4" fill="none" stroke={c.acc} strokeWidth="1.2" pathLength="1000" {...A('a-draw', 2.6, 0.5)} />
        {[[32, 32, 1, 1], [468, 32, -1, 1], [32, 668, 1, -1], [468, 668, -1, -1]].map(([x, y, sx, sy], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><path d="M0 0H70M0 0V70M12 12H50M12 12V50" stroke={c.acc} strokeWidth="2" fill="none" /><circle cx="20" cy="20" r="5" fill={c.acc} /></g>
        ))}
        {[58, 642].map((y) => <g key={y} transform={`translate(250 ${y})`}><path d="M-46 0H-10M10 0H46" stroke={c.acc} strokeWidth="1.5" /><path d="M0-8L8 0L0 8L-8 0Z" fill={c.acc} /></g>)}
        {[[70, 70], [430, 70], [70, 630], [430, 630], [250, 24], [250, 676]].map(([x, y], i) => <path key={i} d={spark(x, y, 12)} fill={c.acc} opacity=".6" {...A('a-twinkle', 2.6, i * 0.45)} />)}
        {many(18, seed, (r, i) => <circle key={i} cx={40 + r() * 420} cy="0" r={1.4 + r() * 2.2} fill={c.acc} opacity=".7" {...A('a-rise', 13 + r() * 12, -r() * 20, { '--sway': (r() * 40 - 20) + 'px', transform: `translateY(${80 + r() * 560}px)` })} />)}
      </>
    )
  }
  if (kind === 'floral') {
    const cluster = (sx, sy, d) => (
      <g transform={`scale(${sx} ${sy}) translate(${sx < 0 ? -500 : 0} ${sy < 0 ? -700 : 0})`}>
        <g {...A('a-sway', 6 + d, -d, { transformOrigin: '0% 0%' })}>
          <ellipse cx="70" cy="40" rx="70" ry="14" fill={c.acc} opacity=".28" transform="rotate(25 70 40)" />
          <ellipse cx="30" cy="110" rx="60" ry="12" fill={c.acc} opacity=".28" transform="rotate(75 30 110)" />
          {[[46, 46, 78, 0], [128, 26, 44, 20], [24, 140, 44, 10]].map(([x, y, rr, rot], i) => <g key={i} {...A('a-bloom', 1.8, 0.2 + i * 0.35 + d * 0.1)}><Flower x={x} y={y} r={rr} c1={c.soft} c2={c.acc} rot={rot} /></g>)}
          <g {...A('a-bloom', 1.6, 1.2)}><Flower x={110} y={96} r={26} c1="#fff" c2={c.acc} rot={5} /></g>
        </g>
      </g>
    )
    const bottom = (sx) => <g transform={`translate(${sx < 0 ? 500 : 0} 700) scale(${sx * 0.62} -0.62)`}>{cluster(1, 1, 1.5)}</g>
    return (
      <>
        {cluster(1, 1, 0)}{cluster(-1, 1, 1)}{bottom(1)}{bottom(-1)}
        {many(16, seed, (r, i) => <ellipse key={i} cx={r() * 500} cy="0" rx="5" ry="9" fill={i % 2 ? c.soft : c.acc} opacity=".75" {...A('a-fall', 10 + r() * 9, -r() * 18, { '--sway': (r() * 100 - 50) + 'px', '--rot': (360 + r() * 360) + 'deg', transform: `translate(0px, ${r() * 700}px)` })} />)}
      </>
    )
  }
  if (kind === 'minimal') {
    return (
      <>
        <circle cx="400" cy="140" r="150" fill={c.soft} opacity=".5" {...A('a-drift', 22, 0)} />
        <circle cx="90" cy="600" r="120" fill={c.soft} opacity=".4" {...A('a-drift', 28, -9)} />
        <circle cx="250" cy="350" r="250" fill="none" stroke={c.soft} strokeWidth="2" />
        <g transform="translate(250 350)"><g {...A('a-spin', 36, 0)}><circle r="250" fill="none" stroke="none" /><circle cy="-250" r="7" fill={c.acc} /></g></g>
        <line x1="60" y1="60" x2="440" y2="60" stroke={c.ink} strokeWidth="1.5" pathLength="1000" {...A('a-draw', 1.8, 0.2)} />
        <line x1="60" y1="640" x2="440" y2="640" stroke={c.ink} strokeWidth="1.5" pathLength="1000" {...A('a-draw', 1.8, 0.4)} />
        <circle cx="250" cy="60" r="6" fill={c.acc} {...A('a-pulse', 3, 0)} /><circle cx="250" cy="640" r="6" fill={c.acc} {...A('a-pulse', 3, -1.5)} />
        {many(9, seed, (r, i) => <circle key={i} cx={30 + r() * 440} cy={80 + r() * 540} r={2 + r() * 2} fill={c.acc} opacity=".5" {...A('a-float', 4 + r() * 4, -r() * 6)} />)}
      </>
    )
  }
  if (kind === 'confetti') {
    const cols = [c.acc, c.soft, '#ffd166', '#06d6a0', '#ef476f', '#118ab2', c.ink]
    return (
      <>
        <path d="M-20 14Q250 130 520 14" stroke={c.ink} strokeWidth="2" fill="none" opacity=".6" />
        {Array.from({ length: 10 }, (_, i) => { const x = 20 + i * 50, y = 14 + 58 * Math.sin((x / 500) * Math.PI); return <g key={i} transform={`translate(${x} ${y})`}><g {...A('a-swing', 3 + (i % 3) * 0.6, -i * 0.3, { transformOrigin: '50% 0%' })}><path d="M-17 0H17L0 38Z" fill={cols[i % 6]} /></g></g> })}
        {many(38, seed, (r, i) => {
          const x = r() * 500, k = Math.floor(r() * 3), col = cols[Math.floor(r() * cols.length)], s = 8 + r() * 12
          return <g key={i} transform={`translate(${x} 0)`}><g {...A('a-fall', 5 + r() * 7, -r() * 12, { '--sway': (r() * 80 - 40) + 'px', '--rot': (r() * 1000 - 500) + 'deg', transform: `translate(0px, ${r() * 700}px)` })}>
            {k === 0 ? <rect width={s} height={s * 0.45} fill={col} /> : k === 1 ? <circle r={s * 0.4} fill={col} /> : <polygon points={`0,0 ${s},0 ${s / 2},${-s}`} fill={col} />}</g></g>
        })}
      </>
    )
  }
  if (kind === 'balloons') {
    const cols = [c.acc, '#ef476f', '#ffd166', c.soft, '#06d6a0', '#8b5cf6', '#fb923c']
    const xs = [34, 470, 90, 420, 58, 446, 120, 384]
    return (
      <>
        {xs.map((x, i) => {
          const sc = 0.8 + (i % 3) * 0.18, col = cols[i % cols.length], dur = 15 + (i % 4) * 4, delay = -i * 3.1
          return (
            <g key={i} transform={`translate(${x} 0)`}>
              <g {...A('a-rise', dur, delay, { '--sway': (i % 2 ? 22 : -22) + 'px', transform: `translateY(${120 + i * 70}px)` })}>
                <g transform={`scale(${sc})`}>
                  <path d="M0 50c-12 30 12 54 0 90" stroke={c.ink} strokeWidth="1.6" fill="none" opacity=".5" />
                  <ellipse rx="38" ry="48" fill={col} opacity=".92" /><ellipse cx="-12" cy="-16" rx="9" ry="14" fill="#fff" opacity=".4" />
                  <polygon points="-5,48 5,48 0,57" fill={col} />
                </g>
              </g>
            </g>
          )
        })}
        {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={20 + ((i * 97) % 460)} cy={620 + ((i * 53) % 70)} r={3 + (i % 3) * 2} fill={cols[i % cols.length]} opacity=".8" {...A('a-twinkle', 2.4 + (i % 4) * 0.5, -i * 0.3)} />)}
      </>
    )
  }
  if (kind === 'stars') {
    return (
      <>
        <g transform="translate(88 0)"><g {...A('a-swing', 5, 0, { transformOrigin: '50% 0%' })}><line y1="0" y2="64" stroke={c.ink} strokeWidth="1.5" opacity=".5" /><path d="M0 66a38 38 0 1 0 38 54a30 30 0 1 1-38-54z" fill={c.acc} transform="translate(-14 0)" /></g></g>
        {many(32, seed, (r, i) => { const x = r() * 500, y = r() * 640; if (y > 200 && y < 590 && x > 50 && x < 450) return null; return <polygon key={i} points={starPoints(x, y, 5 + r() * 10)} fill={i % 3 ? c.acc : c.ink} opacity=".75" {...A('a-twinkle', 1.8 + r() * 2.6, -r() * 4)} /> })}
        <line x1="0" y1="0" x2="70" y2="-26" stroke={c.acc} strokeWidth="3" strokeLinecap="round" {...A('a-shoot', 9, 1.5, { opacity: 0 })} />
        {[[40, 690, 70, 34], [150, 700, 58, 40], [260, 692, 82, 46], [360, 700, 62, 30], [450, 690, 72, 38]].map(([x, y, rr, dr], i) => <g key={i} {...A('a-drift', dr, -i * 5, { '--drift': '26px' })}><circle cx={x} cy={y} r={rr} fill={c.soft} /></g>)}
      </>
    )
  }
  if (kind === 'gala') {
    const cols = [c.acc, '#ff9ecb', '#7dd3fc', '#fff', c.acc]
    return (
      <>
        <polygon points="0,0 90,0 230,560" fill={c.acc} opacity=".09" {...A('a-beam', 9, 0, { transformOrigin: '0% 0%' })} />
        <polygon points="500,0 410,0 270,560" fill={c.acc} opacity=".09" {...A('a-beam', 11, -4, { transformOrigin: '100% 0%', animationDirection: 'reverse' })} />
        {[[78, 125, 0], [422, 105, 1.6], [66, 612, 3.2], [434, 632, 4.4]].map(([x, y, d], k) => (
          <g key={k} transform={`translate(${x} ${y}) scale(.78)`}><g {...A('a-burst', 5, d, { opacity: 0.5 })}>
            {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`rotate(${i * 22.5})`}><line y1="-12" y2="-58" stroke={cols[(i + k) % 5]} strokeWidth="2.4" strokeLinecap="round" /><circle cy="-66" r="3" fill={cols[(i + k) % 5]} /></g>)}
          </g></g>
        ))}
        <path d="M44 20H456L480 44V656L456 680H44L20 656V44Z" fill="none" stroke={c.acc} strokeWidth="2.5" pathLength="1000" {...A('a-draw', 2.6, 0)} />
        <path d="M56 34H444L466 56V644L444 666H56L34 644V56Z" fill="none" stroke={c.acc} strokeWidth="1" pathLength="1000" {...A('a-draw', 2.6, 0.4)} />
        {many(14, seed, (r, i) => <polygon key={i} points={starPoints(r() * 500, r() * 700, 4 + r() * 6)} fill={c.acc} {...A('a-twinkle', 1.6 + r() * 2.4, -r() * 4)} />)}
      </>
    )
  }
  if (kind === 'leaves') {
    const side = (m) => (
      <g transform={m ? 'translate(500 0) scale(-1 1)' : ''}>
        <path d="M24 700C70 520 14 380 84 200" stroke={c.acc} strokeWidth="3" fill="none" pathLength="1000" {...A('a-draw', 3, m ? 0.4 : 0)} />
        {[[40, 640, -30], [30, 560, 25], [44, 480, -35], [34, 400, 28], [60, 320, -30], [74, 250, 25]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><g {...A('a-sway', 4 + i * 0.4, -i * 0.7, { transformOrigin: '0% 50%' })}><ellipse cx="22" rx="34" ry="12" fill={i % 2 ? c.soft : c.acc} opacity=".85" transform={`rotate(${a})`} /></g></g>
        ))}
      </g>
    )
    return (
      <>
        {side(false)}{side(true)}
        <line x1="150" y1="40" x2="350" y2="40" stroke={c.acc} strokeWidth="1.5" pathLength="1000" {...A('a-draw', 2, 0.6)} /><line x1="150" y1="660" x2="350" y2="660" stroke={c.acc} strokeWidth="1.5" pathLength="1000" {...A('a-draw', 2, 0.8)} />
        {many(18, seed, (r, i) => <g key={i} transform={`translate(${60 + r() * 380} ${80 + r() * 540})`}><g {...A('a-firefly', 6 + r() * 6, -r() * 8, { '--dx': (r() * 50 - 25) + 'px', '--dy': (r() * 60 - 30) + 'px' })}><circle r="8" fill={c.acc} opacity=".22" /><circle r="2.6" fill={c.acc} /></g></g>)}
      </>
    )
  }
  if (kind === 'diwali') {
    const bulbs = Array.from({ length: 12 }, (_, i) => { const x = 18 + i * 42; return [x, 56 + 26 * Math.sin((x / 500) * Math.PI * 4)] })
    const cols = [c.acc, '#ff6b6b', '#7dd3fc', '#b6f09c', '#f9a8d4']
    return (
      <>
        <Mandala c={c} cx={250} cy={310} big={175} speed={80} />
        <polyline points={bulbs.map((b) => b.join(',')).join(' ')} fill="none" stroke={c.acc} strokeWidth="1.6" opacity=".6" />
        {bulbs.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="10" fill={cols[i % 5]} opacity=".25" {...A('a-twinkle', 1.6, -i * 0.25)} /><circle cx={x} cy={y} r="4.5" fill={cols[i % 5]} {...A('a-twinkle', 1.6, -i * 0.25)} /></g>)}
        {[[58, 0.3], [442, 1.4]].map(([x, d], i) => (
          <g key={i} transform={`translate(${x} 70)`}><g {...A('a-swing', 4.2, -d * 2, { transformOrigin: '50% 0%' })}>
            <line y1="-30" y2="26" stroke={c.acc} strokeWidth="1.4" /><rect x="-14" y="26" width="28" height="9" rx="3" fill={c.acc} /><rect x="-18" y="35" width="36" height="46" rx="14" fill="#e11d48" stroke={c.acc} strokeWidth="2" /><rect x="-12" y="81" width="24" height="7" rx="3" fill={c.acc} />
            <ellipse cy="58" rx="10" ry="16" fill="#ffd166" opacity=".9" {...A('a-flicker', 1.1, -d, { transformOrigin: '50% 100%' })} />
          </g></g>
        ))}
        {[70, 160, 250, 340, 430].map((x, i) => (
          <g key={x} transform={`translate(${x} 652)`}>
            <circle cy="-16" r="30" fill="#ffd166" opacity=".18" {...A('a-breathe', 2.2, -i * 0.5)} />
            <path d="M-24 0Q0 30 24 0Z" fill={c.acc} />
            <path d="M0-30C11-16 9-6 0-3C-9-6-11-16 0-30Z" fill="#ffd166" {...A('a-flicker', 0.9 + (i % 3) * 0.2, -i * 0.3, { transformOrigin: '50% 100%' })} />
          </g>
        ))}
        {many(14, seed, (r, i) => <g key={i} transform={`translate(${30 + r() * 440} 0)`}><path d={spark(0, 0, 6 + r() * 6)} fill={c.acc} opacity=".7" {...A('a-rise', 9 + r() * 9, -r() * 14, { '--sway': (r() * 30 - 15) + 'px', transform: `translateY(${100 + r() * 540}px)` })} /></g>)}
      </>
    )
  }
  if (kind === 'neon') {
    const glow = (col) => ({ '--g': col, filter: `drop-shadow(0 0 5px ${col}) drop-shadow(0 0 10px ${col})` })
    const bars = ['#22d3ee', '#38bdf8', '#818cf8', '#c084fc', '#e879f9', '#f472b6']
    return (
      <>
        {[['#22d3ee', -22, 11, 0], ['#e879f9', 0, 13, -3], ['#facc15', 22, 9, -6]].map(([col, rot, dur, d], i) => (
          <g key={i} transform={`translate(250 120) rotate(${rot})`}><polygon points="-34,0 34,0 150,640" fill={col} opacity=".13" {...A('a-beam', dur, d, { transformOrigin: '50% 0%' })} /></g>
        ))}
        <rect x="22" y="22" width="456" height="656" rx="22" fill="none" stroke={c.acc} strokeWidth="4" {...A('a-hue', 8, 0, glow(c.acc))} />
        <rect x="38" y="38" width="424" height="624" rx="14" fill="none" stroke={c.soft} strokeWidth="2" opacity=".8" {...A('a-hue', 8, -4, glow(c.soft))} />
        <g transform="translate(250 100)">
          <line y1="-100" y2="-46" stroke="#94a3b8" strokeWidth="2" />
          <circle r="46" fill="#1e1b4b" stroke="#c7d2fe" strokeWidth="1.5" opacity=".95" />
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} rx="46" ry="46" fill="none" stroke="#a5b4fc" strokeWidth="1.2" opacity=".7" {...A('a-spinY', 4, -i * 0.8)} />)}
          {[-24, 0, 24].map((y) => <ellipse key={y} cy={y} rx={Math.sqrt(46 * 46 - y * y)} ry="6" fill="none" stroke="#a5b4fc" strokeWidth="1" opacity=".6" />)}
          {[[-18, -14], [14, -22], [22, 10], [-8, 24], [0, -2]].map(([x, y], i) => <path key={i} d={spark(x, y, 5)} fill="#fff" {...A('a-twinkle', 1.4, -i * 0.3)} />)}
        </g>
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={26 + i * 23.4} y="600" width="14" height="76" rx="4" fill={bars[i % 6]} opacity=".85" {...A('a-bars', 0.7 + ((i * 37) % 10) / 12, -i * 0.17, { transformOrigin: '50% 100%' })} />)}
      </>
    )
  }
  if (kind === 'hearts') {
    const wave = 'M0 650Q62 620 125 650T250 650T375 650T500 650T625 650T750 650T875 650T1000 650V710H0Z'
    return (
      <>
        <g {...A('a-wave', 9, 0)}><path d={wave} fill={c.soft} opacity=".75" /></g>
        <g {...A('a-wave', 14, -3, { animationDirection: 'reverse' })}><path d={wave} fill={c.acc} opacity=".35" transform="translate(0 22)" /></g>
        <rect x="24" y="24" width="452" height="652" rx="26" fill="none" stroke={c.acc} strokeWidth="2" pathLength="1000" {...A('a-draw', 2.8, 0)} />
        {[[24, 24], [476, 24]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(.9)`}><path d={HEART} fill={c.acc} {...A('a-breathe', 1.8, -i * 0.9)} /></g>)}
        {many(18, seed, (r, i) => (
          <g key={i} transform={`translate(${30 + r() * 440} 0)`}><g {...A('a-rise', 12 + r() * 12, -r() * 22, { '--sway': (r() * 50 - 25) + 'px', transform: `translateY(${60 + r() * 600}px)` })}>
            <path d={HEART} fill={i % 2 ? c.acc : c.soft} opacity=".65" transform={`scale(${0.7 + r() * 1.1})`} /></g></g>
        ))}
        {many(30, seed + 5, (r, i) => <path key={i} d={spark(r() * 500, r() * 640, 3 + r() * 5)} fill={i % 2 ? '#fff' : c.acc} {...A('a-twinkle', 1.4 + r() * 2.4, -r() * 4)} />)}
      </>
    )
  }
  if (kind === 'mandala') {
    const cols = [c.acc, '#ff4d6d', '#2ec4b6', '#ffd166']
    return (
      <>
        <Mandala c={c} cx={250} cy={330} big={200} speed={110} colors={[c.acc, '#ff9ecb', '#2ec4b6']} />
        <path d="M-10 22Q250 120 510 22" stroke={c.ink} strokeWidth="2" fill="none" opacity=".55" />
        {Array.from({ length: 12 }, (_, i) => { const x = 14 + i * 43, y = 22 + 49 * Math.sin((x / 500) * Math.PI); return <g key={i} transform={`translate(${x} ${y})`}><g {...A('a-swing', 2.8 + (i % 3) * 0.5, -i * 0.35, { transformOrigin: '50% 0%' })}><path d="M-15 0H15L0 40Z" fill={cols[i % 4]} /></g></g> })}
        {[24, 476].map((x, k) => (
          <g key={x} transform={`translate(${x} 84)`}><g {...A('a-sway', 5, -k * 2, { transformOrigin: '50% 0%' })}>
            <line y1="-90" y2="400" stroke={c.acc} strokeWidth="1.5" opacity=".6" />
            {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(0 ${i * 34})`}><circle r="9" fill={i % 2 ? '#ff8c00' : '#ffd166'} /><circle r="3.4" fill="#7a0f4b" opacity=".7" /></g>)}
          </g></g>
        ))}
        {many(16, seed, (r, i) => <ellipse key={i} cx={r() * 500} cy="0" rx="5" ry="9" fill={i % 2 ? '#ff8c00' : '#ffd166'} opacity=".85" {...A('a-fall', 9 + r() * 8, -r() * 16, { '--sway': (r() * 90 - 45) + 'px', '--rot': (360 + r() * 360) + 'deg', transform: `translate(0px, ${r() * 700}px)` })} />)}
      </>
    )
  }
  return null
}

// ---------- the invitation ----------
// Animated by default: moving decorations, and text that fades in one line at a time.
// thumb: a still picture for the template gallery.
export default function InviteCard({ design, event, thumb = false }) {
  const d = resolveDesign(design)
  const c = d.palette
  const title = (d.title || '').trim() || event.title || 'Your event'
  const style = { '--bg': c.bg, '--ink': c.ink, '--acc': c.acc, '--soft': c.soft, '--head': d.font.head, '--s': d.scale }
  const where = [event.venue_name, event.venue_address].filter(Boolean)
  const t = makeT(d.lang)
  const photo = safeMedia(d.photo)
  let n = 0
  const st = () => ({ '--i': n++ })
  return (
    <div className={`inv t-${d.tpl.id} f-${d.font.kind} l-${d.lang} al-${d.align}${d.animate && !thumb ? ' anim' : ''}${thumb ? ' thumb' : ''}`} style={style}>
      <svg className="inv-decor" viewBox="0 0 500 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="500" height="700" fill={c.bg} />
        <Decor kind={d.tpl.decor} c={c} seed={hash(d.tpl.id)} />
      </svg>
      <div className="inv-body">
        {d.headline && <div className="inv-kicker" style={st()}>{d.headline}</div>}
        {photo && <div className={'inv-photo pf-' + d.tpl.photo} style={st()}><img src={photo} alt="" /></div>}
        <h2 className="inv-title" style={st()}>{title}</h2>
        {d.subtitle && <div className="inv-sub" style={st()}>{d.subtitle}</div>}
        {event.starts_at && <div className="inv-when" style={st()}><b>{longDate(event.starts_at, d.lang)}</b><span>{t('onwards', { time: timeOnly(event.starts_at, d.lang) })}</span></div>}
        {where.length > 0 && <div className="inv-where" style={st()}>{where.map((w, i) => <span key={i}>{w}</span>)}</div>}
        {d.message && <p className="inv-msg" style={st()}>{d.message}</p>}
        {d.dressCode && <div className="inv-dress" style={st()}>{t('dress', { x: d.dressCode })}</div>}
        {(event.hosts || d.hostLine) && <div className="inv-host" style={st()}>{d.hostLine} {event.hosts}</div>}
      </div>
    </div>
  )
}
