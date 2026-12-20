// Rzut schematyczny wariantu 2b: budynek kawiarni na swoim miejscu, ok. 18,7 × 7,5 m, 2 kondygnacje.
// Parter: kawiarnia z barem, hol z recepcją, schody, WC z holu i WC coworkingu, coworking oddzielony szkłem.
// Piętro: siłownia nad kawiarnią, hol z szafkami, przebieralnia z prysznicem, WC Kids Clubu, Kids Club nad coworkingiem.
// Tylne pomieszczenie rdzenia ma wejście z bocznego skrzydła (coworking, Kids Club), przednie z holu.
// Wymiary w metrach. Front (parking przy drodze) na dole rysunku, działki willi na górze.
// Użycie (z tego folderu): node rzut-wariant-2b.mjs rzut-wariant-2b.jpg
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const sharp = require('../../../../node_modules/sharp')
const OUT = process.argv[2]

const L = 18.7, D = 7.5, WALL = 0.2, IW = 0.15
const xCafe = [WALL, 8.2], xCore = [8.35, 12.55], xEast = [12.7, L - WALL]
const yIn = [WALL, D - WALL]
const yStairs = [WALL, 4.5], xStairs = [8.35, 10.75], xWet = [10.75, 12.55]
const area = (x, y) => (x[1] - x[0]) * (y[1] - y[0])

const K = 68, X0 = 160, W = 1580
const F = 'Helvetica, Arial, sans-serif'
const C = { cafe: '#EADBC0', rec: '#DDDCE4', kids: '#F4C9BC', cw: '#C9DCEF', gym: '#C6E6D3', wet: '#E9E4DA', stair: '#F3EFE7', hall: '#EEEAF2' }
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const fmt = (x) => x.toFixed(1).replace('.', ',')

