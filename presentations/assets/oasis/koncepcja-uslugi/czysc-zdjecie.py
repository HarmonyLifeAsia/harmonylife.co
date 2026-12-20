# Usuwa odręczne zaznaczenia (zielony obrys i strzałki, czerwone kółko) ze zdjęcia osiedla.
# Wykrywa nasycone piksele kresek, poszerza maskę o kilka pikseli i wypełnia ją z otoczenia (OpenCV inpaint).
# Użycie (z tego folderu): python3 czysc-zdjecie.py zdjecie-zrodlowe-oznaczone.webp pakiet-chatgpt/01-zdjecie-bazowe.png
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src)
b, g, r = [img[:, :, i].astype(int) for i in range(3)]
H, W = g.shape
yy, xx = np.mgrid[0:H, 0:W]
green = (g > 100) & (g - r > 60) & (g - b > 30) & (yy > 1050) & (yy < 1480) & (xx < 760)
red = (r > 140) & (r - g > 70) & (r - b > 70) & (yy > 1480) & (yy < 1700) & (xx > 680) & (xx < 960)
mask = ((green | red) * 255).astype(np.uint8)
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=3)
cv2.imwrite(out, cv2.inpaint(img, mask, 6, cv2.INPAINT_TELEA))
print('usunięto pikseli:', int((mask > 0).sum()))
