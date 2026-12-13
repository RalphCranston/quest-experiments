import math
import os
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


def make_materials():
    specs = {
        "TeamPaint": ((0.92, 0.18, 0.18, 1.0), 0.25, 0.24),
        "TeamSuit": ((0.14, 0.34, 0.85, 1.0), 0.05, 0.58),
        "Chrome": ((0.88, 0.90, 0.94, 1.0), 0.92, 0.16),
        "Rubber": ((0.08, 0.09, 0.11, 1.0), 0.02, 0.84),
        "DarkCarbon": ((0.15, 0.17, 0.20, 1.0), 0.22, 0.48),
        "VisorGlass": ((0.05, 0.07, 0.10, 1.0), 0.15, 0.08),
        "Skin": ((0.95, 0.76, 0.62, 1.0), 0.0, 0.62),
    }
    mats = {}
    for name, (col, met, rough) in specs.items():
        mat = bpy.data.materials.new(name=name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["Metallic"].default_value = met
        bsdf.inputs["Roughness"].default_value = rough
        mats[name] = mat
    return mats


def make_empty(name, loc_t=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.005
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    if parent:
        obj.parent = parent
    return obj


def attach(obj, parent=None, mat=None):
    if parent:
        obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def add_box(name, size_t, loc_t, rot_b=(0, 0, 0), parent=None, mat=None, bevel=0.0012, taper_top=1.0):
    sx, sy, sz = size_t  # Three.js (width X, height Y, length Z)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        # In Blender Z-up: X=width, Y=length, Z=height
        v.co.x *= sx
        v.co.y *= sz
        v.co.z *= sy
        if taper_top != 1.0 and v.co.z > 0:
            v.co.x *= taper_top
            v.co.y *= taper_top
    if bevel > 0.0002:
        b = min(bevel, sx * 0.25, sz * 0.25, sy * 0.25)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=2, affect="EDGES", clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    obj.rotation_euler = Euler(rot_b, "XYZ")
    return attach(obj, parent, mat)


def add_cyl(name, r1, r2, depth, loc_t, rot_b=(0, 0, 0), seg=14, parent=None, mat=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    obj.rotation_euler = Euler(rot_b, "XYZ")
    return attach(obj, parent, mat)


def add_sphere(name, rx, ry, rz, loc_t, seg=14, parent=None, mat=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg // 2), radius=1.0)
    for v in bm.verts:
        v.co.x *= rx
        v.co.y *= rz
        v.co.z *= ry
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*loc_t)
    return attach(obj, parent, mat)


def build_wheel(name, loc_t, radius, width, parent, mats):
    pivot = make_empty(name, loc_t, parent)
    # Cylinder along Blender X axis (rotate Y 90 deg)
    add_cyl(f"{name}_Tire", radius, radius, width, (0, 0, 0), rot_b=(0, math.pi / 2, 0), seg=16, parent=pivot, mat=mats["Rubber"])
    add_cyl(f"{name}_Rim", radius * 0.56, radius * 0.56, width + 0.0006, (0, 0, 0), rot_b=(0, math.pi / 2, 0), seg=12, parent=pivot, mat=mats["Chrome"])
    add_cyl(f"{name}_Hub", radius * 0.22, radius * 0.22, width + 0.0012, (0, 0, 0), rot_b=(0, math.pi / 2, 0), seg=8, parent=pivot, mat=mats["TeamPaint"])
    return pivot


def main():
    clear_scene()
    mats = make_materials()

    # Miniature Kart (~0.034m long x 0.024m wide x 0.023m tall)
    body = make_empty("KartBody", (0, 0, 0))

    # Floorpan & Front/Rear Bumpers
    add_box("Floorpan", (0.015, 0.003, 0.027), (0, 0.0035, 0.0), parent=body, mat=mats["DarkCarbon"], bevel=0.0008)
    add_box("FrontBumper", (0.017, 0.0045, 0.007), (0, 0.0045, -0.0145), parent=body, mat=mats["DarkCarbon"], bevel=0.0014, taper_top=0.85)
    add_box("NoseCone", (0.010, 0.006, 0.012), (0, 0.0075, -0.010), rot_b=(-0.18, 0, 0), parent=body, mat=mats["TeamPaint"], bevel=0.0018, taper_top=0.72)

    # Curved Side Pods
    add_box("SidePodL", (0.0055, 0.0055, 0.017), (-0.0085, 0.006, 0.001), parent=body, mat=mats["TeamPaint"], bevel=0.0014, taper_top=0.85)
    add_box("SidePodR", (0.0055, 0.0055, 0.017), (0.0085, 0.006, 0.001), parent=body, mat=mats["TeamPaint"], bevel=0.0014, taper_top=0.85)

    # Seat & Steering Column
    add_box("SeatBack", (0.010, 0.008, 0.003), (0, 0.009, 0.0055), rot_b=(0.25, 0, 0), parent=body, mat=mats["DarkCarbon"], bevel=0.0008)
    add_cyl("SteerCol", 0.0008, 0.0008, 0.008, (0, 0.009, -0.0055), rot_b=(0.65, 0, 0), seg=8, parent=body, mat=mats["Chrome"])
    add_cyl("SteerWheel", 0.0032, 0.0032, 0.0012, (0, 0.012, -0.0035), rot_b=(0.65, 0, 0), seg=12, parent=body, mat=mats["DarkCarbon"])

    # Engine & Dual Flared Chrome Exhausts
    add_box("EngineBlock", (0.011, 0.007, 0.008), (0, 0.0075, 0.0115), parent=body, mat=mats["DarkCarbon"], bevel=0.001)
    add_cyl("ExhaustL", 0.0015, 0.0021, 0.009, (-0.0045, 0.0105, 0.015), rot_b=(1.15, 0, 0), seg=10, parent=body, mat=mats["Chrome"])
    add_cyl("ExhaustR", 0.0015, 0.0021, 0.009, (0.0045, 0.0105, 0.015), rot_b=(1.15, 0, 0), seg=10, parent=body, mat=mats["Chrome"])

    # Rear Spoiler Wing + Endplates
    add_box("WingBlade", (0.022, 0.0022, 0.0065), (0, 0.0155, 0.014), rot_b=(0.14, 0, 0), parent=body, mat=mats["TeamPaint"], bevel=0.0007)
    add_box("WingStrutL", (0.0018, 0.007, 0.003), (-0.005, 0.012, 0.0135), parent=body, mat=mats["DarkCarbon"], bevel=0.0004)
    add_box("WingStrutR", (0.0018, 0.007, 0.003), (0.005, 0.012, 0.0135), parent=body, mat=mats["DarkCarbon"], bevel=0.0004)
    add_box("WingEndL", (0.0012, 0.0045, 0.0075), (-0.0112, 0.0155, 0.014), parent=body, mat=mats["DarkCarbon"], bevel=0.0003)
    add_box("WingEndR", (0.0012, 0.0045, 0.0075), (0.0112, 0.0155, 0.014), parent=body, mat=mats["DarkCarbon"], bevel=0.0003)

    # 4 Articulated Wheels
    build_wheel("WheelFL", (-0.0115, 0.0044, -0.0095), 0.0044, 0.0042, body, mats)
    build_wheel("WheelFR", (0.0115, 0.0044, -0.0095), 0.0044, 0.0042, body, mats)
    build_wheel("WheelRL", (-0.0122, 0.0048, 0.0095), 0.0048, 0.0050, body, mats)
    build_wheel("WheelRR", (0.0122, 0.0048, 0.0095), 0.0048, 0.0050, body, mats)

    # Articulated Driver Group
    driver = make_empty("Driver", (0, 0.0085, 0.002), parent=body)
    add_cyl("Torso", 0.0046, 0.0042, 0.009, (0, 0.0045, 0.0), seg=12, parent=driver, mat=mats["TeamSuit"])
    add_cyl("ArmL", 0.0016, 0.0014, 0.007, (-0.0042, 0.006, -0.003), rot_b=(1.2, 0, -0.35), seg=8, parent=driver, mat=mats["TeamSuit"])
    add_cyl("ArmR", 0.0016, 0.0014, 0.007, (0.0042, 0.006, -0.003), rot_b=(1.2, 0, 0.35), seg=8, parent=driver, mat=mats["TeamSuit"])
    add_sphere("Helmet", 0.0058, 0.0056, 0.0062, (0, 0.0135, -0.0005), seg=16, parent=driver, mat=mats["TeamPaint"])
    add_box("Visor", (0.0084, 0.0032, 0.0035), (0, 0.0132, -0.0052), parent=driver, mat=mats["VisorGlass"], bevel=0.0008)
    add_box("HelmetBrim", (0.0075, 0.0012, 0.0035), (0, 0.0155, -0.0058), rot_b=(-0.2, 0, 0), parent=driver, mat=mats["TeamPaint"], bevel=0.0004)

    out_path = os.path.join(OUT_DIR, "kart.glb")
    # Uniformly scale miniature kart to 0.72x (~2.45cm long) so 6 karts have generous track room
    body.scale = (0.72, 0.72, 0.72)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_materials="EXPORT",
    )
    print(f"Exported {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
