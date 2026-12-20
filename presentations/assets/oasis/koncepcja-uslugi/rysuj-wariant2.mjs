// Wariant 2: budynek kawiarni zostaje na swoim miejscu, powiększony w lewo o ok. 4 m, z piętrem.
// Dwa układy funkcji: 2a (Kids Club na parterze, siłownia na piętrze)
// i 2b (Kids Club razem z siłownią na piętrze).
// Użycie (z tego folderu): node rysuj-wariant2.mjs zdjecie-zrodlowe-oznaczone.webp koncepcja-wariant-2-kawiarnia-z-pietrem.jpg
import { createRequire } from 'module'
import { areaM2, lenM, tn } from './geometria.mjs'
const require = createRequire(import.meta.url)
const sharp = require('../../../../node_modules/sharp')
const [IN, OUT] = process.argv.slice(2)

// Obrysy w pikselach zdjęcia (1580×1884)
const NOW = [[345, 1255], [640, 1333], [686, 1187], [391, 1109]]               // dzisiejsza kawiarnia
const BIG = [[263, 1233], [640, 1333], [686, 1187], [391, 1109], [300, 1112]]  // po powiększeniu
const CARS = [tn(-10, 0), tn(390, 0), tn(390, 112), tn(-10, 112)]              // rząd aut przy drodze

const G = areaM2(BIG)                 // zabudowa = powierzchnia jednej kondygnacji brutto
const GNOW = areaM2(NOW)
const LEN = lenM(BIG[0], BIG[1]), DEPTH = 7.5
const WALLS = Math.round(0.13 * G)    // ściany i konstrukcja ok. 13%
const groundCommon = 12 + 10 + 5 + WALLS // schody, WC, magazyn i technika, ściany
const upperCommon = 12 + 14 + WALLS      // schody, szatnie z prysznicami i WC, ściany
const groundNet = G - groundCommon, upperNet = G - upperCommon

const seats = (cafe) => Math.round((cafe - 12) / 1.7)   // bar ok. 12 m², ok. 1,7 m² na miejsce
const desks = (cw) => Math.round(cw / 4.5)              // ok. 4,5 m² na stanowisko

const C = { cafe: '#C9A876', rec: '#8B8B9E', kids: '#E07A5F', cw: '#3B82C4', gym: '#2FA36B', common: '#D8D0C2' }
const r5 = (x) => Math.round(x / 5) * 5
const R = (x) => Math.round(x)

function plan(kidsUp) {
  const rec = 10
  if (!kidsUp) {
    const kids = 22, cw = 23, cafe = R(groundNet) - rec - kids - cw
    return {
      title: '2a · Kids Club na parterze',
      upper: [['gym', 'Siłownia', R(upperNet), 'sprzęt cardio i wolne ciężary'], ['common', 'Szatnie, prysznice, schody, ściany', R(upperCommon)]],
      ground: [['cafe', 'Kawiarnia', cafe, `bar i ok. ${seats(cafe)} miejsc`], ['kids', 'Kids Club', kids, 'mała sala zabaw'], ['cw', 'Coworking', cw, `ok. ${desks(cw)} stanowisk, oddzielony`], ['rec', 'Recepcja', rec], ['common', 'WC, magazyn, schody, ściany', R(groundCommon)]],
    }
  }
  const cw = 35, kids = 40, cafe = R(groundNet) - rec - cw, gym = R(upperNet) - kids
  return {
    title: '2b · Kids Club na piętrze, obok siłowni',
    upper: [['gym', 'Siłownia', gym, 'kompaktowa'], ['kids', 'Kids Club', kids, 'oddzielony ścianą od siłowni'], ['common', 'Szatnie, prysznice, schody, ściany', R(upperCommon)]],
    ground: [['cafe', 'Kawiarnia', cafe, `bar i ok. ${seats(cafe)} miejsc`], ['cw', 'Coworking', cw, `ok. ${desks(cw)} stanowisk, oddzielony`], ['rec', 'Recepcja', rec], ['common', 'WC, magazyn, schody, ściany', R(groundCommon)]],
  }
}

