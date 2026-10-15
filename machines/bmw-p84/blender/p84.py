# BMW P84 V10 (2004) in Blender: a more detailed take on machines/bmw-p84/model3d.mjs, after the photograph
# "BMW V10 F1 engine - Pit Lane Park 2007 - 002.jpg" (Wikimedia Commons, CC BY-SA 4.0): carbon cam covers
# with a row of black coil packs along the vee, a foil-wrapped airbox that is wider at the top, a polished
# coolant rail down each head, a stack of scavenge pumps low on the side.
#
# Same frame and size as the parametric model: 1 unit = 10 mm, x forward (front face at x = 0), y across,
# z up, crank axis at z = 12. Exported z-up (export_yup off) so the viewer can drop it under the same root.
#
# Every exported node carries extras {piece, label}: piece is one of the model's explode pieces, label (when
# set) a key of meta.json's model3d labels. Materials are named after the site's material keys; the viewer
# swaps them for its own, so the look matches the parametric model.
#
#   /opt/homebrew/bin/blender -b -P machines/bmw-p84/blender/p84.py
#   -> machines/bmw-p84/bmw-p84.glb (committed; build-figures copies it to public/models)
# Blender's export is packed with gltfpack (meshopt compression and quantization; names, materials,
# extras and the UVs the site's carbon and grain maps need are kept, as floats): 5.4 MB down to about 1 MB. The viewer decodes it with three's MeshoptDecoder.
import math
import os
import subprocess
import tempfile
from collections import defaultdict

import bmesh
import bpy
from mathutils import Matrix, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "bmw-p84.glb")

L = 60.0
CRANK = 12.0
S2 = math.sqrt(0.5)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials: site keys, with a Principled look close to the site's for a standalone viewer ----------
LOOK = {
    "alu": ((0.70, 0.72, 0.75), 1.0, 0.36), "mag": ((0.51, 0.54, 0.57), 0.85, 0.48),
    "steel": ((0.37, 0.41, 0.45), 1.0, 0.28), "polish": ((0.77, 0.79, 0.82), 1.0, 0.10),
    "chrome": ((0.89, 0.91, 0.93), 1.0, 0.05), "carbon": ((0.05, 0.05, 0.06), 0.15, 0.38),
    "black": ((0.01, 0.01, 0.015), 0.2, 0.55), "anod_blue": ((0.01, 0.05, 0.48), 0.85, 0.30),
    "green": ((0.01, 0.25, 0.10), 0.2, 0.50), "foil": ((0.80, 0.82, 0.85), 1.0, 0.30),
    "rubber": ((0.008, 0.008, 0.008), 0.0, 0.92),
}
MATS = {}
for key, (rgb, metal, rough) in LOOK.items():
    m = bpy.data.materials.new(key)
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    MATS[key] = m

# ---------- frames ----------
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def frame(o, a, u, v):
    return (Vector(o), Vector(a).normalized(), Vector(u).normalized(), Vector(v).normalized())


def frame_along(o, a):
    a = Vector(a).normalized()
    helper = X if abs(a.z) > 0.9 else Z
    u = helper.cross(a).normalized()
    return (Vector(o), a, u, a.cross(u))


def axial(x0=0.0):
    # Outlines in (y, z), extruded rearward from x0.
    return frame((x0, 0, 0), (-1, 0, 0), Y, Z)


def on_bank(side, t, w):
    return (side * (S2 * t + S2 * w), CRANK + S2 * t - S2 * w)


def bank_quad(side, t0, t1, w0, w1):
    pts = [on_bank(side, t0, w0), on_bank(side, t0, w1), on_bank(side, t1, w1), on_bank(side, t1, w0)]
    return pts if side > 0 else pts[::-1]


