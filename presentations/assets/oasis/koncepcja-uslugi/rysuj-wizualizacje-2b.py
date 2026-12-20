"""Wizualizacja kawiarni 2b (rozbudowa o 1 m) na oryginalnej wizualizacji osiedla.

Baza: public/images/projects/harmony-life-oasis/harmony-oasis-plan.jpg (bez zmian poza kawiarnią).
Bryła: wymiary z projektu (rysuj-pakiet-chatgpt.mjs, XW=3): 15,7 x 7,5 m, attyka +7,25 m.
Elewacja frontowa: wycięta z wyniku ChatGPT (pakiet-chatgpt/wynik-chatgpt-3.png) i dopasowana
do perspektywy zdjęcia. ChatGPT narysował budynek ok. 2 razy za wysoko, więc bierzemy tylko wzór.

Uruchomienie (z folderu koncepcja-uslugi):  python3 rysuj-wizualizacje-2b.py
"""
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).parent
ROOT = HERE.parents[3]
BASE = ROOT / "public/images/projects/harmony-life-oasis/harmony-oasis-plan.jpg"
R3 = HERE / "pakiet-chatgpt/wynik-chatgpt-3.png"
OUT = HERE / "wizualizacja-kawiarnia-2b-1m.jpg"
OUT_CLEAN = HERE / "wizualizacja-kawiarnia-2b-1m-bez-podpisu.jpg"
SS = 2  # nadpróbkowanie przy rysowaniu

# --- geometria z pakietu (układ zdjęcia pionowego 01, 2x powiększony wycinek bazy) ---
D = 7.5
XW, L = 3.0, 18.7                      # zachodni koniec po rozbudowie o 1 m; wschodni bez zmian
GF_TOP, SLAB_TOP, UF_TOP, ROOF_TOP, PARAPET, AC_TOP = 3.15, 3.4, 6.55, 6.8, 7.25, 7.7
RX0, RX1, RZ0, RZ1 = XW - 0.6, L + 0.35, -0.35, D + 1.0
O, UX, DZ, VH, H_EX = (263, 1233), (20.16, 5.35), (6.13, -19.47), (-3.1, -11.5), 3.5
# zdjęcie pionowe 01 = 2x wycinek bazy (SIFT, błąd 0,2 px): baza = 0,5 * 01 + (415,88; -3,13)
def P(x, z, h):
    px = O[0] + x * UX[0] + (D - z) * DZ[0] + (h - H_EX) * VH[0]
    py = O[1] + x * UX[1] + (D - z) * DZ[1] + (h - H_EX) * VH[1]
    return ((0.5 * px + 415.88) * SS, (0.5 * py - 3.13) * SS)

def quad(x0, x1, z0, z1, h): return [P(x0, z0, h), P(x1, z0, h), P(x1, z1, h), P(x0, z1, h)]
def faceZ(z, x0, x1, h0, h1): return [P(x0, z, h0), P(x1, z, h0), P(x1, z, h1), P(x0, z, h1)]
def faceX(x, z0, z1, h0, h1): return [P(x, z0, h0), P(x, z1, h0), P(x, z1, h1), P(x, z0, h1)]

base = Image.open(BASE).convert("RGB")
W0, H0 = base.size
canvas = base.resize((W0 * SS, H0 * SS), Image.LANCZOS)
orig_big = np.asarray(canvas).copy()
r3 = Image.open(R3).convert("RGB").resize((W0, H0), Image.LANCZOS)
r3_big = np.asarray(r3.resize((W0 * SS, H0 * SS), Image.LANCZOS))

