// Koncepcja: budynek usługowy (dawna willa 53), Cafe & Kids Club przy drodze,
// parking 2-poziomowy za nim, łącznik na piętrze nad wjazdem.
// Współrzędne w pikselach zdjęcia od Roberta (1580×1884, widok z drona, wizualizacja).
//
// Skala ok. 21,5 px/m przy y≈1380, ustalona z czterech odniesień:
//   auta w rzędzie przy drodze: ~104 px długości = typowe 4,7 m → 22 px/m
//   dwie działki willi 49–52 (panel ~256 m²) → 21,4 px/m
//   działka willi 53 (panel 231 m²) → ~23 px/m (obrys na zdjęciu obejmuje też pas zieleni)
//   rozstaw rzędów willi Typ A (front 10,91 m wg rzutu) → 20 px/m
// Perspektywa: obiekty niżej na zdjęciu są bliżej, przyjęto +3% skali na każde 100 px w dół.
// Niepewność wyniku ok. ±15%: to wizualizacja, nie rzut geodezyjny.

export const S0 = 21.5, Y0 = 1380, GRAD = 0.0003
export const scaleAt = (y) => S0 * (1 + GRAD * (y - Y0)) // px na metr

// Układ wzdłuż drogi: początek R0 = koniec pierwszego auta w rzędzie, r = kierunek drogi,
// n = prostopadle od drogi w głąb osiedla.
const R0 = [154, 1298], r = [0.833, 0.554], nn = [0.554, -0.833]
export const tn = (t, n) => [R0[0] + t * r[0] + n * nn[0], R0[1] + t * r[1] + n * nn[1]]

const M = 64     // pas na motocykle: ok. 3 m
const BACK = 220 // tył budynku zielonego: ok. 3 m + 7,5 m głębokości (dalej są działki willi)
const LEFT = -20 // lewy koniec budynku zielonego; między nim a murem zachodnim zostaje wjazd

export const shapes = {
  // A: dawna willa 53, obrys dachu bez zmian (dwa przesunięte prostokąty)
  A: [[652.5, 1415], [862.5, 1507.5], [860, 1547.5], [1095, 1655], [1025, 1795], [735, 1655], [752.5, 1620], [572.5, 1532.5]],
  // B: Cafe & Kids Club przy drodze, ok. 19 × 7,5 m
  B: [tn(LEFT, M), tn(380, M), tn(380, BACK), tn(LEFT, BACK)],
  // C1: parking za budynkiem zielonym (miejsce dzisiejszej kawiarni), do granic działek willi
  C1: [tn(LEFT, BACK), tn(390, BACK), tn(390, 268), tn(381, 389), tn(347, 383), tn(172, 325), tn(12, 246)],
  // C2: dzisiejszy plac przy murze zachodnim (na parterze droga do willi, na piętrze płyta parkingu)
  C2: [tn(-177, BACK), tn(-30, BACK), tn(-21, 296), tn(-99, 412), tn(-146, 480)],
  // Łącznik na piętrze nad wjazdem (pod spodem przejazd dla aut)
  L: [tn(-190, M), tn(LEFT, M), tn(LEFT, BACK), tn(-177, BACK)],
  // pas na motocykle wzdłuż drogi
  MOTO: [tn(LEFT, 0), tn(380, 0), tn(380, M), tn(LEFT, M)],
  // dla porównania: dzisiejszy budynek kawiarni (dach) i obrys narysowany przez Roberta
  cafeNow: [[345, 1255], [640, 1333], [686, 1187], [477, 1123], [355, 1148]],
  outline: [[230, 1110], [450, 1150], [690, 1205], [590, 1330], [340, 1270], [185, 1200]],
}

export function areaPx(poly) {
  let a = 0
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]
    a += x1 * y2 - x2 * y1
  }
  return Math.abs(a) / 2
}
export const centroidY = (poly) => poly.reduce((s, p) => s + p[1], 0) / poly.length
export const areaM2 = (poly) => areaPx(poly) / scaleAt(centroidY(poly)) ** 2
export const lenM = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) / scaleAt((p[1] + q[1]) / 2)
