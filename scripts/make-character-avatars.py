"""
Makes the round profile pictures in public/characters/avatars/ (192 px PNG, head and shoulders)
from the full pictures in public/characters/. Needs Pillow.

  python scripts/make-character-avatars.py public/characters public/characters/avatars sheet.png

The sheet is a contact sheet of all 16 in circles, to check the crops by eye.
"""
import glob, os, sys
from PIL import Image, ImageDraw
src, out, sheet = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
# Per friend: (zoom, shift down) on top of the automatic head crop. 1.0/0 = automatic.
TUNE = {'INTP': (0.82, 0.0), 'ESFJ': (0.85, 0.0), 'ISTP': (0.9, 0.0), 'ENFP': (0.92, 0.0)}
tiles = []
for f in sorted(glob.glob(os.path.join(src, '[0-9]*.png'))):
    t = os.path.basename(f)[3:7]
    im = Image.open(f).convert('RGBA')
    l, tp, r, b = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    w, h = r - l, b - tp
    z, dy = TUNE.get(t, (1.0, 0.0))
    side = min(w, h) * 1.08 / z
    cx = (l + r) / 2
    top = tp - side * 0.04 + dy * side
    box = (int(cx - side / 2), int(top), int(cx + side / 2), int(top + side))
    crop = Image.new('RGBA', (box[2]-box[0], box[3]-box[1]), (0, 0, 0, 0))
    crop.paste(im.crop((max(box[0],0), max(box[1],0), min(box[2],im.width), min(box[3],im.height))),
               (max(-box[0],0), max(-box[1],0)))
    crop = crop.resize((192, 192), Image.LANCZOS)
    crop.save(os.path.join(out, f'{t}.png'), optimize=True)
    tiles.append((t, crop))
S = Image.new('RGB', (8*110, 2*130), '#faf3e3')
for i, (t, c) in enumerate(tiles):
    x, y = (i % 8) * 110 + 5, (i // 8) * 130 + 5
    bg = Image.new('RGBA', (100, 100), '#e9e2f5')
    bg.alpha_composite(c.resize((100, 100)))
    m = Image.new('L', (100, 100), 0); ImageDraw.Draw(m).ellipse((0, 0, 99, 99), fill=255)
    S.paste(bg.convert('RGB'), (x, y), m)
    ImageDraw.Draw(S).text((x + 30, y + 105), t, fill='black')
S.save(sheet)
