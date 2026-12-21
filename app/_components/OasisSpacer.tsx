'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { whatsappUrl } from '../_data/site'

type Lang = 'pl' | 'en' | 'de'
type Ring = number[][]
type Villa = {
  n: number; type: string; pad: number; plot?: number; area?: number; pool: number[]
  foot: Ring[]; walls: Ring[]; upper?: Ring; upperWalls?: Ring
}
type Data = {
  grid: { x0: number; y0: number; cell: number; nx: number; ny: number; base: number; h: string; c: string }
  boundary: Ring; villas: Villa[]; cafe: { foot: Ring[]; walls: Ring[]; pad: number; c: number[] }
  palms: number[][]; pools: { r: Ring; y: number }[]; vehicles: (string | number)[][]
}

const T = {
  pl: {
    eyebrow: 'Wirtualny spacer', title: 'Oasis 1:1',
    sub: 'Całe osiedle 53 willi zbudowane z planu zagospodarowania i pomiaru geodezyjnego terenu.',
    fly: 'Z lotu ptaka', walk: 'Spacer pieszo', hour: 'Godzina',
    flyHint: 'Przeciągnij, aby obrócić. Kliknij numer willi.',
    walkHint: 'WASD lub strzałki, mysz: rozglądanie. Shift: szybciej.',
    walkHintTouch: 'Drążek po lewej: ruch. Przeciągnij po scenie: rozglądanie.',
    loading: 'Buduję osiedle…', fail: 'Ta przeglądarka nie wyświetla grafiki 3D (WebGL).',
    built: 'Zabudowa', plot: 'Działka', photos: 'Zdjęcia (wizualizacje)', goHere: 'Spacer do tej willi',
    ask: (n: number, t: string) => `Dzień dobry, interesuje mnie willa nr ${n} (${t}) w Harmony Life Oasis. Proszę o informacje.`,
    askBtn: (n: number) => `Zapytaj o willę ${n} na WhatsApp`, close: 'Zamknij', near: 'Jesteś przy willi',
    note: 'Model poglądowy: wysokości budynków i wykończenie są szacunkowe, zdjęcia to wizualizacje.',
    cafe: 'Kawiarnia i recepcja',
    types: {
      '1bed-a': '1 sypialnia, typ A', '1bed-b': '1 sypialnia, typ B (widok na morze)', '2bed': '2 sypialnie',
      '3bed': '3 sypialnie', '3bed-roof': '3 sypialnie z tarasem na dachu', '4bed': '4 sypialnie (widok na morze)', '1plus2': 'Willa 53, układ indywidualny',
    },
  },
  en: {
    eyebrow: 'Virtual walkthrough', title: 'Oasis 1:1',
    sub: 'The whole 53-villa estate, built from the site plan and the topographic survey.',
    fly: 'Aerial view', walk: 'Walk on foot', hour: 'Time',
    flyHint: 'Drag to rotate. Click a villa number.',
    walkHint: 'WASD or arrows, mouse to look around. Shift to go faster.',
    walkHintTouch: 'Left stick to move. Drag the scene to look around.',
    loading: 'Building the estate…', fail: 'This browser cannot display 3D graphics (WebGL).',
    built: 'Built area', plot: 'Plot', photos: 'Photos (visualisations)', goHere: 'Walk to this villa',
    ask: (n: number, t: string) => `Hello, I am interested in villa no. ${n} (${t}) at Harmony Life Oasis. Please send me details.`,
    askBtn: (n: number) => `Ask about villa ${n} on WhatsApp`, close: 'Close', near: 'You are next to villa',
    note: 'Indicative model: building heights and finishes are estimates, photos are visualisations.',
    cafe: 'Café and reception',
    types: {
      '1bed-a': '1 bedroom, type A', '1bed-b': '1 bedroom, type B (sea view)', '2bed': '2 bedrooms',
      '3bed': '3 bedrooms', '3bed-roof': '3 bedrooms with roof terrace', '4bed': '4 bedrooms (sea view)', '1plus2': 'Villa 53, custom layout',
    },
  },
  de: {
    eyebrow: 'Virtueller Rundgang', title: 'Oasis 1:1',
    sub: 'Die gesamte Anlage mit 53 Villen, gebaut nach Lageplan und Geländevermessung.',
    fly: 'Luftansicht', walk: 'Zu Fuß gehen', hour: 'Uhrzeit',
    flyHint: 'Ziehen zum Drehen. Villennummer anklicken.',
    walkHint: 'WASD oder Pfeiltasten, Maus zum Umschauen. Shift: schneller.',
    walkHintTouch: 'Stick links: laufen. Szene ziehen: umschauen.',
    loading: 'Die Anlage wird aufgebaut…', fail: 'Dieser Browser kann keine 3D-Grafik (WebGL) anzeigen.',
    built: 'Bebaute Fläche', plot: 'Grundstück', photos: 'Fotos (Visualisierungen)', goHere: 'Zu dieser Villa gehen',
    ask: (n: number, t: string) => `Guten Tag, ich interessiere mich für Villa Nr. ${n} (${t}) in Harmony Life Oasis. Bitte senden Sie mir Informationen.`,
    askBtn: (n: number) => `Zu Villa ${n} per WhatsApp fragen`, close: 'Schließen', near: 'Sie stehen bei Villa',
    note: 'Richtwertmodell: Gebäudehöhen und Ausstattung sind Schätzungen, Fotos sind Visualisierungen.',
    cafe: 'Café und Rezeption',
    types: {
      '1bed-a': '1 Schlafzimmer, Typ A', '1bed-b': '1 Schlafzimmer, Typ B (Meerblick)', '2bed': '2 Schlafzimmer',
      '3bed': '3 Schlafzimmer', '3bed-roof': '3 Schlafzimmer mit Dachterrasse', '4bed': '4 Schlafzimmer (Meerblick)', '1plus2': 'Villa 53, individuelle Aufteilung',
    },
  },
} as const

