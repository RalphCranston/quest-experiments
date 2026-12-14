import json
import math
import os
import bpy
import bmesh
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
EXP_DIR = os.path.dirname(SCRIPT_DIR)
DATA_PATH = os.path.join(EXP_DIR, "src", "battleData.json")
OUT_DIR = os.path.join(EXP_DIR, "public", "assets", "models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def t2b(tx, ty, tz):
    return Vector((tx, -tz, ty))


def srgb(r, g, b, a=1.0):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)


def make_vertex_material(name, metallic=0.06, roughness=0.68):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def make_floor_material():
    mat = bpy.data.materials.new(name="BattleFloor")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.24, 0.27, 0.31, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.04
    bsdf.inputs["Roughness"].default_value = 0.74
    return mat


def add_quad_box(bm, col_layer, minX, maxX, minZ, maxZ, yBot, yTop, col_top, col_side):
    v00b = bm.verts.new(t2b(minX, yBot, minZ))
    v10b = bm.verts.new(t2b(maxX, yBot, minZ))
    v11b = bm.verts.new(t2b(maxX, yBot, maxZ))
    v01b = bm.verts.new(t2b(minX, yBot, maxZ))

    v00t = bm.verts.new(t2b(minX, yTop, minZ))
    v10t = bm.verts.new(t2b(maxX, yTop, minZ))
    v11t = bm.verts.new(t2b(maxX, yTop, maxZ))
    v01t = bm.verts.new(t2b(minX, yTop, maxZ))

    faces = [
        ((v00t, v01t, v11t, v10t), col_top),
        ((v00b, v10b, v11b, v01b), col_side),
        ((v00b, v01b, v01t, v00t), col_side),
        ((v10b, v10t, v11t, v11b), col_side),
        ((v00b, v00t, v10t, v10b), col_side),
        ((v01b, v11b, v11t, v01t), col_side),
    ]
    for verts, col in faces:
        f = bm.faces.new(verts)
        for lp in f.loops:
            lp[col_layer] = col


def add_ramp_wedge(bm, col_layer, r, col_top, col_side):
    minX, maxX, minZ, maxZ = r["minX"], r["maxX"], r["minZ"], r["maxZ"]
    yLow, yHigh = r["yLow"], r["yHigh"]
    if r["axis"] == "x":
        y_minX = yLow if r["dir"] == 1 else yHigh
        y_maxX = yHigh if r["dir"] == 1 else yLow
        y00, y10, y11, y01 = y_minX, y_maxX, y_maxX, y_minX
    else:
        y_minZ = yLow if r["dir"] == 1 else yHigh
        y_maxZ = yHigh if r["dir"] == 1 else yLow
        y00, y10, y11, y01 = y_minZ, y_minZ, y_maxZ, y_maxZ

    v00b = bm.verts.new(t2b(minX, 0.0, minZ))
    v10b = bm.verts.new(t2b(maxX, 0.0, minZ))
    v11b = bm.verts.new(t2b(maxX, 0.0, maxZ))
    v01b = bm.verts.new(t2b(minX, 0.0, maxZ))

    v00t = bm.verts.new(t2b(minX, y00, minZ))
    v10t = bm.verts.new(t2b(maxX, y10, minZ))
    v11t = bm.verts.new(t2b(maxX, y11, maxZ))
    v01t = bm.verts.new(t2b(minX, y01, maxZ))

    faces = [
        ((v00t, v01t, v11t, v10t), col_top),
        ((v00b, v01b, v01t, v00t), col_side),
        ((v10b, v10t, v11t, v11b), col_side),
        ((v00b, v00t, v10t, v10b), col_side),
        ((v01b, v11b, v11t, v01t), col_side),
    ]
    for verts, col in faces:
        f = bm.faces.new(verts)
        for lp in f.loops:
            lp[col_layer] = col


