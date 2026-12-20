// Pakiet dla ChatGPT (wariant 2b): wymiary na zdjęciu (02), bryła w perspektywie zdjęcia (03),
// elewacje, przekrój i rzędne (04). Wymiary budynku jak w model-3d-wariant-2b.html.
// Najpierw: python3 czysc-zdjecie.py zdjecie-zrodlowe-oznaczone.webp pakiet-chatgpt/01-zdjecie-bazowe.png
// Potem (z tego folderu): node rysuj-pakiet-chatgpt.mjs
// Wersja z rozbudową tylko o 1 m (decyzja 27.11.2026, kolizja z działką willi 44 na planie):
//   XW=3 node rysuj-pakiet-chatgpt.mjs  -> tylko pakiet-chatgpt/poprawka-03-bryla-1m.jpg
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const sharp = require('../../../../node_modules/sharp')
const DIR = 'pakiet-chatgpt/'
const BASE = DIR + '01-zdjecie-bazowe.png'

const L = 18.7, D = 7.5
const GF_TOP = 3.15, SLAB_TOP = 3.4, UF_TOP = 6.55, ROOF_TOP = 6.8, PARAPET = 7.25, AC_TOP = 7.7
const RX0 = -0.6, RX1 = L + 0.35, RZ0 = -0.35, RZ1 = D + 1.0 // dach z okapem
const EXT = 4.0 // powiększenie na zachód; dzisiejszy budynek to x 4,0..18,7
const XW = Number(process.env.XW || 0) // zachodni koniec nowego budynku: 0 = +4 m, 3 = +1 m

// Rzut na zdjęcie: przybliżenie afiniczne w okolicy kawiarni (±15%).
// x: 0 = nowy zachodni koniec, L = wschód; z: 0 = tył (wille), D = front (parking); h: metry nad terenem.
// Kalibracja: dach dzisiejszej kawiarni na ok. +3,5 m, front (345,1255)–(640,1333), bok (640,1333)–(686,1187);
// pion ok. 11,5 px/m (ściana frontowa i drzwi), piony pochylone jak słupki okien willi obok.
const O = [263, 1233], UX = [20.16, 5.35], DZ = [6.13, -19.47], VH = [-3.1, -11.5], H_EX = 3.5
const P = (x, z, h) => [O[0] + x * UX[0] + (D - z) * DZ[0] + (h - H_EX) * VH[0], O[1] + x * UX[1] + (D - z) * DZ[1] + (h - H_EX) * VH[1]]
const ANG_U = Math.atan2(UX[1], UX[0]) * 180 / Math.PI   // ok. 14,9°
const ANG_Z = Math.atan2(-DZ[1], -DZ[0]) * 180 / Math.PI // kierunek od tyłu do frontu

const F = 'Helvetica, Arial, sans-serif'
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const T = (x, y, t, o = {}) => `<text x="${x.toFixed ? x.toFixed(1) : x}" y="${y.toFixed ? y.toFixed(1) : y}" font-family="${F}" font-size="${o.s || 18}" font-weight="${o.b ? 700 : 400}" fill="${o.c || '#222'}" text-anchor="${o.a || 'start'}"${o.rot != null ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}>${esc(t)}</text>`
const quad = (x0, x1, z0, z1, h) => [P(x0, z0, h), P(x1, z0, h), P(x1, z1, h), P(x0, z1, h)]
const faceZ = (z, x0, x1, h0, h1) => [P(x0, z, h0), P(x1, z, h0), P(x1, z, h1), P(x0, z, h1)]
const faceX = (x, z0, z1, h0, h1) => [P(x, z0, h0), P(x, z1, h0), P(x, z1, h1), P(x, z0, h1)]
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`

// etykieta z tłem na zdjęciu (x,y = lewy górny róg)
function tag(x, y, t, o = {}) {
  const s = o.s || 20, w = Math.round(t.length * s * 0.53) + 22, h = s + 14
  const ax = o.a === 'end' ? x - w : x
  return `<rect x="${ax}" y="${y}" width="${w}" height="${h}" rx="6" fill="${o.bg || '#111'}" fill-opacity="${o.op ?? 0.8}"/>` + T(ax + 11, y + s + 2, t, { s, b: o.b, c: o.c || '#fff' })
}
const leader = (from, to, c = '#fff') => `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0].toFixed(1)}" y2="${to[1].toFixed(1)}" stroke="${c}" stroke-width="2"/><circle cx="${to[0].toFixed(1)}" cy="${to[1].toFixed(1)}" r="4.5" fill="${c}"/>`
function rotTag(c, ang, lines) { // etykieta obrócona wzdłuż ściany, wyśrodkowana w c
  let g = `<g transform="rotate(${ang.toFixed(2)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})">`
  const lh = lines.map((l) => (l.s || 18) + 10), H = lh.reduce((a, b) => a + b, 0) + 6
  const W = Math.max(...lines.map((l) => l.t.length * (l.s || 18) * 0.54)) + 24
  g += `<rect x="${(c[0] - W / 2).toFixed(1)}" y="${(c[1] - H / 2).toFixed(1)}" width="${W.toFixed(1)}" height="${H}" rx="6" fill="#111" fill-opacity="0.78"/>`
  let y = c[1] - H / 2 + 3
  lines.forEach((l, i) => { y += lh[i]; g += T(c[0], y - 8, l.t, { s: l.s || 18, b: l.b, c: '#fff', a: 'middle' }) })
  return g + '</g>'
}
function dimPhoto(a, b, off, label, ang) {
  const a2 = [a[0] + off[0], a[1] + off[1]], b2 = [b[0] + off[0], b[1] + off[1]]
  const l = (p, q, w = 2) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="#fff" stroke-width="${w}"/>`
  const tick = (p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#fff"/>`
  return l(a, a2, 1.5) + l(b, b2, 1.5) + l(a2, b2, 3) + tick(a2) + tick(b2) + rotTag([(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2], ang, [{ t: label, s: 19, b: true }])
}
function hull(points) {
  const p = points.map((q) => [...q]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo = [], up = []
  for (const q of p) { while (lo.length >= 2 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q) }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q) }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}