function planSvg(Y0, upper) {
  const px = (x) => X0 + x * K, py = (y) => Y0 + y * K
  const rect = (x, y, fill, extra = '') => `<rect x="${px(x[0])}" y="${py(y[0])}" width="${(x[1] - x[0]) * K}" height="${(y[1] - y[0]) * K}" fill="${fill}" ${extra}/>`
  const label = (x, y, name, m2, sub) => {
    const cx = px((x[0] + x[1]) / 2), cy = py((y[0] + y[1]) / 2)
    let t = `<text x="${cx}" y="${cy - (sub ? 14 : 4)}" font-family="${F}" font-size="24" font-weight="700" fill="#1a1a2e" text-anchor="middle">${esc(name)}</text>`
    t += `<text x="${cx}" y="${cy + (sub ? 14 : 24)}" font-family="${F}" font-size="20" fill="#1a1a2e" text-anchor="middle">${m2}</text>`
    if (sub) t += `<text x="${cx}" y="${cy + 40}" font-family="${F}" font-size="17" fill="#5a5a70" text-anchor="middle">${esc(sub)}</text>`
    return t
  }
  const glass = (x1, y1, x2, y2) => `<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="#8EC5E8" stroke-width="7"/>`
  const louvre = (x1, y1, x2, y2) => `<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" stroke="#C9A876" stroke-width="7" stroke-dasharray="6 5"/>`
  // drzwi przesuwne szklane: przerwa w ścianie i dwa skrzydła
  const doorSlide = (x1, x2, y) => `<rect x="${px(x1)}" y="${py(y - 0.1)}" width="${(x2 - x1) * K}" height="${0.2 * K}" fill="#F5F0E8"/><line x1="${px(x1)}" y1="${py(y - 0.05)}" x2="${px((x1 + x2) / 2 + 0.1)}" y2="${py(y - 0.05)}" stroke="#4A90C2" stroke-width="3"/><line x1="${px((x1 + x2) / 2 - 0.1)}" y1="${py(y + 0.05)}" x2="${px(x2)}" y2="${py(y + 0.05)}" stroke="#4A90C2" stroke-width="3"/>`
  const doorV = (x, y1, y2) => `<rect x="${px(x - 0.02)}" y="${py(y1)}" width="${0.19 * K}" height="${(y2 - y1) * K}" fill="#F5F0E8"/>`

  let s = ''
  // obrys i ściany: ciemne tło, pomieszczenia na nim zostawiają ściany
  s += `<rect x="${px(0)}" y="${py(0)}" width="${L * K}" height="${D * K}" fill="#1a1a2e"/>`
  const yHall = [4.5 + IW, D - WALL]
  if (!upper) {
    s += rect(xCafe, yIn, C.cafe)
    s += rect(xStairs, yStairs, C.stair) + rect(xWet, [WALL, 2.35], C.wet) + rect(xWet, [2.5, 4.5], C.wet)
    s += rect(xCore, yHall, C.rec)
    s += rect(xEast, yIn, C.cw)
  } else {
    s += rect(xCafe, yIn, C.gym)
    s += rect(xStairs, yStairs, C.stair) + rect(xWet, [WALL, 2.35], C.wet) + rect(xWet, [2.5, 4.5], C.wet)
    s += rect(xCore, yHall, C.hall)
    s += rect(xEast, yIn, C.kids)
  }
  // schody: dwa biegi
  for (let i = 0; i <= 9; i++) {
    const y = 0.5 + i * 0.36
    s += `<line x1="${px(8.5)}" y1="${py(y)}" x2="${px(9.5)}" y2="${py(y)}" stroke="#8B8B9E" stroke-width="1.5"/><line x1="${px(9.6)}" y1="${py(y)}" x2="${px(10.6)}" y2="${py(y)}" stroke="#8B8B9E" stroke-width="1.5"/>`
  }
  s += `<line x1="${px(9.55)}" y1="${py(0.4)}" x2="${px(9.55)}" y2="${py(3.9)}" stroke="#8B8B9E" stroke-width="2"/>`
  s += `<text x="${px(9.55)}" y="${py(4.25)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">schody ${fmt(area(xStairs, yStairs))} m²</text>`
  // przejścia z holu do skrzydeł i ze schodów do holu
  s += doorV(8.2, 5.2, 6.5) + doorV(12.55, 5.2, 6.5)
  s += `<rect x="${px(8.5)}" y="${py(4.48)}" width="${2.1 * K}" height="${0.2 * K}" fill="${upper ? C.hall : C.rec}"/>`
  // przeszklenia frontu i ściany zachodniej
  s += glass(0.5, D - 0.1, 2.4, D - 0.1) + glass(4.1, D - 0.1, 7.9, D - 0.1) + glass(13.0, D - 0.1, 18.3, D - 0.1)
  s += glass(0.1, 0.8, 0.1, 4.3) + glass(0.1, 5.9, 0.1, 7.0)
  if (!upper) {
    // szklana, akustyczna ściana między holem a coworkingiem
    s += `<line x1="${px(12.62)}" y1="${py(4.65)}" x2="${px(12.62)}" y2="${py(D - 0.2)}" stroke="#8EC5E8" stroke-width="6"/>`
    s += doorSlide(2.5, 4.0, D - 0.1) // wejście do kawiarni
    s += doorSlide(9.6, 11.4, D - 0.1) // wejście główne do holu
    s += glass(8.6, D - 0.1, 9.6, D - 0.1) + glass(11.4, D - 0.1, 12.3, D - 0.1)
    // bar i zaplecze przy tylnej ścianie
    s += `<rect x="${px(0.9)}" y="${py(WALL)}" width="${6.6 * K}" height="${0.7 * K}" fill="#D2BE97"/><rect x="${px(1.6)}" y="${py(1.6)}" width="${5.2 * K}" height="${0.6 * K}" rx="4" fill="#B89B6A"/>`
    s += `<text x="${px(4.2)}" y="${py(1.35)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">zaplecze i bar</text>`
    for (const [x, y] of [[1.4, 3.0], [3.2, 3.0], [5.0, 3.0], [6.8, 3.0], [1.4, 6.45], [5.4, 6.45], [7.2, 6.45]]) s += `<circle cx="${px(x)}" cy="${py(y)}" r="${0.42 * K}" fill="#fff" stroke="#B89B6A" stroke-width="2"/>`
    s += label(xCafe, [3.75, 5.45], 'Kawiarnia', `${Math.round(area(xCafe, yIn))} m² z barem`, 'ok. 24–26 miejsc, wejście od frontu i od zachodu')
    s += doorV(0.1, 4.5, 5.8)
    // WC
    s += `<text x="${px(11.65)}" y="${py(1.25)}" font-family="${F}" font-size="18" fill="#1a1a2e" text-anchor="middle">WC</text><text x="${px(11.65)}" y="${py(1.55)}" font-family="${F}" font-size="18" fill="#1a1a2e" text-anchor="middle">coworkingu</text>`
    s += `<text x="${px(11.65)}" y="${py(3.35)}" font-family="${F}" font-size="18" fill="#1a1a2e" text-anchor="middle">WC dla</text><text x="${px(11.65)}" y="${py(3.65)}" font-family="${F}" font-size="18" fill="#1a1a2e" text-anchor="middle">niepełnospr.</text>`
    // recepcja
    s += `<rect x="${px(10.4)}" y="${py(4.95)}" width="${1.9 * K}" height="${0.55 * K}" rx="4" fill="#8B8B9E"/>`
    s += `<text x="${px(10.45)}" y="${py(6.25)}" font-family="${F}" font-size="22" font-weight="700" fill="#1a1a2e" text-anchor="middle">Hol z recepcją</text><text x="${px(10.45)}" y="${py(6.65)}" font-family="${F}" font-size="19" fill="#1a1a2e" text-anchor="middle">${Math.round(area(xCore, yHall))} m², wejście główne</text>`
    // coworking: biurka i budka do rozmów
    for (const [x, y] of [[13.3, 1.0], [15.4, 1.0], [13.3, 2.6], [15.4, 2.6], [13.3, 5.6], [15.4, 5.6]]) s += `<rect x="${px(x)}" y="${py(y)}" width="${1.6 * K}" height="${0.75 * K}" rx="3" fill="#fff" stroke="#3B82C4" stroke-width="2"/>`
    s += `<rect x="${px(17.1)}" y="${py(0.4)}" width="${1.2 * K}" height="${1.2 * K}" rx="4" fill="#3B82C4" fill-opacity="0.35" stroke="#3B82C4" stroke-width="2"/><text x="${px(17.7)}" y="${py(1.1)}" font-family="${F}" font-size="15" fill="#1a1a2e" text-anchor="middle">budka</text>`
    s += label(xEast, [3.4, 5.2], 'Coworking', `${Math.round(area(xEast, yIn))} m²`, 'ok. 8 stanowisk, oddzielony szkłem')
  } else {
    s += glass(8.6, D - 0.1, 12.3, D - 0.1)
    // od strony willi: tylko okna wysokie lub żaluzje
    s += louvre(0.6, 0.1, 7.8, 0.1) + louvre(13.1, 0.1, 18.2, 0.1)
    // siłownia: sprzęt
    for (const x of [0.6, 1.9, 3.2]) s += `<rect x="${px(x)}" y="${py(0.7)}" width="${0.9 * K}" height="${1.9 * K}" rx="4" fill="#fff" stroke="#2FA36B" stroke-width="2"/>`
    s += `<rect x="${px(4.6)}" y="${py(0.6)}" width="${3.2 * K}" height="${1.4 * K}" rx="4" fill="#fff" stroke="#2FA36B" stroke-width="2"/><text x="${px(6.2)}" y="${py(1.45)}" font-family="${F}" font-size="16" fill="#1a1a2e" text-anchor="middle">wolne ciężary</text>`
    s += `<text x="${px(2.0)}" y="${py(2.95)}" font-family="${F}" font-size="16" fill="#1a1a2e" text-anchor="middle">cardio</text>`
    s += label(xCafe, [3.6, 6.4], 'Siłownia', `${Math.round(area(xCafe, yIn))} m²`, 'nad kawiarnią, podłoga gumowa')
    s += `<text x="${px(11.65)}" y="${py(1.25)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">WC</text><text x="${px(11.65)}" y="${py(1.55)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">Kids Clubu</text>`
    s += `<text x="${px(11.65)}" y="${py(3.35)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">przebieralnia</text><text x="${px(11.65)}" y="${py(3.65)}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">z prysznicem</text>`
    for (let i = 0; i < 6; i++) s += `<rect x="${px(8.6 + i * 0.45)}" y="${py(5.0)}" width="${0.4 * K}" height="${0.45 * K}" fill="#fff" stroke="#8B8B9E" stroke-width="1.5"/>`
    s += `<text x="${px(10.45)}" y="${py(6.25)}" font-family="${F}" font-size="22" font-weight="700" fill="#1a1a2e" text-anchor="middle">Hol z szafkami</text><text x="${px(10.45)}" y="${py(6.65)}" font-family="${F}" font-size="19" fill="#1a1a2e" text-anchor="middle">${Math.round(area(xCore, yHall))} m²</text>`
    s += `<rect x="${px(13.2)}" y="${py(0.7)}" width="${2.4 * K}" height="${1.8 * K}" rx="14" fill="#fff" stroke="#E07A5F" stroke-width="2"/><text x="${px(14.4)}" y="${py(1.7)}" font-family="${F}" font-size="16" fill="#1a1a2e" text-anchor="middle">strefa miękka</text>`
    s += label(xEast, [3.4, 5.4], 'Kids Club', `${Math.round(area(xEast, yIn))} m²`, 'nad coworkingiem, miękka podłoga')
    s += `<text x="${px(L) + 14}" y="${py(D / 2)}" font-family="${F}" font-size="16" fill="#5a5a70" transform="rotate(90 ${px(L) + 14} ${py(D / 2)})" text-anchor="middle">ściana pełna od strony willi</text>`
  }
  // drzwi: tylne pomieszczenie rdzenia z bocznego skrzydła, przednie z holu
  s += doorV(12.55, 0.7, 1.6)
  s += `<rect x="${px(11.2)}" y="${py(4.47)}" width="${0.9 * K}" height="${0.21 * K}" fill="${upper ? C.hall : C.rec}"/>`
  // opisy stron
  s += `<text x="${px(L / 2)}" y="${py(0) - 14}" font-family="${F}" font-size="17" fill="#5a5a70" text-anchor="middle" letter-spacing="1">Z TYŁU: DZIAŁKI WILLI</text>`
  s += `<text x="${px(L / 2)}" y="${py(D) + 30}" font-family="${F}" font-size="17" fill="#5a5a70" text-anchor="middle" letter-spacing="1">FRONT: PARKING PRZY DRODZE</text>`
  s += `<text x="${px(0) - 18}" y="${py(D / 2)}" font-family="${F}" font-size="16" fill="#5a5a70" transform="rotate(-90 ${px(0) - 18} ${py(D / 2)})" text-anchor="middle">zachód: wjazd na plac</text>`
  // wymiary
  const dim = (x1, x2, y, t) => `<line x1="${px(x1)}" y1="${py(y)}" x2="${px(x2)}" y2="${py(y)}" stroke="#1a1a2e" stroke-width="1.2"/><line x1="${px(x1)}" y1="${py(y) - 6}" x2="${px(x1)}" y2="${py(y) + 6}" stroke="#1a1a2e"/><line x1="${px(x2)}" y1="${py(y) - 6}" x2="${px(x2)}" y2="${py(y) + 6}" stroke="#1a1a2e"/><text x="${px((x1 + x2) / 2)}" y="${py(y) - 6}" font-family="${F}" font-size="17" fill="#1a1a2e" text-anchor="middle">${t}</text>`
  s += dim(0, 8.275, D + 0.95, '8,3 m') + dim(8.275, 12.625, D + 0.95, '4,3 m') + dim(12.625, L, D + 0.95, '6,1 m')
  s += `<line x1="${px(L) + 46}" y1="${py(0)}" x2="${px(L) + 46}" y2="${py(D)}" stroke="#1a1a2e" stroke-width="1.2"/><text x="${px(L) + 58}" y="${py(D / 2)}" font-family="${F}" font-size="17" fill="#1a1a2e" transform="rotate(90 ${px(L) + 58} ${py(D / 2)})" text-anchor="middle">7,5 m</text>`
  return s
}

