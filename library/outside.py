"""the view outside: park panorama (out of focus) and a branch for the foreground and for the leaf shadows"""
import bpy, numpy as np, math, sys
from PIL import Image, ImageFilter
A = '/tmp/lib/a/'; D = '/tmp/lib/dev/a/'; what = sys.argv[1]
if what == 'park':
    im = bpy.data.images.load(A + 'h/park_4k.hdr'); w, h = im.size; a = np.zeros(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3]                     # top row first
    # directions seen through the windows look towards -X: u = .5 - atan2(y, x) / 2pi. keep 220 degrees around -X (u wraps around 0)
    lum = a.sum(-1); k = Image.fromarray(np.clip(lum, 0, 3e4)).resize((512, 256), Image.BOX); j = int(np.argmax(np.asarray(k))); py, px = divmod(j, 512); phi = (.5 - (px + .5) / 512) * 2 * math.pi; el = (0.5 - (py + .5) / 256) * 180; sun = (.84, -.30, -.40); rz = phi - math.atan2(-sun[1], -sun[0]); print('sun at u', px / 512, 'elevation', el, 'rz', rz); open('/tmp/lib/out/rz.txt', 'w').write(str(rz))
    a = np.roll(a, int(round(rz / (2 * math.pi) * w)), 1)                                 # now a look-up with the plain direction finds the turned panorama
    a = np.roll(a, w // 2, 1); u0 = int(w * (.5 - 110 / 360)); u1 = int(w * (.5 + 110 / 360)); v0 = int(h * (90 - 62) / 180); v1 = int(h * (90 + 42) / 180); c = a[v0:v1, u0:u1]; print(c.shape, c.max(), np.percentile(c, 99))
    def blur(x, r):
        k = np.exp(-np.linspace(-2, 2, 2 * r + 1) ** 2); k /= k.sum(); y = np.stack([np.apply_along_axis(lambda m: np.convolve(m, k, 'same'), 1, x[..., i]) for i in range(3)], -1); return np.stack([np.apply_along_axis(lambda m: np.convolve(m, k, 'same'), 0, y[..., i]) for i in range(3)], -1)
    c = np.minimum(c, 40); c = blur(c, 3); t = Image.fromarray((np.sqrt(np.clip(c / 8, 0, 1)) * 255 + np.random.default_rng(1).random(c.shape) - .5).clip(0, 255).astype(np.uint8)).resize((1792, int(1792 * c.shape[0] / c.shape[1])), Image.LANCZOS); t.save(D + 'park.webp', quality=86, method=6); t.resize((900, int(900 * c.shape[0] / c.shape[1]))).save('/tmp/lib/out/park.png'); print(t.size, 'u', u0 / w - .5, u1 / w - .5, 'v', v0 / h, v1 / h)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A + 'm/island_tree_01/island_tree_01.gltf'); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = 12; S.cycles.use_denoising = False; S.render.threads_mode = 'FIXED'; S.render.threads = 2; S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = 1024
    ob = [o for o in bpy.data.objects if o.type == 'MESH'][0]; bb = np.array([ob.matrix_world @ __import__('mathutils').Vector(c) for c in ob.bound_box]); lo, hi = bb.min(0), bb.max(0); print(lo, hi)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.2; l = bpy.data.lights.new('s', 'SUN'); l.energy = 4; l.color = (1, .85, .6); o = bpy.data.objects.new('s', l); S.collection.objects.link(o); o.rotation_euler = (math.radians(55), 0, math.radians(200))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.6; co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co; m = (lo + hi) / 2; co.location = (m[0] - .2, lo[1] - 3, lo[2] + (hi[2] - lo[2]) * .62); co.rotation_euler = (math.radians(90), 0, 0); S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = '/tmp/lib/out/branch.png'; bpy.ops.render.render(write_still=True)