def rounded(points, r, steps=4):
    n = len(points)
    out = []
    for i in range(n):
        p, a, b = Vector(points[i]), Vector(points[i - 1]), Vector(points[(i + 1) % n])
        da, db = (a - p).length, (b - p).length
        rr = min(r, da * 0.45, db * 0.45)
        pa, pb = p + (a - p) / da * rr, p + (b - p) / db * rr
        for k in range(steps + 1):
            t = k / steps
            out.append(tuple((1 - t) ** 2 * pa + 2 * (1 - t) * t * p + t * t * pb))
    return out


def circle(cx, cy, r, n=32):
    return [(cx + r * math.cos(i / n * math.tau), cy + r * math.sin(i / n * math.tau)) for i in range(n)]


# ---------- objects ----------
# Parts are collected as (piece, label, mat) -> list of objects and joined into one node each at the end.
BUCKETS = defaultdict(list)


def emit(bm, piece, mat, label=None, name="part", bevel=0.0, segments=2, smooth=35, solid=0.0, crinkle=0.0):
    if crinkle:
        foil(bm, crinkle)
        smooth = 18  # let the creases show as facets
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    box_uv(bm)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(MATS[mat])
    if solid:
        mod = ob.modifiers.new("solid", "SOLIDIFY")
        mod.thickness = solid
        mod.offset = 0
    if bevel:
        mod = ob.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
        mod.harden_normals = False
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(smooth))
    BUCKETS[(piece, label, mat)].append(ob)
    return ob


def foil(bm, depth, edge=2.4):
    """Heat-reflective foil: cut the surface into small even triangles, then crumple them with two octaves of
    noise along the normal (broad dents where the sheets were pressed on, fine creases)."""
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    for _ in range(8):
        long = [e for e in bm.edges if e.calc_length() > edge]
        if not long:
            break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=False)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bm.normal_update()
    for v in bm.verts:
        p = v.co
        d = depth * (noise.noise(p * 0.22) + 0.45 * noise.noise(p * 0.9 + Vector((7, 3, 1))))
        v.co = p + v.normal * d


def box_uv(bm):
    # World-scaled box projection, one UV unit per world unit: the scale three's ExtrudeGeometry gives the site's own shapes.
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        for loop in f.loops:
            co = loop.vert.co
            loop[uv].uv = (co[a], co[b])


def at(F, u, v, s):
    o, a, uu, vv = F
    return o + uu * u + vv * v + a * s


def shape(piece, mat, F, outline, s0, s1, **kw):
    """Extruded outline in frame F from s0 to s1 along its axis."""
    bm = bmesh.new()
    ra = [bm.verts.new(at(F, u, v, s0)) for u, v in outline]
    rb = [bm.verts.new(at(F, u, v, s1)) for u, v in outline]
    n = len(outline)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ra[i], ra[j], rb[j], rb[i]))
    bm.faces.new(ra[::-1])
    bm.faces.new(rb)
    return emit(bm, piece, mat, **kw)


def lathe(piece, mat, F, profile, segments=40, closed=True, **kw):
    """Solid of revolution: profile [(s, r)], closed to the axis at both ends when `closed`."""
    bm = bmesh.new()
    rings = []
    for s, r in profile:
        rings.append([bm.verts.new(at(F, r * math.cos(t), r * math.sin(t), s)) for t in (k / segments * math.tau for k in range(segments))])
    for ra, rb in zip(rings, rings[1:]):
        for k in range(segments):
            j = (k + 1) % segments
            bm.faces.new((ra[k], ra[j], rb[j], rb[k]))
    if closed:
        if profile[0][1] > 0:
            bm.faces.new(rings[0][::-1])
        if profile[-1][1] > 0:
            bm.faces.new(rings[-1])
    return emit(bm, piece, mat, **kw)


def cyl(piece, mat, F, s0, s1, r, **kw):
    return lathe(piece, mat, F, [(s0, r), (s1, r)], **kw)