const PHOTO_DIR: Record<string, string> = {
  '1bed-a': '1bed-a', '1bed-b': '1bed-b-sea', '2bed': '2bed', '3bed': '3bed', '3bed-roof': '3bed-rooftop-sea', '4bed': '4bed-sea',
}
const photos = (type: string) => {
  const d = PHOTO_DIR[type]
  return d ? Array.from({ length: 6 }, (_, i) => `/images/projects/harmony-life-oasis/villas/${d}/0${i + 1}.webp`) : []
}
const TYPE_COLOR: Record<string, string> = {
  '1bed-a': '#c9a876', '1bed-b': '#e0b25a', '2bed': '#7fb37a', '3bed': '#4f8fcb', '3bed-roof': '#6f6fd0', '4bed': '#e07a5f', '1plus2': '#a2668f',
}
const FLOORS: Record<string, number> = { '4bed': 2, '1plus2': 2 }
const WALL = 3.3, SLAB = 0.32, UP = 3.0, EYE = 1.68

const inRing = (x: number, y: number, r: Ring) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
const b64 = <A extends Uint8Array | Uint16Array>(s: string, Ctor: new (b: ArrayBuffer) => A): A => {
  const bin = atob(s), u8 = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i)
  return new Ctor(u8.buffer)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

type Api = {
  setMode: (m: 'fly' | 'walk') => void
  setHour: (h: number) => void
  select: (n: number | null) => void
  walkTo: (n: number) => void
  setStick: (x: number, y: number) => void
}