def build_floor(data):
    hw = data["floorHalfW"]
    hd = data["floorHalfD"]
    fy = data["floorY"]

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Main floor quad + Central Plaza top quad share BattleFloor UV texture
    v0 = bm.verts.new(t2b(-hw, fy, -hd))
    v1 = bm.verts.new(t2b(hw, fy, -hd))
    v2 = bm.verts.new(t2b(hw, fy, hd))
    v3 = bm.verts.new(t2b(-hw, fy, hd))
    f = bm.faces.new((v0, v3, v2, v1))
    for lp, uv in zip(f.loops, [(0, 0), (0, 1), (1, 1), (1, 0)]):
        lp[uv_layer].uv = uv

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("BattleFloor")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("BattleFloor", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_floor_material())
    return obj


def build_architecture(data):
    hw = data["floorHalfW"]
    hd = data["floorHalfD"]
    fy = data["floorY"]

    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new("Color")

    slate = srgb(0.24, 0.25, 0.29)
    slate_dark = srgb(0.15, 0.16, 0.19)
    stone_light = srgb(0.76, 0.78, 0.82)
    stone_mid = srgb(0.56, 0.59, 0.65)
    stone_dark = srgb(0.38, 0.41, 0.47)

    # Outer Arena Base Skirt & Red/White/Blue Perimeter Curbs
    curb_w = 0.012
    curb_h = fy + 0.008
    pal = [srgb(0.86, 0.16, 0.16), srgb(0.95, 0.96, 0.98), srgb(0.16, 0.40, 0.88), srgb(0.95, 0.96, 0.98)]

    # Top & Bottom segmented curbs along N/S
    segs_x = 24
    step_x = (hw * 2) / segs_x
    for i in range(segs_x):
        x0 = -hw + i * step_x
        x1 = x0 + step_x
        c = pal[i % 4]
        cd = (c[0] * 0.7, c[1] * 0.7, c[2] * 0.7, 1.0)
        add_quad_box(bm, col_layer, x0, x1, -hd - curb_w, -hd, 0.0, curb_h, c, cd)
        add_quad_box(bm, col_layer, x0, x1, hd, hd + curb_w, 0.0, curb_h, c, cd)

    # East & West segmented curbs
    segs_z = 16
    step_z = (hd * 2) / segs_z
    for i in range(segs_z):
        z0 = -hd + i * step_z
        z1 = z0 + step_z
        c = pal[i % 4]
        cd = (c[0] * 0.7, c[1] * 0.7, c[2] * 0.7, 1.0)
        add_quad_box(bm, col_layer, -hw - curb_w, -hw, z0, z1, 0.0, curb_h, c, cd)
        add_quad_box(bm, col_layer, hw, hw + curb_w, z0, z1, 0.0, curb_h, c, cd)

    # Corner blocks
    for sx in (-1, 1):
        for sz in (-1, 1):
            cx0 = hw if sx > 0 else -hw - curb_w
            cx1 = hw + curb_w if sx > 0 else -hw
            cz0 = hd if sz > 0 else -hd - curb_w
            cz1 = hd + curb_w if sz > 0 else -hd
            add_quad_box(bm, col_layer, cx0, cx1, cz0, cz1, 0.0, curb_h, slate, slate_dark)

    # Elevated Decks (Central Star Plaza, 2 Stone Bridges, 4 Colored Corner Forts)
    for d in data["decks"]:
        if d["kind"] == "plaza":
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], d["minZ"], d["maxZ"], 0.0, d["y"], stone_light, stone_mid)
            # Decorative star dais border inset
            add_quad_box(bm, col_layer, d["minX"] + 0.015, d["maxX"] - 0.015, d["minZ"] + 0.015, d["maxZ"] - 0.015, d["y"], d["y"] + 0.002, srgb(0.92, 0.74, 0.16), stone_mid)
            add_quad_box(bm, col_layer, d["minX"] + 0.024, d["maxX"] - 0.024, d["minZ"] + 0.024, d["maxZ"] - 0.024, d["y"], d["y"] + 0.0025, srgb(0.32, 0.35, 0.40), stone_mid)
        elif d["kind"] == "bridge":
            # Arch bridge deck with open clearance underneath
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], d["minZ"], d["maxZ"], d["y"] - 0.008, d["y"], stone_light, stone_dark)
            # Side bridge parapet rails
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], d["minZ"], d["minZ"] + 0.007, d["y"], d["y"] + 0.011, stone_light, stone_mid)
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], d["maxZ"] - 0.007, d["maxZ"], d["y"], d["y"] + 0.011, stone_light, stone_mid)
        elif d["kind"] == "fort":
            fc = srgb(*d["color"])
            fc_dark = (fc[0] * 0.65, fc[1] * 0.65, fc[2] * 0.65, 1.0)
            fc_hi = (min(1.0, fc[0] * 1.15), min(1.0, fc[1] * 1.15), min(1.0, fc[2] * 1.15), 1.0)
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], d["minZ"], d["maxZ"], 0.0, d["y"], fc, fc_dark)

            # Outer crenellated castle battlements along the 2 outer corner edges
            sx = 1 if d["cx"] > 0 else -1
            sz = 1 if d["cz"] > 0 else -1
            outer_x0 = d["maxX"] - 0.018 if sx > 0 else d["minX"]
            outer_x1 = d["maxX"] if sx > 0 else d["minX"] + 0.018
            outer_z0 = d["maxZ"] - 0.018 if sz > 0 else d["minZ"]
            outer_z1 = d["maxZ"] if sz > 0 else d["minZ"] + 0.018

            # Wall parapets + merlons
            add_quad_box(bm, col_layer, outer_x0, outer_x1, d["minZ"], d["maxZ"], d["y"], d["y"] + 0.022, fc_hi, fc_dark)
            add_quad_box(bm, col_layer, d["minX"], d["maxX"], outer_z0, outer_z1, d["y"], d["y"] + 0.022, fc_hi, fc_dark)
            # Corner turret cap
            add_quad_box(bm, col_layer, outer_x0 - 0.004, outer_x1 + 0.004, outer_z0 - 0.004, outer_z1 + 0.004, d["y"] + 0.022, d["y"] + 0.036, fc_hi, fc_dark)
            # Merlon teeth
            for k in range(3):
                mz = d["minZ"] + 0.025 + k * 0.055
                add_quad_box(bm, col_layer, outer_x0, outer_x1, mz, mz + 0.024, d["y"] + 0.022, d["y"] + 0.032, fc_hi, fc_dark)
                mx = d["minX"] + 0.030 + k * 0.072
                add_quad_box(bm, col_layer, mx, mx + 0.028, outer_z0, outer_z1, d["y"] + 0.022, d["y"] + 0.032, fc_hi, fc_dark)

    # All 12 Driveable Ramps
    for r in data["ramps"]:
        if r["kind"] == "fort":
            fc = srgb(*r["color"])
            fc_dark = (fc[0] * 0.65, fc[1] * 0.65, fc[2] * 0.65, 1.0)
            add_ramp_wedge(bm, col_layer, r, fc, fc_dark)
        else:
            add_ramp_wedge(bm, col_layer, r, stone_light, stone_mid)

    # 6 Striped Tactical Hazard Cover Barriers on lower floor
    yellow = srgb(0.94, 0.74, 0.12)
    red_b = srgb(0.84, 0.18, 0.18)
    for idx, b in enumerate(data["barriers"]):
        c = yellow if idx % 2 == 0 else red_b
        add_quad_box(bm, col_layer, b["minX"], b["maxX"], b["minZ"], b["maxZ"], fy, b["yTop"], c, slate_dark)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("BattleArchitecture")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("BattleArchitecture", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_vertex_material("ArenaMat", metallic=0.08, roughness=0.62))
    return obj


def main():
    clear_scene()
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    build_floor(data)
    build_architecture(data)

    out_path = os.path.join(OUT_DIR, "battle_arena.glb")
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
