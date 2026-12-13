import json
import math
import os
import bpy
import bmesh
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
EXP_DIR = os.path.dirname(SCRIPT_DIR)
DATA_PATH = os.path.join(EXP_DIR, "src", "trackData.json")
OUT_DIR = os.path.join(EXP_DIR, "public", "assets", "models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def t2b(tx, ty, tz):
    """Three.js Y-up (x, y, z) -> Blender Z-up (x, -z, y)."""
    return Vector((tx, -tz, ty))


def srgb(r, g, b, a=1.0):
    """Convert sRGB 0..1 to linear 0..1 for Blender vertex color export."""
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)


def make_vertex_material(name, metallic=0.0, roughness=0.78):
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


def make_road_material():
    mat = bpy.data.materials.new(name="RoadSurface")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.24, 0.26, 0.30, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.04
    bsdf.inputs["Roughness"].default_value = 0.72
    return mat


def build_track_bed(samples, road_hw):
    """Sleek beveled tabletop track base hugging only the road + curbs so the real table shows everywhere else."""
    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new("Color")
    n = len(samples)

    top_hw = road_hw + 0.0112
    bot_hw = road_hw + 0.0158

    col_top = srgb(0.24, 0.22, 0.20)
    col_side = srgb(0.14, 0.13, 0.12)

    rings = []
    for i in range(n):
        s = samples[i]
        px, py, pz = s["pos"]
        rx, _, rz = s["right"]
        top_y = py - 0.0002
        bot_y = max(0.0, py - 0.0055) if s["isBridge"] else 0.0

        vl_b = bm.verts.new(t2b(px - rx * bot_hw, bot_y, pz - rz * bot_hw))
        vl_t = bm.verts.new(t2b(px - rx * top_hw, top_y, pz - rz * top_hw))
        vr_t = bm.verts.new(t2b(px + rx * top_hw, top_y, pz + rz * top_hw))
        vr_b = bm.verts.new(t2b(px + rx * bot_hw, bot_y, pz + rz * bot_hw))
        rings.append((vl_b, vl_t, vr_t, vr_b))

    for i in range(n):
        ni = (i + 1) % n
        a = rings[i]
        b = rings[ni]
        quads = [
            ((a[0], a[1], b[1], b[0]), col_side),
            ((a[1], a[2], b[2], b[1]), col_top),
            ((a[2], a[3], b[3], b[2]), col_side),
        ]
        for verts, col in quads:
            f = bm.faces.new(verts)
            f.smooth = True
            for lp in f.loops:
                lp[col_layer] = col

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("TrackBed")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("TrackBed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_vertex_material("TrackBedMat", metallic=0.06, roughness=0.72))
    return obj


def build_road_mesh(samples, road_hw, total_len):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n = len(samples)

    left_verts = []
    right_verts = []
    for i in range(n):
        s = samples[i]
        px, py, pz = s["pos"]
        rx, _, rz = s["right"]
        lx, lz = px - rx * road_hw, pz - rz * road_hw
        rx_p, rz_p = px + rx * road_hw, pz + rz * road_hw
        left_verts.append(bm.verts.new(t2b(lx, py + 0.0004, lz)))
        right_verts.append(bm.verts.new(t2b(rx_p, py + 0.0004, rz_p)))

    bm.verts.ensure_lookup_table()
    v_repeat = total_len / (road_hw * 2.1)

    for i in range(n):
        ni = (i + 1) % n
        v0 = (i / n) * v_repeat
        v1 = ((i + 1) / n) * v_repeat
        f = bm.faces.new((left_verts[i], right_verts[i], right_verts[ni], left_verts[ni]))
        f.smooth = True
        uvs = [(0.0, v0), (1.0, v0), (1.0, v1), (0.0, v1)]
        for lp, uv in zip(f.loops, uvs):
            lp[uv_layer].uv = uv

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("RoadMesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("RoadSurface", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_road_material())
    return obj


def build_curbs_mesh(samples, road_hw):
    """Build thick sculpted 3D beveled red/white/blue curbs along both edges of the road."""
    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new("Color")
    n = len(samples)
    palette = [
        srgb(0.86, 0.14, 0.14),  # Red
        srgb(0.95, 0.96, 0.98),  # White
        srgb(0.14, 0.38, 0.88),  # Blue
        srgb(0.95, 0.96, 0.98),  # White
    ]

    for side in (-1, 1):
        inner_off = (road_hw - 0.001) * side
        mid_off = (road_hw + 0.0045) * side
        outer_off = (road_hw + 0.0105) * side

        ring = []
        for i in range(n):
            s = samples[i]
            px, py, pz = s["pos"]
            rx, _, rz = s["right"]
            vi = bm.verts.new(t2b(px + rx * inner_off, py + 0.0003, pz + rz * inner_off))
            vt1 = bm.verts.new(t2b(px + rx * (inner_off + 0.002 * side), py + 0.0030, pz + rz * (inner_off + 0.002 * side)))
            vt2 = bm.verts.new(t2b(px + rx * mid_off, py + 0.0030, pz + rz * mid_off))
            vo = bm.verts.new(t2b(px + rx * outer_off, py - 0.0004, pz + rz * outer_off))
            ring.append((vi, vt1, vt2, vo))

        for i in range(n):
            ni = (i + 1) % n
            col = palette[(i // 4) % 4]
            col_dark = (col[0] * 0.72, col[1] * 0.72, col[2] * 0.72, 1.0)
            a = ring[i]
            b = ring[ni]
            strips = [(0, 1, col), (1, 2, col), (2, 3, col_dark)]
            for idx0, idx1, cval in strips:
                verts = (a[idx0], a[idx1], b[idx1], b[idx0]) if side > 0 else (a[idx1], a[idx0], b[idx0], b[idx1])
                f = bm.faces.new(verts)
                f.smooth = True
                for lp in f.loops:
                    lp[col_layer] = cval

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("TrackCurbs")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("TrackCurbs", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_vertex_material("CurbMat", metallic=0.05, roughness=0.52))
    return obj


def build_bridge_mesh(samples, road_hw):
    """Build smooth arched masonry bridge deck, side parapets, and support piers resting on the table."""
    bridge_indices = [i for i, s in enumerate(samples) if s["isBridge"]]
    if len(bridge_indices) < 6:
        return None

    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new("Color")

    stone_light = srgb(0.68, 0.71, 0.76)
    stone_mid = srgb(0.52, 0.56, 0.62)
    stone_dark = srgb(0.36, 0.39, 0.45)

    deck_hw = road_hw + 0.013
    wall_in = road_hw + 0.008
    wall_out = road_hw + 0.015

    rings = []
    for k, idx in enumerate(bridge_indices):
        s = samples[idx]
        px, py, pz = s["pos"]
        rx, _, rz = s["right"]
        frac = k / (len(bridge_indices) - 1)
        arch_curve = math.sin(frac * math.pi)
        deck_thick = 0.007 + 0.004 * (1.0 - arch_curve)
        wall_h = 0.010 + 0.004 * arch_curve

        top_y = py - 0.0018
        bot_y = max(0.0, top_y - deck_thick)
        dl_t = bm.verts.new(t2b(px - rx * deck_hw, top_y, pz - rz * deck_hw))
        dr_t = bm.verts.new(t2b(px + rx * deck_hw, top_y, pz + rz * deck_hw))
        dr_b = bm.verts.new(t2b(px + rx * (deck_hw - 0.003), bot_y, pz + rz * (deck_hw - 0.003)))
        dl_b = bm.verts.new(t2b(px - rx * (deck_hw - 0.003), bot_y, pz - rz * (deck_hw - 0.003)))

        walls = []
        for side in (-1, 1):
            wi = wall_in * side
            wo = wall_out * side
            v_bi = bm.verts.new(t2b(px + rx * wi, py - 0.001, pz + rz * wi))
            v_ti = bm.verts.new(t2b(px + rx * wi, py + wall_h, pz + rz * wi))
            v_to = bm.verts.new(t2b(px + rx * wo, py + wall_h, pz + rz * wo))
            v_bo = bm.verts.new(t2b(px + rx * wo, max(0.0, py - 0.002), pz + rz * wo))
            walls.append((v_bi, v_ti, v_to, v_bo))

        rings.append((dl_t, dr_t, dr_b, dl_b, walls))

    for k in range(len(rings) - 1):
        a = rings[k]
        b = rings[k + 1]
        deck_quads = [
            ((a[1], a[2], b[2], b[1]), stone_mid),
            ((a[2], a[3], b[3], b[2]), stone_dark),
            ((a[3], a[0], b[0], b[3]), stone_mid),
        ]
        for verts, col in deck_quads:
            f = bm.faces.new(verts)
            f.smooth = True
            for lp in f.loops:
                lp[col_layer] = col

        for s_idx, side in enumerate((-1, 1)):
            wa = a[4][s_idx]
            wb = b[4][s_idx]
            wall_quads = [
                ((wa[0], wa[1], wb[1], wb[0]), stone_mid),
                ((wa[1], wa[2], wb[2], wb[1]), stone_light),
                ((wa[2], wa[3], wb[3], wb[2]), stone_mid),
            ]
            for verts, col in wall_quads:
                verts_ord = verts if side > 0 else (verts[1], verts[0], verts[3], verts[2])
                f = bm.faces.new(verts_ord)
                f.smooth = True
                for lp in f.loops:
                    lp[col_layer] = col

    # 4 Tapered Stone Bridge Piers resting cleanly on the table (y = 0)
    mid = samples[bridge_indices[len(bridge_indices) // 2]]
    mx, my, mz = mid["pos"]
    tx, _, tz = mid["tan"]
    rx, _, rz = mid["right"]
    for along in (-0.118, 0.118):
        for side in (-1, 1):
            px = mx + tx * along + rx * (road_hw + 0.018) * side
            pz = mz + tz * along + rz * (road_hw + 0.018) * side
            h = max(0.032, my - 0.002)
            res = bmesh.ops.create_cone(
                bm, cap_ends=True, cap_tris=False, segments=10,
                radius1=0.0115, radius2=0.009, depth=h
            )
            center_b = t2b(px, h * 0.5, pz)
            for v in res["verts"]:
                v.co += center_b
            for f in bm.faces:
                if all(v in res["verts"] for v in f.verts):
                    f.smooth = True
                    for lp in f.loops:
                        lp[col_layer] = stone_mid if lp.vert.co.z > center_b.z else stone_dark

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("StoneBridge")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("StoneBridge", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_vertex_material("BridgeStone", metallic=0.04, roughness=0.82))
    return obj


def main():
    clear_scene()
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    samples = data["samples"]
    road_hw = data["roadHalfWidth"]
    total_len = data["length"]

    build_track_bed(samples, road_hw)
    build_road_mesh(samples, road_hw, total_len)
    build_curbs_mesh(samples, road_hw)
    build_bridge_mesh(samples, road_hw)

    out_path = os.path.join(OUT_DIR, "meadow_track.glb")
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
