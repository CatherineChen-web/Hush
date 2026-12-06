"""The Peppa prototype as it exists today: an ESP-Mosaico screen tile with the
camera module clipped onto its left side. Every part is its own object so the
site can pull them apart for the "what's inside" section.

Run:  blender -b -P blender/prototype.py -- <out-dir> [--preview <png-prefix>]

Each Part_* object carries an `explode` extra: the offset (three.js space,
x right, y up, z toward the viewer) it travels to when the device comes apart.
The inner layout is illustrative; the part list comes from the board's spec.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import bpy  # noqa: E402
from mathutils import Euler  # noqa: E402

import common as K  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = args[0] if args else os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
PREVIEW = args[args.index('--preview') + 1] if '--preview' in args else None
EXPLODED = '--exploded' in args

K.reset()
M = {
    'shell': K.material('proto_shell', '#17191C', rough=0.55),
    'shell_edge': K.material('proto_shell_edge', '#2A2E33', rough=0.45),
    'glass': K.material('proto_glass', '#0B0D10', rough=0.05),
    'screen': K.material('screen', '#FFFFFF', rough=0.3, emission=('#FFFFFF', 0.6)),
    'orange': K.material('proto_orange', '#E8452A', rough=0.4),
    'pcb': K.material('proto_pcb', '#1E4636', rough=0.5),
    'chip': K.material('proto_chip', '#1A1A1A', rough=0.35),
    'metal': K.material('proto_metal', '#B8BEC6', rough=0.3, metal=1.0),
    'gold': K.material('proto_gold', '#C9A24A', rough=0.3, metal=1.0),
    'battery': K.material('proto_battery', '#C7CCD2', rough=0.25, metal=0.6),
    'speaker': K.material('proto_speaker', '#2B2F35', rough=0.6),
    'lens': K.material('lens_glass', '#1B2430', rough=0.08),
}

objs = []


def box(name, sx, sy, sz, loc, mat, bevel=0.03, seg=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = seg
        b.limit_method = 'NONE'
        K.apply_mods(o)
    K.smooth(o)
    for p in o.data.polygons:
        p.use_smooth = bevel > 0
    o.location = loc
    K.assign(o, mat)
    objs.append(o)
    return o


def cyl(name, r, depth, loc, mat, rot=(math.pi / 2, 0, 0), seg=48, bevel=0.0, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 if r2 is not None else r, depth=depth)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = 3
        K.apply_mods(o)
    K.smooth(o)
    o.location = loc
    o.rotation_euler = Euler(rot)
    K.assign(o, mat)
    objs.append(o)
    return o


def torus(name, R, r, loc, mat):
    bm = bmesh.new()
    me = bpy.data.meshes.new(name)
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=loc, rotation=(math.pi / 2, 0, 0))
    o = bpy.context.active_object
    o.name = name
    bm.free()
    bpy.data.meshes.remove(me)
    K.smooth(o)
    K.assign(o, mat)
    objs.append(o)
    return o


def group(name, children, explode, label):
    """Parent children to an empty that the site animates as one part."""
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e['explode'] = list(explode)
    e['label'] = label
    for c in children:
        mw = c.matrix_world.copy()
        c.parent = e
        c.matrix_world = mw
    objs.append(e)
    return e


# Proportions from the demo footage: a square screen tile, a narrower camera tile on its left.
T = 0.16        # tile thickness
H = 1.3         # tile height
SW = 1.3        # screen tile width
CW = 0.52       # camera tile width
GAP = 0.02
W = CW + GAP + SW               # whole device, centred on the origin
cam_cx = -W / 2 + CW / 2
screen_cx = -W / 2 + CW + GAP + SW / 2
bpy.context.view_layer.update()

# ---------------------------------------------------------------- screen tile
front = box('FrontFrame', SW, 0.05, H, (screen_cx, -T / 2 + 0.025, 0), M['shell'], bevel=0.05)
glass = K.slab('Glass', 0.56, 0.56, 0.12, 0.012)
glass.location = (screen_cx, -T / 2 - 0.004, 0.0)
K.assign(glass, M['glass'])
objs.append(glass)
# the display: the site paints the live UI onto this mesh
pts = K.rrect(0.5, 0.5, 0.1, 64)
me = bpy.data.meshes.new('Screen')
y = -T / 2 - 0.0115
me.from_pydata([(screen_cx + x, y, z) for x, z in pts] + [(screen_cx, y, 0)], [], [(i, (i + 1) % 64, 64) for i in range(64)])
uv = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co
        uv.data[li].uv = ((v.x - screen_cx) / 1.0 + 0.5, v.z / 1.0 + 0.5)
screen = bpy.data.objects.new('Screen', me)
bpy.context.scene.collection.objects.link(screen)
K.assign(screen, M['screen'])
objs.append(screen)

board = box('Board', SW - 0.12, 0.03, H - 0.12, (screen_cx, 0.0, 0), M['pcb'], bevel=0.01, seg=1)
chip = box('Chip', 0.26, 0.03, 0.26, (screen_cx - 0.2, 0.03, 0.18), M['chip'], bevel=0.008, seg=1)
chip_pads = box('ChipPads', 0.3, 0.012, 0.3, (screen_cx - 0.2, 0.016, 0.18), M['gold'], bevel=0.0)
mem1 = box('Psram', 0.16, 0.025, 0.12, (screen_cx + 0.15, 0.028, 0.28), M['chip'], bevel=0.006, seg=1)
mem2 = box('Flash', 0.2, 0.025, 0.12, (screen_cx + 0.15, 0.028, 0.08), M['chip'], bevel=0.006, seg=1)
audio = box('AudioChip', 0.1, 0.02, 0.1, (screen_cx - 0.25, 0.026, -0.2), M['chip'], bevel=0.005, seg=1)
mic = cyl('Mic', 0.035, 0.03, (screen_cx - 0.45, 0.03, -0.45), M['metal'])
antenna = box('Antenna', 0.36, 0.008, 0.05, (screen_cx + 0.22, 0.02, -0.48), M['gold'], bevel=0.0)
speaker = cyl('Speaker', 0.2, 0.08, (screen_cx + 0.22, 0.0, -0.18), M['speaker'], bevel=0.01)
speaker_cone = cyl('SpeakerCone', 0.14, 0.01, (screen_cx + 0.22, 0.045, -0.18), M['metal'])
battery = box('Battery', 0.7, 0.05, 0.36, (screen_cx, 0.0, 0.25), M['battery'], bevel=0.03)
back = box('BackShell', SW, T - 0.05, H, (screen_cx, 0.025, 0), M['shell'], bevel=0.05)
screws = []
for dx in (-1, 1):
    for dz in (-1, 1):
        screws.append(cyl(f'Screw{dx}{dz}', 0.03, 0.01, (screen_cx + dx * 0.54, T / 2 + 0.002, dz * 0.54), M['metal'], seg=16))
hinge = cyl('Hinge', 0.05, H - 0.16, (screen_cx - SW / 2 - GAP / 2, 0.0, 0), M['shell_edge'], rot=(0, 0, 0), seg=24)

# ---------------------------------------------------------------- camera tile (left)
cam_shell = box('CamShell', CW, T, H, (cam_cx, 0, 0), M['shell'], bevel=0.05)
shutter_ring = torus('ShutterRing', 0.15, 0.045, (cam_cx, -T / 2 - 0.02, 0.12), M['orange'])
shutter_cap = cyl('ShutterCap', 0.11, 0.05, (cam_cx, -T / 2 - 0.02, 0.12), M['shell_edge'], bevel=0.015)
shutter_dot = cyl('ShutterDot', 0.035, 0.012, (cam_cx, -T / 2 - 0.048, 0.12), M['chip'])
label = box('Label', 0.34, 0.006, 0.12, (cam_cx, -T / 2 - 0.003, -0.18), M['shell_edge'], bevel=0.01, seg=2)
cam_board = box('CamBoard', 0.36, 0.02, 0.36, (cam_cx, T / 2 - 0.035, 0.2), M['pcb'], bevel=0.005, seg=1)
cam_mod = box('CamModule', 0.2, 0.06, 0.2, (cam_cx, T / 2 + 0.01, 0.2), M['metal'], bevel=0.01, seg=2)
cam_lens = cyl('CamLens', 0.055, 0.05, (cam_cx, T / 2 + 0.05, 0.2), M['lens'], bevel=0.01)

# ---------------------------------------------------------------- parts the site pulls apart
# explode offsets are in three.js space (x right, y up, z toward viewer)
group('Part_Screen', [glass, screen], (0.0, 0.0, 0.9), 'screen')
group('Part_Frame', [front], (0.0, 0.0, 0.55), 'frame')
group('Part_Board', [board, chip_pads, antenna], (0.0, 0.0, 0.0), 'board')
group('Part_Chip', [chip], (0.0, 0.35, 0.25), 'chip')
group('Part_Memory', [mem1, mem2], (0.25, 0.3, 0.18), 'memory')
group('Part_Audio', [audio, mic, speaker, speaker_cone], (0.15, -0.6, -0.3), 'audio')
group('Part_Battery', [battery], (0.1, 0.3, -0.6), 'battery')
group('Part_Back', [back] + screws, (0.0, 0.0, -0.95), 'back')
group('Part_CamTile', [cam_shell, label, hinge], (-0.55, 0.0, 0.0), 'camtile')
group('Part_Shutter', [shutter_ring, shutter_cap, shutter_dot], (-0.7, 0.2, 0.6), 'shutter')
group('Part_Camera', [cam_board, cam_mod, cam_lens], (-0.75, 0.7, -0.3), 'camera')

for o in objs:
    if o.type == 'MESH' and o.parent is None:
        print('UNGROUPED', o.name)

os.makedirs(OUT, exist_ok=True)
K.export_glb(os.path.join(OUT, 'peppa-prototype.glb'), objs)
print('EXPORTED', os.path.join(OUT, 'peppa-prototype.glb'))

if PREVIEW:
    if EXPLODED:
        for o in objs:
            if o.type == 'EMPTY' and 'explode' in o:
                x, y, z = o['explode']
                o.location = (x, -z, y)
    bpy.context.view_layer.update()
    K.preview(PREVIEW, [
        ('front', (0.6, -6.0, 0.6), (0, 0, 0)),
        ('three-q', (3.6, -4.8, 2.2), (0, 0, 0)),
        ('back', (-3.2, 5.0, 1.4), (0, 0, 0)),
    ], bg='#F7F0E1')
