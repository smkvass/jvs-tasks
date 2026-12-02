let ctx, rain, muted = false
const C = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)())
const noise = (c, sec) => {
  const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource(); s.buffer = b; return s
}
export function startRain() {
  try {
    const c = C(); if (c.state === 'suspended') c.resume(); if (rain) return
    const s = noise(c, 2), f = c.createBiquadFilter(); s.loop = true
    f.type = 'lowpass'; f.frequency.value = 1400
    rain = c.createGain(); rain.gain.value = muted ? 0 : 0.07
    s.connect(f).connect(rain).connect(c.destination); s.start()
  } catch {}
}
export function setMuted(m) { muted = m; if (rain) rain.gain.value = m ? 0 : 0.07 }
export function thunder() {
  if (muted || !ctx) return
  const s = noise(ctx, 3), f = ctx.createBiquadFilter(), g = ctx.createGain()
  f.type = 'lowpass'; f.frequency.value = 220
  g.gain.setValueAtTime(0.9, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.8)
  s.connect(f).connect(g).connect(ctx.destination); s.start()
}
export function click() {
  if (muted || !ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = 'square'; o.frequency.value = 900 + Math.random() * 300
  g.gain.setValueAtTime(0.025, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04)
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.05)
}
