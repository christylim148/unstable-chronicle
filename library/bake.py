"""Blender side: puts everything into bpy, renders looks, bakes the light. usage: python bake.py look <cam,cam> <w> <samples> | bake <what> <size> <samples> | export"""
import sys, os, math, json, time, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from scene import *
from mathutils import Vector, Matrix
A = '/tmp/lib/a'; OUT = '/tmp/lib/out'; T0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; SC.render.engine = 'CYCLES'; SC.cycles.device = 'CPU'; SC.render.threads_mode = 'FIXED'; SC.render.threads = int(os.environ.get('THREADS', '3')); SC.cycles.use_denoising = True
MODELS = {}   # material key -> textures
# ---------- scanned models ----------
def model(name, loc, rz=0, sc=1.0, pick=None, dec=1.0, dens=.8, probe=False, rx=0, ry=0, key=None, drop=False):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{A}/m/{name}/{name}.gltf'); obs = [o for o in bpy.data.objects if o not in before]; res = []
    ms = [o for o in obs if o.type == 'MESH' and (pick is None or pick(o.name))]
    pts = np.array([o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]); base = Vector(((pts[:, 0].min() + pts[:, 0].max()) / 2, (pts[:, 1].min() + pts[:, 1].max()) / 2, pts[:, 2].min()))
    X = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(sc, 4) @ Matrix.Translation(-base)
    for o in ms:
        if dec < 1: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = dec
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(X @ o.matrix_world); ob = bpy.data.objects.new(o.name + '_x', me); SC.collection.objects.link(ob)
        if not probe:
            bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; u = me.uv_layers.new(name='lmx'); me.uv_layers.active = u; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.006); bpy.ops.object.mode_set(mode='OBJECT')
        me.calc_loop_triangles(); nt = len(me.loop_triangles); tl = np.zeros(nt * 3, int); me.loop_triangles.foreach_get('loops', tl); tm = np.zeros(nt, int); me.loop_triangles.foreach_get('material_index', tm); nl = len(me.loops); lv = np.zeros(nl, int); me.loops.foreach_get('vertex_index', lv); co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.zeros(nl * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); uv = np.zeros(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); lx = uv
        if not probe: lx = np.zeros(nl * 2, np.float32); me.uv_layers['lmx'].data.foreach_get('uv', lx); lx = lx.reshape(-1, 2)
        P = co[lv]; ar = 0; tri = tl.reshape(-1, 3); a, b, c = P[tri[:, 0]], P[tri[:, 1]], P[tri[:, 2]]; ar = float(np.linalg.norm(np.cross(b - a, c - a), axis=1).sum() / 2); side = math.sqrt(ar * 1.5)
        for k, mt in enumerate(me.materials):
            t = tri[tm == k]
            if not len(t): continue
            full = np.concatenate([P[t].reshape(-1, 3), no[t].reshape(-1, 3), uv[t].reshape(-1, 2), lx[t].reshape(-1, 2)], 1).astype(np.float32); un, inv = np.unique(np.round(full, 5), axis=0, return_inverse=True); mk = 'm:' + mt.name.split('.')[0]; M = next((q for q in Mesh.all if q.name == (key or name) + '|' + mk and q.lm == (None if probe else 2)), None) or Mesh((key or name) + '|' + mk, mk, None if probe else 2, dens)
            lm = un[:, 8:10] * side; M.add(un[:, :3], un[:, 3:6], un[:, 6:8], inv.reshape(-1, 3), (1, 1, 1), lm); res.append(M)
            if mk not in MODELS:
                d = {}; bs = next((n for n in mt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                for n in mt.node_tree.nodes:
                    if n.type == 'TEX_IMAGE' and n.image: f = bpy.path.abspath(n.image.filepath); q = os.path.basename(f).lower(); d['nor' if 'nor' in q else 'arm' if ('arm' in q or 'rough' in q or 'metal' in q) else 'alpha' if 'alpha' in q else 'diff'] = f
                MODELS[mk] = dict(tex=d, blend=mt.blend_method if hasattr(mt, 'blend_method') else '', col=list(bs.inputs['Base Color'].default_value) if bs else [1, 1, 1, 1])
        bpy.data.objects.remove(ob)
    for o in obs: bpy.data.objects.remove(o)
    return res
def furnish():
    model('mid_century_lounge_chair', (7.18, 1.30, 0), math.radians(-48), .92, dens=1.5)
    model('side_table_01', (8.02, 1.72, 0), math.radians(92), .80, dens=1.0)
    model('wicker_basket_01', (6.98, .36, 0), math.radians(8), 1.15, dec=.5, dens=.9)
    names = []; 
    model('fancy_picture_frame_01', (W - .012, 1.02, 1.40), math.radians(-90), 1.0, dens=1.0) if os.path.exists(A + '/m/fancy_picture_frame_01') else None
    model('tea_set_01', (8.00, 1.66, .440), .4, 1.0, lambda n: 'pot' in n.lower() and 'lid' not in n.lower(), .5, .8) 
    model('round_spectacles', (1.62, 2.90, TZ), math.radians(70), 1.0, dec=.35, dens=1.0)
    # things on the shelves, in the places that were left free
    pick = [('ceramic_vase_02', .9, 0), ('wooden_bowl_01', .72, 0), ('ceramic_vase_01', .70, 0), ('concrete_cat_statue', .9, 1), ('ceramic_vase_04', .8, 0), ('brass_vase_01', .40, 0), ('standing_picture_frame_02', .95, 2), ('potted_plant_04', .85, 0)]
    H_ = {'ceramic_vase_02': .31, 'wooden_bowl_01': .09, 'ceramic_vase_01': .40, 'concrete_cat_statue': .28, 'ceramic_vase_04': .34, 'brass_vase_01': .69, 'standing_picture_frame_02': .27, 'potted_plant_04': .27}
    for i, q in enumerate(props):
        n, s, face = pick[(i * 5 + 1) % len(pick)]; s = min(s, (q['h'] - .02) / H_[n]); right = q['p'][0] > 8; model(n, (q['p'][0] - (.02 if right else 0), q['p'][1] - (0 if right else .02), q['p'][2]), (math.radians(-90) if right else math.pi) + (R.random() - .5) * .5 + (math.pi if face == 1 else 0), s, dec=.35, dens=.7, key=f'{n}')
    # plants: lit by probes
    model('pachira_aquatica_01', (1.12, 5.86, .30), .6, 1.0, lambda n: '_d' in n or n.endswith('d'), .75, probe=True)
    model('potted_plant_02', (.34, 6.30, .44), .4, .62, dec=.45, probe=True)
    model('calathea_orbifolia_01', (6.62, .62, .20), 2.2, 1.15, lambda n: '_a' in n, 1, probe=True)
# ---------- into bpy ----------
TEXD = {'oak': ('oak_veneer_01', 1), 'floor': ('oak_veneer_01', 1), 'walnut': ('european_walnut_veneer_04', 1), 'plaster': ('beige_wall_001', 1), 'linen': ('hessian_380', 1), 'knit': ('knitted_fleece', 1), 'rug': ('poly_wool_herringbone', 1)}
GAIN = {'oak': (1.34, 1.32, 1.28), 'floor': (1.30, 1.30, 1.30), 'walnut': (.78, .70, .64), 'plaster': (1.42, 1.44, 1.46), 'linen': (1.35, 1.42, 1.55), 'knit': (3.2, 3.0, 2.7), 'rug': (2.25, 2.02, 1.72)}
def material(k):
    m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0], o.inputs[0]); L = nt.links; N = nt.nodes.new
    def img(f, data=False):
        n = N('ShaderNodeTexImage'); n.image = bpy.data.images.load(f, check_existing=True)
        if data: n.image.colorspace_settings.name = 'Non-Color'
        u = N('ShaderNodeUVMap'); u.uv_map = 'uv'; L.new(u.outputs[0], n.inputs[0]); return n
    at = N('ShaderNodeVertexColor'); at.layer_name = 'tint'
    def mul(a, c): x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.clamp_result = False; L.new(a, x.inputs[6]); (L.new(c, x.inputs[7]) if not isinstance(c, tuple) else setattr(x.inputs[7], 'default_value', (*c, 1))); return x.outputs[2]
    if k in TEXD:
        n, _ = TEXD[k]; d = f'{A}/t/{n}/'; L.new(mul(mul(img(d + 'Diffuse.jpg').outputs[0], GAIN[k]), at.outputs[0]), b.inputs['Base Color']); b.inputs['Roughness'].default_value = {'oak': .42, 'floor': .36, 'walnut': .4, 'plaster': .9, 'linen': .95, 'knit': 1, 'rug': 1}[k]
        nm = N('ShaderNodeNormalMap'); nm.uv_map = 'uv'; nm.inputs[0].default_value = .7; L.new(img(d + 'nor_gl.jpg', True).outputs[0], nm.inputs[1]); L.new(nm.outputs[0], b.inputs['Normal'])
    elif k == 'books': c = img(OUT + '/spines_c.png'); d = img(OUT + '/spines_d.png', True); s = N('ShaderNodeSeparateColor'); L.new(d.outputs[0], s.inputs[0]); L.new(mul(c.outputs[0], at.outputs[0]), b.inputs['Base Color']); L.new(s.outputs[0], b.inputs['Roughness']); L.new(s.outputs[1], b.inputs['Metallic'])
    elif k == 'brass': b.inputs['Base Color'].default_value = (.72, .53, .28, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .32
    elif k == 'blackmetal': b.inputs['Base Color'].default_value = (.03, .028, .026, 1); b.inputs['Roughness'].default_value = .5
    elif k == 'ceramic': L.new(at.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55
    elif k == 'probe': b.inputs['Base Color'].default_value = (.5, .5, .5, 1)
    elif k == 'soil': b.inputs['Base Color'].default_value = (.06, .042, .03, 1); b.inputs['Roughness'].default_value = 1
    elif k == 'curtain': b.inputs['Base Color'].default_value = (.80, .75, .66, 1); b.inputs['Roughness'].default_value = 1; b.inputs['Transmission Weight'].default_value = .0; t = N('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (.85, .78, .66, 1); x = N('ShaderNodeMixShader'); x.inputs[0].default_value = .5; L.new(b.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
    elif k.startswith('opal'):
        b.inputs['Base Color'].default_value = (.92, .88, .80, 1); b.inputs['Roughness'].default_value = .35; b.inputs['Emission Color'].default_value = (1, .74, .46, 1); b.inputs['Emission Strength'].default_value = LAMPS.get(k[-1], 0)
    elif k.startswith('m:'):
        t = MODELS[k]['tex']
        if 'diff' in t: c = img(t['diff']); L.new(c.outputs[0], b.inputs['Base Color']); 
        else: b.inputs['Base Color'].default_value = MODELS[k]['col']
        if 'diff' in t and ('leaves' in k or 'calathea' in k or 'fern' in k): L.new((img(t['alpha']).outputs[0] if 'alpha' in t else c.outputs[1]), b.inputs['Alpha'])
        if 'arm' in t: s = N('ShaderNodeSeparateColor'); L.new(img(t['arm'], True).outputs[0], s.inputs[0]); L.new(s.outputs[1], b.inputs['Roughness']); L.new(s.outputs[2], b.inputs['Metallic'])
        if 'nor' in t: nm = N('ShaderNodeNormalMap'); nm.uv_map = 'uv'; L.new(img(t['nor'], True).outputs[0], nm.inputs[1]); L.new(nm.outputs[0], b.inputs['Normal'])
    m['k'] = k; return m
LAMPS = dict(A=14.0, B=5.0, C=5.0); OBJ = {}
def to_bpy(lm=False):
    mats = {}
    for M in Mesh.all:
        if not M.n: continue
        P, N, U, T, F, X = M.arrays(); me = bpy.data.meshes.new(M.name); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel()); me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 3); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); u = me.uv_layers.new(name='uv'); u.data.foreach_set('uv', U[F.ravel()].ravel().astype(np.float32))
        if lm and M.lm is not None: v = me.uv_layers.new(name='lm'); v.data.foreach_set('uv', (M.uv1[F.ravel()] * [1, 1]).ravel().astype(np.float32))
        c = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([T, np.ones((len(T), 1), np.float32)], 1).ravel()); me.update(); me.validate(); me.normals_split_custom_set_from_vertices(N.tolist())
        if M.mat not in mats: mats[M.mat] = material(M.mat)
        me.materials.append(mats[M.mat]); ob = bpy.data.objects.new(M.name, me); SC.collection.objects.link(ob); OBJ[M.name] = ob; ob['lm'] = -1 if M.lm is None else M.lm
    return mats
