# Makes the insert QR code for https://ecozenin.com/r/<code> as SVG, PNG and PDF
# in brand/qr/, matching the existing codes: segno, error correction H,
# version 5, with the "Ecozenin" label from brand/qr/wp-butterfly.* in a
# cleared block at modules x 13-31, y 20-24. Checks that the PNG decodes.
#
#   pip install segno pillow reportlab svglib
#   pip install --only-binary :all: zxing-cpp   # its source build often fails
#   python scripts/make_qr.py <code>
#
# Add the matching /r/<code> redirect to firebase.json.
import re, sys, segno, zxingcpp
from PIL import Image, ImageDraw
from svglib.svglib import svg2rlg
from reportlab.graphics import renderPDF

code = sys.argv[1]
out_dir, ref = 'brand/qr', 'brand/qr/wp-butterfly'
url = f'https://ecozenin.com/r/{code}'
qr = segno.make(url, error='h', version=5, boost_error=False)
matrix = [list(row) for row in qr.matrix_iter(border=4)]
assert len(matrix) == 45
cleared = lambda x, y: 13 <= x <= 31 and 20 <= y <= 24
dark = [(x, y) for y, row in enumerate(matrix) for x, v in enumerate(row) if v and not cleared(x, y)]

ref_svg = open(ref + '.svg').read()
label = re.findall(r'<path d="[^"]*" fill="#000"/>', ref_svg)[-1]
modules = ''.join(f'M{x} {y}h1v1h-1z' for x, y in dark)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" width="450" height="450">'
       f'<rect width="45" height="45" fill="#fff"/><path d="{modules}" fill="#000" shape-rendering="crispEdges"/>'
       f'{label}</svg>\n')
open(f'{out_dir}/{code}.svg', 'w').write(svg)

# PNG at 40 px per module, with the label block copied pixel-for-pixel from the reference.
B = 40
img = Image.new('L', (45 * B, 45 * B), 255)
d = ImageDraw.Draw(img)
for x, y in dark:
    d.rectangle([x * B, y * B, (x + 1) * B - 1, (y + 1) * B - 1], fill=0)
# Inset 4 px so anti-aliased edges of neighbouring modules in the reference are not copied.
box = (13 * B + 4, 20 * B + 4, 32 * B - 4, 25 * B - 4)
img.paste(Image.open(ref + '.png').convert('L').crop(box), box)
img.save(f'{out_dir}/{code}.png', dpi=(300, 300))

renderPDF.drawToFile(svg2rlg(f'{out_dir}/{code}.svg'), f'{out_dir}/{code}.pdf')

got = [r.text for r in zxingcpp.read_barcodes(Image.open(f'{out_dir}/{code}.png'))]
assert got == [url], f'{code}.png decodes to {got}, expected {url}'
print(f'{out_dir}/{code}.svg .png .pdf -> {url}')