const meta = await sharp(BASE).metadata()
const W = meta.width, H = meta.height // 1580 × 1884

// ─────────────────────────────── 02: wymiary i odległości na zdjęciu
if (!XW) {
  const foot = quad(0, L, 0, D, 0)
  const roof = quad(RX0, RX1, RZ0, RZ1, PARAPET)
  const zone = hull([...foot, ...roof]).map(([x, y], _, a) => {
    const cx = a.reduce((s, q) => s + q[0], 0) / a.length, cy = a.reduce((s, q) => s + q[1], 0) / a.length
    const d = Math.hypot(x - cx, y - cy); return [x + (x - cx) / d * 16, y + (y - cy) / d * 16]
  })
  const col = (x) => String.fromCharCode(65 + Math.floor(x / 100)), row = (y) => Math.floor(y / 100) + 1
  const xs = zone.map((p) => p[0]), ys = zone.map((p) => p[1])
  const cells = `${col(Math.min(...xs))}${row(Math.min(...ys))}–${col(Math.max(...xs))}${row(Math.max(...ys))}`

  let s = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#F5A524" fill-opacity="0.35"/><line x1="0" y1="0" x2="0" y2="12" stroke="#fff" stroke-width="4" stroke-opacity="0.85"/></pattern></defs>`
  s += `<path d="M0 0H${W}V${H}H0Z M${pts(zone).replace(/ /g, ' L')}Z" fill="#000" fill-opacity="0.38" fill-rule="evenodd"/>`
  // siatka co 100 px
  for (let x = 100; x < W; x += 100) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#fff" stroke-opacity="0.22" stroke-width="1"/>`
  for (let y = 100; y < H; y += 100) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#fff" stroke-opacity="0.22" stroke-width="1"/>`
  for (let i = 0; i * 100 < W; i++) s += T(i * 100 + 50, 24, String.fromCharCode(65 + i), { s: 20, b: true, c: '#fff', a: 'middle' })
  for (let j = 0; j * 100 < H; j++) { s += T(8, j * 100 + 57, String(j + 1), { s: 18, b: true, c: '#fff' }); s += T(W - 8, j * 100 + 57, String(j + 1), { s: 18, b: true, c: '#fff', a: 'end' }) }
  s += `<polygon points="${pts(zone)}" fill="none" stroke="#FFD43B" stroke-width="3" stroke-dasharray="14 8"/>`

  // granice działek willi (tył i wschód), ok. 0,9 m i 1,5 m od ścian, jak dziś
  s += `<polyline points="${pts([P(-1.2, -0.9, 0), P(L + 1.5, -0.9, 0), P(L + 1.5, D + 0.4, 0)])}" fill="none" stroke="#FF4D4D" stroke-width="4.5" stroke-dasharray="12 7"/>`
  // rzut na terenie + powiększenie
  s += poly(foot, '#F5A524', 'fill-opacity="0.42" stroke="#fff" stroke-width="3.5"')
  s += poly(quad(0, EXT, 0, D, 0), 'url(#hatch)')
  s += `<line x1="${P(EXT, 0, 0)[0]}" y1="${P(EXT, 0, 0)[1]}" x2="${P(EXT, D, 0)[0]}" y2="${P(EXT, D, 0)[1]}" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>`
  // obrys dachu na +7,25 i krawędzie pionowe
  s += `<polygon points="${pts(roof)}" fill="none" stroke="#E64BE6" stroke-width="3.5" stroke-dasharray="12 7"/>`
  for (const [x, z] of [[0, D], [L, D], [L, 0], [0, 0]]) { const a = P(x, z, 0), b = P(x, z, PARAPET); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#E64BE6" stroke-width="2.5" stroke-dasharray="6 5"/>` }

  s += rotTag(P(8.6, D / 2, 0), ANG_U, [{ t: 'NOWY BUDYNEK 18,7 × 7,5 m', s: 19, b: true }, { t: '2 kondygnacje, ok. 140 m² każda', s: 16 }])
  // wymiary
  const out = (m) => [-DZ[0] * m, -DZ[1] * m] // przesunięcie przed front
  s += dimPhoto(P(0, D, 0), P(L, D, 0), out(2.6), '18,7 m', ANG_U)
  s += dimPhoto(P(0, D, 0), P(EXT, D, 0), out(1.0), '4,0 m', ANG_U)
  // rzędne na wschodnim narożniku frontu
  for (const [h, t] of [[0, '±0,00 teren'], [SLAB_TOP, '+3,40 piętro'], [PARAPET, '+7,25 attyka']]) {
    const p = P(L, D, h); s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#E64BE6" stroke="#fff" stroke-width="2"/>`
    s += tag(p[0] + 14, p[1] - 15, t, { s: 17, bg: '#5a165a', op: 0.85 })
  }
  // odległości
  const arrow = (a, b) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7CF29A" stroke-width="4"/><circle cx="${a[0]}" cy="${a[1]}" r="5" fill="#7CF29A"/><circle cx="${b[0]}" cy="${b[1]}" r="5" fill="#7CF29A"/>`
  s += arrow(P(13, 0, 0), P(13, -0.9, 0)) + arrow(P(L, 4, 0), P(L + 1.5, 4, 0)) + arrow(P(0, 3.2, 0), P(-5, 3.2, 0)) + arrow(P(6, D, 0), P(6, D + 1.6, 0))
  const lab = (at, xy, t, a) => leader(xy, at, '#7CF29A') + tag(xy[0], xy[1] - 17, t, { s: 19, b: true, bg: '#0d3b1c', op: 0.88, a })
  s += lab(P(13, -0.45, 0), [760, 1035], 'tył: ok. 0,9 m do muru działki willi (jak dziś)')
  s += lab(P(L + 0.75, 4, 0), [790, 1255], 'wschód: ok. 1,5 m do żywopłotu willi (jak dziś)')
  s += lab(P(-2.5, 3.2, 0), [20, 905], 'zachód: ok. 5 m przejazdu do aut przy murze')
  s += lab(P(6, D + 0.8, 0), [20, 1470], 'front: ok. 1–2 m do aut, rząd aut zostaje')
  s += leader([20, 1410], P(2, 3.6, 0), '#F5A524') + tag(20, 1393, '+4,0 m na zachód: dziś palma i skutery', { s: 19, b: true, bg: '#5a3a06', op: 0.9 })
  s += leader([440, 960], P(6, -0.9, 0), '#FF4D4D') + tag(440, 943, 'granica działek willi: nie przekraczać', { s: 19, b: true, bg: '#5a0d0d', op: 0.9 })

  // legenda
  const LX = 16, LY = 1548
  s += `<rect x="${LX}" y="${LY}" width="560" height="322" rx="10" fill="#111" fill-opacity="0.86"/>`
  s += T(LX + 18, LY + 36, '02 · Gdzie stoi budynek i ile ma miejsca', { s: 22, b: true, c: '#fff' })
  const leg = [
    [`<rect x="0" y="-14" width="34" height="18" fill="#F5A524" fill-opacity="0.6" stroke="#fff" stroke-width="2"/>`, 'rzut nowego budynku na terenie, 18,7 × 7,5 m'],
    [`<rect x="0" y="-14" width="34" height="18" fill="url(#hatch)" stroke="#fff" stroke-width="2"/>`, 'powiększenie o 4,0 m na zachód'],
    [`<line x1="0" y1="-5" x2="34" y2="-5" stroke="#E64BE6" stroke-width="4" stroke-dasharray="9 5"/>`, 'obrys dachu na +7,25 m, tak wypadnie na zdjęciu'],
    [`<line x1="0" y1="-5" x2="34" y2="-5" stroke="#FF4D4D" stroke-width="4" stroke-dasharray="9 5"/>`, 'granica działek willi, nie przekraczać'],
    [`<line x1="0" y1="-5" x2="34" y2="-5" stroke="#FFD43B" stroke-width="4" stroke-dasharray="9 5"/>`, `strefa zmian (pola ${cells}), reszta bez zmian`],
    [`<line x1="0" y1="-5" x2="34" y2="-5" stroke="#7CF29A" stroke-width="4"/>`, 'odległości od sąsiadów i aut'],
  ]
  leg.forEach(([sw, t], i) => { const y = LY + 74 + i * 31; s += `<g transform="translate(${LX + 20} ${y})">${sw}</g>` + T(LX + 66, y, t, { s: 18, c: '#fff' }) })
  ;['Siatka co 100 px: kolumny A–P, wiersze 1–19.', 'Przy budynku ok. 21 px = 1 m, w pionie ok. 11,5 px = 1 m.', 'Szacunek z wizualizacji, ±15%, nie mapa geodezyjna.']
    .forEach((t, i) => { s += T(LX + 20, LY + 270 + i * 24 - 8, t, { s: 16, c: '#d8d8d8' }) })
  s += '</svg>'
  await sharp(BASE).composite([{ input: Buffer.from(s) }]).jpeg({ quality: 90 }).toFile(DIR + '02-wymiary-i-odleglosci.jpg')
  console.log('02 gotowe, strefa zmian:', cells)
}

// ─────────────────────────────── 03: bryła w perspektywie zdjęcia (bez napisów)
{
  const C = { render: '#efebe4', east: '#d2ccc3', band: '#2c2d33', roof: '#4a4d53', roofIn: '#3c3f45', glass: '#3e4d56', glassHi: '#6f8794', door: '#34424a', teak: '#9b6a40', frame: '#141414', steel: '#9aa0a6' }
  let s = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.glassHi}"/><stop offset="1" stop-color="${C.glass}"/></linearGradient>
    <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`
  // ściana wschodnia i frontowa
  s += poly(faceX(L, 0, D, 0, UF_TOP), C.east)
  s += poly(faceX(L + 0.15, 0, D + 0.15, GF_TOP, SLAB_TOP + 0.02), C.band)
  s += poly(faceZ(D, XW, L, 0, UF_TOP), C.render)
  // przeszklenia, drzwi, tek (jak w modelu 3D)
  const glass = (a, b, h0, h1, door) => {
    let g = poly(faceZ(D, a, b, h0, h1), door ? C.door : 'url(#gl)', `stroke="${C.frame}" stroke-width="2"`)
    const n = Math.max(1, Math.round((b - a) / 1.3))
    for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n, p = P(x, D, h0), q = P(x, D, h1); g += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${C.frame}" stroke-width="2"/>` }
    return g
  }
  s += XW ? glass(XW + 0.3, 5.3, 0, 2.85) + glass(5.3, 6.6, 0, 2.6, true) + glass(6.6, 7.95, 0, 2.85)
    : glass(0.5, 2.45, 0, 2.85) + glass(2.45, 4.05, 0, 2.6, true) + glass(4.05, 7.95, 0, 2.85)
  s += glass(9.55, 11.45, 0, 2.6, true) + glass(11.45, 12.35, 0, 2.85) + glass(13.0, 18.3, 0.45, 2.85)
  s += poly(faceZ(D, 8.35, 9.5, 0, 2.85), C.teak)
  s += poly(faceZ(D + 0.15, XW - 0.15, L + 0.15, GF_TOP, SLAB_TOP + 0.02), C.band)
  s += glass(XW + 0.5, 7.95, 3.55, 6.15) + glass(8.6, 12.3, 3.55, 6.15) + glass(13.0, 18.2, 3.95, 6.15)
  s += poly(faceZ(D, XW, L, 5.7, UF_TOP), 'url(#sh)') // cień okapu
  s += poly(faceX(L, 0, D, 5.7, UF_TOP), 'url(#sh)')
  // dach: czoło wschodnie (attyka w tynku, płyta ciemna), czoło frontowe ciemne, połać z attyką
  s += poly(faceX(RX1, RZ0, RZ1, UF_TOP, PARAPET), C.east) + poly(faceX(RX1, RZ0, RZ1, UF_TOP, ROOF_TOP), C.band)
  const rx0 = RX0 + XW
  s += poly(faceZ(RZ1, rx0, RX1, UF_TOP, PARAPET), C.band)
  s += poly(quad(rx0, RX1, RZ0, RZ1, PARAPET), '#e9e5de')
  s += poly(quad(rx0 + 0.18, RX1 - 0.18, RZ0 + 0.18, RZ1 - 0.18, ROOF_TOP), C.roof)
  s += poly(faceZ(RZ0 + 0.18, rx0 + 0.18, RX1 - 0.18, ROOF_TOP, PARAPET), '#d9d4cc') // wewnętrzna strona tylnej attyki
  s += poly(faceX(rx0 + 0.18, RZ0 + 0.18, RZ1 - 0.18, ROOF_TOP, PARAPET), '#cfc9c0')
  // agregaty klimatyzacji
  s += poly(faceZ(2.2, 14.0, 16.2, ROOF_TOP, AC_TOP), '#8d939a') + poly(faceX(16.2, 1.0, 2.2, ROOF_TOP, AC_TOP), '#7b8188') + poly(quad(14.0, 16.2, 1.0, 2.2, AC_TOP), C.steel)
  s += '</svg>'

  const base = sharp(BASE).removeAlpha()
  const { data: orig, info } = await base.clone().raw().toBuffer({ resolveWithObject: true })
  const { data: drawn } = await sharp(BASE).removeAlpha().composite([{ input: Buffer.from(s) }]).raw().toBuffer({ resolveWithObject: true })
  // palma przed frontem i żywopłot przy ścianie wschodniej stoją bliżej aparatu: zostają na wierzchu
  const boxes = [[465, 1250, 720, 1520], [685, 1130, 765, 1420]]
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * info.width + x) * 3, r = orig[i], g = orig[i + 1], b = orig[i + 2]
    if (g > b + 25 && g >= r - 10 && Math.max(r, g, b) - Math.min(r, g, b) > 35) { drawn[i] = r; drawn[i + 1] = g; drawn[i + 2] = b }
  }
  await sharp(drawn, { raw: { width: info.width, height: info.height, channels: 3 } }).jpeg({ quality: 92 }).toFile(DIR + (XW ? 'poprawka-03-bryla-1m.jpg' : '03-bryla-w-perspektywie.jpg'))
  console.log('03 gotowe')
}

