"""Shared helpers for the Peppa Blender scripts.

Coordinates: Blender is Z-up with the front of every model facing -Y.
The glTF exporter converts to the site's Y-up space, so Blender (x, y, z)
becomes three.js (x, z, -y).
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for c in (bpy.data.meshes, bpy.data.materials, bpy.data.objects):
        for item in list(c):
            c.remove(item)


def material(name, color, rough=0.9, sheen=0.0, sheen_rough=0.4, metal=0.0, emission=None, transmission=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*srgb(color), 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
        p.inputs['Sheen Roughness'].default_value = sheen_rough
    if emission:
        p.inputs['Emission Color'].default_value = (*srgb(emission[0]), 1)
        p.inputs['Emission Strength'].default_value = emission[1]
    if transmission:
        p.inputs['Transmission Weight'].default_value = transmission
    return m


def srgb(hexstr):
    h = hexstr.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return out


def rrect(a, b, r, m):
    """m points around a rounded rectangle (half sizes a, b; corner radius r), evenly spaced by arc length."""
    r = min(r, a, b)
    sx, sz = a - r, b - r
    segs = []  # (length, fn(t in 0..1) -> (x, z))
    segs.append((2 * sz, lambda t: (a, -sz + 2 * sz * t)))
    segs.append((math.pi * r / 2, lambda t: (sx + r * math.cos(t * math.pi / 2), sz + r * math.sin(t * math.pi / 2))))
    segs.append((2 * sx, lambda t: (sx - 2 * sx * t, b)))
    segs.append((math.pi * r / 2, lambda t: (-sx + r * math.cos(math.pi / 2 + t * math.pi / 2), sz + r * math.sin(math.pi / 2 + t * math.pi / 2))))
    segs.append((2 * sz, lambda t: (-a, sz - 2 * sz * t)))
    segs.append((math.pi * r / 2, lambda t: (-sx + r * math.cos(math.pi + t * math.pi / 2), -sz + r * math.sin(math.pi + t * math.pi / 2))))
    segs.append((2 * sx, lambda t: (-sx + 2 * sx * t, -b)))
    segs.append((math.pi * r / 2, lambda t: (sx + r * math.cos(1.5 * math.pi + t * math.pi / 2), -sz + r * math.sin(1.5 * math.pi + t * math.pi / 2))))
    total = sum(s[0] for s in segs)
    pts = []
    for i in range(m):
        s = i / m * total
        for length, fn in segs:
            if s <= length + 1e-9 and length > 0:
                pts.append(fn(s / length))
                break
            s -= length
        else:
            pts.append(segs[-1][1](1))
    return pts


def pillow(name, a, b, r, depth, m=64, d=6, rings=10):
    """Two flat panels (front at -Y, back at +Y) joined by a gusset strip.
    Returns the object and the vertex loops along the front and back seams."""
    per = rrect(a, b, r, m)
    verts, faces = [], []
    ring = []
    for j in range(d + 1):
        y = -depth / 2 + depth * j / d
        idx = []
        for x, z in per:
            idx.append(len(verts))
            verts.append((x, y, z))
        ring.append(idx)
    for j in range(d):
        for i in range(m):
            faces.append((ring[j][i], ring[j][(i + 1) % m], ring[j + 1][(i + 1) % m], ring[j + 1][i]))

    def cap(edge, y):
        rs = [edge]
        for k in range(1, rings):
            f = 1 - k / rings
            idx = []
            for x, z in per:
                idx.append(len(verts))
                verts.append((x * f, y, z * f))
            rs.append(idx)
        c = len(verts)
        verts.append((0, y, 0))
        for k in range(rings - 1):
            for i in range(m):
                faces.append((rs[k][i], rs[k][(i + 1) % m], rs[k + 1][(i + 1) % m], rs[k + 1][i]))
        for i in range(m):
            faces.append((rs[-1][i], rs[-1][(i + 1) % m], c))
        return c, rs

    front_c, front_rings = cap(ring[0], -depth / 2)
    back_c, _ = cap(ring[d], depth / 2)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    return obj, {'front': ring[0], 'back': ring[d], 'front_c': front_c, 'back_c': back_c, 'front_rings': front_rings}


def slab(name, a, b, r, thick, m=96):
    """A flat rounded-rectangle tile facing -Y, `thick` deep, centred on the origin."""
    per = rrect(a, b, r, m)
    verts = [(x, -thick / 2, z) for x, z in per] + [(x, thick / 2, z) for x, z in per]
    faces = [tuple(range(m))[::-1], tuple(range(m, 2 * m))]
    for i in range(m):
        j = (i + 1) % m
        faces.append((i, j, m + j, m + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def disc(name, radius, rings=8, m=40):
    """A flat felt circle facing -Y, built as concentric rings so its rim is a clean seam loop."""
    verts, faces, rs = [], [], []
    for k in range(rings):
        f = 1 - k / rings
        idx = []
        for i in range(m):
            a = i / m * math.tau
            idx.append(len(verts))
            verts.append((math.cos(a) * radius * f, 0, math.sin(a) * radius * f))
        rs.append(idx)
    c = len(verts)
    verts.append((0, 0, 0))
    for k in range(rings - 1):
        for i in range(m):
            faces.append((rs[k][i], rs[k + 1][i], rs[k + 1][(i + 1) % m], rs[k][(i + 1) % m]))
    for i in range(m):
        faces.append((rs[-1][i], c, rs[-1][(i + 1) % m]))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    return obj, {'front': rs[0]}


def wrap(obj, target, offset=0.01, thickness=0.02):
    """Lay a flat patch onto a stuffed surface, then give it felt thickness."""
    sw = obj.modifiers.new('Wrap', 'SHRINKWRAP')
    sw.target = target
    sw.wrap_method = 'NEAREST_SURFACEPOINT'
    sw.wrap_mode = 'OUTSIDE_SURFACE'
    sw.offset = offset
    so = obj.modifiers.new('Felt', 'SOLIDIFY')
    so.thickness = thickness
    so.offset = -1
    apply_mods(obj)


def inflate(obj, pressure=4.0, frames=30, stiffness=40.0, bending=0.6, quality=8, pin=None):
    """Stuff a sewn shell: cloth with internal air pressure and no gravity.
    `pin` lists vertex indices held in place, e.g. fabric glued to a rigid screen."""
    scene = bpy.context.scene
    mod = obj.modifiers.new('Stuffing', 'CLOTH')
    s = mod.settings
    if pin:
        vg = obj.vertex_groups.new(name='pin')
        vg.add(list(pin), 1.0, 'REPLACE')
        s.vertex_group_mass = 'pin'
        s.pin_stiffness = 1.0
    s.quality = quality
    s.mass = 0.3
    s.air_damping = 2.0
    s.tension_stiffness = stiffness
    s.compression_stiffness = stiffness
    s.shear_stiffness = stiffness * 0.5
    s.bending_stiffness = bending
    s.use_pressure = True
    s.uniform_pressure_force = pressure
    s.effector_weights.gravity = 0.0
    mod.collision_settings.use_collision = False
    mod.collision_settings.use_self_collision = False
    mod.point_cache.frame_start = 1
    mod.point_cache.frame_end = frames
    scene.frame_start = 1
    scene.frame_end = frames
    for f in range(1, frames + 1):
        scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    me.name = obj.name
    bpy.data.meshes.remove(old)
    scene.frame_set(1)


def smooth(obj, subdiv=0):
    if subdiv:
        mod = obj.modifiers.new('Subdiv', 'SUBSURF')
        mod.levels = subdiv
        mod.render_levels = subdiv
        apply_mods(obj)
    for p in obj.data.polygons:
        p.use_smooth = True


def apply_mods(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    me.name = obj.name
    bpy.data.meshes.remove(old)


def loop_points(obj, loop):
    """World positions and outward normals along a closed vertex loop."""
    me = obj.data
    mw = obj.matrix_world
    nm = mw.to_3x3().inverted().transposed()
    pts = [mw @ me.vertices[i].co for i in loop]
    nrm = [(nm @ me.vertices[i].normal).normalized() for i in loop]
    return pts, nrm


def stitch_mesh(name, loops, length=0.05, gap=0.04, radius=0.011, push=0.006, mat=None):
    """Running stitches along closed loops of (points, normals)."""
    bm = bmesh.new()
    for pts, nrm in loops:
        n = len(pts)
        seg = [(pts[(i + 1) % n] - pts[i]).length for i in range(n)]
        total = sum(seg)
        step = length + gap
        count = max(4, int(total / step))
        step = total / count
        for k in range(count):
            s = k * step
            i = 0
            while i < n - 1 and s > seg[i]:
                s -= seg[i]
                i += 1
            t = s / seg[i] if seg[i] else 0
            p = pts[i].lerp(pts[(i + 1) % n], t)
            nn = nrm[i].lerp(nrm[(i + 1) % n], t).normalized()
            tan = (pts[(i + 1) % n] - pts[i]).normalized()
            tan = (tan - nn * tan.dot(nn)).normalized()
            side = nn.cross(tan).normalized()
            basis = Matrix((tan * (length / 2), side * radius, nn * radius * 0.8)).transposed().to_4x4()
            basis.translation = p + nn * push
            bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=5, radius=1.0, matrix=basis)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    for p in me.polygons:
        p.use_smooth = True
    if mat:
        me.materials.append(mat)
    return obj


def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def world_uv(obj, size=1.0):
    """Box-projected UVs in world units so the fabric texture has the same scale on every part."""
    bpy.context.view_layer.objects.active = obj
    for o in bpy.context.scene.objects:
        o.select_set(o == obj)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=size, scale_to_bounds=False, correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')


def bake_transform(obj):
    for o in bpy.context.scene.objects:
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def bounds(obj):
    pts = [obj.matrix_world @ v.co for v in obj.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi


def preview(path, views, size=900, bg='#F7F0E1'):
    """Render quick Eevee previews from a list of (name, location, target)."""
    scene = bpy.context.scene
    for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            scene.render.engine = eng
            break
        except TypeError:
            continue
    scene.render.resolution_x = size
    scene.render.resolution_y = size
    scene.render.film_transparent = False
    world = bpy.data.worlds.new('World')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb(bg), 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55
    scene.world = world
    scene.view_settings.view_transform = 'Standard'

    def light(name, loc, energy, color, size_):
        ld = bpy.data.lights.new(name, 'AREA')
        ld.energy = energy
        ld.color = srgb(color)
        ld.size = size_
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        d = Vector((0, 0, 0)) - Vector(loc)
        lo.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        scene.collection.objects.link(lo)
        return lo

    lights = [
        light('Key', (-3, -4, 4), 380, '#FFF1DC', 4),
        light('Rim', (3, 4, 3), 420, '#DCE8FF', 3),
        light('Fill', (4, -3, 0.5), 110, '#FFE9C7', 4),
    ]
    floor_me = bpy.data.meshes.new('PreviewFloor')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=20)
    bm.to_mesh(floor_me)
    bm.free()
    floor = bpy.data.objects.new('PreviewFloor', floor_me)
    floor.location.z = min(bounds(o)[0].z for o in scene.objects if o.type == 'MESH')
    floor_me.materials.append(material('preview_floor', bg, rough=1))
    scene.collection.objects.link(floor)

    cam_data = bpy.data.cameras.new('Cam')
    cam_data.lens = 70
    cam = bpy.data.objects.new('Cam', cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    for name, loc, target in views:
        cam.location = loc
        cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = f'{path}-{name}.png'
        bpy.ops.render.render(write_still=True)
    for o in lights + [floor, cam]:
        bpy.data.objects.remove(o)


def export_glb(path, objects):
    for o in bpy.context.scene.objects:
        o.select_set(o in objects)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_extras=True,
    )
