# Builds the Hoodling (character A) and exports assets/models/hoodling.json (the GLB as base64).
#   blender -b --factory-startup -P tools/blender/hoodling.py -- assets/models/hoodling [--preview]
# Coordinates are written in three.js axes (x right, y up, z towards the viewer) and converted with T().
# Every part is its own object whose origin sits on the joint it hangs from, so the page can put it on its rig.
# Material names tell the page what to paint; colours here are only for the preview render. Ambient occlusion
# is baked into vertex colours, the page multiplies it into its toon shading.
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, PREVIEW = argv[0], '--preview' in argv
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
CHAR = bpy.data.collections.new('char'); sc.collection.children.link(CHAR)
AUX = bpy.data.collections.new('aux'); sc.collection.children.link(AUX)


def T(x, y, z):
    return Vector((x, -z, y))


def to3(v):
    return Vector((v.x, v.z, -v.y))


def hexlin(h):
    h = h.lstrip('#')
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)


PALETTE = {  # starting values from the art review; the page repaints by material name
    'cloth': '#ecaf2a', 'lining': '#a86f12', 'cloth_dark': '#d69a22', 'robe': '#e9d8b4', 'cream': '#e9d8b4', 'legs': '#2a1f1c',
    'mitten': '#704b34', 'boot': '#704b34', 'sole': '#3e2a1e', 'leather_dark': '#45291a',
    'wood': '#795334', 'knot': '#5e3f26', 'metal': '#898a82', 'dark': '#29212a', 'rope': '#be965b', 'brass': '#c79742',
    'teal': '#477f77', 'void': '#17131f', 'rim': '#d69a22', 'patch_teal': '#477f77', 'patch_red': '#bd5741', 'patch_edge': '#4a2e1e', 'stitch': '#3b2a1e',
}
MATS = {}
for k, v in PALETTE.items():
    m = bpy.data.materials.new(k); m.diffuse_color = hexlin(v); MATS[k] = m


