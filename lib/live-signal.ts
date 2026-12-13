/**
 * Live Signal — the generative field behind the page and the per-card
 * illustrations, ported from the design file. Canvas 2D, no dependencies.
 *
 * Everything drawn is illustration, never data: no line on screen encodes a
 * number. The only live value on the site is the Nairobi clock in the header.
 *
 * Motion rules:
 *   - prefers-reduced-motion renders one composed still frame and stops.
 *   - The header's pause button sets `html.paused`; this engine listens for
 *     `gb:motion` and freezes on the current frame.
 *   - The loop stops while the tab is hidden, and only visible card canvases
 *     are drawn each frame.
 *
 * `startLiveSignal()` scans the current page, starts the loop and returns a
 * cleanup function. The layout calls it again after each client navigation.
 */

type Ctx = CanvasRenderingContext2D
type Draw = (g: Ctx, w: number, h: number, t: number, small: boolean) => void

interface Art {
  c: HTMLCanvasElement
  x: Ctx
  type: string
  small: boolean
  w: number
  h: number
  vis: boolean
}

interface Mode {
  amp: number
  alpha: number
  speed: number
  sq: number
  bias: number
}

const MODES: Record<string, Mode> = {
  hero: { amp: 1, alpha: 1, speed: 1, sq: 0, bias: 1 },
  work: { amp: 0.55, alpha: 0.5, speed: 0.8, sq: 0, bias: 0 },
  practice: { amp: 0.35, alpha: 0.32, speed: 0.7, sq: 0, bias: 0 },
  writing: { amp: 0.22, alpha: 0.24, speed: 0.5, sq: 0, bias: 0 },
  record: { amp: 0.5, alpha: 0.3, speed: 0.45, sq: 1, bias: 0 },
  elsewhere: { amp: 0.18, alpha: 0.2, speed: 0.4, sq: 0.5, bias: 0 },
  photographs: { amp: 0.25, alpha: 0.22, speed: 0.5, sq: 0, bias: 0 },
  faq: { amp: 0.12, alpha: 0.16, speed: 0.35, sq: 0, bias: 0 },
  // Long-form reading: the quietest marked mode, so lines never compete
  // with body copy.
  reading: { amp: 0.1, alpha: 0.1, speed: 0.3, sq: 0, bias: 0 },
  contact: { amp: 1, alpha: 0.95, speed: 1.15, sq: 0, bias: 0 },
  footer: { amp: 0.15, alpha: 0.8, speed: 0.3, sq: 0, bias: 0 },
  // Pages without marked sections (articles, references) get a calm field
  // that never competes with reading.
  page: { amp: 0.16, alpha: 0.18, speed: 0.35, sq: 0, bias: 0 },
}