export default function OasisSpacer({ lang }: { lang: Lang }) {
  const t = T[lang]
  const mountRef = useRef<HTMLDivElement>(null)
  const pinsRef = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const [status, setStatus] = useState<'loading' | 'ok' | 'fail'>('loading')
  const [mode, setModeS] = useState<'fly' | 'walk'>('fly')
  const [hour, setHourS] = useState(16)
  const [sel, setSel] = useState<number | null>(null)
  const [near, setNear] = useState<number | null>(null)
  const [villas, setVillas] = useState<Villa[]>([])
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [touch] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches)
  const [fade, setFade] = useState(false)
  const selRef = useRef<number | null>(null)

  const doSelect = useCallback((n: number | null) => { selRef.current = n; setSel(n); setLightbox(null); api.current?.select(n) }, [])

  const changeMode = useCallback((m: 'fly' | 'walk') => {
    setFade(true)
    setTimeout(() => { api.current?.setMode(m); setModeS(m); setFade(false) }, 250)
  }, [])

  useEffect(() => {
    const mount = mountRef.current, pinsEl = pinsRef.current
    if (!mount || !pinsEl) return
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch { queueMicrotask(() => setStatus('fail')); return }
    let disposed = false
    const small = Math.min(innerWidth, innerHeight) < 700
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    mount.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.3, 2500)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.maxPolarAngle = Math.PI * 0.47
    controls.minDistance = 15
    controls.maxDistance = 600

    const hemi = new THREE.HemisphereLight(0xdbe9ff, 0x5a6a3c, 1.1)
    const sun = new THREE.DirectionalLight(0xffdcae, 3)
    sun.castShadow = true
    sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096)
    Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 700 })
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.5
    scene.add(hemi, sun, sun.target)

    const M = {
      wall: new THREE.MeshLambertMaterial({ color: '#f3f1ec' }),
      roof: new THREE.MeshLambertMaterial({ color: '#45474d' }),
      rim: new THREE.MeshLambertMaterial({ color: '#f6f5f1' }),
      water: new THREE.MeshPhongMaterial({ color: '#3cc4e4', specular: '#ffffff', shininess: 140, emissive: '#0d5366' }),
      glass: new THREE.MeshPhongMaterial({ color: '#2a3842', specular: '#9fb3c4', shininess: 90, emissive: '#ffb25c', emissiveIntensity: 0 }),
      frond: new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
      carBody: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 60, specular: '#666666' }),
      carGlass: new THREE.MeshPhongMaterial({ color: '#1f252c', shininess: 90, specular: '#9fb0c0' }),
      teak: new THREE.MeshLambertMaterial({ color: '#a8794b' }),
      trunk: new THREE.MeshLambertMaterial({ color: '#9a8466' }),
      white: new THREE.MeshLambertMaterial({ color: 0xffffff }),
      perimeter: new THREE.MeshLambertMaterial({ color: '#ecebe6', side: THREE.DoubleSide }),
      band: new THREE.MeshLambertMaterial({ color: '#2c2d33' }),
      selRoof: new THREE.MeshLambertMaterial({ color: '#c9a876', emissive: '#3a2a10' }),
    }

    // ---- pora dnia ----
    const skyDay = new THREE.Color('#8fbce6'), skyDusk = new THREE.Color('#f0a46a'), skyNight = new THREE.Color('#0a0f1e')
    const fogDay = new THREE.Color('#e8dfcf'), fogNight = new THREE.Color('#10152a')
    const applyHour = (h: number) => {
      const a = (Math.PI * (h - 6)) / 12
      const elev = Math.sin(a)
      const day = clamp(elev * 2.2 + 0.1, 0, 1)
      const warm = clamp(1 - Math.abs(elev) * 3, 0, 1)
      sun.position.set(Math.cos(a) * 170, Math.max(elev, 0.04) * 170 + 5, -55)
      sun.intensity = 3 * day
      sun.color.set('#ffffff').lerp(new THREE.Color('#ff9d5c'), warm)
      hemi.intensity = lerp(0.22, 1.1, day)
      const sky = skyNight.clone().lerp(skyDay, day).lerp(skyDusk, warm * 0.55 * (day > 0.02 ? 1 : 0.3))
      scene.background = sky
      scene.fog = new THREE.Fog(fogNight.clone().lerp(fogDay, day).lerp(skyDusk, warm * 0.25), 220, 800)
      renderer.toneMappingExposure = lerp(1.25, 1.0, day)
      const night = 1 - day
      M.glass.emissiveIntensity = night * 1.1
      M.water.emissiveIntensity = 1 + night * 0.8
    }
    applyHour(16)

    // ---- stan ----
    let D: Data, Hs: Uint16Array, Cs: Uint8Array, G: Data['grid']
    let walking = false, yaw = Math.PI, pitch = 0
    const keys = new Set<string>()
    const stick = { x: 0, y: 0 }
    const cols: Ring[] = []                       // obrysy budynków do kolizji
    const villaObjs = new Map<number, { roofs: THREE.Mesh[]; anchor: THREE.Vector3; pin: HTMLButtonElement; v: Villa; c: number[] }>()
    const pickables: THREE.Mesh[] = []
    let flight: null | { t: number; fp: THREE.Vector3; tp: THREE.Vector3; ft: THREE.Vector3; tt: THREE.Vector3 } = null
    let selected: number | null = null
    let lastNear: number | null = null

    const hAt = (x: number, y: number) => {
      const fx = (x - G.x0) / G.cell, fy = (y - G.y0) / G.cell
      const i = clamp(Math.floor(fx), 0, G.nx - 2), j = clamp(Math.floor(fy), 0, G.ny - 2)
      const tx = clamp(fx - i, 0, 1), ty = clamp(fy - j, 0, 1)
      const h = (a: number, b: number) => Hs[b * G.nx + a] / 100
      return (h(i, j) * (1 - tx) + h(i + 1, j) * tx) * (1 - ty) + (h(i, j + 1) * (1 - tx) + h(i + 1, j + 1) * tx) * ty
    }

    const prism = (ring: Ring, y0: number, h: number, mat: THREE.Material, group: THREE.Group) => {
      const shape = new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x, y)))
      const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false })
      g.rotateX(-Math.PI / 2); g.translate(0, y0, 0)
      const m = new THREE.Mesh(g, mat)
      m.castShadow = true; m.receiveShadow = true
      group.add(m)
      return m
    }
    const area = (r: Ring) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 }
    const edges = (ring: Ring) => {
      const ccw = area(ring) > 0, out: { L: number; nx: number; ny: number; mx: number; my: number }[] = []
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy)
        if (L < 0.01) continue
        out.push({ L, nx: ccw ? dy / L : -dy / L, ny: ccw ? -dx / L : dx / L, mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 })
      }
      return out
    }
    const glassPanel = (e: ReturnType<typeof edges>[number], y0: number, h: number, group: THREE.Group, inset = 0.35) => {
      const w = e.L - inset * 2
      if (w < 0.8) return
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.glass)
      m.position.set(e.mx + e.nx * 0.03, y0 + h / 2, -(e.my + e.ny * 0.03))
      m.rotation.y = Math.atan2(e.nx, -e.ny)
      group.add(m)
    }
    const centroid = (r: Ring) => { let x = 0, y = 0; r.forEach(p => { x += p[0]; y += p[1] }); return [x / r.length, y / r.length] }

    // ---- pinezki z numerami ----
    const makePin = (text: string, onClick: () => void) => {
      const el = document.createElement('button')
      el.type = 'button'; el.textContent = text
      el.className = 'oasis-pin'
      el.setAttribute('aria-label', `Villa ${text}`)
      el.addEventListener('click', e => { e.stopPropagation(); onClick() })
      pinsEl.appendChild(el)
      return el
    }

    const paint = (n: number | null, on: boolean) => {
      if (n == null) return
      const o = villaObjs.get(n); if (!o) return
      o.roofs.forEach(r => { r.material = on ? M.selRoof : M.roof })
      o.pin.classList.toggle('sel', on)
    }

    const fly = (pos: THREE.Vector3, target: THREE.Vector3, secs = 1.4) => {
      flight = { t: 0, fp: camera.position.clone(), tp: pos, ft: controls.target.clone(), tt: target }
      void secs
    }

    // ---- budowa ----
    const buildTerrain = () => {
      const { nx, ny, x0, y0, cell } = G
      const pos = new Float32Array(nx * ny * 3), col = new Float32Array(nx * ny * 3)
      const PAL = ['#74a957', '#5aae44', '#ddd6c8', '#56575c', '#1f8fb8', '#48494d', '#3b6a31', '#ffffff'].map(c => new THREE.Color(c))
      const WALLC = new THREE.Color('#f1f0eb'), tmp = new THREE.Color()
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, x = x0 + i * cell, y = y0 + j * cell, h = Hs[k] / 100
        pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = -y
        const c = Cs[k]
        let steep = false
        if (c <= 4 && c !== 4) {
          const hr = Hs[j * nx + Math.min(nx - 1, i + 1)] / 100, hu = Hs[Math.min(ny - 1, j + 1) * nx + i] / 100
          const hl = Hs[j * nx + Math.max(0, i - 1)] / 100, hd = Hs[Math.max(0, j - 1) * nx + i] / 100
          steep = Math.max(Math.abs(hr - h), Math.abs(hu - h), Math.abs(hl - h), Math.abs(hd - h)) > 0.42
        }
        tmp.copy(steep ? WALLC : PAL[c])
        if (c === 3 || c === 5) tmp.offsetHSL(0, 0, Math.sin(x * 3.1) * Math.sin(y * 2.7) * 0.015)
        if (c === 6 || c === 1 || c === 0) tmp.offsetHSL(0, 0, Math.sin(x * 0.37 + y * 0.11) * Math.cos(y * 0.29 - x * 0.07) * 0.06 + Math.sin(x * 2.3) * Math.sin(y * 1.9) * 0.025)
        col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b
      }
      const idx = new Uint32Array((nx - 1) * (ny - 1) * 6)
      let p = 0
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1
        idx[p++] = a; idx[p++] = b; idx[p++] = c; idx[p++] = b; idx[p++] = d; idx[p++] = c
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      g.setIndex(new THREE.BufferAttribute(idx, 1))
      g.computeVertexNormals()
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }))
      mesh.receiveShadow = true
      scene.add(mesh)
    }

    const buildPerimeter = (B: Ring) => {
      const pts: number[][] = []
      for (let i = 0; i < B.length; i++) {
        const a = B[i], b = B[(i + 1) % B.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L))
        for (let k = 0; k < n; k++) pts.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
      }
      pts.push(pts[0])
      const pos: number[] = []
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], h1 = hAt(x1, y1), h2 = hAt(x2, y2)
        pos.push(x1, h1 - 0.8, -y1, x2, h2 - 0.8, -y2, x2, h2 + 1.7, -y2, x1, h1 - 0.8, -y1, x2, h2 + 1.7, -y2, x1, h1 + 1.7, -y1)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.computeVertexNormals()
      const m = new THREE.Mesh(g, M.perimeter)
      m.castShadow = true; m.receiveShadow = true
      scene.add(m)
    }

    const buildVilla = (v: Villa) => {
      const group = new THREE.Group(), roofs: THREE.Mesh[] = [], base = v.pad - G.base
      const towardPool = (e: ReturnType<typeof edges>[number]) => {
        const dx = v.pool[0] - e.mx, dy = v.pool[1] - e.my, d = Math.hypot(dx, dy)
        return d < 16 && (e.nx * dx + e.ny * dy) / d > 0.35
      }
      const glassFacing = (ring: Ring, y0: number, h: number, test: (e: ReturnType<typeof edges>[number]) => boolean) => {
        for (const e of edges(ring)) if (e.L >= 1.8 && test(e)) glassPanel(e, y0, h, group)
      }
      v.walls.forEach(w => { prism(w, base - 0.4, WALL + 0.4, M.wall, group); glassFacing(w, base + 0.2, WALL - 0.75, towardPool) })
      v.foot.forEach((f, i) => { prism(f, base + WALL, SLAB, M.rim, group); roofs.push(prism(v.walls[i] || f, base + WALL + SLAB, 0.04, M.roof, group)) })
      let top = base + WALL + SLAB
      if (FLOORS[v.type] === 2 && v.upper && v.upperWalls) {
        const y1 = top
        prism(v.upperWalls, y1, UP, M.wall, group)
        glassFacing(v.upperWalls, y1 + 0.2, UP - 0.7, e => e.ny > 0.3 || towardPool(e))
        prism(v.upper, y1 + UP, SLAB, M.rim, group)
        roofs.push(prism(v.upperWalls, y1 + UP + SLAB, 0.04, M.roof, group))
        top = y1 + UP + SLAB
      }
      group.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.userData.n = v.n; pickables.push(o as THREE.Mesh) } })
      scene.add(group)
      v.foot.forEach(f => cols.push(f))
      const big = v.foot.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a))
      const c = centroid(big)
      villaObjs.set(v.n, { roofs, anchor: new THREE.Vector3(c[0], top + 1.2, -c[1]), pin: makePin(String(v.n), () => doSelect(v.n)), v, c })
    }

    const buildCafe = (cafe: Data['cafe']) => {
      const group = new THREE.Group(), base = cafe.pad - G.base
      cafe.walls.forEach(w => prism(w, base - 0.4, 3.6, M.wall, group))
      cafe.foot.forEach((f, i) => { prism(f, base + 3.2, SLAB, M.rim, group); prism(cafe.walls[i] || f, base + 3.2 + SLAB, 0.04, M.roof, group) })
      for (const e of edges(cafe.walls[0])) if (e.L > 4 && e.ny > 0.2) glassPanel(e, base + 0.2, 2.5, group, 0.8)
      scene.add(group)
      cafe.foot.forEach(f => cols.push(f))
    }

    const palmGeos = () => {
      const trunk = new THREE.CylinderGeometry(0.14, 0.22, 1, 7, 6); trunk.translate(0, 0.5, 0)
      const tp = trunk.attributes.position
      for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setX(i, tp.getX(i) + 0.7 * y * y) }
      trunk.computeVertexNormals()
      const pos: number[] = [], idx: number[] = [], N = 10
      for (let f = 0; f < N; f++) {
        const a = (f / N) * Math.PI * 2 + (f % 2) * 0.25, ca = Math.cos(a), sa = Math.sin(a)
        const len = 3.2 + (f % 3) * 0.35, rise = 0.9 + (f % 2) * 0.4, segs = 7, b0 = pos.length / 3
        for (let k = 0; k <= segs; k++) {
          const tt = k / segs, r = len * tt, y = rise * tt - (rise + 1.6) * tt * tt
          const w = 0.62 * Math.sin(Math.PI * Math.min(1, tt * 1.1)) + 0.04
          const cx = ca * r, cz = sa * r, px = -sa * w, pz = ca * w
          pos.push(cx + px, y - 0.18 * w, cz + pz, cx, y + 0.06, cz, cx - px, y - 0.18 * w, cz - pz)
        }
        for (let k = 0; k < segs; k++) {
          const L0 = b0 + k * 3, L1 = L0 + 3
          idx.push(L0, L0 + 1, L1, L0 + 1, L1 + 1, L1, L0 + 1, L0 + 2, L1 + 1, L0 + 2, L1 + 2, L1 + 1)
        }
      }
      const crown = new THREE.BufferGeometry()
      crown.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      crown.setIndex(idx); crown.computeVertexNormals()
      return { trunk, crown }
    }
    const plantPalms = (list: number[][]) => {
      const PG = palmGeos()
      const trunks = new THREE.InstancedMesh(PG.trunk, M.trunk, list.length)
      const crowns = new THREE.InstancedMesh(PG.crown, M.frond, list.length)
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler(), c = new THREE.Color()
      const greens = ['#3f8f35', '#4a9a3a', '#367f2f', '#58a443', '#2f7a2c'].map(x => new THREE.Color(x))
      list.forEach(([x, y, k, yaw0], i) => {
        const h = hAt(x, y), H = 7.5 * k
        e.set(0, yaw0, 0); q.setFromEuler(e)
        m.compose(p.set(x, h - 0.1, -y), q, s.set(k, H, k)); trunks.setMatrixAt(i, m)
        p.set(x + Math.cos(yaw0) * 0.7 * k, h - 0.1 + H, -y - Math.sin(yaw0) * 0.7 * k)
        e.set(0, yaw0 * 2.3, 0); q.setFromEuler(e)
        m.compose(p, q, s.set(k, k, k)); crowns.setMatrixAt(i, m)
        crowns.setColorAt(i, c.copy(greens[i % greens.length]))
      })
      trunks.castShadow = crowns.castShadow = true
      scene.add(trunks, crowns)
    }

    const buildPools = (pools: Data['pools']) => {
      for (const pl of pools) {
        const g = new THREE.ShapeGeometry(new THREE.Shape(pl.r.map(([x, y]) => new THREE.Vector2(x, y))))
        g.rotateX(-Math.PI / 2)
        const m = new THREE.Mesh(g, M.water)
        m.position.y = pl.y - G.base + 0.02
        scene.add(m)
      }
    }
    const buildVehicles = (V: Data['vehicles']) => {
      const cars = V.filter(v => v[0] === 'car')
      const body = new THREE.BoxGeometry(4.4, 0.72, 1.8); body.translate(0, 0.62, 0)
      const cab = new THREE.BoxGeometry(2.4, 0.42, 1.66); cab.translate(-0.15, 1.19, 0)
      const top = new THREE.BoxGeometry(1.9, 0.1, 1.5); top.translate(-0.2, 1.45, 0)
      const bodies = new THREE.InstancedMesh(body, M.carBody, cars.length)
      const cabs = new THREE.InstancedMesh(cab, M.carGlass, cars.length)
      const tops = new THREE.InstancedMesh(top, M.carBody, cars.length)
      const palette = ['#f3f3f1', '#1c1e23', '#b8bcc2', '#2f6fb5', '#f3f3f1', '#1c1e23', '#7b7f87'].map(x => new THREE.Color(x))
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), e = new THREE.Euler()
      cars.forEach(([, x, y, a], i) => {
        e.set(0, a as number, 0); q.setFromEuler(e)
        m.compose(p.set(x as number, hAt(x as number, y as number), -(y as number)), q, s)
        bodies.setMatrixAt(i, m); cabs.setMatrixAt(i, m); tops.setMatrixAt(i, m)
        const col = palette[(i * 5) % palette.length]
        bodies.setColorAt(i, col); tops.setColorAt(i, col)
        const hw = 2.3, hh = 1
        cols.push([[x as number - hw * Math.cos(a as number) - hh * Math.sin(a as number), y as number + hw * Math.sin(a as number) - hh * Math.cos(a as number)],
          [x as number + hw * Math.cos(a as number) - hh * Math.sin(a as number), y as number - hw * Math.sin(a as number) - hh * Math.cos(a as number)],
          [x as number + hw * Math.cos(a as number) + hh * Math.sin(a as number), y as number - hw * Math.sin(a as number) + hh * Math.cos(a as number)],
          [x as number - hw * Math.cos(a as number) + hh * Math.sin(a as number), y as number + hw * Math.sin(a as number) + hh * Math.cos(a as number)]])
      })
      bodies.castShadow = cabs.castShadow = tops.castShadow = true
      scene.add(bodies, cabs, tops)
    }
    const buildJungle = () => {
      const { nx, ny, x0, y0, cell } = G
      const N = small ? 900 : 1700, list: number[][] = []
      let seed = 7
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let tr = 0; tr < N * 6 && list.length < N; tr++) {
        const i = Math.floor(rnd() * nx), j = Math.floor(rnd() * ny)
        if (Cs[j * nx + i] !== 6) continue
        let nearEdge = false
        for (let dj = -6; dj <= 6 && !nearEdge; dj += 3) for (let di = -6; di <= 6; di += 3) {
          const ii = i + di, jj = j + dj
          if (ii < 0 || jj < 0 || ii >= nx || jj >= ny || Cs[jj * nx + ii] !== 6) { nearEdge = true; break }
        }
        if (nearEdge) continue
        list.push([x0 + i * cell + rnd() * cell, y0 + j * cell + rnd() * cell, rnd()])
      }
      plantPalms(list.filter((_, i) => i % 2 === 0).map(([x, y, r]) => [x, y, 1.05 + r * 0.45, r * 6.283]))
      const trees = list.filter((_, i) => i % 2 !== 0)
      const crownG = new THREE.IcosahedronGeometry(1, 2)
      const cp = crownG.attributes.position
      for (let i = 0; i < cp.count; i++) {
        const k = 1 + 0.2 * Math.sin(cp.getX(i) * 6.1 + cp.getZ(i) * 4.7) * Math.cos(cp.getY(i) * 5.3)
        cp.setXYZ(i, cp.getX(i) * k, cp.getY(i) * k, cp.getZ(i) * k)
      }
      crownG.computeVertexNormals()
      const trunkG = new THREE.CylinderGeometry(0.18, 0.28, 1, 5); trunkG.translate(0, 0.5, 0)
      const crowns = new THREE.InstancedMesh(crownG, M.white, trees.length)
      const trunks = new THREE.InstancedMesh(trunkG, M.trunk, trees.length)
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color(), e = new THREE.Euler()
      const greens = ['#3c7334', '#4b8239', '#33662e', '#5a9244', '#2d5c2a', '#6a9a3e'].map(x => new THREE.Color(x))
      trees.forEach(([x, y, r], i) => {
        const h = hAt(x, y), R = 2.2 + r * 2.0, H = 3 + r * 4
        m.compose(p.set(x, h, -y), q.identity(), s.set(1, H, 1)); trunks.setMatrixAt(i, m)
        e.set(0, r * 6.283, 0); q.setFromEuler(e)
        m.compose(p.set(x, h + H, -y), q, s.set(R, R * 0.75, R)); crowns.setMatrixAt(i, m)
        crowns.setColorAt(i, c.copy(greens[Math.floor(r * 97) % greens.length]))
      })
      crowns.castShadow = true
      scene.add(trunks, crowns)
    }

    // ---- ruch pieszy ----
    const blocked = (x: number, y: number) => {
      const r = 0.45
      const pts = [[x, y], [x + r, y], [x - r, y], [x, y + r], [x, y - r]]
      for (const [px, py] of pts) {
        if (!inRing(px, py, D.boundary)) return true
        for (const ring of cols) if (inRing(px, py, ring)) return true
      }
      return false
    }
    const standAt = (n: number) => {
      const o = villaObjs.get(n); if (!o) return
      const dx = o.v.pool[0] - o.c[0], dy = o.v.pool[1] - o.c[1], d = Math.hypot(dx, dy) || 1
      const [x, y] = findFree(o.c[0] + (dx / d) * 13, o.c[1] + (dy / d) * 13)
      placeWalker(x, y, Math.atan2(o.c[0] - x, o.c[1] - y))
    }
    const placeWalker = (x: number, y: number, face: number) => {
      camera.position.set(x, hAt(x, y) + EYE, -y)
      yaw = face; pitch = 0
    }
    const nearestVilla = () => {
      let best: number | null = null, bd = 14
      for (const [n, o] of villaObjs) {
        const d = Math.hypot(o.c[0] - camera.position.x, o.c[1] + camera.position.z)
        if (d < bd) { bd = d; best = n }
      }
      return best
    }
    const findFree = (x: number, y: number) => {
      for (let r = 0; r < 25; r += 1) for (let a = 0; a < 12; a++) {
        const px = x + Math.cos((a / 12) * 6.283) * r, py = y + Math.sin((a / 12) * 6.283) * r
        if (!blocked(px, py)) return [px, py]
      }
      return [x, y]
    }

    const setMode = (m: 'fly' | 'walk') => {
      walking = m === 'walk'
      controls.enabled = !walking
      pinsEl.style.display = walking ? 'none' : ''
      camera.fov = walking ? 70 : 38
      camera.near = walking ? 0.1 : 0.5
      camera.updateProjectionMatrix()
      if (walking) {
        flight = null
        const o = selected != null ? villaObjs.get(selected) : null
        if (o && selected != null) standAt(selected)
        else {
          const c = D.cafe.c
          const [x, y] = findFree(c[0] - 6, c[1] - 14)
          placeWalker(x, y, 0.4)
        }
      } else {
        camera.position.set(10, 330, 250); controls.target.set(0, 20, -15); camera.lookAt(controls.target)
      }
    }

    api.current = {
      setMode,
      setHour: applyHour,
      select: n => {
        paint(selected, false); selected = n; paint(selected, true)
        if (n != null && !walking) {
          const o = villaObjs.get(n)!, tg = new THREE.Vector3(o.c[0], o.anchor.y - 3, -o.c[1])
          fly(new THREE.Vector3(tg.x + 32, tg.y + 42, tg.z + 62), tg)
        }
      },
      walkTo: n => {
        const o = villaObjs.get(n); if (!o) return
        selected = n
        setMode('walk')
        standAt(n)
      },
      setStick: (x, y) => { stick.x = x; stick.y = y },
    }

    // ---- wejście, wybór ----
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2()
    let down: { x: number; y: number } | null = null, lookId: number | null = null, last = { x: 0, y: 0 }
    const dom = renderer.domElement
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY }
      if (walking) { lookId = e.pointerId; last = { x: e.clientX, y: e.clientY }; dom.setPointerCapture(e.pointerId) }
    }
    const onMove = (e: PointerEvent) => {
      if (!walking || lookId !== e.pointerId) return
      yaw -= (e.clientX - last.x) * 0.0045
      pitch = clamp(pitch - (e.clientY - last.y) * 0.0045, -1.2, 1.2)
      last = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e: PointerEvent) => {
      if (lookId === e.pointerId) lookId = null
      if (!down || walking) { down = null; return }
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
      down = null
      if (moved > 5) return
      const r = dom.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(pickables, false)[0]
      if (hit) doSelect(hit.object.userData.n as number)
    }
    const kd = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT') return
      keys.add(e.code)
      if (walking && e.code.startsWith('Arrow')) e.preventDefault()
    }
    const ku = (e: KeyboardEvent) => keys.delete(e.code)
    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)
    addEventListener('keydown', kd)
    addEventListener('keyup', ku)

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize); ro.observe(mount)

    // ---- pętla ----
    const clock = new THREE.Clock()
    const v3 = new THREE.Vector3()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      if (walking) {
        const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6 : 3.2) * dt
        let fwd = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - stick.y
        let str = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + stick.x
        if (keys.has('ArrowLeft')) yaw += 1.8 * dt
        if (keys.has('ArrowRight')) yaw -= 1.8 * dt
        const len = Math.hypot(fwd, str); if (len > 1) { fwd /= len; str /= len }
        const dx = (-Math.sin(yaw) * fwd + Math.cos(yaw) * str) * sp, dy = (Math.cos(yaw) * fwd + Math.sin(yaw) * str) * sp
        const cx = camera.position.x, cy = -camera.position.z
        if (!blocked(cx + dx, cy + dy)) { camera.position.x += dx; camera.position.z -= dy }
        else if (!blocked(cx + dx, cy)) camera.position.x += dx
        else if (!blocked(cx, cy + dy)) camera.position.z -= dy
        const gy = hAt(camera.position.x, -camera.position.z) + EYE
        camera.position.y = lerp(camera.position.y, gy, Math.min(1, dt * 10))
        camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0)
        const nv = nearestVilla()
        if (nv !== lastNear) { lastNear = nv; setNear(nv) }
        sun.target.position.set(camera.position.x, 0, camera.position.z)
        sun.position.copy(v3.set(camera.position.x, 0, camera.position.z)).add(new THREE.Vector3(...sunOffset()))
      } else {
        if (flight) {
          flight.t = Math.min(1, flight.t + dt / 1.4)
          const k = flight.t * flight.t * (3 - 2 * flight.t)
          camera.position.lerpVectors(flight.fp, flight.tp, k)
          controls.target.lerpVectors(flight.ft, flight.tt, k)
          if (flight.t >= 1) flight = null
        }
        controls.update()
        // numery willi
        const w = mount.clientWidth, h = mount.clientHeight
        for (const [, o] of villaObjs) {
          v3.copy(o.anchor).project(camera)
          const visible = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && camera.position.distanceTo(o.anchor) < 420
          o.pin.style.display = visible ? '' : 'none'
          if (visible) o.pin.style.transform = `translate(${((v3.x + 1) / 2) * w}px, ${((1 - v3.y) / 2) * h}px) translate(-50%,-100%)`
        }
      }
      renderer.render(scene, camera)
    }
    // przesunięcie słońca względem gracza: zachowuje kierunek ustawiony przez godzinę
    const sunOffset = (): [number, number, number] => {
      const a = (Math.PI * (curHour - 6)) / 12, elev = Math.sin(a)
      return [Math.cos(a) * 170, Math.max(elev, 0.04) * 170 + 5, -55]
    }
    let curHour = 16
    const baseApply = applyHour
    api.current.setHour = h => { curHour = h; baseApply(h) }

    // ---- dane ----
    fetch('/oasis-spacer/osiedle-dane.json')
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Data> })
      .then(d => {
        if (disposed) return
        D = d; G = d.grid
        Hs = b64(G.h, Uint16Array); Cs = b64(G.c, Uint8Array)
        buildTerrain(); buildPerimeter(d.boundary)
        d.villas.forEach(buildVilla)
        buildCafe(d.cafe); buildPools(d.pools); buildVehicles(d.vehicles)
        plantPalms(d.palms.map(([x, y, k]) => [x, y, k, (x * 12.9898 + y * 78.233) % 6.283]))
        buildJungle()
        setVillas(d.villas)
        camera.position.set(10, 330, 250); controls.target.set(0, 20, -15)
        setStatus('ok')
        resize(); loop()
      })
      .catch(() => setStatus('fail'))

    return () => {
      disposed = true
      cancelAnimationFrame(raf); ro.disconnect()
      removeEventListener('keydown', kd); removeEventListener('keyup', ku)
      dom.removeEventListener('pointerdown', onDown); dom.removeEventListener('pointermove', onMove)
      dom.removeEventListener('pointerup', onUp); dom.removeEventListener('pointercancel', onUp)
      controls.dispose(); renderer.dispose()
      scene.traverse(o => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
      })
      pinsEl.replaceChildren()
      mount.removeChild(renderer.domElement)
      api.current = null
    }
  }, [doSelect])

  const v = sel != null ? villas.find(x => x.n === sel) : null
  const typeName = (ty: string) => t.types[ty as keyof typeof t.types] ?? ty
  const pics = v ? photos(v.type) : []
  const fmtN = (n: number) => n.toLocaleString(lang === 'pl' ? 'pl-PL' : lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 0 })
  const hh = Math.floor(hour), mm = hour % 1 ? '30' : '00'

  // drążek dotykowy
  const stickRef = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const onStick = (e: React.PointerEvent) => {
    const el = stickRef.current!, r = el.getBoundingClientRect()
    const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1)
    const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1)
    setKnob({ x: dx, y: dy }); api.current?.setStick(dx, dy)
  }
  const endStick = () => { setKnob({ x: 0, y: 0 }); api.current?.setStick(0, 0) }

  return (
    <div className="relative w-full h-[100svh] overflow-hidden bg-[#0a0f1e] text-white select-none">
      <div ref={mountRef} className="absolute inset-0 [&>canvas]:w-full [&>canvas]:h-full [&>canvas]:block outline-none" />
      <div ref={pinsRef} className="absolute inset-0 pointer-events-none overflow-hidden [&>.oasis-pin]:pointer-events-auto" />
      <style>{`
        .oasis-pin{position:absolute;left:0;top:0;border:0;cursor:pointer;font:600 11px/1 var(--font-sans,system-ui);min-width:22px;padding:4px 6px;border-radius:6px;background:rgba(26,26,46,.82);color:#f5f0e8;box-shadow:0 3px 10px rgba(0,0,0,.25);will-change:transform}
        .oasis-pin.sel{background:#c9a876;color:#1a1a2e;font-size:13px;z-index:2}
        .oasis-pin:focus-visible{outline:2px solid #c9a876;outline-offset:2px}
      `}</style>

      {/* nagłówek */}
      <div className="absolute top-20 left-4 md:left-6 max-w-[22rem] rounded-xl bg-black/45 backdrop-blur-md border border-white/15 px-4 py-3">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#d8bb8a] font-semibold">{t.eyebrow}</p>
        <h1 className="font-serif text-2xl leading-tight mt-1">{t.title}</h1>
        <p className="text-[13px] text-white/75 mt-1 leading-snug">{t.sub}</p>
      </div>

      {/* przełącznik trybu + godzina */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-3 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          {(['fly', 'walk'] as const).map(m => (
            <button key={m} type="button" onClick={() => mode !== m && changeMode(m)}
              className={`rounded-lg py-2.5 text-sm font-medium transition ${mode === m ? 'bg-[#c9a876] text-[#1a1a2e]' : 'bg-white/10 hover:bg-white/20'}`}>
              {m === 'fly' ? t.fly : t.walk}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm">
          <span className="w-24 shrink-0 text-white/80">{t.hour}: <span className="tabular-nums">{hh}:{mm}</span></span>
          <input type="range" min={6} max={22} step={0.5} value={hour} aria-label={t.hour}
            onChange={e => { const h = Number(e.target.value); setHourS(h); api.current?.setHour(h) }}
            className="w-full accent-[#c9a876]" />
        </label>
        <p className="text-[12px] text-white/60 leading-snug">{mode === 'fly' ? t.flyHint : touch ? t.walkHintTouch : t.walkHint}</p>
      </div>

      {/* karta willi */}
      {v && mode === 'fly' && (
        <aside className="absolute top-20 right-4 md:right-6 w-[min(22rem,calc(100%-2rem))] max-h-[calc(100svh-15rem)] overflow-auto rounded-xl bg-black/60 backdrop-blur-md border border-white/15 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-3xl leading-none">{v.n}</h2>
              <p className="text-sm mt-2 flex items-center gap-2"><i className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: TYPE_COLOR[v.type] }} />{typeName(v.type)}</p>
            </div>
            <button type="button" onClick={() => doSelect(null)} aria-label={t.close} className="text-white/70 hover:text-white text-xl leading-none px-1">×</button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px] mt-3">
            {v.area ? (<><dt className="text-white/60">{t.built}</dt><dd className="text-right tabular-nums">{fmtN(v.area)} m²</dd></>) : null}
            {v.plot ? (<><dt className="text-white/60">{t.plot}</dt><dd className="text-right tabular-nums">{fmtN(v.plot)} m²</dd></>) : null}
          </dl>
          {pics.length > 0 && (
            <div className="mt-3">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#d8bb8a] font-semibold mb-1.5">{t.photos}</p>
              <div className="grid grid-cols-3 gap-1.5">
                {pics.map((src, i) => (
                  <button key={src} type="button" onClick={() => setLightbox(i)} className="aspect-[4/3] overflow-hidden rounded-md bg-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" className="w-full h-full object-cover hover:scale-105 transition" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={() => { setFade(true); setTimeout(() => { api.current?.walkTo(v.n); setModeS('walk'); setFade(false) }, 250) }}
              className="rounded-lg py-2.5 text-sm font-medium bg-[#c9a876] text-[#1a1a2e] hover:brightness-110">{t.goHere}</button>
            <a href={whatsappUrl(t.ask(v.n, typeName(v.type)))} target="_blank" rel="noopener noreferrer"
              className="rounded-lg py-2.5 text-sm font-medium text-center bg-white/10 hover:bg-white/20">{t.askBtn(v.n)}</a>
          </div>
        </aside>
      )}

      {/* spacer: info o pobliskiej willi */}
      {mode === 'walk' && near != null && (() => {
        const nv = villas.find(x => x.n === near)
        if (!nv) return null
        return (
          <div className="absolute top-20 right-4 md:right-6 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 p-3 w-[min(18rem,calc(100%-2rem))]">
            <p className="text-[12px] text-white/70">{t.near} <b className="text-white text-base">{nv.n}</b></p>
            <p className="text-sm">{typeName(nv.type)}</p>
            <a href={whatsappUrl(t.ask(nv.n, typeName(nv.type)))} target="_blank" rel="noopener noreferrer"
              className="mt-2 block rounded-lg py-2 text-sm font-medium text-center bg-[#c9a876] text-[#1a1a2e]">{t.askBtn(nv.n)}</a>
          </div>
        )
      })()}

      {/* drążek */}
      {mode === 'walk' && touch && (
        <div ref={stickRef} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); onStick(e) }}
          onPointerMove={e => { if (e.buttons || e.pointerType === 'touch') onStick(e) }} onPointerUp={endStick} onPointerCancel={endStick}
          className="absolute bottom-44 left-6 w-28 h-28 rounded-full bg-white/10 border border-white/25 touch-none">
          <div className="absolute w-12 h-12 rounded-full bg-white/50 left-1/2 top-1/2" style={{ transform: `translate(calc(-50% + ${knob.x * 32}px), calc(-50% + ${knob.y * 32}px))` }} />
        </div>
      )}

      {/* lightbox */}
      {v && lightbox != null && pics.length > 0 && (
        <div className="absolute inset-0 z-20 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)} role="dialog" aria-modal="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pics[lightbox]} alt="" className="max-h-full max-w-full object-contain rounded-lg" onClick={e => e.stopPropagation()} />
          <button type="button" className="absolute left-3 top-1/2 text-4xl px-3" aria-label="‹" onClick={e => { e.stopPropagation(); setLightbox((lightbox + pics.length - 1) % pics.length) }}>‹</button>
          <button type="button" className="absolute right-3 top-1/2 text-4xl px-3" aria-label="›" onClick={e => { e.stopPropagation(); setLightbox((lightbox + 1) % pics.length) }}>›</button>
          <button type="button" className="absolute right-4 top-4 text-3xl" aria-label={t.close} onClick={() => setLightbox(null)}>×</button>
        </div>
      )}

      <p className="absolute bottom-1 right-3 text-[10px] text-white/45 hidden md:block">{t.note}</p>
      <div className={`absolute inset-0 bg-black pointer-events-none transition-opacity duration-300 ${fade ? 'opacity-100' : 'opacity-0'}`} />
      {status !== 'ok' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0a0f1e] text-white/80 text-sm">
          {status === 'loading' ? t.loading : t.fail}
        </div>
      )}
    </div>
  )
}