# ---------- light ----------
SUN = nrm(np.array([.86, -.30, -.37]))
SKYSAT = .42
def portals():
    for i in range(3):
        a, b = POST[i] + .075, POST[i + 1] - .075; l = bpy.data.lights.new('portal', 'AREA'); l.shape = 'RECTANGLE'; l.size = b - a; l.size_y = 3.36 - .53; l.cycles.is_portal = True; o = bpy.data.objects.new('portal', l); SC.collection.objects.link(o); o.location = (-.13, (a + b) / 2, (3.36 + .53) / 2); o.rotation_euler = (math.radians(90), 0, math.radians(-90))
def world(strength=1.0, clip=5.0, rz=float(open('/tmp/lib/out/rz.txt').read())):
    w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links; o = N('ShaderNodeOutputWorld'); b = N('ShaderNodeBackground'); e = N('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(A + '/h/park_2k.hdr'); m = N('ShaderNodeMapping'); t = N('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value = (0, 0, rz); L.new(t.outputs['Generated'], m.inputs[0]); L.new(m.outputs[0], e.inputs[0])
    c = N('ShaderNodeVectorMath'); c.operation = 'MINIMUM'; c.inputs[1].default_value = (clip,) * 3; L.new(e.outputs[0], c.inputs[0]); h = N('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = SKYSAT; L.new(c.outputs[0], h.inputs['Color']); L.new(h.outputs[0], b.inputs[0]); b.inputs[1].default_value = strength; L.new(b.outputs[0], o.inputs[0])
def sun(strength=float(os.environ.get('SUN', '7')), ang=.9, col=(1, .80, .56)):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.angle = math.radians(ang); l.color = col; ob = bpy.data.objects.new('sun', l); SC.collection.objects.link(ob); ob.rotation_euler = Vector(SUN).to_track_quat('-Z', 'Y').to_euler(); return ob
CAMS = {'coffee': ((4.29, 2.55, 1.6), (4.29, 3.7, .45), 48), 'home': ((6.35, .70, 1.62), (2.35, 5.6, 1.30), 50), 'home2': ((4.3, .45, 1.60), (4.0, 6.6, 1.42), 52), 'window': ((5.9, 4.9, 1.5), (.3, 3.2, 1.25), 50), 'lectern': ((3.05, 3.10, 1.55), (3.27, 4.2, 1.05), 45), 'case': ((4.29, 4.55, 1.55), (4.29, 6.9, 1.42), 45), 'nook': ((4.6, 3.0, 1.45), (7.9, 1.3, .8), 45), 'table': ((3.0, 2.0, 1.5), (1.0, 3.4, .7), 45), 'corner': ((.9, .7, 1.7), (7.6, 6.0, 1.2), 55), 'door': ((4.1, -1.9, 1.6), (4.2, 5.0, 1.4), 48)}
def look(names, w=960, samples=48):
    furnish(); to_bpy(); world(float(os.environ.get('SKY', '3.2'))); sun(); SC.cycles.samples = samples; SC.render.resolution_x = w; SC.render.resolution_y = w * 9 // 16; SC.view_settings.view_transform = 'AgX'; SC.view_settings.look = os.environ.get('LOOK', 'None'); SC.view_settings.exposure = float(os.environ.get('EXP', '0.6')); SC.cycles.max_bounces = 8; SC.cycles.diffuse_bounces = 5; SC.cycles.sample_clamp_indirect = 6
    for n in names:
        p, t, fov = CAMS[n]; c = bpy.data.cameras.new(n); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); c.clip_start = .05; ob = bpy.data.objects.new(n, c); SC.collection.objects.link(ob); ob.location = p; ob.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); SC.camera = ob; SC.render.filepath = f'{OUT}/look_{n}.png'; bpy.ops.render.render(write_still=True); print(n, round(time.time() - T0), 's', flush=True)