// ── wycinek zdjęcia i nakładka
const CROP = { left: 0, top: 680, width: 1580, height: 820 }
const sh = (p) => p.map(([x, y]) => `${(x - CROP.left).toFixed(1)},${(y - CROP.top).toFixed(1)}`).join(' ')
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const F = 'Helvetica, Arial, sans-serif'
const PANEL = 760, W = CROP.width, H = CROP.height

let svg = `<svg width="${W}" height="${H + PANEL}" xmlns="http://www.w3.org/2000/svg">`
svg += `<polygon points="${sh(CARS)}" fill="#1a1a2e" fill-opacity="0.5" stroke="#F5F0E8" stroke-width="2" stroke-dasharray="8 6"/>`
const cl = tn(250, 40)
svg += `<text x="${cl[0] - CROP.left}" y="${cl[1] - CROP.top}" font-family="${F}" font-size="21" font-weight="700" fill="#F5F0E8" text-anchor="middle" transform="rotate(33.6 ${cl[0] - CROP.left} ${cl[1] - CROP.top})">parking przy drodze bez zmian</text>`
svg += `<polygon points="${sh(BIG)}" fill="#2FA36B" fill-opacity="0.8" stroke="#fff" stroke-width="3.5"/>`
svg += `<polygon points="${sh(NOW)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="10 7"/>`
svg += `<text x="${520 - CROP.left}" y="${1240 - CROP.top}" font-family="${F}" font-size="20" font-weight="700" fill="#fff" stroke="#1a1a2e" stroke-width="0.6">dziś</text>`
svg += `<text x="${285 - CROP.left}" y="${1205 - CROP.top}" font-family="${F}" font-size="20" font-weight="700" fill="#fff" stroke="#1a1a2e" stroke-width="0.6">+4 m</text>`
// etykieta budynku
const lx = 720, ly = 1150 - CROP.top
const lines = [`2 kondygnacje · ok. ${R(LEN)} × ${String(DEPTH).replace('.', ',')} m`, `zabudowa ok. ${r5(G)} m² (dziś ok. ${r5(GNOW)} m²)`, `razem ok. ${r5(2 * G)} m²`]
svg += `<line x1="${560 - CROP.left}" y1="${1230 - CROP.top}" x2="${lx}" y2="${ly + 40}" stroke="#2FA36B" stroke-width="3"/>`
svg += `<rect x="${lx}" y="${ly}" width="470" height="148" rx="8" fill="#1a1a2e" fill-opacity="0.88"/><rect x="${lx}" y="${ly}" width="9" height="148" rx="3" fill="#2FA36B"/>`
svg += `<text x="${lx + 22}" y="${ly + 34}" font-family="${F}" font-size="27" font-weight="700" fill="#fff">Kawiarnia z piętrem</text>`
lines.forEach((t, i) => { svg += `<text x="${lx + 22}" y="${ly + 68 + i * 28}" font-family="${F}" font-size="22" fill="#F5F0E8">${esc(t)}</text>` })
svg += `<text x="${W - 18}" y="34" font-family="${F}" font-size="21" font-weight="700" fill="#fff" stroke="#1a1a2e" stroke-width="0.6" text-anchor="end">WARIANT 2 · schemat na wizualizacji, wymiary orientacyjne</text>`

// ── panel z podziałem kondygnacji
const P = H
svg += `<rect x="0" y="${P}" width="${W}" height="${PANEL}" fill="#F5F0E8"/>`
svg += `<text x="50" y="${P + 58}" font-family="Georgia, serif" font-size="36" fill="#1a1a2e">Wariant 2 · budynek kawiarni na swoim miejscu, z piętrem</text>`
svg += `<text x="50" y="${P + 98}" font-family="${F}" font-size="22" fill="#5a5a70">Kondygnacja ok. ${r5(G)} m² brutto, dwie kondygnacje razem ok. ${r5(2 * G)} m². Głębiej się nie da: z tyłu i z prawej są działki willi.</text>`