/** Time offsets that give each illustration a composed still frame. */
const STILL: Record<string, number> = {
  ring: 4.6,
  reroute: 2.2,
  broadcast: 1.6,
  sparse: 7.4,
  pulse: 1.1,
  scan: 2.4,
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const sm = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}
const ease = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 3)
const seed = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
function rgba(hex: string, a: number) {
  let h = hex.replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/** Set after the first start, so client navigations skip the field's draw-on. */
let started = false

export function startLiveSignal(): () => void {
  const root = document.documentElement
  const field = document.getElementById('field') as HTMLCanvasElement | null
  if (!field) return () => {}
  const fx = field.getContext('2d')
  if (!fx) return () => {}

  // Listeners are removed one by one on cleanup rather than through an
  // AbortSignal, which older Safari and Chrome ignore.
  const removers: (() => void)[] = []
  const listen = (
    target: EventTarget,
    type: string,
    fn: EventListener,
    opts?: AddEventListenerOptions
  ) => {
    target.addEventListener(type, fn, opts)
    removers.push(() => target.removeEventListener(type, fn, opts))
  }
  const observers: { disconnect(): void }[] = []

  const RM = window.matchMedia('(prefers-reduced-motion: reduce)')
  let storedMotion: string | null = null
  try {
    storedMotion = localStorage.getItem('gb-motion')
  } catch {}
  // Data saver, or a very low-memory phone: composed still frames only.
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean }
    deviceMemory?: number
  }
  const lowPower = !!nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2
  // An explicit "play" from the header overrides the OS setting.
  let reduced = (RM.matches && storedMotion !== 'on') || lowPower
  let userPaused = root.classList.contains('paused')
  const DPR = Math.min(2, window.devicePixelRatio || 1)
  // The field is a soft background; on touch screens it draws at 1x.
  const FIELD_DPR = window.matchMedia('(pointer: coarse)').matches ? 1 : DPR

  const C: Record<string, string> = {}
  const readColors = () => {
    const s = getComputedStyle(root)
    for (const k of ['signal', 'line', 'rule', 'muted', 'ink', 'bg']) {
      C[k] = s.getPropertyValue(`--${k}`).trim()
    }
  }
  readColors()
  const monoFont = getComputedStyle(root).getPropertyValue('--f-mono')

  /* ---------- global field ---------- */
  let W = 0
  let H = 0
  let lines: { b: number; ph: number; a: number; k: number; sig: boolean }[] = []
  const sizeField = () => {
    W = innerWidth
    H = innerHeight
    field.width = Math.round(W * FIELD_DPR)
    field.height = Math.round(H * FIELD_DPR)
    fx.setTransform(FIELD_DPR, 0, 0, FIELD_DPR, 0, 0)
    const n = W < 700 ? 14 : 24
    lines = []
    for (let i = 0; i < n; i++) {
      lines.push({
        b: (i + 0.5) / n,
        ph: seed(i) * 6.283,
        a: 0.45 + seed(i + 9) * 0.55,
        k: 0.6 + seed(i + 3) * 0.8,
        sig: i % 5 === 2,
      })
    }
  }

  const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
  const footer = document.querySelector<HTMLElement>('.ft')
  const defaultMode = secs.length ? 'hero' : 'page'
  if (footer) secs.push(footer)
  const cur: Mode = { ...MODES[defaultMode] }
  let conv = 0

  const knots = (
    [
      ['knot-work', 0.36, false],
      ['knot-cta', 0.3, false],
      ['knot-end', 4, true],
    ] as const
  ).map(([id, pw, end]) => ({ el: document.getElementById(id), pw, end }))

  let px = -1e4
  let py = -1e4
  let pstr = 0
  let pon = false
  if (window.matchMedia('(pointer: fine)').matches) {
    listen(
      window,
      'pointermove',
      (e) => {
        px = (e as PointerEvent).clientX
        py = (e as PointerEvent).clientY
        pon = true
      },
      { passive: true }
    )
    listen(root, 'mouseleave', () => (pon = false))
  }

  let reveal = reduced || started ? 1 : 0
  started = true
  let simT = 0
  let last = performance.now()

  /*
   * Section and knot positions in document coordinates, measured on resize
   * and whenever the page's height changes, so a frame only reads scrollY
   * instead of forcing layout with getBoundingClientRect.
   */
  let secBox: { top: number; bottom: number; mode: string }[] = []
  let knotBox: { top: number; h: number; pw: number; end: boolean }[] = []
  const measure = () => {
    const y = scrollY
    secBox = secs.map((sec) => {
      const r = sec.getBoundingClientRect()
      return {
        top: r.top + y,
        bottom: r.bottom + y,
        mode:
          sec.getAttribute('data-section') ||
          (sec === footer && defaultMode === 'hero' ? 'footer' : defaultMode),
      }
    })
    knotBox = knots
      .filter((k) => k.el)
      .map((k) => {
        const r = k.el!.getBoundingClientRect()
        return { top: r.top + y, h: r.height, pw: k.pw, end: k.end }
      })
  }

  const currentMode = () => {
    const mid = scrollY + H * 0.5
    for (const b of secBox) if (b.top <= mid && b.bottom > mid) return b.mode
    return defaultMode
  }

  const knotState = () => {
    let best = { c: 0, ay: H * 0.5, pw: 0.36 }
    const y = scrollY
    for (const k of knotBox) {
      const r = { top: k.top - y, height: k.h }
      const cy = r.top + r.height / 2
      let c = k.end
        ? 1 - clamp((r.top - H * 0.8) / (H * 0.4), 0, 1)
        : 1 - clamp(Math.abs(cy - H * 0.5) / (H * 0.62), 0, 1)
      c = sm(0, 1, c)
      if (c > best.c) best = { c, ay: cy, pw: k.pw }
    }
    return best
  }

  const drawField = (t: number) => {
    const mode = MODES[currentMode()] || MODES[defaultMode]
    // Eases between section moods; faster than the design's 0.06 so a jump
    // into a reading section does not drag hero-strength lines over text.
    for (const p of Object.keys(cur) as (keyof Mode)[]) cur[p] += (mode[p] - cur[p]) * 0.12
    const ks = knotState()
    conv += (ks.c - conv) * 0.12
    pstr += ((pon ? 1 : 0) - pstr) * 0.08
    fx.clearRect(0, 0, W, H)
    const A = Math.min(64, H * 0.07)
    const S = W < 700 ? 8 : 10
    const xmax = reveal * W * 1.15
    const ax = W * 0.5
    const pw = W * ks.pw
    for (const L of lines) {
      const by = H * (0.06 + 0.88 * L.b)
      fx.beginPath()
      let hx = 0
      let hy = 0
      for (let x = 0; x <= W + S; x += S) {
        if (x > xmax) break
        const env = cur.bias > 0 ? 1 - cur.bias * 0.6 + cur.bias * 0.6 * sm(0, W * 0.72, x) : 1
        let w =
          Math.sin(x * 0.0042 * L.k + t * 0.55 * cur.speed + L.ph) * 0.65 +
          Math.sin(x * 0.011 * L.k - t * 0.8 * cur.speed + L.ph * 2.1) * 0.35
        if (cur.sq > 0.01) w = w * (1 - cur.sq) + cur.sq * Math.tanh(w * 7) * 0.75
        let y = by + w * cur.amp * A * L.a * env
        const pin = conv * Math.exp(-Math.pow((x - ax) / pw, 2))
        const ty = ks.ay + (L.b - 0.5) * 10 + w * 4
        y = y * (1 - pin) + ty * pin
        if (pstr > 0.01) {
          const dx = x - px
          const dy = y - py
          const f = Math.exp(-(dx * dx + dy * dy) / 12100)
          y += (dy >= 0 ? 1 : -1) * f * 26 * pstr
        }
        if (x === 0) fx.moveTo(x, y)
        else fx.lineTo(x, y)
        hx = x
        hy = y
      }
      let al = cur.alpha * (L.sig ? 0.85 : 0.32) * (0.6 + 0.4 * conv * (L.sig ? 0 : 1) + (L.sig ? 0.4 : 0))
      al = clamp(al, 0, 1)
      const col = L.sig ? C.signal : C.line
      if (cur.bias > 0.02) {
        const lo = al * (1 - cur.bias * (W < 900 ? 0.8 : 0.72))
        const gr = fx.createLinearGradient(0, 0, W, 0)
        if (W < 900) {
          gr.addColorStop(0, rgba(col, lo))
          gr.addColorStop(1, rgba(col, lo))
        } else {
          gr.addColorStop(0, rgba(col, lo))
          gr.addColorStop(0.5, rgba(col, lo))
          gr.addColorStop(0.64, rgba(col, al))
          gr.addColorStop(1, rgba(col, al))
        }
        fx.strokeStyle = gr
      } else fx.strokeStyle = rgba(col, al)
      fx.lineWidth = L.sig ? 1.4 : 1
      fx.stroke()
      if (reveal < 1 && L.sig) {
        fx.fillStyle = C.signal
        fx.beginPath()
        fx.arc(hx, hy, 2.6, 0, 6.283)
        fx.fill()
      }
    }
  }

  /* ---------- per-card illustrations ---------- */
  const DRAW: Record<string, Draw> = {
    // A badge that expires: the ring draws on, holds, then retracts.
    ring(g, w, h, t, small) {
      const cx = small ? w * 0.8 : w * 0.56
      const cy = small ? h * 0.5 : h * 0.44
      const R = small ? h * 0.3 : Math.min(w, h) * 0.27
      g.lineWidth = 1
      g.strokeStyle = rgba(C.line, 0.22)
      for (let r = R * 0.45; r < (small ? w : R * 2.3); r += R * 0.3) {
        g.beginPath()
        g.arc(cx, cy, r, 0, 6.283)
        g.stroke()
      }
      const T = 8
      const p = (t % T) / T
      let draw: number
      let ret = 0
      if (p < 0.45) draw = ease(p / 0.45)
      else if (p < 0.72) draw = 1
      else {
        draw = 1
        ret = ease((p - 0.72) / 0.28)
      }
      const n = small ? 48 : 84
      for (let j = 0; j < n; j++) {
        const f = j / n
        if (f > draw || f < ret) continue
        const an = -Math.PI / 2 + f * 6.283
        const r1 = R * 1.1
        const r2 = R * (j % 6 === 0 ? 1.22 : 1.15)
        g.strokeStyle = rgba(ret > 0 ? C.line : C.signal, ret > 0 ? 0.5 : 0.8)
        g.beginPath()
        g.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1)
        g.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2)
        g.stroke()
      }
      if (draw > ret) {
        g.lineWidth = small ? 2 : 3
        g.strokeStyle = ret > 0 ? rgba(C.signal, 1 - ret * 0.7) : C.signal
        g.beginPath()
        g.arc(cx, cy, R, -Math.PI / 2 + ret * 6.283, -Math.PI / 2 + draw * 6.283)
        g.stroke()
      }
      g.lineWidth = 1
      g.setLineDash([3, 5])
      g.lineDashOffset = -t * 8
      g.strokeStyle = rgba(C.line, 0.6)
      g.beginPath()
      g.arc(cx, cy, R * 0.72, 0, 6.283)
      g.stroke()
      g.setLineDash([])
      const hold = p > 0.45 && p < 0.72 ? 1 : 0
      g.fillStyle = rgba(C.signal, 0.18 + 0.5 * hold)
      g.beginPath()
      g.arc(cx, cy, R * 0.16, 0, 6.283)
      g.fill()
    },
    // Every route arrives: old URLs re-sort onto new ones and all land.
    reroute(g, w, h, t) {
      const n = 12
      const x0 = w * 0.06
      const x1 = w * 0.9
      const cyc = Math.floor(t / 6)
      const fr = ease((t % 6) / 1.6)
      const perm = (c: number, i: number) => Math.floor(seed(c * 31 + i * 7) * n * 1000)
      const order = (c: number) => {
        const a: [number, number][] = []
        for (let i = 0; i < n; i++) a.push([perm(c, i), i])
        a.sort((p, q) => p[0] - q[0])
        const o: number[] = []
        a.forEach((v, k) => (o[v[1]] = k))
        return o
      }
      const o0 = order(cyc - 1)
      const o1 = order(cyc)
      g.lineWidth = 1
      g.strokeStyle = C.signal
      g.beginPath()
      g.moveTo(x1, h * 0.14)
      g.lineTo(x1, h * 0.86)
      g.stroke()
      for (let i = 0; i < n; i++) {
        const ys = h * (0.16 + (0.68 * i) / (n - 1))
        const tt = o0[i] + (o1[i] - o0[i]) * fr
        const yt = h * (0.18 + (0.64 * tt) / (n - 1))
        const xb = w * (0.28 + 0.42 * (seed(i + cyc * 3) * 0.6 + seed(i) * 0.4))
        g.beginPath()
        g.moveTo(x0, ys)
        const rr = Math.min(10, Math.abs(yt - ys) / 2)
        if (rr > 1) {
          g.arcTo(xb, ys, xb, yt, rr)
          g.arcTo(xb, yt, x1, yt, rr)
        } else g.lineTo(xb, ys)
        g.lineTo(x1, yt)
        g.strokeStyle = rgba(C.line, 0.45)
        g.setLineDash([])
        g.stroke()
        const Lp = xb - x0 + Math.abs(yt - ys) + (x1 - xb)
        g.setLineDash([18, Lp + 40])
        g.lineDashOffset = -(((t * 0.22 + seed(i + 5)) % 1) * (Lp + 58)) + 18
        g.strokeStyle = C.signal
        g.lineWidth = 1.6
        g.stroke()
        g.lineWidth = 1
        g.setLineDash([])
        g.fillStyle = C.signal
        g.beginPath()
        g.arc(x1, yt, 2.2, 0, 6.283)
        g.fill()
        g.fillStyle = rgba(C.line, 0.7)
        g.fillRect(x0 - 2, ys - 2, 4, 4)
      }
    },
    // A mast and its carrier wave.
    broadcast(g, w, h, t) {
      const mx = w * 0.16
      const my = h * 0.6
      const maxR = Math.hypot(w, h) * 0.9
      for (let k = 0; k < 7; k++) {
        const r = ((t * 0.12 + k / 7) % 1) * maxR
        const al = (1 - r / maxR) * 0.75
        g.strokeStyle = rgba(k % 3 === 0 ? C.signal : C.line, al)
        g.lineWidth = k % 3 === 0 ? 1.4 : 1
        g.beginPath()
        g.arc(mx, my, r, -1.1, 1.1)
        g.stroke()
      }
      g.strokeStyle = C.signal
      g.lineWidth = 1.5
      g.beginPath()
      for (let x = mx; x <= w; x += 3) {
        const u = (x - mx) / (w - mx)
        const e = Math.sin(u * Math.PI) * 0.9 + 0.1
        const y =
          my +
          (Math.sin(x * 0.05 - t * 3) * 0.55 +
            Math.sin(x * 0.13 + t * 1.7) * 0.3 +
            Math.sin(x * 0.021 - t * 0.9) * 0.15) *
            h *
            0.16 *
            e *
            (0.7 + 0.3 * Math.sin(t * 0.7))
        if (x === mx) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.stroke()
      g.strokeStyle = rgba(C.line, 0.9)
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(mx, my)
      g.lineTo(mx - 10, h * 0.92)
      g.moveTo(mx, my)
      g.lineTo(mx + 10, h * 0.92)
      g.moveTo(mx - 6, h * 0.78)
      g.lineTo(mx + 6, h * 0.78)
      g.stroke()
      g.fillStyle = C.signal
      g.beginPath()
      g.arc(mx, my, 3, 0, 6.283)
      g.fill()
    },
    // A weak connection: packets advance in steps, with pauses.
    sparse(g, w, h, t) {
      g.fillStyle = rgba(C.line, 0.3)
      for (let gx = 20; gx < w; gx += 28) for (let gy = 20; gy < h; gy += 28) g.fillRect(gx, gy, 1, 1)
      const ys = [0.32, 0.5, 0.68]
      for (let i = 0; i < 3; i++) {
        const y = h * ys[i]
        g.strokeStyle = rgba(C.line, 0.55)
        g.setLineDash([2, 7])
        g.beginPath()
        g.moveTo(w * 0.06, y)
        g.lineTo(w * 0.94, y)
        g.stroke()
        g.setLineDash([])
        const u = t * 0.16 + i * 0.37
        const st = Math.floor(u)
        const f = u - st
        const mv = sm(0, 0.4, f)
        const pos = ((st + mv) * 0.21 + seed(i * 5)) % 1
        const x = w * 0.06 + pos * w * 0.88
        g.strokeStyle = rgba(C.signal, 0.35)
        g.beginPath()
        g.moveTo(Math.max(w * 0.06, x - 40 * (f < 0.4 ? 1 : 0)), y)
        g.lineTo(x, y)
        g.stroke()
        g.fillStyle = C.signal
        g.fillRect(x - 4, y - 4, 8, 8)
        g.strokeStyle = rgba(C.signal, 0.35 * (1 - f))
        g.strokeRect(x - 9, y - 9, 18, 18)
      }
      g.fillStyle = rgba(C.line, 0.8)
      g.fillRect(w * 0.06 - 3, h * 0.26, 2, h * 0.48)
      g.fillRect(w * 0.94 + 1, h * 0.26, 2, h * 0.48)
    },
    // Request out, callback back.
    pulse(g, w, h, t) {
      const ax = w * 0.18
      const bx = w * 0.82
      const y = h * 0.4
      const ch = h * 0.16
      const cl = h * 0.66
      const q = (p0: number, c: number, p1: number, u: number) => {
        const v = 1 - u
        return v * v * p0 + 2 * v * u * c + u * u * p1
      }
      g.lineWidth = 1
      g.setLineDash([3, 6])
      g.strokeStyle = rgba(C.line, 0.6)
      g.beginPath()
      g.moveTo(ax, y)
      g.quadraticCurveTo(w / 2, ch - h * 0.1, bx, y)
      g.stroke()
      g.beginPath()
      g.moveTo(bx, y)
      g.quadraticCurveTo(w / 2, cl + h * 0.1, ax, y)
      g.stroke()
      g.setLineDash([])
      const T = 4.2
      const p = (t % T) / T
      const trail = (up: boolean, u0: number) => {
        g.lineWidth = 2
        g.strokeStyle = C.signal
        g.beginPath()
        for (let s = 0; s <= 14; s++) {
          const u = clamp(u0 - s * 0.018, 0, 1)
          const X = up ? q(ax, w / 2, bx, u) : q(bx, w / 2, ax, u)
          const Y = up ? q(y, ch - h * 0.1, y, u) : q(y, cl + h * 0.1, y, u)
          if (s === 0) g.moveTo(X, Y)
          else g.lineTo(X, Y)
        }
        g.stroke()
        g.lineWidth = 1
      }
      if (p < 0.42) trail(true, ease(p / 0.42))
      else if (p > 0.55 && p < 0.95) trail(false, ease((p - 0.55) / 0.4))
      const node = (x: number, flash: number, label: string) => {
        g.fillStyle = C.bg
        g.strokeStyle = C.signal
        g.lineWidth = 1.5
        g.beginPath()
        g.arc(x, y, 9, 0, 6.283)
        g.fill()
        g.stroke()
        g.fillStyle = C.signal
        g.beginPath()
        g.arc(x, y, 3.5, 0, 6.283)
        g.fill()
        if (flash > 0) {
          g.strokeStyle = rgba(C.signal, 1 - flash)
          g.beginPath()
          g.arc(x, y, 9 + flash * 36, 0, 6.283)
          g.stroke()
        }
        g.fillStyle = C.muted
        g.font = `11px ${monoFont}`
        g.textAlign = 'center'
        g.fillText(label, x, y + 30)
      }
      const fb = p >= 0.42 && p < 0.62 ? (p - 0.42) / 0.2 : 0
      const fa = p >= 0.95 || p < 0.12 ? (p >= 0.95 ? p - 0.95 : p + 0.05) / 0.17 : 0
      node(ax, fa, 'REQUEST')
      node(bx, fb, 'CALLBACK')
      g.fillStyle = C.muted
      g.font = `10px ${monoFont}`
      g.textAlign = 'center'
      g.fillText('→', w / 2, ch - h * 0.02 + 4)
      g.fillText('←', w / 2, cl + h * 0.04 + 4)
    },
    // The portrait "received" as signal: a slow scan bar.
    scan(g, w, h, t) {
      const sy = ((t * 0.07) % 1) * h * 1.2 - h * 0.1
      const gr = g.createLinearGradient(0, sy - 70, 0, sy)
      gr.addColorStop(0, rgba(C.signal, 0))
      gr.addColorStop(1, rgba(C.signal, 0.22))
      g.fillStyle = gr
      g.fillRect(0, sy - 70, w, 70)
      g.fillStyle = rgba(C.signal, 0.85)
      g.fillRect(0, sy, w, 1)
      for (let i = 0; i < 5; i++) {
        const yy = h * (0.12 + 0.18 * i) + Math.sin(t * 0.8 + i) * 6
        const len = w * (0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.6 + i * 1.7)))
        g.fillStyle = rgba(C.signal, 0.5)
        g.fillRect(0, yy, len, 1)
      }
    },
  }

  const arts: Art[] = Array.from(document.querySelectorAll<HTMLCanvasElement>('canvas.artc'))
    .map((c) => {
      const x = c.getContext('2d')
      return x
        ? { c, x, type: c.dataset.art || '', small: c.hasAttribute('data-small'), w: 0, h: 0, vis: false }
        : null
    })
    .filter((a): a is Art => a !== null)

  const sizeArt = (a: Art) => {
    const r = a.c.getBoundingClientRect()
    a.w = r.width
    a.h = r.height
    a.c.width = Math.max(1, Math.round(r.width * DPR))
    a.c.height = Math.max(1, Math.round(r.height * DPR))
    a.x.setTransform(DPR, 0, 0, DPR, 0, 0)
  }
  const drawArt = (a: Art, t: number) => {
    if (!a.w) sizeArt(a)
    a.x.clearRect(0, 0, a.w, a.h)
    DRAW[a.type]?.(a.x, a.w, a.h, t, a.small)
  }

  /* ---------- loop, visibility, pause, idle ---------- */
  let raf = 0
  // The loop parks itself after IDLE_MS without scroll, pointer or key input
  // and resumes on the next one: a field nobody is looking at costs battery.
  const IDLE_MS = 9000
  let lastInput = performance.now()
  let idle = false
  const isRunning = () => !reduced && !userPaused && !document.hidden && !idle
  const hasIO = 'IntersectionObserver' in window
  if (hasIO) {
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          const a = arts.find((x) => x.c === e.target)
          if (!a) continue
          a.vis = e.isIntersecting
          if (!isRunning() && a.vis) drawArt(a, (reduced ? 0 : simT) + (STILL[a.type] ?? 2))
        }
      },
      { rootMargin: '100px' }
    )
    arts.forEach((a) => io.observe(a.c))
    observers.push(io)
  } else arts.forEach((a) => (a.vis = true))

  // 30 fps is plenty for slow line motion and halves main-thread work.
  const FRAME_MS = 1000 / 30
  let lastDraw = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (now - lastDraw < FRAME_MS - 2) return
    lastDraw = now
    const dt = Math.min(66, now - last)
    last = now
    simT += dt / 1000
    if (reveal < 1) reveal = Math.min(1, reveal + dt / 1700)
    drawField(simT)
    for (const a of arts) if (a.vis) drawArt(a, simT + (STILL[a.type] ?? 0))
    if (reveal >= 1 && now - lastInput > IDLE_MS) {
      idle = true
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
  const drawStill = () => {
    reveal = 1
    drawField(reduced ? 2.2 : simT || 2.2)
    arts.forEach((a) => {
      if (a.vis || !hasIO) drawArt(a, (reduced ? 0 : simT) + (STILL[a.type] ?? 2))
    })
  }
  const sync = () => {
    cancelAnimationFrame(raf)
    raf = 0
    if (isRunning()) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    } else if (!document.hidden && !idle) drawStill()
  }
  const wake = () => {
    lastInput = performance.now()
    if (idle) {
      idle = false
      sync()
    }
  }

  sizeField()
  measure()
  if (!isRunning()) {
    reveal = 1
    drawField(2.2)
    arts.forEach((a) => {
      sizeArt(a)
      drawArt(a, STILL[a.type] ?? 2)
    })
  }
  sync()

  for (const type of ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel']) {
    listen(window, type, wake, { passive: true })
  }
  // Positions move when images load or content reflows; re-measure then.
  if ('ResizeObserver' in window) {
    let pending = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(measure)
    })
    ro.observe(document.body)
    observers.push(ro)
  }
  const onRM = () => {
    reduced = RM.matches || lowPower
    sync()
  }
  if (RM.addEventListener) {
    RM.addEventListener('change', onRM)
    removers.push(() => RM.removeEventListener('change', onRM))
  }
  listen(document, 'visibilitychange', sync)
  listen(window, 'gb:motion', () => {
    userPaused = root.classList.contains('paused')
    // An explicit "play" overrides the OS setting (stored as gb-motion=on).
    if (!userPaused) reduced = lowPower
    wake()
    sync()
  })
  listen(window, 'gb:theme', () => {
    readColors()
    if (!isRunning()) drawStill()
  })
  let rz = 0
  listen(window, 'resize', () => {
    clearTimeout(rz)
    rz = window.setTimeout(() => {
      sizeField()
      arts.forEach(sizeArt)
      measure()
      if (!isRunning()) drawStill()
    }, 120)
  })

  /* ---------- record trace draws on when visible ---------- */
  const tr = document.getElementById('trace') as SVGPathElement | null
  if (tr && !reduced && hasIO) {
    tr.style.strokeDasharray = '1'
    tr.style.strokeDashoffset = '1'
    const to = new IntersectionObserver((es) => {
      if (es[0]?.isIntersecting) {
        tr.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.2,.7,.2,1)'
        tr.style.strokeDashoffset = '0'
        to.disconnect()
      }
    })
    to.observe(tr)
    observers.push(to)
  }

  return () => {
    cancelAnimationFrame(raf)
    clearTimeout(rz)
    removers.forEach((r) => r())
    observers.forEach((o) => o.disconnect())
  }
}

/**
 * Scroll reveals, kept apart from the canvas so they can never fail closed.
 *
 * Nothing is hidden by CSS until this runs. It hides only elements that are
 * still below the viewport at that moment (adding .rv-wait), and shows each
 * as it scrolls in. Without IntersectionObserver, when paused or under
 * reduced motion, nothing is ever hidden; on cleanup everything is shown.
 */
export function armReveals(): () => void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.rv:not(.in)'))
  if (
    !els.length ||
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('paused')
  ) {
    return () => {}
  }
  const H = innerHeight
  const waiting = els.filter((el) => el.getBoundingClientRect().top > H * 0.92)
  waiting.forEach((el) => el.classList.add('rv-wait'))
  const show = (el: Element) => {
    el.classList.add('in')
    el.classList.remove('rv-wait')
  }
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          show(e.target)
          io.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  )
  waiting.forEach((el) => io.observe(el))
  return () => {
    io.disconnect()
    // Leave nothing hidden behind when the route changes.
    waiting.forEach(show)
  }
}