def mesh_obj(name, bm, mats, origin=(0, 0, 0), coll=CHAR, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(MATS[m])
    o = bpy.data.objects.new(name, me); coll.objects.link(o)
    org = T(*origin); me.transform(Matrix.Translation(-org)); o.location = org
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o


def bake(o):
    """Apply all modifiers (cloth included, at the current frame)."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    old = o.data; o.modifiers.clear(); o.data = me
    if old.users == 0: bpy.data.meshes.remove(old)
    return o


def subsurf(o, lv=2):
    m = o.modifiers.new('sub', 'SUBSURF'); m.levels = lv; m.render_levels = lv
    return m


def solidify(o, th, inner=1, rim=1):
    m = o.modifiers.new('sol', 'SOLIDIFY'); m.thickness = th; m.offset = -1; m.use_even_offset = True
    m.material_offset = inner; m.material_offset_rim = rim
    return m


def lathe(pts, seg=32, ps=0.0, pl=2 * math.pi, cap0=False, cap1=False, vert=None):
    """Surface of revolution in three.js axes; phi 0 is the front, growing towards +x. pts: (radius, y) bottom to top."""
    bm = bmesh.new(); closed = abs(pl - 2 * math.pi) < 1e-6; n = seg if closed else seg + 1; rings = []
    for i in range(n):
        ph = ps + pl * i / seg; ring = []
        for j, (r, y) in enumerate(pts):
            x, yy, z = math.sin(ph) * r, y, math.cos(ph) * r
            if vert: x, yy, z = vert(x, yy, z, ph, j)
            ring.append(bm.verts.new(T(x, yy, z)))
        rings.append(ring)
    lay = bm.loops.layers.uv.verify()
    for i in range(seg):
        a, b = rings[i], rings[(i + 1) % n]
        for j in range(len(pts) - 1):
            f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
            for l, uv in zip(f.loops, ((i / seg, j / (len(pts) - 1)), ((i + 1) / seg, j / (len(pts) - 1)), ((i + 1) / seg, (j + 1) / (len(pts) - 1)), (i / seg, (j + 1) / (len(pts) - 1)))):
                l[lay].uv = uv
    for cap, j in ((cap0, 0), (cap1, len(pts) - 1)):
        if cap and closed:
            f = bm.faces.new([rings[i][j] for i in range(n)])
            if j == 0: f.normal_flip()
    bm.normal_update()
    return bm


def torus(R, r, seg=48, rseg=12, tube=None, xf=None):
    """Ring in the xz plane (three.js axes); tube(a, b) scales the tube radius (a around the ring, b around the tube)."""
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; ring = []
        for j in range(rseg):
            b = 2 * math.pi * j / rseg; k = tube(a, b) if tube else 1
            p = Vector((math.cos(a) * (R + r * k * math.cos(b)), r * k * math.sin(b), math.sin(a) * (R + r * k * math.cos(b))))
            if xf: p = xf @ p
            ring.append(bm.verts.new(T(*p)))
        rings.append(ring)
    for i in range(seg):
        a, b = rings[i], rings[(i + 1) % seg]
        for j in range(rseg):
            bm.faces.new((a[j], a[(j + 1) % rseg], b[(j + 1) % rseg], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def ellipsoid(c, r, seg=24, rings=16):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1)
    for v in bm.verts:
        p = Vector((v.co.x * r[0], v.co.z * r[1], -v.co.y * r[2]))
        v.co = T(c[0] + p.x, c[1] + p.y, c[2] + p.z)
    return bm


def join_bm(*bms):
    out = bmesh.new(); me = bpy.data.meshes.new('tmp')
    for bm in bms:
        bm.to_mesh(me); out.from_mesh(me); bm.free()
    bpy.data.meshes.remove(me)
    return out


def metaball(name, elems, res=0.012, threshold=0.6):
    """elems: (type, centre, radius, size xyz) in three.js axes -> polygonised blob mesh"""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = threshold
    o = bpy.data.objects.new(name, mb); AUX.objects.link(o)
    for typ, c, rad, size in elems:
        e = mb.elements.new(type=typ); e.co = T(*c); e.radius = rad
        if size: e.size_x, e.size_y, e.size_z = size[0], size[2], size[1]
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    bpy.data.objects.remove(o)
    return bm


def mat_all(bm, idx):
    for f in bm.faces: f.material_index = idx
    return bm


def curve_bm(pts, bevel, radii=None, res=3, smooth=True):
    """tube along a poly/bezier curve through pts (three axes)"""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        sp.bezier_points.add(len(pts) - 1)
        for i, (bp, p) in enumerate(zip(sp.bezier_points, pts)):
            bp.co = T(*p); bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = radii[i] if radii else 1
    else:
        sp.points.add(len(pts) - 1)
        for i, (pt, p) in enumerate(zip(sp.points, pts)):
            pt.co = (*T(*p), 1); pt.radius = radii[i] if radii else 1
    o = bpy.data.objects.new('c', cu); AUX.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); bpy.data.objects.remove(o)
    return bm


def surf(target, origin3, dir3, maxd=1.5):
    """first hit of a ray (three axes) on target: (point, normal) in three axes, or None"""
    mw = target.matrix_world; inv = mw.inverted()
    o = inv @ T(*origin3); d = (inv.to_3x3() @ T(*dir3)).normalized()
    ok, loc, nrm, _ = target.ray_cast(o, d, distance=maxd)
    if not ok: return None
    return to3(mw @ loc), to3((mw.to_3x3() @ nrm).normalized())


def dash(bm, c3, a3, b3, n3, size, mi, org):
    """small box: centre c3, long axis a3, then b3 and n3, all three axes; org is subtracted (object-local data)"""
    cols = [T(*(a3 * size[0])), T(*(b3 * size[1])), T(*(n3 * size[2]))]
    M = Matrix(((cols[0].x, cols[1].x, cols[2].x, 0), (cols[0].y, cols[1].y, cols[2].y, 0), (cols[0].z, cols[1].z, cols[2].z, 0), (0, 0, 0, 1)))
    M.translation = T(*c3) - org
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=M)
    for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index = mi; f.smooth = False


def patch(bm, target, ctr, dirv, w, h, ang, mi_patch, mi_edge, mi_stitch, seed, out=0.0018, gap=0.03):
    """A cut cloth patch that hugs target's surface, with a dark rim and stitches over its border.
    The ray comes from ctr + dirv towards ctr; bm holds target's own mesh data (object-local)."""
    rnd = random.Random(seed); org = target.location.copy()
    ctr = Vector(ctr); dirv = Vector(dirv).normalized()
    p0, n0 = surf(target, ctr + dirv * 0.9, -dirv)
    t1 = Vector((0, 1, 0)).cross(n0)
    t1 = t1.normalized() if t1.length > 1e-4 else Vector((1, 0, 0))
    t2 = n0.cross(t1).normalized()
    ca, sa = math.cos(ang), math.sin(ang); t1, t2 = t1 * ca + t2 * sa, t2 * ca - t1 * sa
    cs = [Vector((-w / 2, -h / 2)), Vector((w / 2, -h / 2)), Vector((w / 2, h / 2)), Vector((-w / 2, h / 2))]
    cs = [c + Vector((rnd.uniform(-1, 1) * w * 0.09, rnd.uniform(-1, 1) * h * 0.09)) for c in cs]
    e = 0.0045
    us = [0, e / w] + [i / 8 for i in range(1, 8)] + [1 - e / w, 1]
    vs = [0, e / h] + [i / 8 for i in range(1, 8)] + [1 - e / h, 1]

    def onto(u, v, lift):
        q2 = cs[0] * (1 - u) * (1 - v) + cs[1] * u * (1 - v) + cs[2] * u * v + cs[3] * (1 - u) * v
        q = p0 + t1 * q2.x + t2 * q2.y
        hit = surf(target, q + n0 * 0.06, -n0, 0.25)
        return (hit[0] + hit[1] * lift, hit[1]) if hit else (q + n0 * lift, n0)

    grid = [[bm.verts.new(T(*onto(u, v, out)[0]) - org) for u in us] for v in vs]
    nu, nv = len(us), len(vs)
    for j in range(nv - 1):
        for i in range(nu - 1):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            f.material_index = mi_patch; f.smooth = True
    # stitches: short slanted dashes across the border, sparse so they read at a distance
    for k in range(4):
        a, b = [(0, 0), (1, 0), (1, 1), (0, 1)][k], [(0, 0), (1, 0), (1, 1), (0, 1)][(k + 1) % 4]
        L = (cs[(k + 1) % 4] - cs[k]).length; n = max(2, int(L / gap))
        for s in range(n):
            t = (s + 0.5) / n; u, v = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            p, nn = onto(u, v, out + 0.0012)
            p2, _ = onto(a[0] + (b[0] - a[0]) * min(1, t + 0.01), a[1] + (b[1] - a[1]) * min(1, t + 0.01), out + 0.0012)
            tan = (p2 - p).normalized() if (p2 - p).length > 1e-6 else t1
            across = nn.cross(tan).normalized(); across = (across + tan * 0.35).normalized()
            dash(bm, p, across, tan, nn, (0.013, 0.0019, 0.0016), mi_stitch, org)


def box(c3, size3, bevel=0.0, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(T(*c3)) @ Matrix.Diagonal((size3[0], size3[2], size3[1], 1)))
    return bevel_all(bm, bevel, seg) if bevel else bm


def bevel_all(bm, w, seg=2):
    bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=w, segments=seg, affect='EDGES', profile=0.5)
    return bm


