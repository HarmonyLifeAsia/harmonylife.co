// Rysuje schemat koncepcji na zdjęciu osiedla i tabelę powierzchni pod spodem.
// Użycie (z tego folderu): node rysuj.mjs zdjecie-zrodlowe-oznaczone.webp koncepcja-strefa-przy-drodze.jpg
import { createRequire } from 'module'
import { shapes as s, areaM2, lenM, tn } from './geometria.mjs'
const require = createRequire(import.meta.url)
const sharp = require('../../../../node_modules/sharp')

const [IN, OUT] = process.argv.slice(2)
const W = 1580, H = 1884, PANEL = 470
const r10 = (x) => Math.round(x / 5) * 5
const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

const A = areaM2(s.A), B = areaM2(s.B), C = areaM2(s.C1) + areaM2(s.C2), L = areaM2(s.L)
const bLen = lenM(s.B[0], s.B[1]), bDep = lenM(s.B[1], s.B[2]), lWid = lenM(s.L[0], s.L[1])
const total2 = 2 * (A + B + C) + L, total3 = 3 * (A + B + C) + 2 * L

const pts = (p) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const F = 'Helvetica, Arial, sans-serif'

function label(x, y, color, title, lines, anchor = 'start') {
  const w = 20 + Math.max(title.length * 15.5, ...lines.map((l) => l.length * 12.6))
  const h = 46 + lines.length * 27
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  let out = `<rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="8" fill="#1a1a2e" fill-opacity="0.86"/>`
  out += `<rect x="${x0}" y="${y}" width="9" height="${h}" rx="3" fill="${color}"/>`
  out += `<text x="${x0 + 22}" y="${y + 33}" font-family="${F}" font-size="27" font-weight="700" fill="#fff">${esc(title)}</text>`
  lines.forEach((l, i) => { out += `<text x="${x0 + 22}" y="${y + 64 + i * 27}" font-family="${F}" font-size="22" fill="#F5F0E8">${esc(l)}</text>` })
  return out
}

const COL = { A: '#D9573B', B: '#2FA36B', C: '#3B82C4', L: '#E0B252' }
let svg = `<svg width="${W}" height="${H + PANEL}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="14" height="14" fill="${COL.L}" fill-opacity="0.35"/><line x1="0" y1="0" x2="0" y2="14" stroke="${COL.L}" stroke-width="6" stroke-opacity="0.9"/>
  </pattern>
  <marker id="arr" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker>
</defs>`

// budynki
svg += `<polygon points="${pts(s.C1)}" fill="${COL.C}" fill-opacity="0.74" stroke="#fff" stroke-width="3"/>`
svg += `<polygon points="${pts(s.C2)}" fill="${COL.C}" fill-opacity="0.74" stroke="#fff" stroke-width="3"/>`
svg += `<polygon points="${pts(s.L)}" fill="url(#hatch)" stroke="${COL.L}" stroke-width="3" stroke-dasharray="12 7"/>`
svg += `<polygon points="${pts(s.B)}" fill="${COL.B}" fill-opacity="0.78" stroke="#fff" stroke-width="3"/>`
svg += `<polygon points="${pts(s.A)}" fill="${COL.A}" fill-opacity="0.66" stroke="#fff" stroke-width="3"/>`
svg += `<polygon points="${pts(s.MOTO)}" fill="#FFE066" fill-opacity="0.28" stroke="#FFE066" stroke-width="2.5" stroke-dasharray="9 6"/>`

// wjazd pod łącznikiem: strzałka z drogi w głąb osiedla
const a0 = tn(-105, -70), a1 = tn(-112, 330)
svg += `<line x1="${a0[0]}" y1="${a0[1]}" x2="${a1[0]}" y2="${a1[1]}" stroke="#fff" stroke-width="7" marker-end="url(#arr)" stroke-dasharray="18 10"/>`

// podpis pasa motocykli, obrócony wzdłuż drogi
const m = tn(275, 22)
svg += `<text x="${m[0]}" y="${m[1]}" font-family="${F}" font-size="21" font-weight="700" fill="#FFE066" stroke="#1a1a2e" stroke-width="0.8" text-anchor="middle" transform="rotate(33.6 ${m[0]} ${m[1]})">pas na motocykle ok. 3 m</text>`