const BARW = 700
function column(x0, p) {
  let y = P + 160, out = ''
  out += `<text x="${x0}" y="${y}" font-family="${F}" font-size="27" font-weight="700" fill="#1a1a2e">${esc(p.title)}</text>`
  y += 26
  for (const [floor, segs] of [['PIĘTRO', p.upper], ['PARTER', p.ground]]) {
    out += `<text x="${x0}" y="${y + 18}" font-family="${F}" font-size="17" font-weight="700" fill="#8B8B9E" letter-spacing="2">${floor}</text>`
    y += 28
    const tot = segs.reduce((s, q) => s + q[2], 0)
    let x = x0
    for (const [k, name, m2] of segs) {
      const w = (m2 / tot) * BARW
      out += `<rect x="${x}" y="${y}" width="${w - 3}" height="58" rx="4" fill="${C[k]}"/>`
      const short = k === 'common' ? '' : name
      const fits = short && short.length * 10.5 + 16 < w
      const txtFill = k === 'common' || k === 'cafe' ? '#1a1a2e' : '#fff'
      if (fits) out += `<text x="${x + 10}" y="${y + 25}" font-family="${F}" font-size="18" font-weight="700" fill="${txtFill}">${esc(short)}</text>`
      if (w > 52) out += `<text x="${x + 10}" y="${y + 48}" font-family="${F}" font-size="17" fill="${txtFill}">${m2} m²</text>`
      x += w
    }
    y += 78
    for (const [k, name, m2, note] of segs) {
      out += `<rect x="${x0}" y="${y - 15}" width="15" height="15" rx="3" fill="${C[k]}"/>`
      out += `<text x="${x0 + 26}" y="${y}" font-family="${F}" font-size="20" fill="#1a1a2e"><tspan font-weight="700">${esc(name)}</tspan>${note ? esc(', ' + note) : ''}</text>`
      out += `<text x="${x0 + BARW}" y="${y}" font-family="${F}" font-size="20" fill="#1a1a2e" text-anchor="end">${m2} m²</text>`
      y += 29
    }
    y += 12
  }
  return out
}
svg += column(50, plan(false))
svg += column(830, plan(true))
svg += `<line x1="790" y1="${P + 130}" x2="790" y2="${P + PANEL - 80}" stroke="#E8DFD0" stroke-width="2"/>`
svg += `<text x="50" y="${P + PANEL - 46}" font-family="${F}" font-size="19" fill="#5a5a70">Orientacyjnie: ściany ok. 13%, schody ok. 12 m² na kondygnację, kawiarnia bar 12 m² + ok. 1,7 m² na miejsce, coworking ok. 4,5 m² na stanowisko.</text>`
svg += `<text x="50" y="${P + PANEL - 18}" font-family="${F}" font-size="19" fill="#5a5a70">Piętro wysunięte ok. 2 m nad chodnik od strony drogi dałoby dodatkowo ok. ${r5(LEN * 2)} m² na górze.</text>`
svg += '</svg>'

const photo = await sharp(IN).extract(CROP).extend({ bottom: PANEL, background: '#F5F0E8' }).png().toBuffer()
await sharp(photo).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 88, mozjpeg: true }).toFile(OUT)
console.log('zapisano', OUT)
console.log('kondygnacja brutto', R(G), '| dziś', R(GNOW), '| front', LEN.toFixed(1), 'm | razem 2 kond.', R(2 * G), '| nawis +', R(LEN * 2))
console.log('części wspólne: parter', R(groundCommon), 'piętro', R(upperCommon), '| netto funkcje: parter', R(groundNet), 'piętro', R(upperNet))
for (const v of [plan(false), plan(true)]) console.log(v.title, '| piętro:', v.upper.map(s => s[1] + ' ' + s[2]).join(', '), '| parter:', v.ground.map(s => s[1] + ' ' + s[2]).join(', '))