def ring(piece, mat, F, points, segments=40, thick=0.18, **kw):
    """An open surface of revolution through [(r, s)] (a trumpet, a bell mouth), given wall thickness."""
    return lathe(piece, mat, F, [(s, r) for r, s in points], segments=segments, closed=False, solid=thick, **kw)


def torus(piece, mat, F, s, R, r, seg=48, rseg=10, **kw):
    bm = bmesh.new()
    rings = []
    for i in range(seg):
        t = i / seg * math.tau
        rings.append([bm.verts.new(at(F, (R + r * math.cos(p)) * math.cos(t), (R + r * math.cos(p)) * math.sin(t), s + r * math.sin(p))) for p in (k / rseg * math.tau for k in range(rseg))])
    for i in range(seg):
        ra, rb = rings[i], rings[(i + 1) % seg]
        for k in range(rseg):
            j = (k + 1) % rseg
            bm.faces.new((ra[k], rb[k], rb[j], ra[j]))
    return emit(bm, piece, mat, **kw)


def box(piece, mat, lo, hi, r=0.3, **kw):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    lo, hi = Vector(lo), Vector(hi)
    for v in bm.verts:
        v.co = Vector((lo[i] + (v.co[i] + 0.5) * (hi[i] - lo[i]) for i in range(3)))
    return emit(bm, piece, mat, bevel=r, segments=3, **kw)


