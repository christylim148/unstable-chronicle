# champions of the Warriors after frame_75.jpg of video 35: tridentastro, ivoryc63, fastp29. CrowsofMars after frame_50.jpg (glasses)
from PIL import Image
import random
def make(p, face, hair, eyes, mouth, top, leg, green=None, glasses=False):
    random.seed(7); im = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    def j(c): k = random.choice((-7, 0, 0, 6)); return tuple(max(0, min(255, v + k)) for v in c) + (255,)
    def box(x, y, w, h, dp, c):
        for X, Y, W, H in ((x + dp, y, w, dp), (x + dp + w, y, w, dp), (x, y + dp, dp, h), (x + dp, y + dp, w, h), (x + dp + w, y + dp, dp, h), (x + 2 * dp + w, y + dp, w, h)):
            for i in range(X, X + W):
                for k in range(Y, Y + H): im.putpixel((i, k), j(c))
    box(0, 0, 8, 8, 8, hair)
    for y in range(9, 16):
        for x in range(8, 16): im.putpixel((x, y), j(face))
    for x, y in eyes: im.putpixel((8 + x, 8 + y), (8, 8, 10, 255))
    for x, y in mouth: im.putpixel((8 + x, 8 + y), (10, 10, 12, 255) if not glasses else j((150, 90, 70)))
    if green:
        for x, y in green: im.putpixel((8 + x, 8 + y), (24, 180, 40, 255))
    if glasses:
        for x in range(8): im.putpixel((8 + x, 11), (12, 12, 16, 255))
    box(16, 16, 8, 12, 4, top); box(40, 16, 4, 12, 4, top); box(32, 48, 4, 12, 4, top); box(0, 16, 4, 12, 4, leg); box(16, 48, 4, 12, 4, leg)
    for x0, y0 in ((40, 16), (32, 48)):
        for y in range(y0 + 10, y0 + 16):
            for x in range(x0, x0 + 16): im.putpixel((x, y), j(face))
    im.save('assets/skins/' + p)
make('tridentastro_ff.png', (14, 16, 14), (10, 60, 20), [], [(2, 4), (3, 4), (4, 4), (5, 4), (1, 5), (2, 5), (3, 5), (4, 5), (5, 5), (6, 5)], (30, 30, 32), (24, 24, 28), [(1, 2), (2, 2), (5, 2), (6, 2), (1, 3), (6, 3), (1, 6), (2, 6), (3, 6), (4, 6), (5, 6), (6, 6), (2, 7), (5, 7), (3, 7), (4, 7)])
make('ivoryc63_ff.png', (222, 192, 158), (222, 192, 158), [(1, 3), (1, 4), (6, 3), (6, 4)], [], (226, 184, 84), (70, 60, 90))
make('fastp29_ff.png', (230, 200, 182), (38, 24, 28), [(1, 3), (2, 3), (5, 3), (6, 3), (2, 4), (5, 4)], [], (40, 140, 90), (40, 40, 60))
make('CrowsofMars_ff.png', (220, 176, 140), (40, 30, 26), [], [(3, 6), (4, 6)], (30, 40, 60), (30, 30, 40), None, True)