# ---------------------------------------------------------------- proportions: total height to the hood top = 1.0
# Targets come from the art review against the concept (docs/hoodling-model-sheet.png): hood 0.68 wide and
# 0.44 tall with a flap folding back, face opening 0.5 x 0.27, cloak hem at 0.12 and 0.72 wide, boots 0.19 x 0.25.

# ---------------------------------------------------------------- body: robe (shows in a wedge at the front), the cloak's collider
def robe_folds(x, y, z, ph, j):
    r = math.hypot(x, z) + 0.01 * math.sin(ph * 7 + 0.5) * max(0.0, 1 - y / 0.45)
    if j == 1: y += 0.01 * math.sin(ph * 9) + 0.006 * math.sin(ph * 23)  # frayed hem
    return math.sin(ph) * r, y, math.cos(ph) * r


robe = mesh_obj('robe', lathe([(0.0, 0.125), (0.22, 0.125), (0.235, 0.2), (0.235, 0.3), (0.19, 0.46), (0.0, 0.5)], 64, vert=robe_folds), ['robe', 'legs'])
for p in robe.data.polygons:  # the underside is dark: that is the shadow you see between the hems and the boots
    down = p.normal.z < -0.7; p.use_smooth = not down; p.material_index = 1 if down else 0
col = mesh_obj('collider', lathe([(0.0, 0.08), (0.36, 0.08), (0.35, 0.15), (0.31, 0.26), (0.26, 0.36), (0.21, 0.44), (0.155, 0.5), (0.0, 0.53)], 40, cap0=True, cap1=True), ['robe'], coll=AUX)
col.modifiers.new('col', 'COLLISION'); col.collision.thickness_outer = 0.012

# ---------------------------------------------------------------- cloak: short A-line, open front wedge, a few big folds, shallow nicks
SEG, ROWS = 120, 20
cloak_pts = [(0.16 + (0.4 - 0.16) * (1 - t) ** 1.1, 0.52 - (0.52 - 0.13) * (1 - t)) for t in [i / ROWS for i in range(ROWS + 1)]]
FOLDS = [(0.75, 0.045), (1.8, 0.05), (2.95, 0.05), (4.25, 0.05), (5.45, 0.045)]


def pleat(ph):
    v = 0.0
    for c, a in FOLDS:
        d = math.atan2(math.sin(ph - c), math.cos(ph - c))
        v += a * math.exp(-(d / 0.3) ** 2)
    return v


def drape(x, y, z, ph, j):
    t = 1 - j / ROWS
    k = pleat(ph) * t ** 1.3
    r = math.hypot(x, z) + k; x, z = math.sin(ph) * r, math.cos(ph) * r
    y += 0.4 * k * t ** 2
    if j < 3:  # a few shallow, irregular nicks in the hem
        cut = max(0.0, 1 - abs(math.atan2(math.sin(ph * 5 + 0.9), math.cos(ph * 5 + 0.9))) / 0.35)
        y += (cut ** 1.4 * 0.03 + math.sin(ph * 17) * 0.004) * (1 - j / 3)
    return x, y, z


CLOAK_MATS = ['cloth', 'lining', 'cloth_dark', 'patch_teal', 'patch_red', 'patch_edge', 'stitch']
GAP = 0.42  # open front: about 0.15 wide at the hem
cbm = lathe(cloak_pts, SEG, GAP / 2, 2 * math.pi - GAP, vert=drape)
pin = cbm.verts.layers.deform.verify()
for v in cbm.verts:
    if v.co.z > 0.495: v[pin][0] = 1.0
cloak = mesh_obj('cloak', cbm, CLOAK_MATS)
cloak.vertex_groups.new(name='pin')
cm = cloak.modifiers.new('cloth', 'CLOTH'); s = cm.settings
s.quality = 10; s.mass = 0.2; s.air_damping = 3
s.tension_stiffness = 40; s.compression_stiffness = 40; s.shear_stiffness = 10; s.bending_stiffness = 2.5
s.vertex_group_mass = 'pin'; s.pin_stiffness = 1
cm.collision_settings.distance_min = 0.008; cm.collision_settings.use_self_collision = True; cm.collision_settings.self_distance_min = 0.006
sc.frame_start, sc.frame_end = 1, 80
cm.point_cache.frame_start, cm.point_cache.frame_end = 1, 80
for f in range(1, 31): sc.frame_set(f)
bake(cloak)
solidify(cloak, 0.012, inner=1, rim=2); bake(cloak)
pb = bmesh.new(); pb.from_mesh(cloak.data)
for i, (ph, y, w, h, ang, mi) in enumerate([
        (-0.62, 0.22, 0.13, 0.12, 0.12, 3), (0.62, 0.37, 0.11, 0.1, -0.18, 4), (1.15, 0.2, 0.09, 0.1, 0.2, 3),
        (math.pi + 0.1, 0.27, 0.16, 0.13, -0.08, 3), (math.pi - 0.62, 0.21, 0.07, 0.11, 0.15, 4)]):
    patch(pb, cloak, (0, y, 0), (math.sin(ph), 0, math.cos(ph)), w, h, ang, mi, 5, 6, seed=i + 1)
pb.to_mesh(cloak.data); pb.free()

# ---------------------------------------------------------------- scarf: two soft bands wound round the neck, crossing at the button, a point at the back
cowl_bms = []
A_BTN = math.atan2(0.26, -0.05 / 1.18)  # where the button sits on the ring (angle in the xz plane, before the ring is widened)