def tube(piece, mat, points, r, **kw):
    """A pipe through the points: a smooth Bezier with auto handles, bevelled round, capped."""
    cu = bpy.data.curves.new("pipe", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    cu.resolution_u = 10
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    ob = bpy.data.objects.new("pipe", cu)
    scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return emit(bm, piece, mat, smooth=60, **kw)


def bolt(piece, c, a, d=0.9, h=0.5, mat="steel"):
    F = frame_along(c, a)
    shape(piece, mat, F, rounded(circle(0, 0, d / math.sqrt(3), 6), d * 0.06, 1), 0, h, name="bolt")


def lerp2(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


# ======================================================================================================
# Crankcase and sump: the case gets cast ribs down its sides and a bolted magnesium sump plate.
CASE = rounded([(-15, 2), (15, 2), (17, 6), (17, 15), (12, 20), (-12, 20), (-17, 15), (-17, 6)], 1.5, 4)
shape("block", "alu", axial(0), CASE, 1, L - 1, label="block", name="crankcase", bevel=0.4)
shape("block", "mag", axial(-1), rounded([(-16, 0), (16, 0), (16, 2), (-16, 2)], 0.8, 3), 0, L + 2, label="sump", name="sump", bevel=0.25)
for x in [-1.5 - i * 10.4 for i in range(6)]:
    for side in (1, -1):
        box("block", "alu", (x - 0.45, side * 16.6 - 0.5, 5), (x + 0.45, side * 16.6 + 0.5, 15), r=0.2, label="block", name="rib")
for i in range(10):
    x = -3 - i * 6
    for side in (1, -1):
        bolt("block", (x, side * 16.2, 1.2), (0, side, 0), 0.8, 0.4)

# Cylinder banks and heads.
for side in (1, -1):
    shape("block", "alu", axial(0), rounded(bank_quad(side, 8, 22, -6.5, 6.5), 1, 3), 1, L - 1, label="block", name="bank", bevel=0.35)
    # Head: wider than the block, with a cam-carrier lip on top.
    shape("heads", "alu", axial(0), rounded(bank_quad(side, 22, 29.5, -7.6, 7.6), 1.2, 4), 0.5, L - 0.5, label="head", name="head", bevel=0.5)
    shape("heads", "alu", axial(0), rounded(bank_quad(side, 29.5, 31, -7.1, 7.1), 0.5, 2), 1.2, L - 1.2, label="head", name="carrier", bevel=0.2)
    for i in range(6):
        x = -4 - i * 10.4
        y, z = on_bank(side, 26.5, 7.6)
        bolt("heads", (x, y, z), (0, side * S2, -S2), 1.0, 0.6)
    # Coolant rail: the polished tube that runs the length of each head on the outside, clamped at every
    # cylinder (it is the long bright pipe in the photograph).
    y, z = on_bank(side, 25, 9.2)
    cyl("heads", "polish", frame_along((1.5, y, z), (-1, 0, 0)), 0, L + 1, 1.25, name="coolant")
    for i in range(6):
        torus("heads", "steel", frame_along((-2 - i * 10.4, y, z), X), 0, 1.4, 0.32, rseg=8, name="clamp")
        bolt("heads", (-2 - i * 10.4, y + side * 0.9, z + 1.1), (0, side * 0.5, 1), 0.6, 0.35)
    for x in (-8, -30, -52):
        a, b = on_bank(side, 25, 7.6), (y, z)
        cyl("heads", "alu", frame_along((x, *a), (0, b[0] - a[0], b[1] - a[1])), 0, math.hypot(b[0] - a[0], b[1] - a[1]), 0.6, name="stub")

# Cam covers: carbon, with a raised spine, a bolt row along each edge, two blue bosses, and the coil packs.
for side in (1, -1):
    cover = rounded(bank_quad(side, 31, 34.6, -6.6, 6.6), 1.6, 5)
    shape("camcovers", "carbon", axial(0), cover, 2.5, L - 2.5, label="camcover", name="cover", bevel=0.6)
    for w in (-3.2, 3.2):
        shape("camcovers", "carbon", axial(0), rounded(bank_quad(side, 34.4, 35.4, w - 0.8, w + 0.8), 0.35, 2), 4, L - 4, label="camcover", name="spine", bevel=0.15)
    for i in range(11):
        x = -5 - i * 5
        for w in (-7.1, 7.1):
            y, z = on_bank(side, 31.4, w)
            bolt("camcovers", (x, y, z), (0, side * S2, S2), 0.75, 0.45)
    for x in (-14, -44):
        y, z = on_bank(side, 35.4, 0)
        cyl("camcovers", "anod_blue", frame_along((x, y, z), (0, side * S2, S2)), 0, 0.8, 2.2, label="camcover", name="boss")
    # Coil packs: one per cylinder on the vee side of the cover, a black body, a lug on top and a lead.
    for i in range(5):
        x = -6.5 - i * 10.4 - (0 if side > 0 else 1.6)
        c = on_bank(side, 34, -4.5)
        F = frame((x, c[0], c[1]), (0, side * S2, S2), X, (0, side * S2, -S2) if side > 0 else (0, -side * S2, S2))
        shape("camcovers", "black", F, rounded([(-1.6, -1.2), (1.6, -1.2), (1.6, 1.2), (-1.6, 1.2)], 0.5, 3), 0, 3.0, name="coil", bevel=0.2)
        shape("camcovers", "black", F, rounded([(-0.7, -0.5), (0.7, -0.5), (0.7, 0.5), (-0.7, 0.5)], 0.3, 2), 3.0, 4.6, name="coil.lug", bevel=0.1)
        cyl("camcovers", "black", frame_along(at(F, 0, -1.2, 1.6), F[3] * -1), 0, 1.2, 0.45, name="coil.plug")
    # Ignition loom along the coil row.
    pts = []
    for i in range(6):
        x = -2 - i * 10.4 - (0 if side > 0 else 1.6)
        y, z = on_bank(side, 33, -9.2)
        pts.append((x, y, z + (0.6 if i % 2 else 0)))
    tube("camcovers", "black", pts, 0.55, name="loom")

# Front: timing cover, water pumps with ribbed bodies, cam drives, mounts, pneumatic valve air.
FRONT = frame((0, 0, 0), X, Y, Z)
tp = lambda side, t, w: on_bank(side, t, w)
timing = rounded([(-17, 2), (17, 2), (17, 15), tp(1, 33, 7), tp(1, 35, -6), (0, 24), tp(-1, 35, -6), tp(-1, 33, 7), (-17, 15)], 2, 5)
shape("front", "mag", FRONT, timing, 0, 2.4, label="timing", name="timing", bevel=0.5)
shape("front", "mag", FRONT, rounded([(-6, 4), (6, 4), (6, 16), (-6, 16)], 2, 4), 2.4, 3.2, label="timing", name="boss", bevel=0.2)
for side in (1, -1):
    c = (2.4, side * 9, 9)
    lathe("front", "alu", frame_along(c, X), [(0, 3.6), (0.6, 3.6), (0.6, 3.3), (2.6, 3.2), (3.2, 2.8), (3.2, 0)], label="waterpump", name="waterpump", smooth=50)
    for k in range(8):
        t = k / 8 * math.tau
        box("front", "alu", (2.6, side * 9 + 3.2 * math.cos(t) - 0.25, 9 + 3.2 * math.sin(t) - 0.25), (3.0, side * 9 + 3.2 * math.cos(t) + 0.25, 9 + 3.2 * math.sin(t) + 0.25), r=0.1, label="waterpump", name="fin")
    torus("front", "green", frame_along(c, X), 1.2, 3.45, 0.28, name="oring")
    cyl("front", "alu", frame_along(c, X), 3.2, 4.6, 1.6, label="waterpump", name="hub")
    cyl("front", "steel", frame_along(c, X), 4.6, 5.0, 0.7, label="waterpump", name="nut")
    # Outlet: each pump sends coolant up to its head's rail.
    y, z = on_bank(side, 25, 9.2)
    tube("front", "polish", [(4.2, side * 11.5, 10.5), (5.2, side * 14, 14), (4.5, y, z - 1), (1.5, y, z)], 1.0, name="outlet")
    y, z = on_bank(side, 30, 0)
    cyl("front", "alu", frame_along((2.4, y, z), X), 0, 1.8, 3.6, label="timing", name="camdrive")
    cyl("front", "steel", frame_along((4.2, y, z), X), 0, 0.3, 2.2, label="timing", name="camplate")
    for k in range(6):
        t = k / 6 * math.tau
        bolt("front", (4.5, y + 1.6 * math.cos(t), z + 1.6 * math.sin(t)), X, 0.55, 0.3)
    cyl("front", "steel", frame_along((2.4, side * 15, 3.5), X), 0, 2.2, 1.3, label="mount", name="mount")
    cyl("front", "steel", frame_along((2.4, *on_bank(side, 33, 8)), X), 0, 2.2, 1.3, label="mount", name="mount")
    for p in ((2.4, side * 15, 3.5), (2.4, *on_bank(side, 33, 8))):
        cyl("front", "steel", frame_along((p[0] + 2.2, p[1], p[2]), X), 0, 0.4, 0.65, label="mount", name="mount.bore")
for y, z in ((-13, 4), (13, 4), (-5, 22), (5, 22), (0, 4), (-14, 13), (14, 13), (-8, 17), (8, 17)):
    bolt("front", (2.4, y, z), X, 0.85, 0.5)
box("front", "anod_blue", (2.4, -3.2, 13.5), (5.4, 3.2, 18.5), r=0.5, label="pneumatic", name="regulator")
cyl("front", "steel", frame_along((5.4, 0, 16), X), 0, 1.2, 1.1, label="pneumatic", name="gauge")
cyl("front", "black", frame_along((6.6, 0, 16), X), 0, 0.15, 0.95, label="pneumatic", name="gauge.face")
for side in (1, -1):
    y, z = on_bank(side, 33.5, 0)
    tube("front", "steel", [(4, side * 3.2, 17), (4.6, side * 8, 21), (3.6, y * 0.8, z - 1.5), (1.2, y, z)], 0.35, label="pneumatic", name="airline")

# Scavenge pumps: four stages bolted in a stack along the left of the crankcase, each with flanges, and the
# blue oil filler on the other side.
for i in range(4):
    x0 = -8 - i * 6.2
    F = frame_along((x0, 18.2, 6), X)
    lathe("ancillary", "alu", F, [(-5.2, 2.2), (-4.9, 2.6), (-4.4, 2.6), (-4.2, 2.2), (-1.0, 2.2), (-0.8, 2.6), (-0.3, 2.6), (0, 2.2)], label="oilpump", name="stage", smooth=50)
    for k in range(4):
        t = k / 4 * math.tau + math.pi / 4
        bolt("ancillary", (x0 - 0.3, 18.2 + 2.3 * math.cos(t), 6 + 2.3 * math.sin(t)), X, 0.5, 0.3)
    cyl("ancillary", "alu", frame_along((x0 - 2.6, 18.2, 6), (0, 1, -0.3)), 1.8, 3.4, 0.9, label="oilpump", name="port")
    tube("ancillary", "rubber", [(x0 - 2.6, 21.4, 5.0), (x0 - 3.2, 22.6, 3.0), (x0 - 4.5, 20.5, 1.2), (x0 - 5, 16.5, 0.4)], 0.55, name="hose")
lathe("ancillary", "alu", frame_along((-2.4, 18.2, 6), X), [(-0.4, 0), (-0.4, 1.8), (0.6, 1.8), (0.6, 0)], label="oilpump", name="drive")
cyl("ancillary", "anod_blue", frame_along((-16, -18.5, 9), (0, -1, 0)), 0, 1.6, 1.7, label="oilcap", name="oilcap")
for k in range(12):
    t = k / 12 * math.tau
    box("ancillary", "anod_blue", (-16 + 1.75 * math.cos(t) - 0.2, -20.1, 9 + 1.75 * math.sin(t) - 0.2), (-16 + 1.75 * math.cos(t) + 0.2, -18.5, 9 + 1.75 * math.sin(t) + 0.2), r=0.08, label="oilcap", name="knurl")
cyl("ancillary", "alu", frame_along((-16, -17, 9), (0, -1, 0)), -1, 0.2, 2.2, label="oilcap", name="oilneck")

# Intake: polished trumpets in the vee, fuel rails with injectors.
for side in (1, -1):
    for i in range(5):
        x = -6.5 - i * 10.4 - (0 if side > 0 else 1.6)
        y, z = on_bank(side, 30, -7.6)
        base = (x, y - side * 1.5, z + 1.5)
        F = frame_along(base, (0, -side * 0.35, 1))
        ring("intake", "polish", F, [(2.1, 0), (1.95, 2), (1.9, 4), (2.0, 6), (2.25, 7.5), (2.7, 8.5), (3.1, 9.1), (3.4, 9.5), (3.5, 9.7)], label="trumpet", name="trumpet")
        torus("intake", "polish", F, 9.7, 3.35, 0.22, rseg=8, label="trumpet", name="lip")
        cyl("intake", "alu", F, -0.4, 0.6, 2.6, label="trumpet", name="base")
    ry, rz = on_bank(side, 33, -10)
    cyl("intake", "polish", frame_along((-2, ry, rz + 3), (-1, 0, 0)), 0, 54, 0.9, label="rail", name="rail")
    for x in (-1.5, -56.5):
        cyl("intake", "anod_blue", frame_along((x, ry, rz + 3), X), -0.6, 0.6, 1.25, label="rail", name="rail.fitting")
    for i in range(5):
        x = -6.5 - i * 10.4
        cyl("intake", "black", frame_along((x, ry, rz + 2), Z), -1.6, 0.2, 0.7, label="rail", name="injector")
        cyl("intake", "green", frame_along((x, ry, rz + 0.4), Z), 0, 0.25, 0.75, name="injector.seal")

# Airbox: foil-wrapped walls between the heads, wider at the top, with a bolted rim and end walls, closed by a
# carbon lid with a raised front hump and a lower rear saddle, as on the P84/5 at the BMW Museum.
U = [(-26.5, 58), (-26.5, 60), (-23.5, 41), (-9.5, 33), (9.5, 33), (23.5, 41), (26.5, 60), (26.5, 58), (25.2, 58), (22.2, 42), (8.6, 35), (-8.6, 35), (-22.2, 42), (-25.2, 58)]
shape("airbox", "foil", axial(-0.5), rounded(U, 0.6, 2), 0, L - 1, label="airbox", name="shell", crinkle=0.35)
END = [(-26.5, 60), (-23.5, 41), (-9.5, 33), (9.5, 33), (23.5, 41), (26.5, 60)]
for x0 in (-0.5, -L + 1.5):
    shape("airbox", "foil", axial(x0), rounded(END, 1, 3), 0, 1, label="airbox", name="end", crinkle=0.3)
shape("airbox", "alu", axial(-0.2), rounded([(-27.4, 59.4), (27.4, 59.4), (27.4, 61), (-27.4, 61)], 0.4, 2), 0, 1.2, label="airbox", name="rim")
shape("airbox", "alu", axial(-L + 0.8), rounded([(-27.4, 59.4), (27.4, 59.4), (27.4, 61), (-27.4, 61)], 0.4, 2), 0, 1.2, label="airbox", name="rim")
for side in (1, -1):
    shape("airbox", "alu", axial(-0.2), rounded([(side * 25.4, 59.4), (side * 27.4, 59.4), (side * 27.4, 61), (side * 25.4, 61)][:: side], 0.4, 2), 0, L - 0.4, label="airbox", name="rim")
for i in range(9):
    x = -4 - i * 7
    for side in (1, -1):
        cyl("airbox", "steel", frame_along((x, side * 26.4, 61), Z), 0, 0.3, 0.5, name="fastener")
        cyl("airbox", "steel", frame_along((x, side * 24.2, 46), (0, side, 0)), 0, 0.4, 0.55, name="fastener")
LID = rounded([(1, 61), (1, 66), (-1.5, 69), (-21, 69), (-27, 63.6), (-L + 2, 63.6), (-L, 61.6), (-L, 61)], 1.4, 4)
shape("airbox", "carbon", frame((0, 0, 0), Y, X, Z), LID, -27.2, 27.2, label="airbox", name="lid", bevel=1.1)
# A blue sensor boss on the front wall, as in the photograph.
cyl("airbox", "anod_blue", frame_along((0.6, 18, 50), X), 0, 1.4, 1.1, name="sensor")

# Exhausts: five heat-tinted steel primaries per bank, each with a port flange, into a collector that runs
# straight back low into a tailpipe with a flared mouth (the P84/5 on show; the Ferrari turns up instead).
for side in (1, -1):
    tag = "N" if side > 0 else "F"
    piece = f"exhaust{tag}"
    for i in range(5):
        x = -6.5 - i * 10.4 - (0 if side > 0 else 1.6)
        port, out = on_bank(side, 26.5, 7.6), on_bank(side, 24, 13)
        lane = i - 2
        pts = [(x, *port), (x - 1.5, *out), (x - 6, side * (29.5 + abs(lane) * 0.8), 13 + lane * 3.1), (-L + 4, side * (28 + lane * 1.3), 12.5 + lane * 2.9), (-L - 4, side * 25, 13)]
        tube(piece, "steel", pts, 2.25, label="primary", name="primary")
        F = frame_along((x, *port), (0, side * S2, -S2))
        cyl(piece, "polish", F, -0.6, 0.8, 2.6, label="primary", name="flange")
        for k in range(2):
            t = k * math.pi + math.pi / 2
            bolt(piece, at(F, 3.1 * math.cos(t), 3.1 * math.sin(t), 0.8), F[1], 0.6, 0.35)
    C0 = (-L - 4, side * 25, 13)
    lathe(piece, "steel", frame_along(C0, (-1, 0, 0)), [(0, 7.4), (3, 6.6), (7, 4.4)], label="collector", name="collector", smooth=50)
    torus(piece, "steel", frame_along(C0, (-1, 0, 0)), 0.5, 7.1, 0.35, rseg=8, name="vband")
    cyl(piece, "steel", frame_along((-L - 11, side * 25, 13), (-1, 0, 0)), 0, 14, 4.4, label="tailpipe", name="tailpipe")
    torus(piece, "polish", frame_along((-L - 13, side * 25, 13), (-1, 0, 0)), 0, 4.55, 0.35, rseg=8, label="tailpipe", name="clamp")
    ring(piece, "steel", frame_along((-L - 25, side * 25, 13), (-1, 0, 0)), [(4.4, 0), (4.8, 2), (6, 4.5), (6.6, 5.4)], segments=48, label="tailpipe", name="mouth")

# Rear: flywheel with its starter ring gear, the carbon clutch pack, and the hub.
BACK = frame_along((-L, 0, CRANK), (-1, 0, 0))
lathe("clutch", "steel", BACK, [(0, 5.6), (0.8, 5.6)], label="clutch", name="flywheel")
for k in range(48):
    t = k / 48 * math.tau
    c, s = math.cos(t), math.sin(t)
    o = at(BACK, 5.75 * c, 5.75 * s, 0.4)
    shape("clutch", "steel", frame(o, BACK[1], BACK[2] * c + BACK[3] * s, BACK[3] * c - BACK[2] * s), [(-0.2, -0.18), (0.2, -0.18), (0.2, 0.18), (-0.2, 0.18)], -0.4, 0.4, label="clutch", name="tooth")
lathe("clutch", "carbon", BACK, [(0.8, 4.4), (4.6, 4.4)], label="clutch", name="pack")
for s in (1.6, 2.6, 3.6):
    torus("clutch", "green", BACK, s, 4.45, 0.18, name="mark")
lathe("clutch", "alu", BACK, [(4.6, 1.8), (6.4, 1.6)], label="clutch", name="hub")
for k in range(6):
    t = k / 6 * math.tau
    bolt("clutch", at(BACK, 3.2 * math.cos(t), 3.2 * math.sin(t), 4.6), BACK[1], 0.6, 0.35)

# ---------- join each (piece, label, material) bucket into one node and export ----------
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
nodes = 0
for (piece, label, mat), obs in sorted(BUCKETS.items(), key=lambda kv: (kv[0][0], kv[0][1] or "", kv[0][2])):
    bm = bmesh.new()
    for ob in obs:
        tmp = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))  # modifiers applied
        bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
    name = f"{piece}.{label or 'part'}.{mat}"
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(MATS[mat])
    joined = bpy.data.objects.new(name, me)
    joined["piece"] = piece
    if label:
        joined["label"] = label
    joined["mat"] = mat
    scene.collection.objects.link(joined)
    for ob in obs:
        bpy.data.objects.remove(ob)
    nodes += 1

RAW = os.path.join(tempfile.mkdtemp(), "bmw-p84.raw.glb")
bpy.ops.export_scene.gltf(
    filepath=RAW, export_format="GLB", export_yup=False, export_extras=True,
    export_apply=True, export_normals=True, export_texcoords=True, export_tangents=False, export_materials="EXPORT",
)
subprocess.run(["npx", "--yes", "gltfpack@0.24.0", "-i", RAW, "-o", os.path.abspath(OUT), "-cc", "-kn", "-km", "-ke", "-kv", "-vtf"], check=True)
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in scene.objects if o.type == "MESH")
print(f"P84 GLB · {nodes} nodes · {tris} triangles · {os.path.getsize(RAW) / 1024:.0f} KB raw, {os.path.getsize(OUT) / 1024:.0f} KB packed -> {os.path.abspath(OUT)}")