const P1 = 230, P2 = P1 + D * K + 210, H = P2 + D * K + 330
let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#F5F0E8"/>`
svg += `<text x="60" y="70" font-family="Georgia, serif" font-size="38" fill="#1a1a2e">Wariant 2b · kawiarnia z piętrem, rzut schematyczny</text>`
svg += `<text x="60" y="112" font-family="${F}" font-size="22" fill="#5a5a70">Budynek ok. 18,7 × 7,5 m na miejscu dzisiejszej kawiarni. Ok. 140 m² na kondygnację, razem ok. 280 m².</text>`
svg += `<text x="60" y="${P1 - 52}" font-family="${F}" font-size="26" font-weight="700" fill="#1a1a2e" letter-spacing="2">PARTER</text>`
svg += planSvg(P1, false)
svg += `<text x="60" y="${P2 - 52}" font-family="${F}" font-size="26" font-weight="700" fill="#1a1a2e" letter-spacing="2">PIĘTRO</text>`
svg += planSvg(P2, true)
const yl = P2 + D * K + 110
const legend = [['#8EC5E8', 'solid', 'przeszklenie'], ['#C9A876', 'dash', 'okna wysokie lub żaluzje (od strony willi)']]
legend.forEach(([c, st, t], i) => {
  const x = 60 + i * 360
  svg += `<line x1="${x}" y1="${yl}" x2="${x + 46}" y2="${yl}" stroke="${c}" stroke-width="7" ${st === 'dash' ? 'stroke-dasharray="6 5"' : ''}/><text x="${x + 58}" y="${yl + 7}" font-family="${F}" font-size="20" fill="#1a1a2e">${esc(t)}</text>`
})
const notes = [
  'Siłownia stoi nad kawiarnią, Kids Club nad coworkingiem. Między nimi są schody i hol, więc nie dzielą ściany.',
  'Kids Club ma miękką podłogę, a coworking pod nim sufit akustyczny. Na schodach bramka dla dzieci.',
  'Na piętrze od strony willi tylko okna wysokie lub żaluzje, żeby nie zaglądać do ogrodów i basenów sąsiadów.',
  'Rzut schematyczny do rozmowy z architektem. Wymiary z wizualizacji, dokładność ok. ±15%.',
]
notes.forEach((t, i) => { svg += `<text x="60" y="${yl + 56 + i * 32}" font-family="${F}" font-size="20" fill="#5a5a70">${esc(t)}</text>` })
svg += '</svg>'
await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(OUT)

