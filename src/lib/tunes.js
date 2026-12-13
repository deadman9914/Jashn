// Four short tunes that are made in the browser with the Web Audio API, so there are no music files to download or license.
// Each one loops. They are simple on purpose: a host can also upload their own audio file.
export const TUNES = [
  { id: 'bells', name: 'Soft bells', desc: 'Calm and gentle' },
  { id: 'shehnai', name: 'Celebration', desc: 'A festive, Indian-style melody' },
  { id: 'romance', name: 'Romantic', desc: 'Warm, flowing notes' },
  { id: 'dhol', name: 'Dance beat', desc: 'Upbeat, for sangeet and parties' },
]
export const stats = { notes: 0 } // how many notes have been played (used by the tests)

const hz = (root, semis) => root * Math.pow(2, semis / 12)

function tone(ctx, out, { type = 'sine', f, t, dur = 0.1, gain = 0.2, attack = 0.01, release = 0.4, bend }) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t)
  if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setValueAtTime(gain, t + Math.max(attack, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release)
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + release + 0.05); stats.notes++
}
const bell = (ctx, out, f, t, gain = 0.2) => { tone(ctx, out, { f, t, gain, attack: 0.004, dur: 0.02, release: 1.9 }); tone(ctx, out, { f: f * 2.01, t, gain: gain * 0.32, attack: 0.004, dur: 0.02, release: 1.0 }); tone(ctx, out, { f: f * 3.99, t, gain: gain * 0.1, attack: 0.004, dur: 0.02, release: 0.5 }) }
const pad = (ctx, out, f, t, dur, gain) => tone(ctx, out, { type: 'triangle', f, t, gain, attack: 0.6, dur, release: 1.2 })
const pluck = (ctx, out, f, t, gain = 0.16) => tone(ctx, out, { type: 'triangle', f, t, gain, attack: 0.005, dur: 0.05, release: 0.35 })
function reed(ctx, out, f, t, dur, gain = 0.1) {
  const o = ctx.createOscillator(), filt = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain()
  o.type = 'sawtooth'; o.frequency.value = f; filt.type = 'lowpass'; filt.frequency.value = 2100; filt.Q.value = 2
  lfo.frequency.value = 5.6; lg.gain.value = f * 0.011; lfo.connect(lg); lg.connect(o.frequency)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.07); g.gain.setValueAtTime(gain, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.18)
  o.connect(filt); filt.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t + dur + 0.25); lfo.stop(t + dur + 0.25); stats.notes++
}
const kick = (ctx, out, t, gain = 0.85) => tone(ctx, out, { f: 160, bend: 45, t, dur: 0.13, gain, attack: 0.002, release: 0.12 })
function hit(ctx, out, noise, t, hp, gain, dur) {
  const s = ctx.createBufferSource(), filt = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noise; filt.type = 'highpass'; filt.frequency.value = hp
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(filt); filt.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02); stats.notes++
}

