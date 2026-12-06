"""Peppa as a plush toy: the ESP-Mosaico's screen sewn into a stuffed yellow suit.

Run:  blender -b -P blender/plush.py -- <out-dir> [--preview <png-prefix>]
Writes <out-dir>/peppa-plush.glb. Every part is a sewn shell inflated with a
cloth simulation, so panels puff out and seams pull in like a real stuffed toy.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from mathutils import Euler, Matrix, Vector  # noqa: E402

import common as K  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = args[0] if args else os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
PREVIEW = args[args.index('--preview') + 1] if '--preview' in args else None

K.reset()

# Material names are the contract with the site: Stage.tsx swaps each one for its own plush shader.
M = {
    'yellow': K.material('plush_yellow', '#FFD22B', sheen=1, sheen_rough=0.35),
    'yellow_deep': K.material('plush_yellow_deep', '#F2B705', sheen=1, sheen_rough=0.35),
    'pink': K.material('plush_pink', '#F6A8A0', sheen=1),
    'orange': K.material('plush_orange', '#FF7A2F', sheen=1),
    'blue': K.material('plush_blue', '#2673E8', sheen=1),
    'green': K.material('plush_green', '#2D8A4E', sheen=1),
    'felt': K.material('felt_cream', '#FFFDF7', sheen=1, sheen_rough=0.6),
    'thread': K.material('thread_gold', '#B88A00', rough=0.7),
    'thread_cream': K.material('thread_cream', '#B9A98A', rough=0.7),
    'ink': K.material('felt_ink', '#23301F', sheen=0.6),
    'glass': K.material('lens_glass', '#1B2430', rough=0.08),
    'screen': K.material('screen', '#23301F', rough=0.3, emission=('#23301F', 0.4)),
}

parts = []
seams = []  # (object, [loops], thread material)


def place(obj, loc=(0, 0, 0), rot=(0, 0, 0)):
    obj.location = loc
    obj.rotation_euler = Euler(rot)
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- body
body, bl = K.pillow('Body', a=0.9, b=0.9, r=0.46, depth=0.78, m=112, d=10, rings=18)
# The rigid screen holds the middle of the front panel flat; everything around it puffs up.
window = [v for ring in bl['front_rings'][6:] for v in ring] + [bl['front_c']]
for i in window:
    body.data.vertices[i].co.y -= 0.02
K.inflate(body, pressure=4.5, frames=50, stiffness=45, bending=0.8, pin=window)
K.smooth(body, subdiv=1)
K.assign(body, M['yellow'])
parts.append(body)
seams.append((body, ['front', 'back'], bl, M['thread']))
lo, hi = K.bounds(body)
print('BODY bounds', tuple(lo), tuple(hi))
window_y = -0.39 - 0.02
screen_y = window_y - 0.012
plate_z = 0.0

# ---------------------------------------------------------------- screen
# The site draws Peppa's face onto this mesh at runtime.
from common import rrect  # noqa: E402

pts = rrect(0.56, 0.56, 0.12, 64)
me = bpy.data.meshes.new('Screen')
verts = [(x, screen_y, z + plate_z) for x, z in pts] + [(0, screen_y, plate_z)]
faces = [(i, (i + 1) % 64, 64) for i in range(64)]
me.from_pydata(verts, [], faces)
uv = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co
        uv.data[li].uv = (v.x / 1.12 + 0.5, (v.z - plate_z) / 1.12 + 0.5)
screen = bpy.data.objects.new('Screen', me)
bpy.context.scene.collection.objects.link(screen)
K.assign(screen, M['screen'])
parts.append(screen)

# Piping around the screen edge hides the join between glass and felt.
curve = bpy.data.curves.new('PipingCurve', 'CURVE')
curve.dimensions = '3D'
spl = curve.splines.new('POLY')
ring = rrect(0.575, 0.575, 0.135, 96)
spl.points.add(len(ring) - 1)
for i, (x, z) in enumerate(ring):
    spl.points[i].co = (x, screen_y + 0.006, z + plate_z, 1)
spl.use_cyclic_u = True
curve.bevel_depth = 0.028
curve.bevel_resolution = 4
pip_obj = bpy.data.objects.new('Piping', curve)
bpy.context.scene.collection.objects.link(pip_obj)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
pme = bpy.data.meshes.new_from_object(pip_obj.evaluated_get(dg))
bpy.data.objects.remove(pip_obj)
piping = bpy.data.objects.new('Piping', pme)
bpy.context.scene.collection.objects.link(piping)
K.smooth(piping)
K.assign(piping, M['felt'])
parts.append(piping)

# ---------------------------------------------------------------- ears
for s, side in ((-1, 'L'), (1, 'R')):
    ear, el = K.pillow(f'Ear{side}', a=0.3, b=0.3, r=0.3, depth=0.1, m=56, d=2, rings=10)
    K.inflate(ear, pressure=6, frames=45, stiffness=24)
    K.smooth(ear, subdiv=1)
    K.assign(ear, M['yellow'])
    place(ear, (s * 0.64, 0.02, 0.86), (0, s * 0.38, 0))
    K.bake_transform(ear)
    parts.append(ear)
    seams.append((ear, ['front'], el, M['thread']))
    elo, _ = K.bounds(ear)

    # pink felt patch, wrapped onto the ear's stuffed front
    inner, il = K.disc(f'EarInner{side}', 0.17, rings=8, m=40)
    place(inner, (s * 0.64, elo.y - 0.05, 0.84), (0, s * 0.38, 0))
    K.bake_transform(inner)
    K.wrap(inner, ear, offset=0.012, thickness=0.018)
    K.smooth(inner)
    K.assign(inner, M['pink'])
    parts.append(inner)
    seams.append((inner, ['front'], il, M['thread']))

# ---------------------------------------------------------------- shutter (orange, on top)
btn, btl = K.pillow('Shutter', a=0.22, b=0.22, r=0.22, depth=0.05, m=48, d=1, rings=10)
K.inflate(btn, pressure=6, frames=45, stiffness=24)
K.smooth(btn, subdiv=1)
K.assign(btn, M['orange'])
place(btn, (0, -0.06, hi.z - 0.02), (math.pi / 2, 0, 0))
K.bake_transform(btn)
parts.append(btn)
seams.append((btn, ['back'], btl, M['thread']))

# ---------------------------------------------------------------- side buttons: Back (left, blue), power (right, green)
for s, name, mat in ((-1, 'BackButton', M['blue']), (1, 'PowerButton', M['green'])):
    b, bbl = K.pillow(name, a=0.12, b=0.12, r=0.12, depth=0.03, m=36, d=1, rings=7)
    K.inflate(b, pressure=6, frames=45, stiffness=24)
    K.smooth(b, subdiv=1)
    K.assign(b, mat)
    place(b, (s * (hi.x - 0.03), -0.12, 0.25), (0, 0, s * math.pi / 2))
    K.bake_transform(b)
    parts.append(b)

# ---------------------------------------------------------------- arms
for s, side in ((-1, 'L'), (1, 'R')):
    # two flat panels sewn round the edge, like a real plush arm
    arm, al = K.pillow(f'Arm{side}', a=0.15, b=0.27, r=0.15, depth=0.1, m=48, d=2, rings=8)
    K.inflate(arm, pressure=6, frames=45, stiffness=22)
    K.smooth(arm, subdiv=1)
    K.assign(arm, M['yellow'])
    place(arm, (s * (hi.x - 0.08), -0.24, -0.3), (0, -s * 0.62, 0))
    K.bake_transform(arm)
    parts.append(arm)
    seams.append((arm, ['front'], al, M['thread']))

# ---------------------------------------------------------------- feet
for s, side in ((-1, 'L'), (1, 'R')):
    foot, fl = K.pillow(f'Foot{side}', a=0.27, b=0.3, r=0.26, depth=0.16, m=56, d=3, rings=9)
    K.inflate(foot, pressure=6, frames=45, stiffness=24)
    K.smooth(foot, subdiv=1)
    K.assign(foot, M['yellow_deep'])
    place(foot, (s * 0.44, -0.18, lo.z + 0.02), (math.pi / 2, 0, 0))
    K.bake_transform(foot)
    parts.append(foot)
    seams.append((foot, ['back'], fl, M['thread']))

# ---------------------------------------------------------------- camera lens on the back
import bmesh  # noqa: E402

bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=0.25, radius2=0.22, depth=0.12)
lme = bpy.data.meshes.new('LensRing')
bm.to_mesh(lme)
bm.free()
lens_ring = bpy.data.objects.new('LensRing', lme)
bpy.context.scene.collection.objects.link(lens_ring)
bev = lens_ring.modifiers.new('Bevel', 'BEVEL')
bev.width = 0.035
bev.segments = 4
K.apply_mods(lens_ring)
K.smooth(lens_ring)
K.assign(lens_ring, M['felt'])
place(lens_ring, (0, hi.y + 0.02, 0.42), (math.pi / 2, 0, 0))
K.bake_transform(lens_ring)
parts.append(lens_ring)

bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=0.15)
gme = bpy.data.meshes.new('Lens')
bm.to_mesh(gme)
bm.free()
lens = bpy.data.objects.new('Lens', gme)
bpy.context.scene.collection.objects.link(lens)
K.smooth(lens)
K.assign(lens, M['glass'])
place(lens, (0, hi.y + 0.06, 0.42))
lens.scale = (1, 0.45, 1)
K.bake_transform(lens)
parts.append(lens)

# ---------------------------------------------------------------- stitches
loops_by_mat = {}
for obj, keys, loops, mat in seams:
    for key in keys:
        loops_by_mat.setdefault(mat.name, (mat, []))[1].append(K.loop_points(obj, loops[key]))
for name, (mat, loops) in loops_by_mat.items():
    st = K.stitch_mesh('Stitches_' + name.split('_')[-1], loops, mat=mat)
    parts.append(st)

for p in parts:
    if p.type == 'MESH' and not p.name.startswith(('Screen', 'Stitches', 'Lens')):
        K.world_uv(p, 1.0)

# Where the site should hang things: centre of the screen.
anchor = bpy.data.objects.new('ScreenAnchor', None)
anchor.location = (0, screen_y, plate_z)
bpy.context.scene.collection.objects.link(anchor)
parts.append(anchor)

os.makedirs(OUT, exist_ok=True)
K.export_glb(os.path.join(OUT, 'peppa-plush.glb'), parts)
print('EXPORTED', os.path.join(OUT, 'peppa-plush.glb'))

if PREVIEW:
    K.preview(PREVIEW, [
        ('front', (1.6, -6.2, 1.2), (0, 0, 0.05)),
        ('three-q', (4.2, -4.6, 2.0), (0, 0, 0.05)),
        ('back', (-3.4, 5.0, 1.6), (0, 0, 0.1)),
    ])