// ─────────────────────────────── 04: elewacje, przekrój, rzędne
if (!XW) {
  const K = 64, CW = 2400, CH = 2420
  const C = { render: '#f1eee8', band: '#2c2d33', glass: '#a9cbd9', door: '#7f9fae', teak: '#a87447', line: '#2a2a2a', dim: '#555' }
  let s = `<svg width="${CW}" height="${CH}" xmlns="http://www.w3.org/2000/svg"><rect width="${CW}" height="${CH}" fill="#fbfaf7"/>`
  s += T(100, 52, 'Oasis · kawiarnia z piętrem (wariant 2b) · elewacje, przekrój i rzędne', { s: 30, b: true })
  s += T(100, 84, 'Poglądowo, do wizualizacji. Nie projekt budowlany. Wymiary z koncepcji i modelu 3D; odległości do sąsiadów to szacunek z wizualizacji (±15%).', { s: 18, c: '#666' })

  const R = (x, y, w, h, fill, extra = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.abs(w).toFixed(1)}" height="${Math.abs(h).toFixed(1)}" fill="${fill}" ${extra}/>`
  const ln = (x1, y1, x2, y2, c = C.line, w = 2, dash) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
  function level(x, gy, h, t, side = 'left') {
    const y = gy - h * K, dx = side === 'left' ? -1 : 1
    return ln(x, y, x + dx * 26, y, '#333', 1.5) + `<polygon points="${x + dx * 6},${y - 9} ${x + dx * 16},${y - 9} ${x + dx * 11},${y}" fill="#333"/>` + T(x + dx * 32, y + 6, t, { s: 17, b: true, a: side === 'left' ? 'end' : 'start' })
  }
  function dimH(x1, x2, y, t) { // wymiar poziomy
    return ln(x1, y, x2, y, C.dim, 1.5) + ln(x1, y - 8, x1, y + 8, C.dim, 1.5) + ln(x2, y - 8, x2, y + 8, C.dim, 1.5) + ln(x1 - 6, y + 6, x1 + 6, y - 6, C.dim, 2) + ln(x2 - 6, y + 6, x2 + 6, y - 6, C.dim, 2) + T((x1 + x2) / 2, y - 8, t, { s: 17, b: true, a: 'middle', c: '#333' })
  }

  // elewacja: X(x) w px, Y(h) w px; widok od frontu (mirror=false) albo od tyłu (mirror=true)
  function elevation(gy, mirror, title, openings, notes) {
    const X0 = 230, X = (x) => mirror ? X0 + (RX1 - x) * K : X0 + (x - RX0) * K, Y = (h) => gy - h * K
    const box = (x0, x1, h0, h1, fill, extra) => R(Math.min(X(x0), X(x1)), Y(h1), (x1 - x0) * K, (h1 - h0) * K, fill, extra)
    let g = T(X0 - 130, gy - 530, title, { s: 22, b: true })
    g += box(0, L, 0, UF_TOP, C.render, `stroke="${C.line}" stroke-width="2"`)
    g += openings(box, X, Y)
    g += box(-0.15, L + 0.15, GF_TOP, SLAB_TOP, C.band)
    g += box(RX0, RX1, UF_TOP, PARAPET, mirror ? C.render : C.band, `stroke="${C.line}" stroke-width="1.5"`)
    if (mirror) g += box(RX0, RX1, UF_TOP, ROOF_TOP, C.band)
    g += box(14.0, 16.2, PARAPET, AC_TOP, 'none', 'stroke="#888" stroke-width="1.5" stroke-dasharray="6 4"')
    const xl = Math.min(X(RX0), X(RX1)) - 30, xr = Math.max(X(RX0), X(RX1)) + 30
    g += ln(xl, gy, xr, gy, '#222', 3)
    g += level(xl, gy, 0, '±0,00') + level(xl, gy, GF_TOP, '+3,15') + level(xl, gy, UF_TOP, '+6,55')
    g += level(xr, gy, SLAB_TOP, '+3,40', 'right') + level(xr, gy, ROOF_TOP, '+6,80', 'right') + level(xr, gy, PARAPET, '+7,25', 'right')
    return g + notes(X, Y)
  }
  const GY1 = 650, GY2 = 1420, GY3 = 2180

  s += elevation(GY1, false, 'ELEWACJA FRONTOWA · od parkingu (południe)', (box, X, Y) => {
    let g = ''
    const gl = (a, b, h0, h1, k) => { let r = box(a, b, h0, h1, k === 'door' ? C.door : C.glass, `stroke="${C.line}" stroke-width="2"`); const n = Math.max(1, Math.round((b - a) / 1.3)); for (let i = 1; i < n; i++) { const x = X(a + (b - a) * i / n); r += ln(x, Y(h1), x, Y(h0), C.line, 1.5) } return r }
    g += gl(0.5, 2.45, 0, 2.85) + gl(2.45, 4.05, 0, 2.6, 'door') + gl(4.05, 7.95, 0, 2.85) + box(8.35, 9.5, 0, 2.85, C.teak) + gl(9.55, 11.45, 0, 2.6, 'door') + gl(11.45, 12.35, 0, 2.85) + gl(13.0, 18.3, 0.45, 2.85)
    g += gl(0.5, 7.95, 3.55, 6.15) + gl(8.6, 12.3, 3.55, 6.15) + gl(13.0, 18.2, 3.95, 6.15)
    g += box(EXT, L, 0, 3.5, 'none', 'stroke="#d43" stroke-width="2.5" stroke-dasharray="10 6"')
    return g
  }, (X, Y) => {
    let g = R(X(EXT) + 4, Y(3.5) - 26, 250, 22, '#fbfaf7') + T(X(EXT) + 10, Y(3.5) - 9, 'dzisiejsza kawiarnia, ok. +3,5', { s: 15, c: '#c33', b: true })
    const row = (y, items) => items.map(([a, b, t]) => T((X(a) + X(b)) / 2, y, t, { s: 16, a: 'middle', c: '#444' })).join('')
    g += T(X(RX0) - 10, GY1 + 30, 'parter', { s: 15, a: 'end', c: '#888' }) + row(GY1 + 30, [[0, 8.2, 'kawiarnia 57 m²'], [8.35, 12.55, 'wejście, recepcja'], [12.7, 18.5, 'coworking 41 m²']])
    g += T(X(RX0) - 10, GY1 + 54, 'piętro', { s: 15, a: 'end', c: '#888' }) + row(GY1 + 54, [[0, 8.2, 'siłownia 57 m²'], [8.35, 12.55, 'hol, szatnie'], [12.7, 18.5, 'Kids Club 41 m²']])
    g += dimH(X(0), X(EXT), GY1 + 92, '4,0 m powiększenie') + dimH(X(EXT), X(L), GY1 + 92, '14,7 m dzisiejszy obrys')
    g += dimH(X(0), X(L), GY1 + 132, '18,7 m')
    return g
  })

  s += elevation(GY2, true, 'ELEWACJA TYLNA · od strony willi (północ)', (box, X, Y) => {
    let g = ''
    for (const [a, b] of [[0.6, 7.8], [13.1, 18.2]]) {
      g += box(a, b, 5.25, 6.2, C.glass, `stroke="${C.line}" stroke-width="2"`)
      for (let x = a + 0.1; x < b; x += 0.32) g += ln(X(x), Y(6.25), X(x), Y(5.2), C.teak, 3.5)
    }
    // mur działek willi przed elewacją (ok. 0,9 m od ściany)
    g += box(-1.2, L + 1.5, 0, 1.9, '#9bb38a', 'fill-opacity="0.55" stroke="#6d8a5c" stroke-width="2"')
    return g
  }, (X, Y) => {
    let g = T((X(0.6) + X(7.8)) / 2, Y(6.2) - 10, 'okna wysokie z żaluzjami z teku', { s: 15, a: 'middle', c: '#7a4f2c', b: true })
    g += T((X(13.1) + X(18.2)) / 2, Y(6.2) - 10, 'okna wysokie z żaluzjami z teku', { s: 15, a: 'middle', c: '#7a4f2c', b: true })
    g += T((X(0) + X(L)) / 2, Y(0.9) + 6, 'mur i żywopłot działek willi, ok. 1,9 m, ok. 0,9 m od ściany (szacunek)', { s: 16, a: 'middle', c: '#2f4a22', b: true })
    g += T((X(0) + X(L)) / 2, Y(2.4), 'parter od strony willi: ściana pełna', { s: 16, a: 'middle', c: '#666' })
    g += T((X(0) + X(L)) / 2, GY2 + 30, 'Widok od północy: wschód po lewej, zachód po prawej. Bez balkonów i bez dużych przeszkleń od strony willi.', { s: 16, a: 'middle', c: '#444' })
    return g
  })

  // przekrój poprzeczny przez kawiarnię i siłownię, widok od zachodu: wille po lewej, droga po prawej
  {
    const Z0 = 150, ZMIN = -12.5, Z = (z) => Z0 + (z - ZMIN) * K, Y = (h) => GY3 - h * K
    const box = (z0, z1, h0, h1, fill, extra = '') => R(Z(z0), Y(h1), (z1 - z0) * K, (h1 - h0) * K, fill, extra)
    s += T(Z0 - 20, GY3 - 560, 'PRZEKRÓJ POPRZECZNY · przez kawiarnię i siłownię, widok od zachodu', { s: 22, b: true })
    // sąsiednia willa i jej ogród
    s += box(-12.5, -5.4, 0, 3.5, '#f3f1ec', 'stroke="#999" stroke-width="2"') + box(-12.8, -5.0, 3.5, 3.85, '#3c3e44')
    s += box(-4.6, -1.8, -0.35, 0, '#79c3dc')
    s += T(Z(-9), Y(1.8), 'willa sąsiednia', { s: 17, a: 'middle', c: '#555', b: true }) + T(Z(-9), Y(1.8) + 22, 'ok. +3,5–4,0 (szacunek)', { s: 15, a: 'middle', c: '#777' })
    s += T(Z(-3.2), GY3 + 46, 'taras z basenem', { s: 15, a: 'middle', c: '#4a8aa0' })
    s += box(-1.0, -0.8, 0, 1.9, '#e9e6df', 'stroke="#888" stroke-width="1.5"') + `<ellipse cx="${Z(-0.9)}" cy="${Y(2.05)}" rx="${0.45 * K}" ry="${0.3 * K}" fill="#6f9a52"/>`
    // budynek
    s += box(0, 0.2, 0, UF_TOP, C.band) + box(7.3, D, 2.85, GF_TOP, C.band) + box(7.3, D, 0, 2.85, C.glass, `stroke="${C.line}" stroke-width="1.5"`)
    s += box(7.3, D, SLAB_TOP, 3.55, C.band) + box(7.3, D, 3.55, 6.15, C.glass, `stroke="${C.line}" stroke-width="1.5"`) + box(7.3, D, 6.15, UF_TOP, C.band)
    s += box(0, 0.2, 5.25, 6.2, C.glass, `stroke="${C.line}" stroke-width="1.5"`) + box(-0.16, -0.04, 5.2, 6.25, C.teak)
    s += box(0, D + 0.15, GF_TOP, SLAB_TOP, C.band) + box(RZ0, RZ1, UF_TOP, ROOF_TOP, C.band) + box(RZ1 - 0.12, RZ1, UF_TOP - 0.05, UF_TOP, C.teak)
    s += box(RZ0, RZ0 + 0.15, ROOF_TOP, PARAPET, C.band) + box(RZ1 - 0.15, RZ1, ROOF_TOP, PARAPET, C.band)
    s += box(0, D, -0.25, 0, '#bdb7ad')
    s += T(Z(3.75), Y(1.4), 'kawiarnia', { s: 19, a: 'middle', b: true, c: '#555' }) + T(Z(3.75), Y(4.9), 'siłownia', { s: 19, a: 'middle', b: true, c: '#555' })
    // osoba przy oknie wysokim i linia wzroku (oczy +5,0, parapet +5,25)
    const pz = 0.9, ph = SLAB_TOP
    s += `<circle cx="${Z(pz)}" cy="${Y(ph + 1.62)}" r="${0.12 * K}" fill="#555"/>` + ln(Z(pz), Y(ph + 1.5), Z(pz), Y(ph + 0.85), '#555', 5) + ln(Z(pz), Y(ph + 0.85), Z(pz - 0.15), Y(ph), '#555', 4) + ln(Z(pz), Y(ph + 0.85), Z(pz + 0.15), Y(ph), '#555', 4)
    const ez = pz - 0.12, eh = ph + 1.6, slope = (5.25 + 0.02 - eh) / (0.2 - ez)
    const zEnd = -3.2, hEnd = eh + slope * (zEnd - ez)
    s += ln(Z(ez), Y(eh), Z(zEnd), Y(hEnd), '#c0392b', 2.5, '10 6')
    s += T(Z(zEnd) - 10, Y(hEnd) - 30, 'linia wzroku z piętra idzie w górę,', { s: 16, c: '#c0392b', b: true, a: 'end' }) + T(Z(zEnd) - 10, Y(hEnd) - 8, 'ponad ogrody willi', { s: 16, c: '#c0392b', b: true, a: 'end' })
    // chodnik, auto, droga
    s += box(D, D + 1.2, -0.08, 0, '#cfc8bb')
    const cz0 = D + 1.5, cz1 = cz0 + 4.7
    s += `<rect x="${Z(cz0)}" y="${Y(1.5)}" width="${4.7 * K}" height="${1.1 * K}" rx="${0.35 * K}" fill="#c9ccd1" stroke="#777" stroke-width="2"/>` + `<rect x="${Z(cz0 + 1.2)}" y="${Y(1.5) - 0.32 * K}" width="${2.3 * K}" height="${0.45 * K}" rx="${0.2 * K}" fill="#9ea3aa"/>`
    s += `<circle cx="${Z(cz0 + 0.9)}" cy="${Y(0.32)}" r="${0.32 * K}" fill="#333"/><circle cx="${Z(cz1 - 0.9)}" cy="${Y(0.32)}" r="${0.32 * K}" fill="#333"/>`
    s += T(Z((cz0 + cz1) / 2), Y(1.5) - 34, 'auto w rzędzie przy drodze (zostaje)', { s: 15, a: 'middle', c: '#555' })
    s += T(Z(15.2), GY3 - 10, 'droga publiczna →', { s: 16, c: '#666' })
    s += ln(Z(-12.5), GY3, Z(16.5), GY3, '#222', 3)
    // wymiary
    s += dimH(Z(0), Z(D), GY3 + 64, '7,5 m') + dimH(Z(D), Z(RZ1), GY3 + 64, '1,0 okap') + dimH(Z(-0.9), Z(0), GY3 + 104, '0,9') + dimH(Z(D), Z(cz0), GY3 + 104, 'ok. 1–2 m')
    s += T(Z(-0.45), GY3 + 140, 'do muru willi', { s: 14, a: 'middle', c: '#666' })
    const xr = Z(16.6)
    s += level(xr, GY3, 0, '±0,00', 'right') + level(xr, GY3, SLAB_TOP, '+3,40', 'right') + level(xr, GY3, 5.25, '+5,25 parapet okna wysokiego', 'right') + level(xr, GY3, PARAPET, '+7,25', 'right')
  }

  // kolumna z rzędnymi i odległościami
  {
    const x = 1620
    let y = 170
    const head = (t) => { s += T(x, y, t, { s: 21, b: true }); y += 12; s += ln(x, y, x + 720, y, '#bbb', 1.5); y += 32 }
    const rowT = (a, b) => { s += T(x, y, a, { s: 18, b: true, c: '#1f1f1f' }); s += T(x + 110, y, b, { s: 18, c: '#333' }); y += 29 }
    const para = (t, c = '#333') => { s += T(x, y, t, { s: 18, c }); y += 28 }
    head('RZĘDNE (metry od terenu przy budynku)')
    rowT('±0,00', 'teren i parking przy budynku = posadzka parteru')
    rowT('+2,85', 'góra przeszkleń parteru')
    rowT('+3,15', 'strop nad parterem (ciemny pas na elewacji do +3,40)')
    rowT('+3,40', 'posadzka piętra')
    rowT('+6,15', 'góra okien piętra')
    rowT('+6,55', 'spód dachu i okapu')
    rowT('+6,80', 'dach (płaski)')
    rowT('+7,25', 'attyka, najwyższa krawędź elewacji')
    rowT('+7,70', 'agregaty klimatyzacji, cofnięte od krawędzi')
    y += 6
    para('Dla porównania: dzisiejsza kawiarnia ok. +3,5;', '#666')
    para('wille obok ok. +3,5–4,0; mur działek ok. +1,9 (szacunek).', '#666')
    y += 22
    head('WYMIARY')
    para('Budynek 18,7 × 7,5 m, 2 kondygnacje.')
    para('Dziś ok. 14,7 × 7,5 m. Powiększenie 4,0 m na zachód.')
    para('Tył, front i ściana wschodnia zostają w tych samych liniach.')
    para('Ok. 140 m² brutto na kondygnację, razem ok. 280 m².')
    para('Okap: 1,0 m nad frontem, 0,35 m z tyłu i od wschodu.')
    y += 22
    head('ODLEGŁOŚCI (szacunek z wizualizacji, ±15%)')
    para('tył → mur działek willi: ok. 0,9 m (jak dziś)')
    para('wschód → żywopłot ogrodu willi: ok. 1,5 m (jak dziś)')
    para('front → zderzaki aut przy drodze: ok. 1–2 m')
    para('zachód → auta przy murze zachodnim: ok. 5 m przejazdu')
    y += 22
    head('MATERIAŁY (jak na osiedlu)')
    para('biały tynk, ciemny pas stropu, płaski ciemny dach z attyką,')
    para('spód okapu z teku, czarne ramy okien, tek przy wejściu,')
    para('od strony willi tylko okna wysokie z żaluzjami z teku.')
  }
  s += '</svg>'
  await sharp(Buffer.from(s)).jpeg({ quality: 90 }).toFile(DIR + '04-elewacje-przekroj-rzedne.jpg')
  console.log('04 gotowe')
}
