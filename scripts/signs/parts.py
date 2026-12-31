# The parts of a transformer among the ready signs (src/core/signs.tsx, PARTS), modelled and lit in Blender by code:
# painted steel, copper and porcelain, seen from the corner the drawn signs are seen from. The paint is Hadi's green.
#   python3 -m venv v && v/bin/pip install bpy pillow
#   v/bin/python scripts/signs/parts.py src/styles/signs            every part, or: ... src/styles/signs tank,fins
# A new part: a function here, its name in MODELS and in PARTS, and its line in src/styles/depth.css.
import math, os, sys, tempfile
import bpy, bmesh
from mathutils import Vector
from PIL import Image

D = bpy.data
UP = math.pi / 2
F = (UP, 0, 0)  # an axis towards the reader
S = (0, UP, 0)  # an axis to the side
SIZE = 248  # 124 px on a screen of two points a pixel, the largest place a sign has


def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (1,)

def mat(name, hexc, metal=0, rough=.35, coat=0, trans=0, emit=0, ior=1.45):
    m = D.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; i = b.inputs
    i['Base Color'].default_value = lin(hexc); i['Metallic'].default_value = metal; i['Roughness'].default_value = rough
    i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .06; i['Transmission Weight'].default_value = trans; i['IOR'].default_value = ior
    if emit: i['Emission Color'].default_value = lin(hexc); i['Emission Strength'].default_value = emit
    return m

