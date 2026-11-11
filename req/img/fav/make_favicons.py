# Generates the PS favicons from the same vector geometry as favicon.svg.
# Rounded violet-gradient tile, "PS" drawn as strokes (no font needed).
from PIL import Image, ImageDraw

S = 512            # master render size
G = S / 64.0       # 64-unit design grid -> pixels
TOP = (0x9A, 0x7D, 0xFF)   # --accent-bright
BOT = (0x4A, 0x32, 0xB0)   # --accent-deep
INK = (12, 8, 32, 255)     # --accent-ink


def gradient():
    img = Image.new('RGB', (S, S))
    px = img.load()
    for y in range(S):
        for x in range(S):
            t = (x + y) / (2 * S - 2)
            px[x, y] = tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3))
    return img


def glyphs(d, stroke):
    w = stroke * G

    def ln(pts):
        d.line([(x * G, y * G) for x, y in pts], fill=INK, width=round(w), joint='curve')

    def cap(x, y):
        r = w / 2
        d.ellipse([x * G - r, y * G - r, x * G + r, y * G + r], fill=INK)

    # P: stem + top bar, bowl arc (centre 23,26 r7), lower bar
    ln([(14, 45), (14, 19), (23, 19)])
    ln([(23, 33), (14, 33)])
    r = (7 + stroke / 2) * G
    d.arc([23 * G - r, 26 * G - r, 23 * G + r, 26 * G + r], 270, 90, fill=INK, width=round(w))
    for p in [(14, 45), (14, 19), (23, 19), (23, 33), (14, 33)]:
        cap(*p)
    # S: zig-zag block stroke (top bar, down-left, mid bar, down-right, bottom bar)
    ln([(49, 20), (37, 20), (37, 32), (49, 32), (49, 44), (37, 44)])
    for p in [(49, 20), (37, 20), (37, 32), (49, 32), (49, 44), (37, 44)]:
        cap(*p)


def master(stroke, rounded=True):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    if rounded:
        mask = Image.new('L', (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.29), fill=255)
        img.paste(gradient(), (0, 0), mask)
    else:
        img.paste(gradient(), (0, 0))
    glyphs(ImageDraw.Draw(img), stroke)
    return img


m = master(5.5)            # normal weight
mb = master(7.0)           # bolder, reads better at 16px
sq = master(5.5, rounded=False).convert('RGB')  # apple-touch: iOS masks corners itself

rs = Image.LANCZOS
i16 = mb.resize((16, 16), rs)
i32 = m.resize((32, 32), rs)
i48 = m.resize((48, 48), rs)

i16.save('favicon-16x16.png')
i32.save('favicon-32x32.png')
i48.save('favicon.ico', format='ICO', append_images=[i32, i16])
sq.resize((180, 180), rs).save('apple-touch-icon.png')
m.resize((192, 192), rs).save('android-chrome-192x192.png')
m.save('android-chrome-512x512.png')

ico = Image.open('favicon.ico')
print('ico sizes:', ico.info.get('sizes'))
print('done')