def pinch(a):  # a slight gather at the button; thinner towards the back, where the back point takes over
    d = math.atan2(math.sin(a - A_BTN), math.cos(a - A_BTN))
    return (1 - 0.12 * math.exp(-(d / 0.3) ** 2)) * (0.72 + 0.28 * (1 + math.sin(a)) / 2)


xa = Matrix.Translation((0, 0.515, 0)) @ Matrix.Rotation(-0.12, 4, 'X') @ Matrix.Rotation(-0.06, 4, 'Z') @ Matrix.Diagonal((1.18, 2.0, 0.92, 1))
cowl_bms.append(torus(0.262, 0.032, 72, 14, tube=lambda a, b: (1 + 0.08 * math.sin(a * 3 + 0.5)) * pinch(a), xf=xa))
xb = Matrix.Translation((0, 0.528, 0.006)) @ Matrix.Rotation(-0.04, 4, 'X') @ Matrix.Rotation(0.18, 4, 'Z') @ Matrix.Diagonal((1.18, 1.9, 0.92, 1))
cowl_bms.append(torus(0.24, 0.028, 72, 14, tube=lambda a, b: (1 + 0.07 * math.sin(a * 2 + 2.0)) * pinch(a), xf=xb))
# the back point: a triangle of the same cloth laid over the cloak's back
tri = bmesh.new(); rows = []
for j in range(8):
    t = j / 7; y = 0.545 - 0.13 * t; half = 0.15 * (1 - t) + 0.004; row = []
    for i in range(7):
        x = (i / 6 - 0.5) * 2 * half
        hit = surf(cloak, (x, y, -0.8), (0, 0, 1))
        z = (hit[0].z if hit else -0.25) - 0.012 - 0.01 * (1 - t)
        row.append(tri.verts.new(T(x, y, z)))
    rows.append(row)
for j in range(7):
    for i in range(6): tri.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
tri.normal_update()
if sum(f.normal.y for f in tri.faces) < 0: bmesh.ops.reverse_faces(tri, faces=tri.faces)  # face backwards (+Y)
tri_o = mesh_obj('cowlBack', mat_all(tri, 0), ['cloth_dark', 'lining', 'cloth_dark'])
solidify(tri_o, 0.01, 1, 2); subsurf(tri_o, 1); bake(tri_o)
cbm2 = bmesh.new(); cbm2.from_mesh(tri_o.data); bpy.data.objects.remove(tri_o)
cowl = mesh_obj('cowl', join_bm(*[mat_all(b, 0) for b in cowl_bms], cbm2), ['cloth_dark', 'lining', 'cloth_dark'])
subsurf(cowl, 1); bake(cowl)