if __name__ == '__main__' and sys.argv[1] == 'look': look(sys.argv[2].split(','), int(sys.argv[3]), int(sys.argv[4]))
# ---------- baking: irradiance on every surface, one image per part of the light ----------
SIZE = {0: 2048, 1: 2048, 2: 2048}
def bake_all(whats, size, samples):
    global LAMPS
    furnish(); probes(); G = {}
    for g in (0, 1, 2): L = [m for m in Mesh.all if m.lm == g and m.n]; d = pack(L, 2048, 2); print('atlas', g, 'texels per metre', round(d), flush=True)
    LAMPS = dict(A=0, B=0, C=0); mats = to_bpy(True); world(1.0); portals(); s = sun(1.0, .9, (1, 1, 1))
    for m in list(bpy.data.materials):                                       # the light map holds plain irradiance: no metal
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                for l in list(n.inputs['Metallic'].links): m.node_tree.links.remove(l)
                n.inputs['Metallic'].default_value = 0
    LISTS = {g: [o for o in OBJ.values() if o['lm'] == g] for g in (0, 1, 2)}
    for g in (0, 1, 2):
        obs = LISTS[g]; img = bpy.data.images.new(f'lm{g}', size, size, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
        for o in obs:
            m = o.data.materials[0].copy(); o.data.materials[0] = m; n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True); o.data.uv_layers.active = o.data.uv_layers['lm']
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.data.uv_layers['uv'].active_render = True; G[g] = (ob, img)
    SC.cycles.samples = samples; SC.cycles.use_denoising = False; SC.cycles.max_bounces = 10; SC.cycles.diffuse_bounces = 8; SC.cycles.glossy_bounces = 2; SC.cycles.sample_clamp_indirect = 0; SC.cycles.use_adaptive_sampling = False; SC.render.bake.margin = 0; SC.render.bake.use_clear = True
    bg = SC.world.node_tree.nodes; bg = next(n for n in bg if n.type == 'BACKGROUND')
    for w in whats:
        bg.inputs[1].default_value = 1.0 if w == 'sky' else 0; s.data.energy = 1.0 if w == 'sun' else 0
        for m in bpy.data.materials:
            if str(m.get('k', '')).startswith('opal'): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = ({'A': 14.0, 'B': 5.0, 'C': 5.0}[w] if m['k'][-1] == w else 0)
        for g, (ob, img) in G.items():
            if os.environ.get('KEEP') and os.path.exists(f'{OUT}/raw_{w}_{g}_{size}.npy'): continue            # done in an earlier, interrupted run
            bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; ob.data.uv_layers.active = ob.data.uv_layers['lm']
            bpy.ops.object.bake(type='DIFFUSE', pass_filter={'INDIRECT'} if w == 'sun' else {'DIRECT', 'INDIRECT'}, margin=0, use_clear=True); a = np.zeros(size * size * 4, np.float32); img.pixels.foreach_get(a); np.save(f'{OUT}/raw_{w}_{g}_{size}.npy', a.reshape(size, size, 4)[..., :3].astype(np.float32)); print('baked', w, g, round(time.time() - T0), 's', flush=True)
