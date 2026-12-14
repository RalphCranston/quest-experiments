import math
import os
import random
import bpy
import bmesh
from mathutils import Euler, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
EXP_DIR = os.path.dirname(SCRIPT_DIR)
OUT_DIR = os.path.join(EXP_DIR, "public", "assets", "models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def t2b(tx, ty, tz):
    return Vector((tx, -tz, ty))


def make_vertex_material(metallic=0.15, roughness=0.48, emissive_strength=0.0):
    mat = bpy.data.materials.new(name="PropVertexMat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    if emissive_strength > 0 and "Emission Color" in bsdf.inputs:
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    return mat


def srgb(r, g, b, a=1.0):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)


def stamp_color(mesh, rgba):
    attr = mesh.color_attributes.get("Color")
    if attr is None:
        attr = mesh.color_attributes.new(name="Color", type="BYTE_COLOR", domain="CORNER")
    lin_rgba = srgb(*rgba)
    for i in range(len(mesh.loops)):
        attr.data[i].color = lin_rgba


def add_box(name, size_t, loc_t=(0, 0, 0), rot_b=(0, 0, 0), col=(0.9, 0.9, 0.9, 1.0), bevel=0.001, taper_top=1.0):
    sx, sy, sz = size_t
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sz
        v.co.z *= sy
        if taper_top != 1.0 and v.co.z > 0:
            v.co.x *= taper_top
            v.co.y *= taper_top
    if bevel > 0.0002:
        b = min(bevel, sx * 0.24, sz * 0.24, sy * 0.24)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=1, affect="EDGES", clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    stamp_color(mesh, col)
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    obj.rotation_euler = Euler(rot_b, "XYZ")
    return obj


def add_cyl(name, r1, r2, depth, loc_t=(0, 0, 0), rot_b=(0, 0, 0), seg=14, col=(0.9, 0.9, 0.9, 1.0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    stamp_color(mesh, col)
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    obj.rotation_euler = Euler(rot_b, "XYZ")
    return obj


def add_sphere(name, rx, ry, rz, loc_t=(0, 0, 0), seg=14, half=False, col=(0.9, 0.9, 0.9, 1.0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg // 2), radius=1.0)
    if half:
        to_del = [v for v in bm.verts if v.co.z < -0.05]
        bmesh.ops.delete(bm, geom=to_del, context="VERTS")
    for v in bm.verts:
        v.co.x *= rx
        v.co.y *= rz
        v.co.z *= ry
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    stamp_color(mesh, col)
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    return obj


def export_joined_glb(filename, metallic=0.12, roughness=0.52, emissive_strength=0.0, bake_ao=True):
    out_path = os.path.join(OUT_DIR, filename)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if len(meshes) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for o in meshes:
            o.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.join()
    joined = meshes[0]
    joined.name = os.path.splitext(filename)[0]

    if bake_ao:
        md = joined.data
        attr = md.color_attributes.get("Color")
        if attr is not None and len(md.vertices) > 0:
            max_z = max((v.co.z for v in md.vertices), default=0.05)
            if max_z < 0.01:
                max_z = 0.05
            for li, lp in enumerate(md.loops):
                vert = md.vertices[lp.vertex_index]
                h_frac = max(0.0, min(1.0, vert.co.z / max_z))
                up_dot = max(0.0, vert.normal.z)
                ao = max(0.60, min(1.06, 0.68 + 0.24 * h_frac + 0.14 * up_dot))
                r, g, b, a = attr.data[li].color
                attr.data[li].color = (min(1.0, r * ao), min(1.0, g * ao), min(1.0, b * ao), a)

    vmat = make_vertex_material(metallic=metallic, roughness=roughness, emissive_strength=emissive_strength)
    joined.data.materials.clear()
    joined.data.materials.append(vmat)

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_yup=True, export_materials="EXPORT")
    print(f"Exported {filename} ({os.path.getsize(out_path)} bytes)")


def build_castle_tower():
    clear_scene()
    stone = (0.64, 0.67, 0.72, 1.0)
    stone_dark = (0.45, 0.48, 0.54, 1.0)
    slit = (0.12, 0.14, 0.18, 1.0)

    add_cyl("Plinth", 0.024, 0.021, 0.010, (0, 0.005, 0), seg=12, col=stone_dark)
    add_cyl("Shaft", 0.020, 0.018, 0.056, (0, 0.038, 0), seg=14, col=stone)
    add_cyl("TrimRing", 0.021, 0.021, 0.005, (0, 0.064, 0), seg=14, col=stone_dark)
    add_cyl("Parapet", 0.023, 0.023, 0.012, (0, 0.072, 0), seg=14, col=stone)
    add_cyl("RoofCap", 0.018, 0.018, 0.004, (0, 0.077, 0), seg=12, col=stone_dark)

    # 8 Crenellated Battlement Merlons
    for i in range(8):
        ang = (i / 8) * math.pi * 2
        mx = math.cos(ang) * 0.0195
        mz = math.sin(ang) * 0.0195
        add_box(f"Merlon_{i}", (0.007, 0.0085, 0.0055), (mx, 0.082, mz), rot_b=(0, 0, -ang), col=stone, bevel=0.0008)

    # 4 Recessed dark arrow slits
    for i in range(4):
        ang = (i / 4) * math.pi * 2
        sx = math.cos(ang) * 0.0185
        sz = math.sin(ang) * 0.0185
        add_box(f"Slit_{i}", (0.0032, 0.014, 0.0032), (sx, 0.044, sz), rot_b=(0, 0, -ang), col=slit, bevel=0.0003)

    export_joined_glb("castle_tower.glb", metallic=0.04, roughness=0.84)


def build_grandstand():
    clear_scene()
    concrete = (0.78, 0.80, 0.84, 1.0)
    dark = (0.24, 0.27, 0.32, 1.0)
    roof_red = (0.86, 0.22, 0.20, 1.0)
    roof_white = (0.94, 0.95, 0.97, 1.0)
    fan_cols = [
        (0.92, 0.24, 0.24, 1.0),
        (0.22, 0.72, 0.96, 1.0),
        (0.98, 0.80, 0.14, 1.0),
        (0.20, 0.78, 0.42, 1.0),
        (0.96, 0.45, 0.72, 1.0),
    ]
    random.seed(42)

    # Base plinth + 4 stepped tiers
    add_box("Base", (0.142, 0.007, 0.062), (0, 0.0035, 0), col=dark, bevel=0.001)
    for t in range(4):
        z_off = 0.018 - t * 0.013
        y_off = 0.009 + t * 0.0085
        add_box(f"Tier_{t}", (0.136, 0.008, 0.014), (0, y_off, z_off), col=concrete, bevel=0.0006)
        for c in range(-6, 7):
            if random.random() < 0.18:
                continue
            fc = random.choice(fan_cols)
            cx = c * 0.010 + (random.random() - 0.5) * 0.002
            add_cyl(f"FanBody_{t}_{c}", 0.0028, 0.0024, 0.006, (cx, y_off + 0.006, z_off), seg=7, col=fc)
            add_sphere(f"FanHead_{t}_{c}", 0.0024, 0.0024, 0.0024, (cx, y_off + 0.0105, z_off), seg=8, col=(0.95, 0.78, 0.65, 1.0))

    # Side walls & roof trusses
    for sx in (-0.068, 0.068):
        add_box(f"SideWall_{sx}", (0.005, 0.044, 0.056), (sx, 0.026, -0.004), col=concrete, bevel=0.0008)
        add_cyl(f"Post_{sx}", 0.002, 0.002, 0.044, (sx, 0.030, 0.022), seg=8, col=dark)

    # Slanted striped canopy roof
    for s in range(7):
        col = roof_red if s % 2 == 0 else roof_white
        add_box(f"RoofSeg_{s}", (0.021, 0.004, 0.064), ((s - 3) * 0.021, 0.056, -0.003), rot_b=(-0.16, 0, 0), col=col, bevel=0.0006)

    export_joined_glb("grandstand.glb", metallic=0.1, roughness=0.58)


def build_start_gantry():
    clear_scene()
    steel = (0.76, 0.79, 0.84, 1.0)
    dark = (0.14, 0.16, 0.20, 1.0)
    white = (0.95, 0.96, 0.98, 1.0)
    span = 0.060

    for side in (-1, 1):
        add_cyl(f"Base_{side}", 0.007, 0.006, 0.008, (side * span, 0.004, 0), seg=10, col=dark)
        add_cyl(f"PillarF_{side}", 0.0032, 0.0028, 0.072, (side * span, 0.040, -0.003), seg=10, col=steel)
        add_cyl(f"PillarB_{side}", 0.0032, 0.0028, 0.072, (side * span, 0.040, 0.003), seg=10, col=steel)

    # Top truss beam
    add_box("TopBeam", (span * 2 + 0.012, 0.005, 0.009), (0, 0.076, 0), col=steel, bevel=0.0008)

    # Checkered banner tiles (8 x 2)
    tile_w = (span * 1.85) / 8
    for r in range(2):
        for c in range(8):
            is_w = (r + c) % 2 == 0
            tx = -span * 0.925 + (c + 0.5) * tile_w
            ty = 0.062 + r * 0.009
            add_box(f"Tile_{r}_{c}", (tile_w * 0.98, 0.0088, 0.006), (tx, ty, 0), col=white if is_w else dark, bevel=0.0002)

    # 3 Signal Hoods (bulbs added dynamically in Three.js for live countdown glow)
    for i in (-1, 0, 1):
        add_cyl(f"Hood_{i}", 0.0058, 0.0058, 0.007, (i * 0.017, 0.052, 0), rot_b=(math.pi / 2, 0, 0), seg=10, col=dark)

    export_joined_glb("start_gantry.glb", metallic=0.45, roughness=0.35)


def build_mushroom(filename, cap_col, scale=1.0):
    clear_scene()
    stem_col = (0.96, 0.91, 0.78, 1.0)
    spot_col = (0.98, 0.98, 0.99, 1.0)

    add_cyl("Stem", 0.0095 * scale, 0.0075 * scale, 0.016 * scale, (0, 0.008 * scale, 0), seg=12, col=stem_col)
    add_sphere("Cap", 0.018 * scale, 0.013 * scale, 0.018 * scale, (0, 0.014 * scale, 0), seg=16, half=True, col=cap_col)
    for a in range(5):
        ang = (a / 5) * math.pi * 2
        sx = math.cos(ang) * 0.0115 * scale
        sz = math.sin(ang) * 0.0115 * scale
        add_sphere(f"Spot_{a}", 0.0045 * scale, 0.0035 * scale, 0.0045 * scale, (sx, 0.0215 * scale, sz), seg=10, col=spot_col)
    add_sphere("SpotTop", 0.0048 * scale, 0.003 * scale, 0.0048 * scale, (0, 0.0255 * scale, 0), seg=10, col=spot_col)

    export_joined_glb(filename, metallic=0.05, roughness=0.32)


def build_pipe():
    clear_scene()
    green = (0.10, 0.68, 0.24, 1.0)
    dark_in = (0.04, 0.08, 0.05, 1.0)
    add_cyl("PipeBody", 0.012, 0.012, 0.024, (0, 0.012, 0), seg=16, col=green)
    add_cyl("PipeRim", 0.0155, 0.0155, 0.0085, (0, 0.025, 0), seg=16, col=green)
    add_cyl("PipeHole", 0.011, 0.011, 0.002, (0, 0.0288, 0), seg=14, col=dark_in)
    export_joined_glb("pipe.glb", metallic=0.18, roughness=0.22)


def build_fence():
    clear_scene()
    wood = (0.62, 0.43, 0.24, 1.0)
    wood_dark = (0.48, 0.32, 0.16, 1.0)
    for x in (-0.022, 0.0, 0.022):
        add_box(f"Post_{x}", (0.004, 0.018, 0.004), (x, 0.009, 0), col=wood_dark, bevel=0.0005)
    add_box("RailTop", (0.052, 0.0032, 0.0025), (0, 0.014, 0), col=wood, bevel=0.0004)
    add_box("RailBot", (0.052, 0.0032, 0.0025), (0, 0.0075, 0), col=wood, bevel=0.0004)
    export_joined_glb("fence.glb", metallic=0.0, roughness=0.82)


def build_tree():
    clear_scene()
    trunk = (0.46, 0.28, 0.14, 1.0)
    leaf_a = (0.16, 0.62, 0.22, 1.0)
    leaf_b = (0.22, 0.72, 0.26, 1.0)
    add_cyl("Trunk", 0.0055, 0.004, 0.016, (0, 0.008, 0), seg=8, col=trunk)
    add_cyl("Cone1", 0.020, 0.003, 0.022, (0, 0.022, 0), seg=10, col=leaf_a)
    add_cyl("Cone2", 0.015, 0.002, 0.018, (0, 0.034, 0), seg=10, col=leaf_b)
    add_cyl("Cone3", 0.010, 0.001, 0.014, (0, 0.044, 0), seg=10, col=leaf_b)
    export_joined_glb("tree.glb", metallic=0.0, roughness=0.76)


def build_item_box():
    clear_scene()
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=0.019)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uv_coords = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for f in bm.faces:
        for lp, uv in zip(f.loops, uv_coords):
            lp[uv_layer].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("ItemBoxCube")
    bm.to_mesh(mesh)
    bm.free()
    stamp_color(mesh, (1.0, 1.0, 1.0, 1.0))
    obj = bpy.data.objects.new("ItemBoxCube", mesh)
    bpy.context.collection.objects.link(obj)
    export_joined_glb("item_box.glb", metallic=0.15, roughness=0.18, emissive_strength=0.15, bake_ao=False)


def build_coin():
    clear_scene()
    gold = (0.98, 0.78, 0.12, 1.0)
    gold_hi = (1.0, 0.90, 0.35, 1.0)
    add_cyl("CoinBody", 0.0075, 0.0075, 0.0026, (0, 0, 0), rot_b=(math.pi / 2, 0, 0), seg=16, col=gold)
    add_box("CoinSlot", (0.0022, 0.0075, 0.0032), (0, 0, 0), col=gold_hi, bevel=0.0004)
    export_joined_glb("coin.glb", metallic=0.85, roughness=0.2, emissive_strength=0.15, bake_ao=False)


def build_shell(filename, shell_col, winged=False):
    clear_scene()
    rim_col = (0.96, 0.92, 0.80, 1.0)
    add_sphere("Dome", 0.011, 0.0095, 0.011, (0, 0.003, 0), seg=14, half=True, col=shell_col)
    add_cyl("Rim", 0.0115, 0.0115, 0.0032, (0, 0.003, 0), seg=14, col=rim_col)
    if winged:
        white = (0.96, 0.97, 0.99, 1.0)
        add_box("WingL", (0.009, 0.002, 0.006), (-0.013, 0.0085, 0), rot_b=(0, -0.45, 0), col=white, bevel=0.0005)
        add_box("WingR", (0.009, 0.002, 0.006), (0.013, 0.0085, 0), rot_b=(0, 0.45, 0), col=white, bevel=0.0005)
        add_cyl("SpikeTop", 0.0025, 0.0004, 0.006, (0, 0.014, 0), seg=8, col=white)
    export_joined_glb(filename, metallic=0.12, roughness=0.26, bake_ao=False)


def build_banana():
    clear_scene()
    yellow = (0.98, 0.82, 0.10, 1.0)
    tip = (0.35, 0.20, 0.08, 1.0)
    add_cyl("Base", 0.0075, 0.0035, 0.012, (0, 0.006, 0), seg=10, col=yellow)
    add_cyl("Top", 0.0035, 0.0018, 0.008, (0, 0.014, -0.002), rot_b=(0.38, 0, 0), seg=8, col=yellow)
    add_cyl("Tip", 0.0018, 0.0012, 0.003, (0, 0.0185, -0.0035), rot_b=(0.45, 0, 0), seg=8, col=tip)
    export_joined_glb("banana.glb", metallic=0.02, roughness=0.38, bake_ao=False)


def build_star():
    clear_scene()
    gold = (1.0, 0.86, 0.14, 1.0)
    # 5-point star extruded in Blender
    bm = bmesh.new()
    verts_f = []
    verts_b = []
    for i in range(10):
        r = 0.0115 if i % 2 == 0 else 0.005
        a = math.pi / 2 + (i * math.pi) / 5
        x = math.cos(a) * r
        z = math.sin(a) * r
        verts_f.append(bm.verts.new((x, 0.0022, z)))
        verts_b.append(bm.verts.new((x, -0.0022, z)))
    cf = bm.verts.new((0, 0.0035, 0))
    cb = bm.verts.new((0, -0.0035, 0))
    for i in range(10):
        ni = (i + 1) % 10
        bm.faces.new((cf, verts_f[i], verts_f[ni]))
        bm.faces.new((cb, verts_b[ni], verts_b[i]))
        bm.faces.new((verts_f[i], verts_b[i], verts_b[ni], verts_f[ni]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Star")
    bm.to_mesh(mesh)
    bm.free()
    stamp_color(mesh, gold)
    obj = bpy.data.objects.new("Star", mesh)
    bpy.context.collection.objects.link(obj)
    export_joined_glb("star.glb", metallic=0.7, roughness=0.22, emissive_strength=0.4, bake_ao=False)


def build_boost_pad():
    clear_scene()
    frame = (0.14, 0.18, 0.24, 1.0)
    trim = (0.28, 0.78, 0.98, 1.0)
    add_box("PadFrame", (0.042, 0.0025, 0.056), (0, 0.0012, 0), col=frame, bevel=0.0008)
    add_box("PadRimL", (0.003, 0.0032, 0.054), (-0.0195, 0.0016, 0), col=trim, bevel=0.0004)
    add_box("PadRimR", (0.003, 0.0032, 0.054), (0.0195, 0.0016, 0), col=trim, bevel=0.0004)
    export_joined_glb("boost_pad.glb", metallic=0.45, roughness=0.32, bake_ao=False)


def build_balloon():
    clear_scene()
    white = (0.98, 0.98, 0.99, 1.0)
    string_col = (0.88, 0.88, 0.92, 1.0)
    # Pear-shaped balloon + tied knot + thin string
    add_sphere("Bulb", 0.0052, 0.0064, 0.0052, (0, 0.017, 0), seg=14, col=white)
    add_cyl("Knot", 0.0014, 0.0008, 0.0024, (0, 0.010, 0), seg=8, col=white)
    add_cyl("String", 0.0003, 0.0003, 0.010, (0, 0.005, 0), seg=6, col=string_col)
    export_joined_glb("balloon.glb", metallic=0.05, roughness=0.22, bake_ao=False)


def main():
    build_castle_tower()
    build_grandstand()
    build_start_gantry()
    build_mushroom("mushroom.glb", (0.88, 0.16, 0.16, 1.0), scale=1.0)
    build_mushroom("power_mushroom.glb", (0.92, 0.18, 0.16, 1.0), scale=0.58)
    build_pipe()
    build_fence()
    build_tree()
    build_item_box()
    build_coin()
    build_shell("shell.glb", (0.16, 0.78, 0.34, 1.0), winged=False)
    build_shell("blue_shell.glb", (0.16, 0.42, 0.94, 1.0), winged=True)
    build_banana()
    build_star()
    build_boost_pad()
    build_balloon()


if __name__ == "__main__":
    main()
