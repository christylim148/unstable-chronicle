# the skins of JakeVC42_ and CircusMaximus_ as seen in the wiki pictures (their accounts have other skins or no skin today)
from PIL import Image, ImageDraw
import random
def make(p, hair, hair2, skin, eye, top, top2, leg, shoe, closed):
    random.seed(4); im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def box(x, y, w, h, dp, c, c2):
        for X, Y, W, H in ((x + dp, y, w, dp), (x + dp + w, y, w, dp), (x, y + dp, dp, h), (x + dp, y + dp, w, h), (x + dp + w, y + dp, dp, h), (x + 2 * dp + w, y + dp, w, h)):
            for i in range(X, X + W):
                for j in range(Y, Y + H): im.putpixel((i, j), c if random.random() < .7 else c2)
    box(0, 0, 8, 8, 8, hair, hair2)
    for i in range(8, 16):
        for j in range(8, 16):
            if j >= 13 or (j >= 11 and i in (9, 10, 13, 14)): im.putpixel((i, j), skin)
    for i in (0, 7): 
        for j in range(12, 16): im.putpixel((8 + i, j), hair2)
    if closed:
        for i in (9, 10, 13, 14): im.putpixel((i, 13), eye)
    else:
        for i in (10, 13):
            for j in (12, 13): im.putpixel((i, j), eye)
    box(16, 16, 8, 12, 4, top, top2); box(40, 16, 4, 12, 4, top, top2); box(32, 48, 4, 12, 4, top, top2); box(0, 16, 4, 12, 4, leg, top2); box(16, 48, 4, 12, 4, leg, top2)
    for x, y in ((0, 16), (16, 48)):
        d.rectangle((x, y + 14, x + 15, y + 15), fill=shoe)
    for x, y in ((40, 16), (32, 48)): d.rectangle((x, y + 14, x + 15, y + 15), fill=skin)
    im.save(p)
A = 'assets/skins/'
make(A + 'JakeVC42_ff.png', (226, 214, 214, 255), (206, 194, 196, 255), (240, 230, 226, 255), (96, 84, 92, 255), (14, 14, 16, 255), (26, 26, 30, 255), (34, 34, 38, 255), (200, 200, 204, 255), True)
make(A + 'CircusMaximus_ff.png', (12, 16, 22, 255), (22, 30, 38, 255), (232, 224, 224, 255), (150, 16, 22, 255), (30, 26, 34, 255), (120, 20, 30, 255), (26, 24, 30, 255), (60, 54, 64, 255), False)