const rows = [
  ['Parter', 'Kawiarnia z barem', area(xCafe, yIn)], ['Parter', 'Hol z recepcją', area(xCore, yHall_())], ['Parter', 'Schody', area(xStairs, yStairs)], ['Parter', 'WC z holu + WC coworkingu', area(xWet, [WALL, 2.35]) + area(xWet, [2.5, 4.5])], ['Parter', 'Coworking', area(xEast, yIn)],
  ['Piętro', 'Siłownia', area(xCafe, yIn)], ['Piętro', 'Hol z szafkami', area(xCore, yHall_())], ['Piętro', 'Schody', area(xStairs, yStairs)], ['Piętro', 'Przebieralnia + WC Kids Clubu', area(xWet, [WALL, 2.35]) + area(xWet, [2.5, 4.5])], ['Piętro', 'Kids Club', area(xEast, yIn)],
]
function yHall_() { return [4.5 + IW, D - WALL] }
for (const r of rows) console.log(r[0].padEnd(7), r[1].padEnd(20), r[2].toFixed(1), 'm²')
const net = rows.slice(0, 5).reduce((s, r) => s + r[2], 0)
console.log('netto na kondygnację', net.toFixed(1), '| brutto', (L * D).toFixed(1), '| razem 2 kond.', (2 * L * D).toFixed(1))
console.log('zapisano', OUT)