def poly_mask(pts, size=None):
    m = Image.new("L", size or canvas.size, 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    return m

def paste_color(img, pts, rgb, alpha=255):
    layer = Image.new("RGB", img.size, rgb)
    m = poly_mask(pts)
    if alpha < 255: m = m.point(lambda v: v * alpha // 255)
    img.paste(layer, (0, 0), m)

def paste_warp(img, src_big, src_quad, dst_quad, shade=1.0):
    """wklej fragment src (czworokąt) w czworokąt docelowy z perspektywą"""
    M = cv2.getPerspectiveTransform(np.float32(src_quad), np.float32(dst_quad))
    warped = cv2.warpPerspective(src_big, M, img.size, flags=cv2.INTER_LANCZOS4)
    if shade != 1.0: warped = np.clip(warped.astype(float) * shade, 0, 255).astype(np.uint8)
    img.paste(Image.fromarray(warped), (0, 0), poly_mask(dst_quad))

def roof_fill(img, pts, src_box):
    """membrana dachu: kolor z dachu w wyniku ChatGPT, delikatne ziarno i światło z lewej góry"""
    x0, y0, x1, y1 = [v * SS for v in src_box]
    rgb = np.median(r3_big[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    h, w = img.size[1], img.size[0]
    rng = np.random.default_rng(3)
    noise = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.2) * 3.0
    yy, xx = np.mgrid[0:h, 0:w]
    grad = (1.06 - 0.10 * (xx / w) - 0.06 * (yy / h))[..., None]
    layer = np.clip(rgb[None, None, :] * grad + noise[..., None], 0, 255).astype(np.uint8)
    img.paste(Image.fromarray(layer), (0, 0), poly_mask(pts))

def cast_shadow(img, h_top, offset_per_m, alpha=70):
    """cień budynku na terenie (słońce z lewej góry, jak cienie palm na zdjęciu)"""
    ox, oy = offset_per_m[0] * h_top * SS, offset_per_m[1] * h_top * SS
    foot = quad(RX0, RX1, RZ0, RZ1, 0)
    top = [(x + ox, y + oy) for x, y in quad(RX0, RX1, RZ0, RZ1, 0)]
    pts = np.float32(foot + top)
    hull = cv2.convexHull(pts).reshape(-1, 2)
    m = poly_mask([tuple(p) for p in hull]).filter(ImageFilter.GaussianBlur(3 * SS)).point(lambda v: v * alpha // 255)
    img.paste(Image.new("RGB", img.size, (12, 16, 22)), (0, 0), m)

S = lambda q: [(x * SS, y * SS) for x, y in q]  # punkty z wyniku ChatGPT (układ bazy x1)

C = {"render": (236, 233, 227), "east": (214, 209, 201), "band": (44, 45, 51), "teak": (155, 106, 64),
     "parapet": (233, 229, 222), "parapetIn": (205, 200, 192), "acTop": (186, 190, 195), "acSide": (140, 145, 151)}

img = canvas.copy()
# 0. cień budynku na terenie (pod rysunkiem bryły)
cast_shadow(img, PARAPET, (5.5, 3.0))
# 1. ściana wschodnia i pas stropu na niej
paste_color(img, faceX(L, 0, D, 0, UF_TOP), C["east"])
paste_color(img, faceX(L + 0.15, 0, D + 0.15, GF_TOP, SLAB_TOP + 0.02), C["band"])
# 2. elewacja frontowa: wzór z wyniku ChatGPT (od posadzki do spodu okapu), w perspektywie zdjęcia
src_front = S([(539, 601), (731, 641), (731, 698), (541, 678)])   # LG, PG, PD, LD w wyniku ChatGPT
dst_front = [P(XW, D, UF_TOP), P(L, D, UF_TOP), P(L, D, 0), P(XW, D, 0)]
paste_warp(img, r3_big, src_front, dst_front, shade=1.0)
# pas stropu na froncie (ciemny), cień okapu na górze elewacji
paste_color(img, faceZ(D + 0.15, XW - 0.15, L + 0.15, GF_TOP, SLAB_TOP + 0.02), C["band"])
sh = Image.new("L", img.size, 0)
top, bot = faceZ(D, XW, L, 5.6, UF_TOP), None
ImageDraw.Draw(sh).polygon(top, fill=90)
img.paste(Image.new("RGB", img.size, (0, 0, 0)), (0, 0), sh.filter(ImageFilter.GaussianBlur(2 * SS)))
# 3. dach: czoło okapu (tek pod białą attyką), attyka, membrana
paste_color(img, faceX(RX1, RZ0, RZ1, UF_TOP, PARAPET), C["east"])
paste_color(img, faceX(RX1, RZ0, RZ1, UF_TOP, ROOF_TOP), C["teak"])
paste_color(img, faceZ(RZ1, RX0, RX1, ROOF_TOP, PARAPET), C["parapet"])
paste_color(img, faceZ(RZ1, RX0, RX1, UF_TOP, ROOF_TOP), C["teak"])
paste_color(img, quad(RX0, RX1, RZ0, RZ1, PARAPET), C["parapet"])
roof_fill(img, quad(RX0 + 0.2, RX1 - 0.2, RZ0 + 0.2, RZ1 - 0.2, ROOF_TOP), (585, 562, 640, 584))
paste_color(img, faceZ(RZ0 + 0.2, RX0 + 0.2, RX1 - 0.2, ROOF_TOP, PARAPET), C["parapetIn"])
paste_color(img, faceX(RX0 + 0.2, RZ0 + 0.2, RZ1 - 0.2, ROOF_TOP, PARAPET), (196, 191, 183))
# klimatyzatory
paste_color(img, faceZ(2.2, 14.0, 16.2, ROOF_TOP, AC_TOP), C["acSide"])
paste_color(img, faceX(16.2, 1.0, 2.2, ROOF_TOP, AC_TOP), (128, 133, 139))
paste_color(img, quad(14.0, 16.2, 1.0, 2.2, AC_TOP), C["acTop"])
for cx in (14.55, 15.65):   # wentylatory agregatów
    paste_color(img, [P(cx + 0.38 * np.cos(a), 1.6 + 0.38 * np.sin(a), AC_TOP + 0.01) for a in np.linspace(0, 6.28, 16)], (120, 125, 131))

# 4. pierwszy plan z oryginału na wierzchu: palma przed frontem (piksele zieleni)
arr = np.asarray(img).copy()
# palma przed frontem i żywopłot przy ścianie wschodniej
for box in [(648, 622, 776, 757), (758, 562, 798, 707)]:
    x0, y0, x1, y1 = [v * SS for v in box]
    o = orig_big[y0:y1, x0:x1].astype(int)
    r_, g_, b_ = o[..., 0], o[..., 1], o[..., 2]
    green = (g_ > b_ + 25) & (g_ >= r_ - 10) & ((o.max(-1) - o.min(-1)) > 35)
    green = cv2.dilate(green.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    arr[y0:y1, x0:x1][green] = orig_big[y0:y1, x0:x1][green]
img = Image.fromarray(arr)

# 5. do rozmiaru oryginału, wersja bez podpisu i z podpisem „wizualizacja”
final = img.resize((W0, H0), Image.LANCZOS)
final.save(OUT_CLEAN, quality=94)
d = ImageDraw.Draw(final, "RGBA")
try:
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 17)
except OSError:
    font = ImageFont.load_default()
text = "wizualizacja"
tw = d.textlength(text, font=font)
x, y = W0 - tw - 34, H0 - 42
d.rounded_rectangle([x - 12, y - 7, x + tw + 12, y + 24], radius=7, fill=(20, 22, 30, 150))
d.text((x, y), text, font=font, fill=(245, 240, 232, 255))
final.save(OUT, quality=94)
print("zapisano", OUT.name, "i", OUT_CLEAN.name)
print("front kawiarni (baza):", [tuple(round(v / SS, 1) for v in p) for p in dst_front])
