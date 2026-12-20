"""Dane do modelu 3D osiedla Oasis.

Źródła (Google Drive, OASIS Stage 2 – Contractor Package):
  zrodla/01-site-plan-2026-03-10.dwg            plan sytuacyjny (mm, układ lokalny)
  zrodla/07-topographic-survey-2025-12-09.dwg   pomiar geodezyjny (UTM, m n.p.m.)

Uruchomienie (potrzebne: dwg2dxf z libredwg, python z ezdxf numpy scipy shapely matplotlib):
  python przygotuj-dane.py            -> osiedle-dane.json (+ podglad-*.png z --debug)

Plan sytuacyjny ma ten sam obrys działki co pomiar (13 599 m2); przesunięcie
między układami liczymy z wierzchołków obrysu (błąd < 2 cm).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import ezdxf
from ezdxf import recover, path as zpath
from scipy import ndimage
from scipy.interpolate import griddata
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.path import Path as MPath

HERE = Path(__file__).parent
SRC = HERE / "zrodla"
DEBUG = "--debug" in sys.argv


def dxf(name):
    dwg = SRC / f"{name}.dwg"
    out = HERE / ".cache" / f"{name}.dxf"
    out.parent.mkdir(exist_ok=True)
    if not out.exists():
        subprocess.run(["dwg2dxf", "-y", "-o", str(out), str(dwg)], check=True, capture_output=True)
    doc, _ = recover.readfile(str(out))
    return doc.modelspace()


site = dxf("01-site-plan-2026-03-10")
topo = dxf("07-topographic-survey-2025-12-09")

# ---------- rejestracja planu na pomiar ----------
def topo_boundary():
    bs = [e for e in topo.query('LWPOLYLINE[layer=="BOUNDARY"]') if len(e) > 30]
    bs.sort(key=lambda e: min(p[0] for p in e.get_points("xy")))  # pierwszy arkusz
    tb = np.array([(p[0], p[1]) for p in bs[0].get_points("xy")], float)
    return tb[:-1] if np.linalg.norm(tb[0] - tb[-1]) < 0.05 else tb

def site_boundary():
    for e in site.query("LWPOLYLINE"):
        if e.dxf.layer.endswith("Rysunki i obrazki_Nr_pióra__20") and len(e) > 30:
            return np.array([(p[0], p[1]) for p in e.get_points("xy")], float) / 1000.0
    raise SystemExit("brak obrysu działki w planie")

TB, SB = topo_boundary(), site_boundary()
def edge_len(P): return np.linalg.norm(np.roll(P, -1, 0) - P, axis=1)
shift = min(range(len(SB)), key=lambda s: np.abs(np.roll(edge_len(SB), -s) - edge_len(TB)).mean())
SBm = np.roll(SB, -shift, 0)
A, B = SBm - SBm.mean(0), TB - TB.mean(0)
U, S_, Vt = np.linalg.svd(A.T @ B)
ROT = (U @ Vt).T
TR = TB.mean(0) - SBm.mean(0) @ ROT.T
REG_ERR = float(np.linalg.norm(A @ ROT.T + TB.mean(0) - TB, axis=1).max())
ORIGIN = np.round(TB.mean(0))  # początek układu modelu (UTM)

def s2l(pts_mm):
    """plan (mm) -> model (m, x na wschód, y na północ, początek w środku działki)"""
    p = np.asarray(pts_mm, float) / 1000.0
    return p @ ROT.T + TR - ORIGIN

def u2l(pts):
    return np.asarray(pts, float) - ORIGIN

BOUNDARY = u2l(TB)

# ---------- wypełnienia z planu (w blokach) ----------
X0, X1, Y0, Y1 = 1180000, 1320000, 20000, 260000
def inb(x, y): return X0 < x < X1 and Y0 < y < Y1

def site_entities():
    for e in site:
        if e.dxftype() == "INSERT":
            if not inb(e.dxf.insert.x, e.dxf.insert.y):
                continue
            try:
                for ve in e.virtual_entities():
                    if ve.dxftype() == "INSERT":
                        yield from ve.virtual_entities()
                    else:
                        yield ve
            except Exception:
                pass
        else:
            yield e

CAT_BY_COLOR = {  # (pióro, kolor RGB) -> kategoria
    ("166", 0xCAE4FE): "pool",
    ("169", 0xB3D8A8): "green", ("169", 0xBAC692): "green",
    ("102", 0xCCCCCC): "paving",
    ("102", 0xE5E5E5): "road",
    ("167", 0x6A6A6A): "dark",
}
polys = {k: [] for k in ["pool", "green", "paving", "road", "dark", "roof1"]}
for e in site_entities():
    if e.dxftype() != "HATCH":
        continue
    try:
        paths = zpath.from_hatch(e)
    except Exception:
        continue
    pen = e.dxf.layer.split("_Nr_pióra__")[-1]
    cat = CAT_BY_COLOR.get((pen, e.dxf.get("true_color")))
    if cat is None and pen == "19" and e.dxf.get("true_color") is None:
        cat = "roof1"  # dachy willi 1-sypialniowych
    if cat is None:
        continue
    for p in paths:
        v = [(q.x, q.y) for q in p.flattening(20)]
        if len(v) < 3 or not inb(*v[0]):
            continue
        poly = Polygon(s2l(v)).buffer(0)
        if poly.area >= (30 if cat == "roof1" else 0.3):
            polys[cat].append(poly)

# etykiety: numery willi i opisy typów
labels, types = {}, []
for m in site.query("MTEXT"):
    p = m.dxf.insert
    if not inb(p.x, p.y):
        continue
    t = m.plain_text().strip()
    xy = s2l([(p.x, p.y)])[0]
    if m.dxf.char_height >= 2900 and t.isdigit():
        labels[int(t)] = xy
    elif m.dxf.char_height == 600 or "CAFE" in t:
        types.append((t, xy))

print("wielokąty:", {k: len(v) for k, v in polys.items()}, "numery willi:", len(labels), "rejestracja max błąd m:", round(REG_ERR, 3))

# ---------- typy willi (numeracja z planu, nazwy jak na stronie) ----------
TYPE_OF = {}
for n in (1, 9, 10, 11, 12): TYPE_OF[n] = "4bed"          # 3BDR - 2 FLOORS na planie
for n in (2, 3, 4, 5): TYPE_OF[n] = "3bed-roof"           # 3BDR + (taras na dachu)
for n in (13, 14, 15, 16): TYPE_OF[n] = "3bed"
for n in (6, 7, 8): TYPE_OF[n] = "2bed"
for n in range(17, 27): TYPE_OF[n] = "1bed-b"             # 1BDR A na planie = 1 syp. B (widok na morze)
for n in range(27, 53): TYPE_OF[n] = "1bed-a"             # 1BDR B na planie = 1 syp. A
TYPE_OF[53] = "1plus2"

# ---------- budynki: dachy 1-syp. z kreskowania, reszta = białe pola planu ----------
CELL = 0.25
bx0, by0 = BOUNDARY.min(0) - 1
bx1, by1 = BOUNDARY.max(0) + 1
nx, ny = int((bx1 - bx0) / CELL), int((by1 - by0) / CELL)
gx = bx0 + (np.arange(nx) + 0.5) * CELL
gy = by0 + (np.arange(ny) + 0.5) * CELL
GX, GY = np.meshgrid(gx, gy)
pts = np.c_[GX.ravel(), GY.ravel()]

def raster(geoms):
    m = np.zeros(len(pts), bool)
    for g in geoms:
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            x0, y0, x1, y1 = p.bounds
            sel = (pts[:, 0] >= x0) & (pts[:, 0] <= x1) & (pts[:, 1] >= y0) & (pts[:, 1] <= y1)
            if sel.any():
                ins = MPath(np.asarray(p.exterior.coords)).contains_points(pts[sel])
                for hole in p.interiors:
                    ins &= ~MPath(np.asarray(hole.coords)).contains_points(pts[sel])
                m[np.where(sel)[0][ins]] = True
    return m.reshape(ny, nx)

inside = raster([Polygon(BOUNDARY)])
covered = raster([p for k in polys for p in polys[k]])
white = inside & ~covered
white = ndimage.binary_opening(white, iterations=2)  # usuń cienkie linie i szczeliny
lab, nlab = ndimage.label(white)

def mask_polys(mask):
    """maska -> wielokąty shapely (kontury matplotlib)"""
    out = []
    cs = plt.contour(gx, gy, mask.astype(float), levels=[0.5])
    for seg in cs.allsegs[0]:
        if len(seg) >= 4:
            p = Polygon(seg).buffer(0)
            if p.area > 0: out.append(p)
    plt.close("all")
    return out

label_pts = {n: Point(xy) for n, xy in labels.items()}
def nearest_villa(pt):
    return min(label_pts, key=lambda n: label_pts[n].distance(pt))

buildings = {}   # (źródło, numer willi) -> lista wielokątów
white_parts = []
for i in range(1, nlab + 1):
    m = lab == i
    if m.sum() * CELL * CELL < 12:
        continue
    for p in mask_polys(m):
        p = p.simplify(0.2)
        if p.area >= 12: white_parts.append(p)

roof_union = unary_union(polys["roof1"])
for p in (roof_union.geoms if hasattr(roof_union, "geoms") else [roof_union]):
    if p.area >= 30:
        buildings.setdefault(("roof1", nearest_villa(p.centroid)), []).append(p)
for p in white_parts:
    buildings.setdefault(("white", nearest_villa(p.centroid)), []).append(p)

print("białe pola:", len(white_parts), "dachy 1-syp.:", sum(1 for k in buildings if k[0] == "roof1"))

# porządki: białe pola przy willach 1-syp. to parkingi; duży dach przy recepcji to kawiarnia
cafe = None
parking_parts = []
for key in list(buildings):
    src, n = key
    if src == "white" and n not in (*range(1, 17), 53):
        parking_parts += buildings.pop(key)
for key in list(buildings):
    src, n = key
    if src == "roof1":
        big = [p for p in buildings[key] if p.area > 90]
        if big:
            cafe = big[0]
            buildings[key] = [p for p in buildings[key] if p.area <= 90]
pools_all = polys["pool"] + [p for p in polys["dark"] if p.area >= 10]
VILLA_FOOT = {}
for (src, n), L in buildings.items():
    VILLA_FOOT.setdefault(n, []).extend(L)
assert sorted(VILLA_FOOT) == list(range(1, 54)), sorted(set(range(1, 54)) - set(VILLA_FOOT))

# powierzchnie działek z tabeli na planie
import re
PLOT_AREA = {}
for m in site.query("MTEXT"):
    for a, b in re.findall(r"PLOT (\d+):\s*([\d ]+,\s*\d+)", m.plain_text()):
        PLOT_AREA[int(a)] = float(b.replace(" ", "").replace(",", "."))

# ---------- teren z pomiaru ----------
def first_sheet(x, y): return x < 618000 and y > 1056900
tp = []
for lay in ("C-TOPO-MAJR", "C-TOPO-MINR"):
    for e in topo.query(f'LWPOLYLINE[layer=="{lay}"]'):
        z = e.dxf.elevation
        for x, y in e.get_points("xy"):
            if first_sheet(x, y): tp.append((x, y, z))
for e in topo.query('INSERT[layer=="PNTS"]'):
    p = e.dxf.insert
    if first_sheet(p.x, p.y) and p.z > 1: tp.append((p.x, p.y, p.z))
road_lines = []
for e in topo.query('LWPOLYLINE[layer=="ROAD"]'):
    pl = [(x, y) for x, y in e.get_points("xy")]
    if first_sheet(*pl[0]):
        road_lines.append(u2l(pl))
        for x, y in pl: tp.append((x, y, e.dxf.elevation))
tp = np.array(tp)
TL = u2l(tp[:, :2])
print("punkty terenu:", len(tp), "wysokość", tp[:, 2].min().round(2), "-", tp[:, 2].max().round(2))

C = 0.5
MARGIN = 26
ex0, ey0 = np.floor(BOUNDARY.min(0) - MARGIN)
ex1, ey1 = np.ceil(BOUNDARY.max(0) + MARGIN)
NX, NY = int((ex1 - ex0) / C) + 1, int((ey1 - ey0) / C) + 1
hx = ex0 + np.arange(NX) * C
hy = ey0 + np.arange(NY) * C
HX, HY = np.meshgrid(hx, hy)
lin = griddata(TL, tp[:, 2], (HX, HY), method="linear")
near = griddata(TL, tp[:, 2], (HX, HY), method="nearest")
COVER = ~np.isnan(lin)
# poza zasięgiem pomiaru: płaszczyzna dopasowana do punktów, łagodnie wtopiona
coef, *_ = np.linalg.lstsq(np.c_[TL, np.ones(len(TL))], tp[:, 2], rcond=None)
PLANE = np.maximum(coef[0] * HX + coef[1] * HY + coef[2], 17.5)  # za drogą teren płaski (nizina)
dout = ndimage.distance_transform_edt(~COVER) * C
w = np.exp(-dout / 10.0)
NAT = np.where(COVER, lin, w * near + (1 - w) * PLANE)
NAT = ndimage.gaussian_filter(NAT, 1.5)

# kategorie komórek
CAT = {"ground": 0, "green": 1, "paving": 2, "road": 3, "pool": 4, "public": 5, "outside": 6, "building": 7}
hp = np.c_[HX.ravel(), HY.ravel()]
def rast(geoms):
    m = np.zeros(len(hp), bool)
    for g in geoms:
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            x0, y0, x1, y1 = p.bounds
            sel = (hp[:, 0] >= x0) & (hp[:, 0] <= x1) & (hp[:, 1] >= y0) & (hp[:, 1] <= y1)
            if sel.any():
                ins = MPath(np.asarray(p.exterior.coords)).contains_points(hp[sel])
                m[np.where(sel)[0][ins]] = True
    return m.reshape(NY, NX)

IN = rast([Polygon(BOUNDARY)])
cat = np.full((NY, NX), CAT["outside"], np.uint8)
cat[IN] = CAT["ground"]
for k in ("green", "paving"):
    cat[rast(polys[k]) & IN] = CAT[k]
ROAD = rast(polys["road"] + parking_parts) & IN
cat[ROAD] = CAT["road"]
POOL = rast(pools_all) & IN
cat[POOL] = CAT["pool"]

# droga publiczna: pas między dwiema liniami z pomiaru
def length(l): return float(np.linalg.norm(np.diff(l, axis=0), axis=1).sum())
a, b = min(((a, b) for i, a in enumerate(road_lines) for b in road_lines[i + 1:]),
           key=lambda ab: abs(length(ab[0]) - length(ab[1])))
def extend(l, d=60):
    u0 = (l[0] - l[1]) / np.linalg.norm(l[0] - l[1]); u1 = (l[-1] - l[-2]) / np.linalg.norm(l[-1] - l[-2])
    return np.r_[[l[0] + u0 * d], l, [l[-1] + u1 * d]]
a, b = extend(a), extend(b)
PUBLIC_ROAD = Polygon(np.r_[a, b[::-1]]).buffer(0)
cat[rast([PUBLIC_ROAD]) & ~IN] = CAT["public"]

# poziomy działek: każda komórka osiedla (poza drogą) należy do najbliższego budynku
bid = np.zeros((NY, NX), np.int32)
for n, L in VILLA_FOOT.items():
    bid[rast(L)] = n
CAFE_ID = 60
bid[rast([cafe])] = CAFE_ID
dist, (iy, ix) = ndimage.distance_transform_edt(bid == 0, return_indices=True)
owner = bid[iy, ix]
owner[~IN | ROAD] = 0

PAD = {}
for n in list(VILLA_FOOT) + [CAFE_ID]:
    m = bid == n
    PAD[n] = float(np.round(np.median(NAT[m]), 2))
H = NAT.copy()
ROADH = ndimage.gaussian_filter(NAT, 4)
H[IN] = ROADH[IN]
for n, lvl in PAD.items():
    H[owner == n] = lvl
H[POOL] -= 0.35
print("poziomy działek:", min(PAD.values()), "-", max(PAD.values()))

H[cat == CAT["public"]] = ndimage.gaussian_filter(NAT, 3)[cat == CAT["public"]] + 0.05

# ---------- drzewa w ogrodach (palmy jak na wizualizacji) ----------
rng = np.random.default_rng(53)
palms = []
for gpoly in polys["green"]:
    for p in (gpoly.geoms if isinstance(gpoly, MultiPolygon) else [gpoly]):
        if p.area < 5: continue
        k = 1 + int(p.area // 25)
        x0, y0, x1, y1 = p.bounds
        tries = 0
        while k > 0 and tries < 60:
            tries += 1
            q = Point(rng.uniform(x0, x1), rng.uniform(y0, y1))
            if p.buffer(-0.6).contains(q) and all((q.x - a_) ** 2 + (q.y - b_) ** 2 > 9 for a_, b_, _ in palms):
                palms.append((q.x, q.y, float(rng.uniform(0.8, 1.15)))); k -= 1

# ---------- zapis ----------
import base64
BASE = float(np.floor(H.min()) - 1)
def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def ring(p, nd=2): return [[round(float(x), nd), round(float(y), nd)] for x, y in list(p.exterior.coords)[:-1]]
def inset(p, d=0.35):
    q = p.buffer(-d, join_style=2).buffer(0)
    if isinstance(q, MultiPolygon): q = max(q.geoms, key=lambda r: r.area)
    return ring(q.simplify(0.15)) if q.area > 4 else ring(p)

def upper_floor(L):
    big = max(L, key=lambda q: q.area)
    u = big.buffer(-1.6, join_style=2).buffer(0)
    if isinstance(u, MultiPolygon): u = max(u.geoms, key=lambda q: q.area)
    return u.simplify(0.2) if u.area > 40 else None

villas = []
for n in range(1, 54):
    L = VILLA_FOOT[n]
    big = max(L, key=lambda q: q.area)
    pc = min(pools_all, key=lambda q: q.centroid.distance(big.centroid))
    t = TYPE_OF[n]
    villas.append({
        "n": n, "type": t, "pad": PAD[n], "plot": PLOT_AREA.get(n),
        "foot": [ring(q.simplify(0.15)) for q in L],
        "area": round(sum(q.area for q in L), 1),
        "pool": [round(pc.centroid.x, 2), round(pc.centroid.y, 2)],
    })
    up = upper_floor(L) if t in ("4bed", "1plus2") else None
    villas[-1]["walls"] = [inset(q.simplify(0.15)) for q in L]
    villas[-1]["upper"] = ring(up) if up is not None else None
    villas[-1]["upperWalls"] = inset(up) if up is not None else None
data = {
    "meta": {
        "zrodla": ["01 Site Plan (10.03.2026).dwg", "07 Topographic Survey (09.12.2025).dwg"],
        "origin_utm": [float(ORIGIN[0]), float(ORIGIN[1])], "reg_err_m": round(REG_ERR, 3),
    },
    "grid": {"x0": float(hx[0]), "y0": float(hy[0]), "cell": C, "nx": NX, "ny": NY, "base": BASE,
             "h": b64(np.round((H - BASE) * 100).astype("<u2")), "c": b64(cat.astype(np.uint8))},
    "boundary": [[round(float(x), 2), round(float(y), 2)] for x, y in BOUNDARY],
    "villas": villas,
    "cafe": {"foot": [ring(cafe.simplify(0.15))], "walls": [inset(cafe.simplify(0.15))], "pad": PAD[CAFE_ID],
             "c": [round(cafe.centroid.x, 2), round(cafe.centroid.y, 2)]},
    "palms": [[round(x, 2), round(y, 2), round(s, 2)] for x, y, s in palms],
}
out = HERE / "osiedle-dane.json"
out.write_text(json.dumps(data, separators=(",", ":")))
print("zapisano", out.name, round(out.stat().st_size / 1024), "KB;", NX, "x", NY, "komórek; palm", len(palms), "; baza", BASE)

# ---------- wariant 2b kawiarni: to samo miejsce, +EXT wzdłuż dłuższego boku, piętro ----------
# Tył = dłuższy bok od strony willi 43, front = od parkingu przy wjeździe.
# Rozbudowa w stronę parkingu przy murze wschodnim (na wizualizacji z drona: w lewo).
EXT = 1.0  # 27.11: Robert skrócił rozbudowę z 4 m do ok. 1 m (kolizja z działką 44)
rect = np.array(cafe.minimum_rotated_rectangle.exterior.coords)[:4]
v43 = np.array(VILLA_FOOT[43][0].centroid.coords[0])
edges_ = [(rect[i], rect[(i + 1) % 4]) for i in range(4)]
long_edges = sorted(edges_, key=lambda e: -np.linalg.norm(e[1] - e[0]))[:2]
back = min(long_edges, key=lambda e: np.linalg.norm((e[0] + e[1]) / 2 - v43))
front = max(long_edges, key=lambda e: np.linalg.norm((e[0] + e[1]) / 2 - v43))
L0 = float(np.linalg.norm(back[1] - back[0]))
D0 = float(np.linalg.norm(front[0] - back[1]) if np.linalg.norm(front[0] - back[1]) < np.linalg.norm(front[1] - back[1]) else np.linalg.norm(front[1] - back[1]))
park = unary_union(parking_parts)
# koniec bliżej parkingu przy murze = strona rozbudowy
b0, b1 = back
if park.distance(Point(b0)) < park.distance(Point(b1)):
    b0, b1 = b1, b0                      # b1 = narożnik tylny po stronie rozbudowy
u = (b1 - b0) / np.linalg.norm(b1 - b0)  # wzdłuż budynku, w stronę rozbudowy
cfront = (front[0] + front[1]) / 2
v = cfront - (b0 + b1) / 2
v = v - (v @ u) * u; v /= np.linalg.norm(v)  # od tyłu do frontu
E = b1 + EXT * u                         # narożnik tylny na końcu rozbudowy
a = -u
L2 = L0 + EXT
fp2b = Polygon([E, E + L2 * a, E + L2 * a + D0 * v, E + D0 * v])
roof2b = Polygon([E - 0.6 * a - 0.35 * v, E + (L2 + 0.35) * a - 0.35 * v, E + (L2 + 0.35) * a + (D0 + 1.0) * v, E - 0.6 * a + (D0 + 1.0) * v])
def plot_of(n):
    geoms = [p for k in ("green", "paving", "pool") for p in polys[k] if nearest_villa(p.centroid) == n] + VILLA_FOOT[n]
    return unary_union(geoms)
CLEAR = {
    "parking_przy_murze": round(fp2b.distance(park), 2),
    "dzialka_43": round(fp2b.distance(plot_of(43)), 2),
    "dzialka_44": round(fp2b.distance(plot_of(44)), 2),
    "mur_osiedla": round(fp2b.exterior.distance(Polygon(BOUNDARY).exterior), 2),
}
print("kawiarnia dziś", round(L0, 2), "x", round(D0, 2), "| 2b", round(L2, 2), "x", round(D0, 2), "| odległości 2b:", CLEAR)
data["cafe2b"] = {
    "E": [round(float(E[0]), 3), round(float(E[1]), 3)], "a": [round(float(a[0]), 5), round(float(a[1]), 5)],
    "v": [round(float(v[0]), 5), round(float(v[1]), 5)], "L": round(L2, 2), "D": round(D0, 2), "L0": round(L0, 2),
    "pad": PAD[CAFE_ID], "clear": CLEAR,
}
out.write_text(json.dumps(data, separators=(",", ":")))
print("dopisano cafe2b do", out.name)

# ---------- wygląd jak na wizualizacji: tafle basenów, auta, palmy wzdłuż dróg ----------
from shapely.geometry import MultiPoint, LineString
import math

def nearest_owner(pt):
    return min(VILLA_FOOT, key=lambda n: min(q.distance(pt) for q in VILLA_FOOT[n]))
pools_out = []
for p in pools_all:
    for q in (p.geoms if isinstance(p, MultiPolygon) else [p]):
        if q.area < 4: continue
        n = nearest_owner(q.centroid)
        pools_out.append({"r": ring(q.simplify(0.1)), "y": round(PAD[n] - 0.15, 2)})

vehicles = []
for ins in site.query("INSERT"):
    nm = ins.dxf.name
    if not inb(ins.dxf.insert.x, ins.dxf.insert.y): continue
    kind = "car" if "Samoch" in nm else ("moto" if "Motor" in nm else None)
    if kind is None: continue
    pts = []
    for ve in ins.virtual_entities():
        t = ve.dxftype()
        try:
            if t == "LWPOLYLINE": pts += [(p[0], p[1]) for p in ve.get_points("xy")]
            elif t == "LINE": pts += [(ve.dxf.start.x, ve.dxf.start.y), (ve.dxf.end.x, ve.dxf.end.y)]
        except Exception: pass
    if len(pts) < 4: continue
    r = MultiPoint(s2l(pts)).minimum_rotated_rectangle
    c4 = np.array(r.exterior.coords)[:4]
    e1, e2 = c4[1] - c4[0], c4[2] - c4[1]
    lg = e1 if np.linalg.norm(e1) >= np.linalg.norm(e2) else e2
    vehicles.append([kind, round(r.centroid.x, 2), round(r.centroid.y, 2), round(math.atan2(lg[1], lg[0]), 3)])
# parking przy murze: auta prostopadle do długiego boku pasa, co 2,6 m
rng2 = np.random.default_rng(7)
for p in parking_parts:
    r = p.minimum_rotated_rectangle
    c4 = np.array(r.exterior.coords)[:4]
    e1, e2 = c4[1] - c4[0], c4[2] - c4[1]
    lo, sh = (e1, e2) if np.linalg.norm(e1) >= np.linalg.norm(e2) else (e2, e1)
    if np.linalg.norm(sh) < 4.6: continue
    u_ = lo / np.linalg.norm(lo)
    start = c4[0] if np.linalg.norm(e1) >= np.linalg.norm(e2) else c4[1]
    mid = start + sh / 2
    n_ = int(np.linalg.norm(lo) // 2.6)
    for k in range(1, n_):
        q = mid + u_ * (k * 2.6)
        if p.buffer(-0.8).contains(Point(q)) and rng2.random() < 0.75:
            vehicles.append(["car", round(q[0], 2), round(q[1], 2), round(math.atan2(sh[1], sh[0]), 3)])

# palmy wzdłuż dróg wewnętrznych (jak na wizualizacji), co ok. 6 m, 1,3 m od krawędzi
road_u = unary_union(polys["road"])
bmask = bid > 0
road_palms = []
lines = []
for rp in (road_u.geoms if isinstance(road_u, MultiPolygon) else [road_u]):
    if rp.area < 150: continue
    lines.append(rp.exterior); lines += list(rp.interiors)
for ln in lines:
    L = ln.length
    for t in np.arange(0, L, 6.0):
        p0, p1 = np.array(ln.interpolate(t).coords[0]), np.array(ln.interpolate(min(L, t + 0.5)).coords[0])
        d_ = p1 - p0
        if np.linalg.norm(d_) < 1e-6: continue
        nrm = np.array([d_[1], -d_[0]]) / np.linalg.norm(d_)
        for sgn in (1, -1):
            q = p0 + nrm * sgn * 1.3
            if road_u.contains(Point(q)): continue
            i, j = int(round((q[0] - hx[0]) / C)), int(round((q[1] - hy[0]) / C))
            if not (0 <= i < NX and 0 <= j < NY): continue
            if cat[j, i] not in (CAT["green"], CAT["ground"], CAT["paving"]) or not IN[j, i]: continue
            if bmask[max(0, j - 2):j + 3, max(0, i - 2):i + 3].any(): continue
            if any((q[0] - a_) ** 2 + (q[1] - b_) ** 2 < 12 for a_, b_, _ in road_palms + palms): continue
            road_palms.append((float(q[0]), float(q[1]), float(rng.uniform(0.9, 1.2))))
            break

data["pools"] = pools_out
data["vehicles"] = vehicles
data["palms"] = [[round(x, 2), round(y, 2), round(s, 2)] for x, y, s in palms + road_palms]
out.write_text(json.dumps(data, separators=(",", ":")))
print("baseny", len(pools_out), "| pojazdy", len(vehicles), "| palmy", len(data["palms"]), f"(przy drogach {len(road_palms)})")