PROBES = {}
def probes():
    """little white cubes: they tell how much light arrives from each side at places where things move"""
    m = Mesh('probes', 'probe', 2, 6.0); pts = dict(cof0=np.array(LECT[0]['p']) + [.17, 0, .07], cof1=np.array(LECT[2]['p']) + [.17, 0, .07], table=[TX, TY - .1, TZ + .06], places=[W - .30, 4.18, 1.72], plantA=[1.12, 5.86, 1.15], plantB=[.34, 6.30, .75], plantC=[6.62, .62, .50], hand=[CX, 5.6, 1.45], room=[4.3, 3.0, 1.5])
    for i, z in enumerate(ROW):
        for j in range(5): pts[f'case{i}{j}'] = [NX0 + (NX1 - NX0) * (j + .5) / 5, NY0 + .045, z + .13]
    for k, p in pts.items(): i0 = len(m.charts); box(m, np.array(p) - .012, np.array(p) + .012, 'z', .0005, (1, 1, 1), var=0); PROBES[k] = (i0, [float(x) for x in p])
if __name__ == '__main__' and sys.argv[1] == 'bake': bake_all(sys.argv[2].split(','), int(sys.argv[3]), int(sys.argv[4]))

# ---------- which texels belong to a surface ----------
def coverage():
    from PIL import Image, ImageDraw
    for g in (0, 1, 2):
        im = Image.new('L', (2048, 2048), 0); d = ImageDraw.Draw(im)
        for m in Mesh.all:
            if m.lm != g or not m.n: continue
            F = np.concatenate(m.F); t = (m.uv1[F] * 2048 * [1, 1]); t[..., 1] = 2048 - t[..., 1]
            for a, b, c in t.tolist(): d.polygon([tuple(a), tuple(b), tuple(c)], fill=255, outline=255)
        im.save(f'{OUT}/cov_{g}.png')