// etykiety
svg += label(660, 1700, COL.A, 'A  Usługi (dawna willa 53)', [`2 kondygnacje, obrys bez zmian`, `zabudowa ok. ${r10(A)} m², razem ok. ${r10(2 * A)} m²`])
svg += label(470, 1320, COL.B, 'B  Cafe & Kids Club', [`2 kondygnacje, ok. ${bLen.toFixed(0)} × ${bDep.toFixed(1).replace('.', ',')} m`, `zabudowa ok. ${r10(B)} m², razem ok. ${r10(2 * B)} m²`])
svg += label(560, 1030, COL.C, 'C  Parking 2-poziomowy', [`za kawiarnią i na placu przy murze`, `ok. ${r10(C)} m² na poziom, razem ok. ${r10(2 * C)} m²`])
const lc = tn(-105, 140)
svg += `<line x1="${lc[0]}" y1="${lc[1]}" x2="70" y2="1540" stroke="${COL.L}" stroke-width="3"/><circle cx="${lc[0]}" cy="${lc[1]}" r="6" fill="${COL.L}"/>`
svg += label(10, 1540, COL.L, 'Łącznik na piętrze', [`ok. ${r10(L)} m², pod spodem wjazd`, `do osiedla i parkingu, ok. ${Math.round(lWid)} m szer.`])
svg += `<text x="${W - 18}" y="40" font-family="${F}" font-size="22" font-weight="700" fill="#fff" stroke="#1a1a2e" stroke-width="0.7" text-anchor="end">KONCEPCJA · schemat na wizualizacji, wymiary orientacyjne</text>`

// panel z tabelą
const P = H
svg += `<rect x="0" y="${P}" width="${W}" height="${PANEL}" fill="#F5F0E8"/>`
svg += `<text x="50" y="${P + 62}" font-family="Georgia, serif" font-size="38" fill="#1a1a2e">Harmony Life Oasis · strefa przy drodze · koncepcja</text>`
const cols = [50, 640, 900, 1150]
const head = ['Budynek', 'Zabudowa', 'Kondygnacje', 'Pow. całkowita']
head.forEach((t, i) => { svg += `<text x="${cols[i]}" y="${P + 118}" font-family="${F}" font-size="21" font-weight="700" fill="#8B8B9E" letter-spacing="1">${t.toUpperCase()}</text>` })
const rows = [
  [COL.A, 'A  Usługi (dawna willa 53)', `${r10(A)} m²`, '2', `${r10(2 * A)} m²`],
  [COL.B, 'B  Cafe & Kids Club', `${r10(B)} m²`, '2', `${r10(2 * B)} m²`],
  [COL.C, 'C  Parking', `${r10(C)} m²`, '2 poziomy', `${r10(2 * C)} m²`],
  [COL.L, 'Łącznik nad wjazdem', 'nad drogą', 'tylko piętro', `${r10(L)} m²`],
]
rows.forEach((row, i) => {
  const y = P + 165 + i * 46
  svg += `<rect x="${cols[0]}" y="${y - 22}" width="16" height="16" rx="3" fill="${row[0]}"/>`
  svg += `<text x="${cols[0] + 30}" y="${y - 7}" font-family="${F}" font-size="26" fill="#1a1a2e">${esc(row[1])}</text>`
  for (let c = 2; c < 5; c++) svg += `<text x="${cols[c - 1]}" y="${y - 7}" font-family="${F}" font-size="26" fill="#1a1a2e">${esc(row[c])}</text>`
  svg += `<line x1="50" y1="${y + 8}" x2="${W - 50}" y2="${y + 8}" stroke="#E8DFD0" stroke-width="2"/>`
})
const yT = P + 165 + rows.length * 46
svg += `<text x="${cols[0] + 30}" y="${yT - 3}" font-family="${F}" font-size="28" font-weight="700" fill="#1a1a2e">Razem</text>`
svg += `<text x="${cols[1]}" y="${yT - 3}" font-family="${F}" font-size="28" font-weight="700" fill="#1a1a2e">${r10(A + B + C)} m²</text>`
svg += `<text x="${cols[3]}" y="${yT - 3}" font-family="${F}" font-size="30" font-weight="700" fill="#A8894F">ok. ${fmt(Math.round(total2 / 10) * 10)} m²</text>`
const notes = [
  `Wymiary odczytane z wizualizacji, dokładność ok. ±15%. Skala z aut przy drodze i działek willi 49–53 z panelu.`,
  `Gdyby „2-piętrowy” znaczyło parter + 2 piętra, razem wyszłoby ok. ${fmt(Math.round(total3 / 10) * 10)} m².`,
]
notes.forEach((t, i) => { svg += `<text x="50" y="${yT + 48 + i * 30}" font-family="${F}" font-size="21" fill="#5a5a70">${esc(t)}</text>` })
svg += '</svg>'

const base = await sharp(IN).extend({ bottom: PANEL, background: '#F5F0E8' }).png().toBuffer()
await sharp(base).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 88, mozjpeg: true }).toFile(OUT)
console.log('zapisano', OUT, '| A', r10(A), 'B', r10(B), 'C', r10(C), 'L', r10(L), '| razem 2 kond.', Math.round(total2), '| 3 kond.', Math.round(total3))