const C5 = 523.25, D4 = 293.66, C4 = 261.63, A3 = 220
const SONGS = {
  bells: {
    stepLen: 60 / 72 / 2,
    play(ctx, out, noise, step, t) {
      const m = [0, null, 4, null, 7, null, 4, 2, 0, null, 2, 4, 7, null, 9, null, 7, null, 4, null, 2, 4, 2, null, 0, null, -3, null, 0, null, null, null]
      const n = m[step % 32]
      if (n !== null) bell(ctx, out, hz(C5, n), t, 0.2)
      if (step % 8 === 0) { const ch = [[-12, -8, -5], [-15, -12, -8], [-19, -15, -12], [-17, -13, -10]][Math.floor((step % 32) / 8)]; ch.forEach((s) => pad(ctx, out, hz(C5, s), t, 2.6, 0.045)) }
    },
  },
  shehnai: {
    stepLen: 60 / 84 / 2,
    play(ctx, out, noise, step, t) {
      const phrase = { 0: [0, 2], 2: [1, 1], 3: [4, 1], 4: [5, 2], 6: [7, 2], 8: [5, 1], 9: [4, 1], 10: [1, 2], 12: [0, 3], 16: [4, 1], 17: [5, 1], 18: [7, 2], 20: [8, 1], 21: [7, 1], 22: [5, 2], 24: [4, 1], 25: [1, 1], 26: [0, 4] }
      const e = phrase[step % 32]
      if (e) reed(ctx, out, hz(D4, e[0]), t, e[1] * (60 / 84 / 2) * 0.92, 0.1)
      if (step % 16 === 0) { tone(ctx, out, { type: 'triangle', f: D4 / 4, t, gain: 0.08, attack: 0.5, dur: 5, release: 1 }); tone(ctx, out, { type: 'triangle', f: (D4 / 4) * 1.5, t, gain: 0.05, attack: 0.5, dur: 5, release: 1 }) }
    },
  },
  romance: {
    stepLen: 60 / 92 / 2,
    play(ctx, out, noise, step, t) {
      const chords = [[0, 4, 7, 12, 16, 12, 7, 4], [-3, 0, 4, 9, 12, 9, 4, 0], [-7, -3, 0, 5, 9, 5, 0, -3], [-5, -1, 2, 7, 11, 7, 2, -1]]
      const c = chords[Math.floor((step % 32) / 8)], i = step % 8
      tone(ctx, out, { type: 'triangle', f: hz(C4, c[i]), t, gain: 0.15, attack: 0.012, dur: 0.1, release: 0.9 })
      tone(ctx, out, { f: hz(C4, c[i] + 12), t, gain: 0.05, attack: 0.012, dur: 0.1, release: 0.7 })
      if (i === 0) tone(ctx, out, { f: hz(C4, c[0] - 12), t, gain: 0.14, attack: 0.05, dur: 1.2, release: 0.8 })
    },
  },
  dhol: {
    stepLen: 60 / 108 / 4,
    play(ctx, out, noise, step, t) {
      const s = step % 16
      if ([0, 3, 8, 10].includes(s)) kick(ctx, out, t)
      if ([4, 12].includes(s)) hit(ctx, out, noise, t, 3200, 0.3, 0.09)
      if ([6, 14].includes(s)) hit(ctx, out, noise, t, 1800, 0.22, 0.07)
      if (s % 2 === 0) hit(ctx, out, noise, t, 7000, 0.07, 0.03)
      const mel = { 0: 0, 2: 3, 3: 5, 6: 7, 8: 5, 10: 3, 11: 0, 14: -2 }
      if (mel[s] !== undefined) pluck(ctx, out, hz(A3, mel[s]), t, 0.17)
      if (s === 0) tone(ctx, out, { f: 55, t, gain: 0.16, attack: 0.02, dur: 1.5, release: 0.3 })
    },
  },
}

export function createPlayer(id) {
  const song = SONGS[id] || SONGS.bells
  let ctx = null, timer = null, master = null
  return {
    get playing() { return Boolean(ctx) },
    start() {
      if (ctx) return true
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
      if (!AC) return false
      ctx = new AC()
      if (ctx.state === 'suspended') ctx.resume()
      master = ctx.createGain(); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2)
      const delay = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain()
      delay.delayTime.value = 0.32; fb.gain.value = 0.28; wet.gain.value = 0.3
      master.connect(ctx.destination); master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination)
      const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      let step = 0, next = ctx.currentTime + 0.1
      const tick = () => { while (ctx && next < ctx.currentTime + 0.3) { song.play(ctx, master, noise, step, next); next += song.stepLen; step++ } }
      tick(); timer = setInterval(tick, 40)
      return true
    },
    stop() {
      if (!ctx) return
      clearInterval(timer)
      const c = ctx, m = master
      ctx = null
      try { m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.35) } catch { /* ignore */ }
      setTimeout(() => c.close().catch(() => {}), 450)
    },
  }
}