def obj(me, m, loc=(0,0,0), rot=(0,0,0), bevel=0, seg=4, smooth=True):
    o = D.objects.new('o', me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = True
    o.parent = ROOT; return o

def box(d, loc, m, bevel=.05, rot=(0,0,0)):
    me = D.meshes.new('m'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=d, verts=bm.verts); bm.to_mesh(me); bm.free()
    return obj(me, m, loc, rot, min(bevel, min(d)*.49))

def lathe(prof, loc, m, rot=(0,0,0), n=64):
    """prof: (radius, height) from the foot up"""
    me = D.meshes.new('m'); V = []; F = []
    for r, z in prof:
        V += [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for k in range(n)]
    for a in range(len(prof)-1):
        for k in range(n): F.append((a*n+k, a*n+(k+1)%n, (a+1)*n+(k+1)%n, (a+1)*n+k))
    me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = obj(me, m, loc, rot); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7; return o

def cyl(r, h, loc, m, rot=(0,0,0), b=.04, n=64):
    b = min(b, r*.45, h*.45); arc = [(r-b+b*math.sin(t*math.pi/10), b-b*math.cos(t*math.pi/10)) for t in range(6)]
    p = [(0, 0)] + arc + [(x, h-z) for x, z in reversed(arc)] + [(0, h)]
    return lathe([(x, z-h/2) for x, z in p], loc, m, rot, n)

def ring(R, r, loc, m, rot=(0,0,0)):
    return lathe([(R+r*math.cos(t*math.pi/12), r*math.sin(t*math.pi/12)) for t in range(25)], loc, m, rot, 80)

def materials():
    return dict(main=mat('main', '#12a95e', .15, .3, 1), deep=mat('deep', '#0c5c39', .2, .35, .8), warm=mat('warm', '#f5a56c', 1, .3),
                steel=mat('steel', '#d5dbdd', 1, .24), china=mat('china', '#fbf5ea', 0, .12, 1), ink=mat('ink', '#1c2322', .2, .3, .6),
                rubber=mat('rubber', '#5a6563', .1, .45, .4))  # lighter than ink, to be seen on a dark page


def bushing(M, x, y, z, s=1.0):
    p = [(0, 0), (.3, 0)]
    for k in range(3): p += [(.18, .1+k*.24), (.33, .17+k*.24), (.33, .22+k*.24), (.18, .29+k*.24)]
    lathe([(r*s, h*s) for r, h in p+[(.15, .85), (0, .85)]], (x, y, z), M['china']); cyl(.12*s, .4*s, (x, y, z+1.0*s), M['warm'], b=.04)

def core(M):
    for z in (-.95, .95): box((2.5, .62, .42), (0, 0, z), M['steel'], .06)
    for x in (-.84, 0, .84):
        cyl(.385, 1.42, (x, 0, 0), M['warm'], b=.08)
        for z in (-.36, 0, .36): ring(.385, .035, (x, 0, z), M['ink'])

def cover(M):
    box((2.6, 1.5, .24), (0, 0, -.6), M['main'], .08)
    for x in (-.85, 0, .85): bushing(M, x, 0, -.48, 1.12)

def tank(M):
    w, d, h, t = 2.2, 1.5, 1.5, .1
    box((w, d, .1), (0, 0, -h/2), M['deep'], .03)
    for y in (-1, 1): box((w, t, h), (0, y*(d-t)/2, 0), M['main'], .04)
    for x in (-1, 1): box((t, d, h), (x*(w-t)/2, 0, 0), M['main'], .04)
    for y in (-1, 1): box((w+.4, .24, .16), (0, y*(d/2+.06), h/2), M['steel'], .04)
    for x in (-1, 1): box((.24, d-.12, .16), (x*(w/2+.08), 0, h/2), M['steel'], .04)
    cyl(.17, .24, (-.65, -.82, -.42), M['warm'], F)

def cable(M):
    box((2.0, .16, 2.2), (0, .5, .2), M['steel'], .05); box((1.5, .95, 1.75), (0, -.02, .2), M['main'], .1); box((1.12, .1, 1.2), (0, -.5, .26), M['deep'], .06)
    for x in (-.42, .42): cyl(.24, .24, (x, -.05, -.76), M['steel']); cyl(.155, .6, (x, -.05, -1.1), M['rubber'])

def mono(M):
    box((.95, .85, 2.5), (0, 0, 0), M['main'], .08); box((1.12, 1.02, .2), (0, 0, 1.3), M['steel'], .05); box((1.12, 1.02, .2), (0, 0, -1.3), M['steel'], .05); box((.6, .1, .75), (0, -.44, .5), M['deep'], .05)

def arrester(M):
    box((2.6, .7, .2), (0, -.1, -.95), M['main'], .05); box((2.6, .18, .95), (0, .32, -.55), M['main'], .05)
    for x in (-.85, 0, .85):
        p = [(0, 0), (.24, 0)]
        for k in range(4): p += [(.2, .1+k*.32), (.37, .17+k*.32), (.37, .23+k*.32), (.2, .32+k*.32)]
        lathe(p+[(.16, 1.45), (0, 1.45)], (x, -.12, -.85), M['china']); cyl(.13, .34, (x, -.12, .72), M['warm'])

def fins(M):
    for k in range(6): box((.15, 1.35, 1.9), (-1.0+k*.4, 0, 0), M['main'], .07)
    for z in (-.66, .66): cyl(.17, 2.5, (0, -.3, z), M['steel'], S)


MODELS = {'core-frame': core, 'top-cover': cover, 'tank': tank, 'cable-box': cable, 'mono-box': mono, 'arrester': arrester, 'fins': fins}


def render(name, path):
    global ROOT
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    ROOT = D.objects.new('root', None); s.collection.objects.link(ROOT)
    MODELS[name](materials()); ROOT.rotation_euler = (0, 0, math.radians(-32))
    s.render.engine = 'CYCLES'; c = s.cycles; c.samples = 64; c.use_denoising = True; c.max_bounces = 10; c.transmission_bounces = 8; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = SIZE*2
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = D.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    tc, sep, ramp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs[0])
    e = ramp.color_ramp.elements; e[0].position = .0; e[0].color = (.30, .33, .35, 1); e[1].position = .75; e[1].color = (.75, .8, .85, 1); bg.inputs[1].default_value = .75
    def lamp(loc, size, power, col=(1, 1, 1)):
        l = D.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = col; o = D.objects.new('l', l); s.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    lamp((-4.5, -4, 5.5), 2.6, 620, (1, .97, .92)); lamp((4.5, 2.5, 4), 1.6, 480, (.8, .92, 1)); lamp((2.5, -6, .5), 5, 190)
    cam = D.cameras.new('c'); cam.lens = 110; co = D.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
    co.location = (0, -11.5, 5.0); co.rotation_euler = (Vector((0, 0, 0))-co.location).to_track_quat('-Z', 'Y').to_euler()
    # the sign fills its square: the frame is moved and sized to the model
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); inv = co.matrix_world.inverted(); X = []; Y = []
    for o in list(s.objects):
        if o.type == 'MESH':
            ev = o.evaluated_get(dg); me = ev.to_mesh()
            for v in me.vertices: q = inv @ (o.matrix_world @ v.co); X.append(q.x/-q.z); Y.append(q.y/-q.z)
            ev.to_mesh_clear()
    span = max(max(X)-min(X), max(Y)-min(Y))*1.05; cam.sensor_width = 36; cam.lens = 36/span
    cam.shift_x = (max(X)+min(X))/2/span; cam.shift_y = (max(Y)+min(Y))/2/span
    s.render.filepath = path; bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    out, names = sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else list(MODELS)
    with tempfile.TemporaryDirectory() as t:
        for name in names:
            render(name, f'{t}/{name}.png')
            Image.open(f'{t}/{name}.png').resize((SIZE, SIZE), Image.LANCZOS).save(f'{out}/{name}.webp', quality=84, method=6, alpha_quality=80)
            print(name, os.path.getsize(f'{out}/{name}.webp'))
