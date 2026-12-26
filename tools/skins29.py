# elemental_R3d, FluffalsSupreme_ and squashlap, drawn after the frames of video 29 and the wiki (no accounts today)
from PIL import Image
import random
def base(p, head, face, eye, body, body2, arm, leg, shoe, hand, lines=None, hood=False):
    random.seed(7); im = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    def box(x, y, w, h, dp, a, b):
        for X, Y, W, H in ((x + dp, y, w, dp), (x + dp + w, y, w, dp), (x, y + dp, 2 * dp + 2 * w, h)):
            for i in range(X, X + W):
                for j in range(Y, Y + H): im.putpixel((i, j), a if random.random() < .72 else b)
    h2 = tuple(max(0, v - 22) for v in head[:3]) + (255,); box(0, 0, 8, 8, 8, head, h2)
    for i in range(8, 16):
        for j in range(8, 16):
            if (j >= 11 and 8 < i < 15) if hood else j >= 10 + (i in (8, 15)) * 3: im.putpixel((i, j), face)
    for i in (9, 10, 13, 14): im.putpixel((i, 12), (240, 240, 240, 255) if i in (9, 14) and not hood else eye)
    box(16, 16, 8, 12, 4, body, body2)
    for x, y in ((40, 16), (32, 48)): box(x, y, 4, 12, 4, arm, body2)
    for x, y in ((0, 16), (16, 48)): box(x, y, 4, 12, 4, leg, tuple(max(0, v - 12) for v in leg[:3]) + (255,))
    for x, y in ((40, 16), (32, 48)):
        for i in range(x, x + 16):
            for j in (y + 14, y + 15): im.putpixel((i, j), hand)
    for x, y in ((0, 16), (16, 48)):
        for i in range(x, x + 16):
            for j in (y + 14, y + 15): im.putpixel((i, j), shoe)
    if lines:
        for j in range(20, 32):
            for i in (23, 24): im.putpixel((i, j), lines)
            if j % 4 == 0:
                for i in range(20, 28): im.putpixel((i, j), lines)
        for i in range(8, 16): im.putpixel((i, 9), lines)
        for x, y in ((44, 20), (36, 52), (4, 20), (20, 52)):
            for j in range(0, 12, 4):
                for i in range(4): im.putpixel((x + i, y + j), lines)
    im.save(p)
A = 'assets/skins/'
base(A + 'elemental_R3d_ff.png', (92, 58, 34, 255), (232, 188, 150, 255), (40, 26, 20, 255), (236, 200, 44, 255), (206, 168, 28, 255), (236, 200, 44, 255), (60, 58, 66, 255), (30, 28, 32, 255), (232, 188, 150, 255))
base(A + 'FluffalsSupreme_ff.png', (18, 18, 20, 255), (6, 6, 8, 255), (220, 220, 226, 255), (20, 20, 23, 255), (40, 40, 44, 255), (20, 20, 23, 255), (16, 16, 18, 255), (60, 60, 64, 255), (120, 120, 126, 255), (196, 196, 202, 255), True)
base(A + 'squashlap_ff.png', (214, 204, 196, 255), (236, 226, 216, 255), (70, 66, 72, 255), (226, 216, 206, 255), (204, 194, 186, 255), (232, 222, 212, 255), (190, 182, 176, 255), (110, 104, 104, 255), (236, 226, 216, 255))