# ---------- export for the web ----------
def export():
    furnish(); probes()
    for g in (0, 1, 2): pack([m for m in Mesh.all if m.lm == g and m.n], 2048, 2)
    H = []; blob = bytearray(); coverage()
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    for M in Mesh.all:
        if not M.n: continue
        P, N, U, T, F, X = M.arrays(); lo, hi = P.min(0), P.max(0); ul, uh = U.min(0), U.max(0); f = F.ravel(); d = dict(name=M.name, mat=M.mat, lm=-1 if M.lm is None else M.lm, n=int(M.n), i=len(f), lo=lo.tolist(), size=(hi - lo).tolist(), uvlo=ul.tolist(), uvsize=(uh - ul).tolist())
        q = np.zeros((M.n, 4), np.uint16); q[:, :3] = np.round((P - lo) / np.maximum(hi - lo, 1e-9) * 65535); q[:, 3] = np.where(X >= 0, X + 1, 0).astype(np.uint16); d['p'] = put(q); n = np.zeros((M.n, 4), np.int8); n[:, :3] = np.round(np.clip(N, -1, 1) * 127); d['nm'] = put(n); d['uv'] = put(np.round((U - ul) / np.maximum(uh - ul, 1e-9) * 65535).astype(np.uint16))
        if M.lm is not None: d['uv1'] = put(np.round(np.clip(M.uv1, 0, 1) * 65535).astype(np.uint16))
        if M.mat in ('oak', 'floor', 'walnut', 'books', 'linen', 'rug', 'knit', 'ceramic', 'curtain'): t = np.full((M.n, 4), 255, np.uint8); t[:, :3] = np.round(np.clip(T / 1.5, 0, 1) * 255); d['t'] = put(t)
        d['ix'] = put(f.astype(np.uint16 if M.n < 65536 else np.uint32)); d['w'] = 2 if M.n < 65536 else 4; H.append(d)
    pm = next(m for m in Mesh.all if m.name == 'probes'); pr = {}
    for k, (i0, p) in PROBES.items(): pr[k] = dict(p=p, uv=[pm.LM[i0 + j].mean(0).tolist() for j in range(6)])
    json.dump(dict(meshes=H, books=[dict(c=b['c'], s=b['s'], S=b['S'], I=b['I'], Z=b['Z'], k=b['k'], f=b['flat']) for b in books], designs=[(d['title'], d['by']) for d in SPT['designs']], coffee=dict(books=LECT, c=[KX, KY, KZ], s=[KL, KW]), case=dict(x0=NX0, x1=NX1, z0=NZ0, z1=NZ1, y0=NY0, y1=NY1, rows=ROW), places=dict(x=W - .34, y0=2.70 + .985 + .014, y1=2.70 + 1.97 - .014, z=[1.33, 1.66]), panes=GL, lampsB=LB, lampA=[LAMPK], lampC=[[LC[0], LC[1], 1.37], [LA[0], LA[1], TZ + .34]], sun=SUN.tolist(), room=[W, D, H_], table=[TX, TY, TZ], ladder=[lx0, lx1, LY], probes=pr, models={k: {a: os.path.relpath(b, '/tmp/lib/a/m') for a, b in v['tex'].items()} | {'col': v['col']} for k, v in MODELS.items()}), open(OUT + '/room.json', 'w')); open(OUT + '/room.bin', 'wb').write(blob); print('meshes', len(H), 'verts', sum(d['n'] for d in H), 'tris', sum(d['i'] for d in H) // 3, 'bytes', len(blob))
H_ = 3.9
if __name__ == '__main__' and sys.argv[1] == 'export': export()
