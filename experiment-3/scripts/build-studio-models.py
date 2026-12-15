import math
import os
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
EXP_DIR = os.path.dirname(SCRIPT_DIR)
OUT_MODELS = os.path.join(EXP_DIR, "public", "models")
OUT_TEXTURES = os.path.join(EXP_DIR, "public", "textures")
os.makedirs(OUT_MODELS, exist_ok=True)
os.makedirs(OUT_TEXTURES, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def t2b(x, y, z):
    """Convert glTF/Three.js (x right, y up, z forward) to Blender (x right, y back, z up)."""
    return Vector((x, -z, y))


def srgb(hex_str):
    hex_str = hex_str.lstrip("#")
    r = int(hex_str[0:2], 16) / 255.0
    g = int(hex_str[2:4], 16) / 255.0
    b = int(hex_str[4:6], 16) / 255.0

    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (lin(r), lin(g), lin(b), 1.0)


def make_mat(name, hex_color, roughness=0.45, metallic=0.0, emission_hex=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb(hex_color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_hex and emission_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = srgb(emission_hex)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def build_palette():
    return {
        "walnut": make_mat("M_Walnut", "#4A2E1B", 0.44, 0.0),
        "oak": make_mat("M_WhiteOak", "#C2A377", 0.48, 0.0),
        "spruce": make_mat("M_Spruce", "#EAD0A8", 0.35, 0.0),
        "rosewood": make_mat("M_Rosewood", "#321B12", 0.40, 0.0),
        "butterscotch": make_mat("M_Butterscotch", "#D4A154", 0.22, 0.0),
        "sunburst": make_mat("M_Sunburst", "#9A3412", 0.22, 0.0),
        "tweed": make_mat("M_Tweed", "#C8A26A", 0.65, 0.0),
        "grille": make_mat("M_GrilleCloth", "#5B3E2E", 0.85, 0.0),
        "brass": make_mat("M_BrushedBrass", "#D4AF37", 0.28, 0.92),
        "steel": make_mat("M_MatteBlackSteel", "#222226", 0.54, 0.82),
        "chrome": make_mat("M_PolishedChrome", "#EEEEF0", 0.14, 1.0),
        "marble": make_mat("M_CarraraMarble", "#EAE8E2", 0.25, 0.0),
        "linen": make_mat("M_Linen", "#F0EADB", 0.82, 0.0),
        "ceramic": make_mat("M_ChalkCeramic", "#E8E4DD", 0.62, 0.0),
        "foliage": make_mat("M_Foliage", "#2E5B2D", 0.38, 0.0),
        "soil": make_mat("M_Soil", "#241C18", 0.92, 0.0),
        "bed": make_mat("M_DisplayBed", "#181615", 0.24, 0.10),
        "lamp_glow": make_mat("M_LampEmissive", "#FFF2D4", 0.20, 0.0, "#FFE39B", 3.2),
        "pilot": make_mat("M_AmpPilotLight", "#CC2211", 0.15, 0.10, "#FF3B1F", 2.8),
        "vinyl_a": make_mat("M_VinylA", "#B45309", 0.55, 0.0),
        "vinyl_b": make_mat("M_VinylB", "#1D4ED8", 0.55, 0.0),
        "vinyl_c": make_mat("M_VinylC", "#0F766E", 0.55, 0.0),
        "vinyl_d": make_mat("M_VinylD", "#9F1239", 0.55, 0.0),
    }


def link_obj(name, bm, mat, loc=(0, 0, 0), rot_deg=(0, 0, 0), smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    obj.location = t2b(*loc)
    # Apply rotation in glTF space cleanly via Blender XYZ matching
    rx, ry, rz = [math.radians(a) for a in rot_deg]
    obj.rotation_euler = Euler((rx, -rz, ry), "XYZ")
    return obj


def add_box(name, size, loc, mat, bevel=0.0, rot_deg=(0, 0, 0), smooth=False):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    # In Blender: x=sx, y=sz, z=sy
    bmesh.ops.scale(bm, vec=(sx, sz, sy), verts=bm.verts)
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect="EDGES")
    return link_obj(name, bm, mat, loc=loc, rot_deg=rot_deg, smooth=smooth)


def add_cyl(name, r1, r2, height, segs, loc, mat, rot_deg=(0, 0, 0), smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r2,
        depth=height,
    )
    return link_obj(name, bm, mat, loc=loc, rot_deg=rot_deg, smooth=smooth)


def add_tube_between(name, p0, p1, r0, r1, segs, mat):
    v0 = t2b(*p0)
    v1 = t2b(*p1)
    diff = v1 - v0
    length = diff.length
    if length < 1e-5:
        return None
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r0, radius2=r1, depth=length
    )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.location = (v0 + v1) * 0.5
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.normalized().to_track_quat("Z", "Y")
    return obj


def add_torus(name, major_r, minor_r, maj_segs, min_segs, loc, mat, rot_deg=(0, 0, 0)):
    bm = bmesh.new()
    for i in range(maj_segs):
        theta = (2.0 * math.pi * i) / maj_segs
        ct, st = math.cos(theta), math.sin(theta)
        for j in range(min_segs):
            phi = (2.0 * math.pi * j) / min_segs
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            bm.verts.new((r * ct, r * st, minor_r * sp))
    bm.verts.ensure_lookup_table()
    for i in range(maj_segs):
        ni = (i + 1) % maj_segs
        for j in range(min_segs):
            nj = (j + 1) % min_segs
            v1 = bm.verts[i * min_segs + j]
            v2 = bm.verts[ni * min_segs + j]
            v3 = bm.verts[ni * min_segs + nj]
            v4 = bm.verts[i * min_segs + nj]
            bm.faces.new((v1, v2, v3, v4))
    return link_obj(name, bm, mat, loc=loc, rot_deg=rot_deg, smooth=True)


def add_sphere(name, radius, segs, rings, loc, mat, scale=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    bmesh.ops.scale(bm, vec=(scale[0], scale[2], scale[1]), verts=bm.verts)
    return link_obj(name, bm, mat, loc=loc, smooth=True)


def export_glb(filename):
    path = os.path.join(OUT_MODELS, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    print(f"Exported {filename}")


# ============================================================================
# 1. fretboard_pedestal.glb (Twin-riser walnut & steel stand up to y=0.86m)
# ============================================================================
def build_fretboard_pedestal():
    clear_scene()
    m = build_palette()
    # Base feet & weighted plinth
    add_box("BasePlate", (1.36, 0.032, 0.38), (0, 0.016, 0), m["steel"], bevel=0.008)
    add_box("BaseInlay", (1.24, 0.014, 0.28), (0, 0.034, 0), m["walnut"], bevel=0.004)
    # Twin sculpted walnut/steel risers
    for sx in (-0.54, 0.54):
        add_cyl(f"ColFoot_{sx}", 0.044, 0.036, 0.05, 16, (sx, 0.055, 0), m["brass"])
        add_cyl(f"ColShaft_{sx}", 0.026, 0.024, 0.72, 16, (sx, 0.43, 0), m["steel"])
        add_cyl(f"ColSleeve_{sx}", 0.034, 0.034, 0.07, 16, (sx, 0.80, 0), m["brass"])
        # Angled cradle arm
        add_box(f"Cradle_{sx}", (0.06, 0.045, 0.34), (sx, 0.86, 0), m["walnut"], bevel=0.006, rot_deg=(28, 0, 0))
    # Cross brace
    add_cyl("CrossBrace", 0.016, 0.016, 1.08, 12, (0, 0.42, 0), m["walnut"], rot_deg=(0, 0, 90))
    add_box("TopRail", (1.28, 0.034, 0.055), (0, 0.84, 0), m["walnut"], bevel=0.006)
    export_glb("fretboard_pedestal.glb")


# ============================================================================
# 2. chord_pedestal.glb (Fluted white oak & brushed brass harmonic pedestal)
# ============================================================================
def build_chord_pedestal():
    clear_scene()
    m = build_palette()
    add_cyl("HexPlinth", 0.23, 0.21, 0.048, 6, (0, 0.024, 0), m["steel"])
    add_cyl("BrassFootRing", 0.14, 0.13, 0.024, 24, (0, 0.060, 0), m["brass"])
    add_cyl("FlutedColumn", 0.072, 0.062, 0.76, 12, (0, 0.452, 0), m["oak"])
    add_cyl("CollarJoint", 0.086, 0.078, 0.045, 24, (0, 0.854, 0), m["brass"])
    add_cyl("HeadHub", 0.12, 0.09, 0.04, 20, (0, 0.895, 0), m["walnut"])
    export_glb("chord_pedestal.glb")


# ============================================================================
# Helper for contoured guitar body profile (XY in glTF X,Y)
# ============================================================================
def create_extruded_profile(name, pts_xy, thickness, mat, bevel=0.008, loc=(0, 0, 0)):
    bm = bmesh.new()
    verts = [bm.verts.new((x, 0.0, y)) for (x, y) in pts_xy]
    face = bm.faces.new(verts)
    bmesh.ops.recalc_face_normals(bm, faces=[face])
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    extruded_verts = [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0.0, -thickness, 0.0), verts=extruded_verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect="EDGES")
    return link_obj(name, bm, mat, loc=loc, smooth=True)


# ============================================================================
# 3. acoustic_guitar_wall.glb (Dreadnought in walnut wall hanger, back at z=0)
# ============================================================================
def build_acoustic_guitar_wall():
    clear_scene()
    m = build_palette()
    # Wall mount plate & yoke
    add_box("WallPlate", (0.085, 0.125, 0.014), (0, 0.98, 0.007), m["walnut"], bevel=0.003)
    add_box("HangerStem", (0.018, 0.018, 0.105), (0, 0.98, 0.065), m["steel"])
    add_cyl("YokeL", 0.009, 0.009, 0.06, 10, (-0.026, 0.98, 0.125), m["steel"], rot_deg=(90, 0, 0))
    add_cyl("YokeR", 0.009, 0.009, 0.06, 10, (0.026, 0.98, 0.125), m["steel"], rot_deg=(90, 0, 0))

    # Acoustic guitar silhouette (centered around x=0, body y=0..0.50, front at z=0.175)
    body_pts = [
        (0.0, 0.00), (0.11, 0.01), (0.185, 0.07), (0.20, 0.16),
        (0.175, 0.24), (0.135, 0.30), (0.155, 0.38), (0.135, 0.455),
        (0.065, 0.495), (0.0, 0.50),
        (-0.065, 0.495), (-0.135, 0.455), (-0.155, 0.38), (-0.135, 0.30),
        (-0.175, 0.24), (-0.20, 0.16), (-0.185, 0.07), (-0.11, 0.01),
    ]
    # Back & sides (rosewood) + Spruce top
    create_extruded_profile("BodyBackSides", body_pts, 0.10, m["rosewood"], bevel=0.008, loc=(0, 0, 0.065))
    create_extruded_profile("SoundboardTop", body_pts, 0.012, m["spruce"], bevel=0.003, loc=(0, 0, 0.165))

    # Soundhole & rosette
    add_cyl("Soundhole", 0.052, 0.052, 0.005, 24, (0, 0.35, 0.178), m["bed"], rot_deg=(90, 0, 0))
    add_torus("Rosette", 0.058, 0.004, 24, 8, (0, 0.35, 0.179), m["walnut"])

    # Bridge & saddle
    add_box("Bridge", (0.15, 0.032, 0.010), (0, 0.18, 0.180), m["rosewood"], bevel=0.002)
    add_box("Saddle", (0.076, 0.005, 0.005), (0, 0.184, 0.186), m["linen"])

    # Neck & fretboard
    add_box("NeckBack", (0.048, 0.44, 0.022), (0, 0.72, 0.145), m["walnut"], bevel=0.005)
    add_box("Fretboard", (0.050, 0.50, 0.008), (0, 0.69, 0.160), m["rosewood"], bevel=0.002)
    for fi in range(14):
        fy = 0.46 + fi * 0.033
        add_box(f"Fret_{fi}", (0.048, 0.0025, 0.003), (0, fy, 0.165), m["chrome"])

    # Headstock & 6 tuners
    add_box("Headstock", (0.076, 0.165, 0.016), (0, 1.02, 0.142), m["walnut"], bevel=0.004, rot_deg=(10, 0, 0))
    for side in (-1, 1):
        for ti in range(3):
            add_cyl(f"Tuner_{side}_{ti}", 0.008, 0.008, 0.022, 10, (side * 0.046, 0.97 + ti * 0.038, 0.136), m["chrome"], rot_deg=(0, 0, 90))
    export_glb("acoustic_guitar_wall.glb")


# ============================================================================
# 4. electric_guitar_wall.glb (Butterscotch/sunburst solid-body on wall mount)
# ============================================================================
def build_electric_guitar_wall():
    clear_scene()
    m = build_palette()
    add_box("WallPlate", (0.075, 0.105, 0.012), (0, 0.87, 0.006), m["walnut"], bevel=0.003)
    add_box("HangerStem", (0.016, 0.016, 0.09), (0, 0.87, 0.055), m["steel"])
    add_cyl("YokeL", 0.008, 0.008, 0.05, 10, (-0.023, 0.87, 0.105), m["steel"], rot_deg=(90, 0, 0))
    add_cyl("YokeR", 0.008, 0.008, 0.05, 10, (0.023, 0.87, 0.105), m["steel"], rot_deg=(90, 0, 0))

    body_pts = [
        (0.0, 0.00), (0.095, 0.01), (0.155, 0.065), (0.165, 0.155),
        (0.125, 0.23), (0.150, 0.31), (0.115, 0.39), (0.060, 0.365),
        (0.045, 0.41), (-0.045, 0.41), (-0.065, 0.385), (-0.125, 0.415),
        (-0.145, 0.31), (-0.125, 0.23), (-0.165, 0.155), (-0.155, 0.065), (-0.095, 0.01),
    ]
    create_extruded_profile("ElectricBody", body_pts, 0.044, m["butterscotch"], bevel=0.008, loc=(0, 0, 0.068))
    add_box("Pickguard", (0.14, 0.21, 0.004), (-0.02, 0.23, 0.113), m["linen"], bevel=0.002)
    add_box("BridgePlate", (0.075, 0.085, 0.008), (0, 0.13, 0.116), m["chrome"], bevel=0.001)
    add_box("PickupBridge", (0.072, 0.022, 0.010), (0, 0.20, 0.116), m["bed"])
    add_box("PickupNeck", (0.066, 0.020, 0.010), (0, 0.30, 0.116), m["chrome"])
    add_box("ControlPlate", (0.032, 0.12, 0.006), (0.085, 0.14, 0.115), m["chrome"])
    add_cyl("Knob1", 0.011, 0.010, 0.016, 12, (0.085, 0.16, 0.124), m["chrome"], rot_deg=(90, 0, 0))
    add_cyl("Knob2", 0.011, 0.010, 0.016, 12, (0.085, 0.11, 0.124), m["chrome"], rot_deg=(90, 0, 0))

    add_box("MapleNeck", (0.046, 0.46, 0.020), (0, 0.63, 0.098), m["oak"], bevel=0.004)
    for fi in range(14):
        add_box(f"Fret_{fi}", (0.044, 0.0022, 0.0025), (0, 0.42 + fi * 0.031, 0.110), m["chrome"])
    add_box("Headstock", (0.062, 0.16, 0.015), (-0.01, 0.93, 0.095), m["oak"], bevel=0.004)
    for ti in range(6):
        add_cyl(f"Peg_{ti}", 0.006, 0.006, 0.020, 10, (-0.042, 0.87 + ti * 0.023, 0.095), m["chrome"], rot_deg=(0, 0, 90))
    export_glb("electric_guitar_wall.glb")


# ============================================================================
# 5. tube_amp.glb (Boutique tweed combo guitar amp)
# ============================================================================
def build_tube_amp():
    clear_scene()
    m = build_palette()
    for sx in (-0.21, 0.21):
        for sz in (-0.09, 0.09):
            add_cyl(f"Foot_{sx}_{sz}", 0.018, 0.016, 0.016, 12, (sx, 0.008, sz), m["steel"])
    add_box("Cabinet", (0.52, 0.43, 0.26), (0, 0.231, 0), m["tweed"], bevel=0.012)
    add_box("Baffle", (0.465, 0.30, 0.018), (0, 0.195, 0.125), m["grille"], bevel=0.003)
    add_box("ControlPlate", (0.465, 0.064, 0.014), (0, 0.392, 0.126), m["chrome"], bevel=0.002)
    for i in range(6):
        kx = -0.17 + i * 0.058
        add_cyl(f"Knob_{i}", 0.011, 0.009, 0.018, 12, (kx, 0.392, 0.140), m["walnut"], rot_deg=(90, 0, 0))
    add_sphere("PilotLight", 0.009, 12, 8, (0.19, 0.392, 0.136), m["pilot"])
    add_box("Handle", (0.20, 0.022, 0.028), (0, 0.456, 0), m["rosewood"], bevel=0.005)
    for hx in (-0.105, 0.105):
        add_box(f"HandleCap_{hx}", (0.024, 0.014, 0.032), (hx, 0.450, 0), m["brass"], bevel=0.002)
    export_glb("tube_amp.glb")


# ============================================================================
# 6. floor_lamp.glb (Marble base, brass stem, warm linen drum shade)
# ============================================================================
def build_floor_lamp():
    clear_scene()
    m = build_palette()
    add_cyl("MarblePlinth", 0.175, 0.168, 0.036, 28, (0, 0.018, 0), m["marble"])
    add_cyl("Collar", 0.032, 0.024, 0.035, 16, (0, 0.053, 0), m["brass"])
    add_cyl("BrassStem", 0.010, 0.009, 1.18, 14, (0, 0.65, 0), m["brass"])
    add_sphere("Bulb", 0.034, 14, 10, (0, 1.35, 0), m["lamp_glow"])
    # Open hollow-feel drum shade using double thin ring wall
    add_cyl("DrumShadeOuter", 0.21, 0.165, 0.23, 28, (0, 1.38, 0), m["linen"])
    add_cyl("TopFinial", 0.014, 0.010, 0.024, 12, (0, 1.505, 0), m["brass"])
    export_glb("floor_lamp.glb")


# ============================================================================
# 7. studio_stool.glb (Turned wood seat, 4 splayed legs, brass ring)
# ============================================================================
def build_studio_stool():
    clear_scene()
    m = build_palette()
    for i in range(4):
        ang = math.radians(45 + i * 90)
        fx, fz = math.cos(ang) * 0.19, math.sin(ang) * 0.19
        tx, tz = math.cos(ang) * 0.08, math.sin(ang) * 0.08
        add_cyl(f"Glide_{i}", 0.015, 0.013, 0.012, 12, (fx, 0.006, fz), m["steel"])
        add_tube_between(f"Leg_{i}", (fx, 0.012, fz), (tx, 0.56, tz), 0.012, 0.011, 12, m["steel"])
    add_torus("FootRing", 0.155, 0.009, 24, 10, (0, 0.22, 0), m["brass"], rot_deg=(90, 0, 0))
    add_cyl("Spindle", 0.026, 0.026, 0.08, 16, (0, 0.58, 0), m["brass"])
    add_cyl("Seat", 0.185, 0.178, 0.044, 28, (0, 0.642, 0), m["walnut"])
    export_glb("studio_stool.glb")


# ============================================================================
# 8. potted_plant.glb (Ceramic pot on walnut stand + fiddle-leaf fig leaves)
# ============================================================================
def build_potted_plant():
    clear_scene()
    m = build_palette()
    for i in range(3):
        ang = math.radians(i * 120)
        fx, fz = math.cos(ang) * 0.16, math.sin(ang) * 0.16
        tx, tz = math.cos(ang) * 0.14, math.sin(ang) * 0.14
        add_tube_between(f"StandLeg_{i}", (fx, 0.0, fz), (tx, 0.36, tz), 0.015, 0.013, 10, m["walnut"])
    add_torus("StandRing", 0.152, 0.011, 22, 8, (0, 0.23, 0), m["walnut"], rot_deg=(90, 0, 0))
    add_cyl("CeramicPot", 0.145, 0.16, 0.31, 24, (0, 0.375, 0), m["ceramic"])
    add_cyl("SoilDisk", 0.145, 0.145, 0.02, 20, (0, 0.518, 0), m["soil"])

    stems = [
        ((0, 0.52, 0), (-0.04, 0.86, 0.03)),
        ((0.02, 0.52, -0.01), (0.08, 0.94, -0.02)),
        ((-0.02, 0.52, 0.02), (-0.02, 1.02, -0.05)),
    ]
    for idx, (p0, p1) in enumerate(stems):
        add_tube_between(f"Stem_{idx}", p0, p1, 0.012, 0.007, 8, m["foliage"])

    leaf_specs = [
        ((-0.06, 0.78, 0.08), (35, -35, 18), 0.11),
        ((0.10, 0.84, 0.07), (30, 42, -16), 0.12),
        ((-0.11, 0.90, -0.05), (28, -110, 20), 0.12),
        ((0.12, 0.95, -0.08), (32, 130, -18), 0.11),
        ((0.00, 1.00, 0.09), (24, 12, 10), 0.13),
        ((-0.07, 1.05, -0.06), (22, -140, 14), 0.11),
        ((0.06, 1.08, 0.01), (18, 70, -12), 0.10),
        ((-0.01, 1.12, -0.01), (14, 180, 5), 0.095),
    ]
    for idx, (loc, rot, rad) in enumerate(leaf_specs):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=rad)
        bmesh.ops.scale(bm, vec=(0.72, 1.25, 0.07), verts=bm.verts)
        link_obj(f"Leaf_{idx}", bm, m["foliage"], loc=loc, rot_deg=rot, smooth=True)
    export_glb("potted_plant.glb")


# ============================================================================
# 9. credenza_vinyl.glb (Walnut console, vinyl sleeves, books & brass metronome)
# ============================================================================
def build_credenza_vinyl():
    clear_scene()
    m = build_palette()
    leg_coords = [(-0.52, -0.15), (0.52, -0.15), (-0.52, 0.15), (0.52, 0.15)]
    for i, (lx, lz) in enumerate(leg_coords):
        add_cyl(f"Ferrule_{i}", 0.011, 0.010, 0.03, 10, (lx, 0.015, lz), m["brass"])
        add_tube_between(f"Leg_{i}", (lx, 0.03, lz), (lx * 0.95, 0.22, lz * 0.90), 0.014, 0.019, 12, m["walnut"])

    # Carcass panels (outer 1.20 x 0.44 x 0.42)
    add_box("Bottom", (1.20, 0.022, 0.42), (0, 0.231, 0), m["walnut"], bevel=0.004)
    add_box("Top", (1.20, 0.022, 0.42), (0, 0.649, 0), m["walnut"], bevel=0.004)
    add_box("Back", (1.18, 0.40, 0.018), (0, 0.44, -0.20), m["walnut"])
    add_box("SideL", (0.022, 0.40, 0.42), (-0.589, 0.44, 0), m["walnut"], bevel=0.004)
    add_box("SideR", (0.022, 0.40, 0.42), (0.589, 0.44, 0), m["walnut"], bevel=0.004)
    add_box("Divider1", (0.020, 0.40, 0.39), (-0.18, 0.44, 0), m["walnut"])
    add_box("Divider2", (0.020, 0.40, 0.39), (0.18, 0.44, 0), m["walnut"])

    # Left sliding cane door + brass pull
    add_box("DoorLeft", (0.37, 0.38, 0.018), (-0.385, 0.44, 0.19), m["linen"], bevel=0.003)
    add_cyl("PullL", 0.009, 0.009, 0.020, 12, (-0.25, 0.44, 0.205), m["brass"], rot_deg=(90, 0, 0))

    # Center shelf + stack of music theory books
    add_box("CenterShelf", (0.34, 0.018, 0.38), (0, 0.43, 0), m["walnut"])
    add_box("Book1", (0.22, 0.032, 0.28), (0, 0.258, 0.02), m["oak"], bevel=0.002)
    add_box("Book2", (0.20, 0.026, 0.26), (0.01, 0.288, 0.02), m["vinyl_c"], bevel=0.002)

    # Right vinyl record bay
    vinyl_mats = [m["vinyl_a"], m["vinyl_b"], m["vinyl_c"], m["vinyl_d"], m["oak"]]
    for vi in range(10):
        vx = 0.22 + vi * 0.031
        add_box(f"Vinyl_{vi}", (0.014, 0.315, 0.315), (vx, 0.40, 0.02), vinyl_mats[vi % len(vinyl_mats)])

    # Decorative pyramid metronome on top
    add_cyl("MetronomeBody", 0.055, 0.024, 0.20, 4, (-0.38, 0.76, 0.04), m["walnut"], rot_deg=(0, 45, 0), smooth=False)
    add_box("MetronomeFace", (0.032, 0.14, 0.005), (-0.38, 0.76, 0.075), m["brass"], rot_deg=(-8, 0, 0))
    export_glb("credenza_vinyl.glb")


# ============================================================================
# Render photorealistic wall_acoustic_slats.jpg (if needed)
# ============================================================================
def render_acoustic_slats_texture():
    out_jpg = os.path.join(OUT_TEXTURES, "wall_acoustic_slats.jpg")
    if os.path.exists(out_jpg):
        return
    clear_scene()
    # Charcoal acoustic felt backdrop
    felt = make_mat("Felt", "#1B1918", 0.94, 0.0)
    add_box("FeltBack", (2.4, 2.4, 0.04), (0, 0, -0.02), felt)

    # Procedural walnut wood shader with vertical grain variation per slat
    slat_mat = bpy.data.materials.new("WalnutSlat")
    slat_mat.use_nodes = True
    nt = slat_mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.42
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (14.0, 1.0, 1.5)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.5
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Distortion"].default_value = 1.6
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = srgb("#3A2112")
    ramp.color_ramp.elements[1].position = 0.74
    ramp.color_ramp.elements[1].color = srgb("#6E4326")
    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 20 vertical beveled walnut slats across 2.0m width
    n_slats = 20
    pitch = 2.0 / n_slats
    slat_w = pitch * 0.68
    for i in range(n_slats):
        x = -1.0 + (i + 0.5) * pitch
        add_box(f"Slat_{i}", (slat_w, 2.2, 0.032), (x, 0, 0.016), slat_mat, bevel=0.003, smooth=True)

    # Orthographic camera looking straight at XY in glTF (= XZ in Blender)
    cam_data = bpy.data.cameras.new("OrthoCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 2.0
    cam = bpy.data.objects.new("OrthoCam", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = t2b(0, 0, 2.0)
    cam.rotation_euler = Euler((math.radians(90), 0, 0), "XYZ")
    bpy.context.scene.camera = cam

    # Soft warm studio lighting
    world = bpy.data.worlds.new("WarmWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = srgb("#FFEAD0")
        bg.inputs["Strength"].default_value = 1.4

    sun_data = bpy.data.lights.new("Sun", type="SUN")
    sun_data.energy = 2.6
    sun_data.color = (1.0, 0.92, 0.80)
    sun = bpy.data.objects.new("Sun", sun_data)
    bpy.context.collection.objects.link(sun)
    sun.rotation_euler = Euler((math.radians(55), math.radians(15), math.radians(22)), "XYZ")

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items else "CYCLES"
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 1024
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 88
    scene.render.filepath = out_jpg
    bpy.ops.render.render(write_still=True)
    print("Rendered wall_acoustic_slats.jpg")


if __name__ == "__main__":
    build_fretboard_pedestal()
    build_chord_pedestal()
    build_acoustic_guitar_wall()
    build_electric_guitar_wall()
    build_tube_amp()
    build_floor_lamp()
    build_studio_stool()
    build_potted_plant()
    build_credenza_vinyl()
    render_acoustic_slats_texture()