# button pinning the scarf, brass with a teal inset and a stitched X
BTN = (-0.05, 0.53, 0.0)
hitb = surf(cowl, (BTN[0], BTN[1], 0.8), (0, 0, -1)); BTN = (BTN[0], BTN[1], (hitb[0].z if hitb else 0.3) + 0.008)
b1 = bmesh.new(); bmesh.ops.create_cone(b1, cap_ends=True, segments=28, radius1=0.05, radius2=0.05, depth=0.026); bevel_all(b1, 0.007)
b2 = bmesh.new(); bmesh.ops.create_cone(b2, cap_ends=True, segments=24, radius1=0.033, radius2=0.033, depth=0.03); mat_all(b2, 1)
xs = []
for a in (0.785, -0.785):
    xb_ = bmesh.new(); bmesh.ops.create_cube(xb_, size=1.0, matrix=Matrix.Translation((0, 0, 0.0165)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Diagonal((0.056, 0.011, 0.005, 1))); xs.append(xb_)
bt = join_bm(b1, b2, mat_all(xs[0], 2), mat_all(xs[1], 2))
bmesh.ops.rotate(bt, verts=bt.verts, matrix=Matrix.Rotation(math.pi / 2 - 0.12, 3, 'X'))
bmesh.ops.translate(bt, verts=bt.verts, vec=T(*BTN))
mesh_obj('button', bt, ['brass', 'teal', 'stitch'], smooth=False)


def cord(cx, cy, cz, length, sway):
    return mat_all(curve_bm([(cx, cy, cz), (cx + sway * 0.4, cy - length * 0.5, cz + 0.006), (cx + sway, cy - length, cz + 0.004)], 0.0045, res=1), 2)


# two cords from the button, unequal: a teal toggle on one, a padlock on the other
x0, y0, z0 = BTN[0] - 0.02, BTN[1] - 0.02, BTN[2] - 0.004
tog = join_bm(cord(x0, y0, z0, 0.15, -0.012), mat_all(ellipsoid((x0 - 0.012, y0 - 0.172, z0 + 0.004), (0.017, 0.03, 0.017), 16, 10), 3))
mesh_obj('lock_L', tog, ['metal', 'dark', 'rope', 'teal'], origin=(x0, y0, z0))
x1 = BTN[0] + 0.02
lk = [cord(x1, y0, z0, 0.11, 0.01)]
lk.append(mat_all(torus(0.017, 0.006, 16, 6, xf=Matrix.Translation((x1 + 0.01, y0 - 0.115, z0 + 0.004)) @ Matrix.Rotation(math.pi / 2, 4, 'X')), 0))
lk.append(mat_all(box((x1 + 0.01, y0 - 0.15, z0 + 0.004), (0.05, 0.044, 0.024), 0.008), 0))
lk.append(mat_all(box((x1 + 0.01, y0 - 0.152, z0 + 0.017), (0.008, 0.014, 0.004)), 1))
mesh_obj('lock_R', join_bm(*lk), ['metal', 'dark', 'rope', 'teal'], origin=(x1, y0, z0))

# ---------------------------------------------------------------- hood: a soft triangular tent, a wide peaked face opening, a flap folding back
HEAD = (0, 0.57, 0); HC = (0, 0.71, -0.02); HR = 0.28
OA, OB, OY = 0.89, 0.5, 0.05  # face opening: horizontal and vertical half-angles, vertical offset (radians on the sphere)
# the point: the upper back is pushed out radially towards P (a broad cone, so the top slopes down into it) and
# sags a little; radial only, so the cloth can never fold through itself
P_DIR = Vector((0, math.sin(math.radians(4)), -math.cos(math.radians(4))))


def point(p):
    """returns the new point and how much of the point's motion it carries (0 on the head, 1 at the tip).
    A broad push makes the top slope into the point, a narrow one sharpens the tip."""
    d = p.normalized(); a = math.acos(max(-1.0, min(1.0, d.dot(P_DIR))))
    tb = max(0.0, 1 - a / 1.25) ** 1.6; tn = max(0.0, 1 - a / 0.5)
    if tb <= 0: return p, 0.0
    q = d * (p.length + 0.065 * tb + 0.11 * tn)
    ya = q.dot(P_DIR) * P_DIR.y; q.y = ya + (q.y - ya) * (1 - 0.5 * tn)  # a flattened wedge of cloth, not a horn
    q.y -= 0.1 * tn * tn  # the tip sags
    return q, max(tb ** 2, tn)


def in_opening(d):
    ax = math.atan2(d.x, d.z); ay = math.atan2(d.y, math.hypot(d.x, d.z)) - OY
    return (ax / OA) ** 2 + (ay / OB) ** 2, ax, ay


hb = bmesh.new(); bmesh.ops.create_uvsphere(hb, u_segments=60, v_segments=44, radius=HR, calc_uvs=True)
bmesh.ops.delete(hb, geom=[f for f in hb.faces if max(in_opening(to3(v.co).normalized())[0] for v in f.verts) < 1.0], context='FACES')
for v in [v for v in hb.verts if any(e.is_boundary for e in v.link_edges)]:  # snap the stepped cut onto a clean ellipse
    q, ax, ay = in_opening(to3(v.co).normalized()); k = 1 / math.sqrt(q); ax, ay = ax * k, ay * k + OY
    d = Vector((math.sin(ax) * math.cos(ay), math.sin(ay), math.cos(ax) * math.cos(ay)))
    v.co = T(*(d * HR))
wob, sway = {}, {}
for v in hb.verts:
    p = to3(v.co)  # three axes, relative to the hood centre
    d = p.normalized(); t = min(1.0, max(0.0, (d.y + 0.35) / 1.15))
    sway[v.index] = t * t * (3 - 2 * t) * (1 - 0.6 * max(0.0, d.z))  # the face edge moves less than the crown and back
    p, fs = point(p); wob[v.index] = fs ** 1.2
    x, y, z = p.x, p.y, p.z
    if y > 0: y *= 1 + 0.12 * (y / HR) ** 2  # a slightly taller crown, so the front reads as a triangle
    x *= 1.15 * (1.06 - 0.6 * (lambda t: t * t * (3 - 2 * t))(min(1.0, max(0.0, (y + 0.12) / 0.42))))  # narrow at the top, flared cheeks
    z *= 1.04
    if y < -0.1:  # the lower edge tucks inside the scarf, so the two never cross on the surface
        tk = 1 - 0.08 * min(1.0, (-y - 0.1) / 0.1); x *= tk; z *= tk
    if y < -0.08:  # fabric bunches where the hood sits in the scarf
        ph = math.atan2(x, z); r = math.hypot(x, z); r += 0.006 * math.sin(ph * 11) * min(1, (-y - 0.08) / 0.1); x, z = math.sin(ph) * r, math.cos(ph) * r
    v.co = T(HC[0] + x, HC[1] + y, HC[2] + z)
# the page moves the cloth in a shader; per-vertex weights go into a second UV set: u = the point, v = the whole hood
wl = hb.loops.layers.uv.new('wob')
for f in hb.faces:
    for l in f.loops: l[wl].uv = (wob[l.vert.index], sway[l.vert.index])
HOOD_MATS = ['cloth', 'void', 'rim', 'patch_teal', 'patch_red', 'patch_edge', 'stitch']  # 'rim': the opening's edge, inked once by the page
hood = mesh_obj('hood', hb, HOOD_MATS, origin=HEAD)
solidify(hood, 0.018, inner=1, rim=2); subsurf(hood, 1); bake(hood)
hp = bmesh.new(); hp.from_mesh(hood.data)
from mathutils import kdtree
wl = hp.loops.layers.uv['wob']; kd = kdtree.KDTree(len(hp.verts)); wts = {}
for f in hp.faces:
    for l in f.loops: wts[l.vert.index] = tuple(l[wl].uv)
for v in hp.verts: kd.insert(v.co, v.index)
kd.balance(); old = len(hp.faces)
patch(hp, hood, HC, (0.85, 0.35, 0.25), 0.11, 0.1, 0.4, 3, 5, 6, seed=11)
patch(hp, hood, HC, (-0.8, 0.25, -0.4), 0.1, 0.12, -0.3, 4, 5, 6, seed=12)
org = hood.location.copy()
for k in range(9):  # sparse stitches along the back seam, below the flap
    e = 0.42 - k * 0.085
    d3 = Vector((0, math.sin(e), -math.cos(e)))
    hit = surf(hood, Vector(HC) + d3 * 0.8, -d3)
    if not hit: continue
    p, n = hit; tan = Vector((0, math.cos(e), math.sin(e))).normalized()
    dash(hp, p + n * 0.002, Vector((1, 0, 0)) + tan * 0.3, tan, n, (0.018, 0.0036, 0.003), 6, org)
hp.faces.ensure_lookup_table(); wl = hp.loops.layers.uv['wob']
for f in list(hp.faces)[old:]:
    for l in f.loops: l[wl].uv = wts[kd.find(l.vert.co)[1]]
hp.to_mesh(hood.data); hp.free()
# the exporter only writes the UV set a material uses, so the weights travel as named vertex attributes (_wob, _sway)
me = hood.data; uvl = me.uv_layers['wob']; nv = len(me.vertices); acc = [[0.0, 0.0, 0] for _ in range(nv)]
for lp in me.loops:
    u, v = uvl.data[lp.index].uv; a = acc[lp.vertex_index]; a[0] += u; a[1] += v; a[2] += 1
for nm, k in (('_wob', 0), ('_sway', 1)):
    at = me.attributes.new(nm, 'FLOAT', 'POINT')
    for i, a in enumerate(acc): at.data[i].value = a[k] / max(1, a[2])
me.uv_layers.remove(uvl)

# ---------------------------------------------------------------- arms: short bell sleeves that overlap at the elbow, broad turned-back cuffs, full mittens
SH = (0.235, 0.47, 0.03); L1, L2 = 0.11, 0.12
for side, sx in (('L', 1), ('R', -1)):
    sh = (sx * SH[0], SH[1], SH[2]); el = (sh[0], sh[1] - L1, sh[2]); wr = (sh[0], el[1] - L2 - 0.05, sh[2])
    up = lathe([(0.0, 0.0), (0.06, 0.004), (0.082, 0.03), (0.086, 0.08), (0.085, 0.125), (0.062, 0.14), (0.0, 0.142)], 24)
    bmesh.ops.translate(up, verts=up.verts, vec=T(sh[0], el[1] - 0.025, sh[2]))
    o = mesh_obj('armU_' + side, up, ['cloth'], origin=sh); subsurf(o, 1); bake(o)

    def sleeve_folds(x, y, z, ph, j):
        r = math.hypot(x, z) + 0.006 * math.sin(ph * 5 + sx) * (1 - j / 3)
        return math.sin(ph) * r, y, math.cos(ph) * r
    bell = mat_all(lathe([(0.106, 0.0), (0.101, 0.04), (0.091, 0.09), (0.079, 0.15)], 32, vert=sleeve_folds), 0)
    bmesh.ops.translate(bell, verts=bell.verts, vec=T(el[0], el[1] - L2, el[2]))
    o = mesh_obj('armF_' + side, bell, ['cloth', 'lining', 'cloth_dark'], origin=el); solidify(o, 0.01, 1, 2); subsurf(o, 1); bake(o)
    cb = mat_all(lathe([(0.105, -0.004), (0.114, 0.004), (0.116, 0.04), (0.113, 0.072), (0.104, 0.078)], 32,
                       vert=lambda x, y, z, ph, j: (x, y + 0.006 * math.sin(ph + sx), z)), 0)
    bmesh.ops.translate(cb, verts=cb.verts, vec=T(el[0], el[1] - L2 - 0.006, el[2]))
    cu = mesh_obj('cuff_' + side, cb, ['cream', 'lining', 'cream'], origin=el); solidify(cu, 0.008, 0, 0); subsurf(cu, 1); bake(cu)
    mit = metaball('mit' + side, [
        ('ELLIPSOID', (wr[0], wr[1] - 0.03, wr[2] + 0.004), 0.09, (0.86, 1.0, 0.74)),  # palm: big and round, mostly below the cuff
        ('ELLIPSOID', (wr[0] - sx * 0.058, wr[1] - 0.012, wr[2] + 0.05), 0.046, (0.9, 1.25, 0.95)),  # thumb, forward and in
        ('CAPSULE', (wr[0], wr[1] + 0.04, wr[2]), 0.055, (0.0, 0.03, 0.0)),  # wrist, up inside the cuff
    ], 0.007, threshold=0.5)
    mesh_obj('hand_' + side, mat_all(mit, 0), ['mitten'], origin=wr)

# ---------------------------------------------------------------- boots: broad flat toes, planted soles, short shafts, one strap; a dark leg stub above
for side, sx in (('L', 1), ('R', -1)):
    fx = sx * 0.15
    foot = metaball('boot' + side, [
        ('ELLIPSOID', (fx, 0.05, 0.06), 0.105, (0.9, 0.55, 1.0)),  # toe
        ('ELLIPSOID', (fx, 0.05, -0.045), 0.085, (1.0, 0.62, 0.9)),  # heel
        ('CAPSULE', (fx, 0.1, -0.03), 0.064, (0.0, 0.3, 0.0)),  # shaft
    ], 0.008)
    for v in foot.verts: v.co.z = max(v.co.z, 0.022)  # planted: flat underneath (Blender z is up)
    fp = [(v.co.x - fx, v.co.y - 0.008) for v in foot.verts if v.co.z < 0.0225]  # footprint, centred
    NS = 56; rad = []
    for i in range(NS):
        a = 2 * math.pi * i / NS; best = 0.02
        for x, y in fp:
            if abs(math.atan2(math.sin(math.atan2(y, x) - a), math.cos(math.atan2(y, x) - a))) < math.pi / NS * 1.5: best = max(best, math.hypot(x, y))
        rad.append(best)
    rad = [(rad[i - 2] + 2 * rad[i - 1] + 3 * rad[i] + 2 * rad[(i + 1) % NS] + rad[(i + 2) % NS]) / 9 for i in range(NS)]  # smooth outline
    sole = bmesh.new(); top_ = []; bot_ = []
    for i in range(NS):
        a = 2 * math.pi * i / NS; r = rad[i] * 1.03 + 0.003
        top_.append(sole.verts.new((fx + math.cos(a) * r, 0.008 + math.sin(a) * r, 0.022))); bot_.append(sole.verts.new((fx + math.cos(a) * r, 0.008 + math.sin(a) * r, 0.0)))
    for i in range(NS): sole.faces.new((bot_[i], bot_[(i + 1) % NS], top_[(i + 1) % NS], top_[i]))
    sole.faces.new(top_); sole.faces.new(list(reversed(bot_)))
    bmesh.ops.recalc_face_normals(sole, faces=sole.faces); mat_all(sole, 1)
    strap = mat_all(torus(0.067, 0.009, 32, 6, xf=Matrix.Translation((fx, 0.115, -0.03))), 2)
    buckle = mat_all(box((fx + sx * 0.02, 0.115, 0.036), (0.022, 0.02, 0.006), 0.002, 1), 3)
    leg = mat_all(lathe([(0.0, 0.11), (0.055, 0.11), (0.055, 0.25), (0.0, 0.25)], 16), 4)
    bmesh.ops.translate(leg, verts=leg.verts, vec=T(fx, 0, -0.025))
    mesh_obj('boot_' + side, join_bm(mat_all(foot, 0), sole, strap, buckle, leg), ['boot', 'sole', 'leather_dark', 'brass', 'legs'], origin=(fx, 0, 0))

# ---------------------------------------------------------------- staff: angular bends, uneven taper, knots, loose rope loops, a big nut with a real bore
# its origin is the grip: in the page's carrying pose the hand is ~0.265 above the ground, so the foot sits at -0.265
G = 0.075  # everything above the grip moves up by the difference to the old grip height
spts = [(0.0, -0.265, 0.0), (0.014, -0.08, 0.006), (-0.012, 0.075, -0.004), (0.022, 0.265, 0.008), (0.0, 0.445, 0.0), (0.012, 0.635, 0.004)]
stick = mat_all(curve_bm(spts, 0.025, radii=[0.85, 1.0, 1.12, 0.95, 1.06, 1.0], res=3, smooth=False), 0)
knots = [mat_all(ellipsoid(c, r, 14, 10), 4) for c, r in [((-0.026, 0.075, 0.0), (0.016, 0.024, 0.016)), ((0.035, 0.265, 0.01), (0.014, 0.022, 0.015))]]
nut_o = mesh_obj('nut_tmp', (lambda bm: (bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.085, radius2=0.085, depth=0.08), bm)[1])(bmesh.new()), ['metal'], coll=AUX, smooth=False)
nut_o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(math.pi / 6, 4, 'Z'))
bv = nut_o.modifiers.new('bv', 'BEVEL'); bv.width = 0.008; bv.segments = 2
cut_o = mesh_obj('cut_tmp', (lambda bm: (bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.036, radius2=0.036, depth=0.2), bm)[1])(bmesh.new()), ['dark'], coll=AUX)
cut_o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
bo = nut_o.modifiers.new('bore', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cut_o; bo.solver = 'EXACT'
bake(nut_o)
nut = bmesh.new(); nut.from_mesh(nut_o.data); bmesh.ops.translate(nut, verts=nut.verts, vec=T(0.012, 0.615 + G, 0)); mat_all(nut, 1)
bpy.data.objects.remove(nut_o); bpy.data.objects.remove(cut_o)
rope = []
for i, (y, rx, rz) in enumerate([(0.45 + G, 0.3, 0.1), (0.48 + G, -0.25, -0.15), (0.505 + G, 0.15, 0.25)]):
    rope.append(mat_all(torus(0.036, 0.011, 24, 8, tube=lambda a, b: 1 + 0.12 * math.sin(a * 3 + i), xf=Matrix.Translation((0.012, y, 0)) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')), 3))
rope.append(mat_all(curve_bm([(0.045, 0.45 + G, 0.012), (0.06, 0.41 + G, 0.022), (0.064, 0.37 + G, 0.026), (0.058, 0.34 + G, 0.024)], 0.009, radii=[1, 1, 0.9, 0.75], res=2), 3))
for b in [stick, *knots, *rope]:
    for f in b.faces: f.smooth = True
for f in nut.faces: f.smooth = False
staff = mesh_obj('staff', join_bm(stick, *knots, nut, *rope), ['wood', 'metal', 'dark', 'rope', 'knot'], smooth=False)
LK = (0.03, 0.5 + G, 0.022)  # where the padlock's cord is tied on
sl = [cord(LK[0], LK[1], LK[2], 0.11, 0.01)]
sl.append(mat_all(torus(0.026, 0.0085, 20, 8, xf=Matrix.Translation((LK[0] + 0.01, LK[1] - 0.128, LK[2] + 0.003)) @ Matrix.Rotation(math.pi / 2, 4, 'X')), 0))
sl.append(mat_all(box((LK[0] + 0.01, LK[1] - 0.185, LK[2] + 0.003), (0.078, 0.068, 0.036), 0.013), 0))
sl.append(mat_all(box((LK[0] + 0.01, LK[1] - 0.18, LK[2] + 0.022), (0.012, 0.024, 0.004), 0.002, 1), 1))
sl.append(mat_all(torus(0.009, 0.0028, 12, 6, xf=Matrix.Translation((LK[0] + 0.01, LK[1] - 0.226, LK[2] + 0.003)) @ Matrix.Rotation(math.pi / 2, 4, 'X')), 0))
mesh_obj('staffLock', join_bm(*sl), ['metal', 'dark', 'rope'], origin=LK)
KY = (LK[0] + 0.01, LK[1] - 0.232, LK[2] + 0.003)  # the key hangs from the little ring under the lock
ky = [mat_all(torus(0.013, 0.004, 16, 6, xf=Matrix.Translation((KY[0], KY[1] - 0.014, KY[2])) @ Matrix.Rotation(math.pi / 2, 4, 'X')), 0)]
ky.append(mat_all(box((KY[0], KY[1] - 0.05, KY[2]), (0.007, 0.046, 0.005), 0.0015, 1), 0))
for yy, w_ in ((-0.064, 0.016), (-0.074, 0.011)): ky.append(mat_all(box((KY[0] + w_ / 2, KY[1] + yy, KY[2]), (w_, 0.006, 0.005)), 0))
mesh_obj('staffKey', join_bm(*ky), ['brass'], origin=KY)


# ---------------------------------------------------------------- ambient occlusion into vertex colours
def bake_ao():
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64
    w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 0.25
    for o in AUX.objects: o.hide_render = True
    sc.render.bake.target = 'VERTEX_COLORS'
    # parts that move against each other bake apart, so no shadow is left behind when an arm lifts or the staff swings
    arms = {s: [bpy.data.objects[n + s] for n in ('armU_', 'armF_', 'cuff_', 'hand_')] for s in 'LR'}
    groups = [arms['L'], arms['R'], [bpy.data.objects['staff'], bpy.data.objects['staffLock'], bpy.data.objects['staffKey']]]
    loose = {o.name for g in groups for o in g}
    groups.append([o for o in CHAR.objects if o.name not in loose])
    for g in groups:
        names = {o.name for o in g}
        for o in CHAR.objects: o.hide_render = o.name not in names
        for o in g:
            me = o.data; ca = me.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); me.color_attributes.active_color = ca
            for x in bpy.context.view_layer.objects: x.select_set(False)
            o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type='AO')
            for d in ca.data:  # gentle and warm: open cloth ~0.95, folds ~0.8, deepest contacts ~0.62
                a = d.color[0]; k = 0.62 + 0.38 * a ** 0.8
                d.color = (k ** 0.9, k ** 1.0, k ** 1.2, 1.0)
    for o in CHAR.objects: o.hide_render = False


# ---------------------------------------------------------------- preview: four turns of the character in one image
if PREVIEW:
    eye = bpy.data.materials.new('eye'); eye.diffuse_color = hexlin('#fff1a0')
    pv = bpy.data.collections.new('pv'); sc.collection.children.link(pv)
    inner = ellipsoid((0, 0.72, -0.06), (0.22, 0.18, 0.2), 20, 14); io = mesh_obj('inner', inner, ['void'], coll=pv)
    for sx in (1, -1):
        e = ellipsoid((sx * 0.08, 0.7, 0.16), (0.036, 0.048, 0.012), 12, 8); eo = mesh_obj('eye%d' % sx, e, ['void'], coll=pv); eo.data.materials[0] = eye
    for o in list(CHAR.objects) + list(pv.objects):
        if o.name.startswith('staff'): o.location += T(-0.3, 0.265, 0.18)
    for side, sx in (('L', 1), ('R', -1)):
        pivot = T(sx * SH[0], SH[1], SH[2]); rz = Matrix.Translation(pivot) @ Matrix.Rotation(-sx * 0.42, 4, 'Y') @ Matrix.Translation(-pivot)
        for nm in ('armU_', 'armF_', 'cuff_', 'hand_'):
            o = bpy.data.objects[nm + side]; o.matrix_world = rz @ o.matrix_world
    view = bpy.data.collections.new('view'); sc.collection.children.link(view)
    for c in (CHAR, pv):
        for o in c.objects: view.objects.link(o)
    sc.collection.children.unlink(CHAR); sc.collection.children.unlink(pv); sc.collection.children.unlink(AUX)
    for i, ang in enumerate([0, 0.8, math.pi / 2, math.pi]):
        e = bpy.data.objects.new('turn%d' % i, None); e.instance_type = 'COLLECTION'; e.instance_collection = view
        e.location = (i * 1.15 - 1.72, 0, 0); e.rotation_euler = (0, 0, ang); sc.collection.objects.link(e)
    sc.collection.children.unlink(view)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4.8; cam.location = (0, -6, 0.6); cam.rotation_euler = (math.pi / 2, 0, 0)
    sc.render.engine = 'BLENDER_WORKBENCH'; sc.render.resolution_x, sc.render.resolution_y = 1600, 560
    sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_cavity = True; sh.show_object_outline = True
    sc.render.filepath = OUT + '_preview.png'; bpy.ops.render.render(write_still=True)
else:
    bake_ao()
    for o in bpy.data.objects: o.select_set(o.name in CHAR.objects)
    bpy.context.view_layer.objects.active = CHAR.objects[0]
    opts = dict(filepath=OUT + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_texcoords=True,
                export_normals=True, export_materials='EXPORT', export_cameras=False, export_lights=False, export_extras=True, export_attributes=True)
    try:
        bpy.ops.export_scene.gltf(**opts, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
    except TypeError:
        bpy.ops.export_scene.gltf(**opts, export_colors=True)
    # artifacts only serve web types and the page sandbox may refuse data: URLs, so the GLB goes into a .json
    # as base64; the page decodes it and hands the bytes straight to the glTF parser
    import base64, json, os
    with open(OUT + '.json', 'w') as f: json.dump({'format': 'glb-base64', 'glb': base64.b64encode(open(OUT + '.glb', 'rb').read()).decode()}, f)
    os.remove(OUT + '.glb')
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in CHAR.objects)
print('HOODLING_DONE parts=%d tris=%d' % (len(CHAR.objects), tris))
