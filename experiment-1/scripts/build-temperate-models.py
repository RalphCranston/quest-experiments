import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

OUT_DIR = "/Users/christopherkeating/Documents/Quest Experiments/experiment-1/public/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.2, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def make_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.05
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def set_smooth(obj):
    if obj.type == "MESH":
        for poly in obj.data.polygons:
            poly.use_smooth = True


def join_and_clean(objs, name, parent=None):
    if not objs:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = name
    set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_balloon_capsule(
    name, p1, p2, r1, r2=None, segs=10, rings=6, mat=None, pinch_ends=True, parent=None
):
    """Create a smooth organic tapered balloon capsule between p1 and p2."""
    if r2 is None:
        r2 = r1
    p1 = Vector(p1)
    p2 = Vector(p2)
    vec = p2 - p1
    length = vec.length
    if length < 1e-5:
        length = 0.01
    mid = (p1 + p2) * 0.5

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)

    half_len = length * 0.5
    for v in bm.verts:
        z_norm = v.co.z  # -1..1
        # Taper profile along capsule
        t = (z_norm + 1.0) * 0.5
        rad = r1 * (1.0 - t) + r2 * t
        if pinch_ends:
            # Slight latex pinch near ends
            bulge = math.sin(t * math.pi) ** 0.35
            rad *= 0.45 + 0.55 * bulge
        v.co.x *= rad
        v.co.y *= rad
        # Stretch cylinder body, keep rounded cap feel
        cap_scale = (r1 + r2) * 0.5
        v.co.z = z_norm * (half_len + cap_scale * 0.35)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = mid
    if vec.length > 1e-5:
        obj.rotation_mode = "QUATERNION"
        obj.rotation_quaternion = vec.normalized().to_track_quat("Z", "Y")
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, loc, scale, mat, segs=10, rings=7, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    for v in bm.verts:
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def add_box(name, loc, size, mat, bevel=0.0, rot=(0, 0, 0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES")
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    # Apply transforms on mesh objects without hierarchies? Keep hierarchy intact for animated characters!
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_yup=True,
        export_apply=False,
        export_normals=True,
        export_materials="EXPORT",
    )
    tris = sum(
        len(o.data.polygons)
        for o in bpy.data.objects
        if o.type == "MESH"
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"Exported {filename}: {size_kb:.1f} KB, ~{tris} faces")


# ---------------------------------------------------------------------------
# 1. REALISTIC 9MM PISTOL (pointing along Blender +Y -> glTF -Z)
# ---------------------------------------------------------------------------
def build_pistol():
    clear_scene()
    slide_mat = make_mat("SlideSteel", (0.14, 0.16, 0.19), roughness=0.28, metallic=0.88)
    frame_mat = make_mat("PolymerFrame", (0.09, 0.09, 0.10), roughness=0.65, metallic=0.05)
    grip_mat = make_mat("WalnutGrip", (0.24, 0.13, 0.07), roughness=0.52, metallic=0.0)
    barrel_mat = make_mat("BarrelSteel", (0.35, 0.37, 0.40), roughness=0.22, metallic=0.92)
    sight_mat = make_mat("TritiumGreen", (0.2, 0.95, 0.35), roughness=0.15, metallic=0.0)

    # Frame & Dust Cover (+Y is forward barrel direction)
    add_box("Frame", (0, 0.03, 0.0), (0.028, 0.165, 0.022), frame_mat, bevel=0.003)
    # Under-barrel Picatinny rail notches
    for y in [0.07, 0.085, 0.10]:
        add_box(f"Rail_{y}", (0, y, -0.012), (0.022, 0.008, 0.005), frame_mat)

    # Ergonomic angled Grip (tilted backward -Y, downward -Z)
    add_box("GripCore", (0, -0.042, -0.058), (0.027, 0.044, 0.108), frame_mat, bevel=0.004, rot=(0.30, 0, 0))
    for side in [-1, 1]:
        add_box(
            f"GripPanel_{side}",
            (side * 0.013, -0.042, -0.058),
            (0.006, 0.036, 0.088),
            grip_mat,
            bevel=0.002,
            rot=(0.30, 0, 0),
        )
    # Mag baseplate
    add_box("MagBase", (0, -0.058, -0.112), (0.030, 0.048, 0.012), frame_mat, bevel=0.002, rot=(0.30, 0, 0))

    # Trigger guard & trigger
    add_box("GuardBottom", (0, 0.016, -0.034), (0.014, 0.044, 0.005), frame_mat, bevel=0.001)
    add_box("GuardFront", (0, 0.038, -0.019), (0.014, 0.006, 0.032), frame_mat, bevel=0.001)
    add_box("Trigger", (0, 0.010, -0.018), (0.005, 0.008, 0.022), barrel_mat, rot=(-0.35, 0, 0))

    # Machined Slide (with bevel + rear serrations)
    add_box("Slide", (0, 0.022, 0.024), (0.027, 0.185, 0.028), slide_mat, bevel=0.004)
    for i in range(6):
        add_box(f"Serr_{i}", (0, -0.055 + i * 0.007, 0.024), (0.0285, 0.0025, 0.020), frame_mat)

    # Ejection port & visible stainless barrel chamber
    add_box("Chamber", (0.003, 0.028, 0.029), (0.023, 0.030, 0.020), barrel_mat, bevel=0.002)

    # Muzzle barrel tip
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.0075, radius2=0.0075, depth=0.018)
    mesh = bpy.data.meshes.new("BarrelTip")
    bm.to_mesh(mesh)
    bm.free()
    tip = bpy.data.objects.new("BarrelTip", mesh)
    tip.location = (0, 0.116, 0.024)
    tip.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(tip)
    tip.data.materials.append(barrel_mat)
    set_smooth(tip)

    # 3-Dot Tritium Iron Sights
    for side in [-0.007, 0.007]:
        add_box(f"RearSight_{side}", (side, -0.058, 0.041), (0.006, 0.010, 0.008), slide_mat)
        add_sphere(f"RearDot_{side}", (side, -0.063, 0.042), (0.002, 0.001, 0.002), sight_mat, 6, 4)
    add_box("FrontSight", (0, 0.104, 0.042), (0.004, 0.010, 0.009), slide_mat)
    add_sphere("FrontDot", (0, 0.099, 0.043), (0.0022, 0.001, 0.0022), sight_mat, 6, 4)

    export_glb("pistol.glb")


# ---------------------------------------------------------------------------
# 2. REALISTIC PNW DOUGLAS FIR / PINE TREE (2 materials: TrunkMat & FoliageMat)
# ---------------------------------------------------------------------------
def build_pine_tree():
    clear_scene()
    trunk_mat = make_mat("TrunkMat", (0.28, 0.20, 0.14), roughness=0.88, metallic=0.0)
    foliage_mat = make_mat("FoliageMat", (0.14, 0.26, 0.16), roughness=0.78, metallic=0.0)

    # Tapered organic trunk with cylindrical UV unwrap
    bm = bmesh.new()
    segs = 10
    rings = 8
    verts_by_ring = []
    for r in range(rings):
        t = r / (rings - 1)
        z = t * 4.4
        # Root flare at bottom, gentle taper upward
        rad = 0.24 * (1.0 - 0.85 * t) + (0.12 * math.exp(-t * 8.0))
        lean_x = math.sin(t * 2.1) * 0.08
        ring_verts = []
        for s in range(segs):
            ang = (s / segs) * math.pi * 2.0
            wobble = 1.0 + 0.08 * math.sin(ang * 3.0 + t * 4.0)
            x = lean_x + math.cos(ang) * rad * wobble
            y = math.sin(ang) * rad * wobble
            ring_verts.append(bm.verts.new((x, y, z)))
        verts_by_ring.append(ring_verts)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for r in range(rings - 1):
        for s in range(segs):
            s_next = (s + 1) % segs
            v1 = verts_by_ring[r][s]
            v2 = verts_by_ring[r][s_next]
            v3 = verts_by_ring[r + 1][s_next]
            v4 = verts_by_ring[r + 1][s]
            f = bm.faces.new((v1, v2, v3, v4))
            u0 = (s / segs) * 2.0
            u1 = ((s + 1) / segs) * 2.0
            v0 = (r / (rings - 1)) * 4.0
            v1_uv = ((r + 1) / (rings - 1)) * 4.0
            uvs = [(u0, v0), (u1, v0), (u1, v1_uv), (u0, v1_uv)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    trunk_mesh = bpy.data.meshes.new("PineTrunk")
    bm.to_mesh(trunk_mesh)
    bm.free()
    trunk_obj = bpy.data.objects.new("PineTrunk", trunk_mesh)
    bpy.context.collection.objects.link(trunk_obj)
    trunk_obj.data.materials.append(trunk_mat)
    set_smooth(trunk_obj)

    # Organic layered bough cones with displaced uneven skirt edges
    bm_fol = bmesh.new()
    tiers = [
        (1.35, 1.35, 1.25, 0.0),
        (2.05, 1.15, 1.15, 0.35),
        (2.70, 0.94, 1.05, 0.7),
        (3.30, 0.74, 0.95, 1.1),
        (3.85, 0.54, 0.85, 1.5),
        (4.35, 0.34, 0.75, 0.2),
    ]
    for z_base, radius, height, rot_off in tiers:
        sub = bmesh.new()
        bmesh.ops.create_cone(
            sub, cap_ends=True, cap_tris=True, segments=11, radius1=radius, radius2=0.05, depth=height
        )
        for v in sub.verts:
            ang = math.atan2(v.co.y, v.co.x) + rot_off
            if v.co.z < 0:
                # Drooping uneven conifer boughs
                droop = 0.14 * math.sin(ang * 5.0) + 0.07 * math.cos(ang * 3.0)
                r_jit = 1.0 + 0.16 * math.sin(ang * 5.0 + z_base)
                v.co.x *= r_jit
                v.co.y *= r_jit
                v.co.z -= droop
            v.co.z += z_base + height * 0.45
        # Merge sub bmesh into bm_fol
        vert_map = {}
        for v in sub.verts:
            vert_map[v.index] = bm_fol.verts.new(v.co)
        for f in sub.faces:
            bm_fol.faces.new([vert_map[v.index] for v in f.verts])
        sub.free()

    fol_mesh = bpy.data.meshes.new("PineFoliage")
    bm_fol.to_mesh(fol_mesh)
    bm_fol.free()
    fol_obj = bpy.data.objects.new("PineFoliage", fol_mesh)
    bpy.context.collection.objects.link(fol_obj)
    fol_obj.data.materials.append(foliage_mat)
    set_smooth(fol_obj)

    export_glb("pine_tree.glb")


# ---------------------------------------------------------------------------
# 3. MOSS BOULDER, FALLEN LOG, FERN
# ---------------------------------------------------------------------------
def build_moss_boulder():
    clear_scene()
    rock_mat = make_mat("GraniteMat", (0.26, 0.28, 0.27), roughness=0.9)
    moss_mat = make_mat("MossMat", (0.18, 0.29, 0.16), roughness=0.85)

    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.55)
    for v in bm.verts:
        n = (
            1.0
            + 0.18 * math.sin(v.co.x * 5.2 + v.co.y * 3.1)
            + 0.14 * math.cos(v.co.z * 4.5 - v.co.x * 2.7)
        )
        v.co.x *= 1.25 * n
        v.co.y *= 1.05 * n
        v.co.z = max(-0.08, v.co.z * 0.72 * n + 0.26)
    mesh = bpy.data.meshes.new("MossBoulder")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("MossBoulder", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(rock_mat)
    set_smooth(obj)

    # Moss cap
    bm2 = bmesh.new()
    bmesh.ops.create_icosphere(bm2, subdivisions=2, radius=0.45)
    for v in bm2.verts:
        v.co.x *= 1.15
        v.co.y *= 0.95
        v.co.z = v.co.z * 0.25 + 0.44
    m2 = bpy.data.meshes.new("MossCap")
    bm2.to_mesh(m2)
    bm2.free()
    o2 = bpy.data.objects.new("MossCap", m2)
    bpy.context.collection.objects.link(o2)
    o2.data.materials.append(moss_mat)
    set_smooth(o2)

    export_glb("moss_boulder.glb")


def build_fallen_log():
    clear_scene()
    log_mat = make_mat("LogBarkMat", (0.24, 0.17, 0.12), roughness=0.9)
    moss_mat = make_mat("LogMossMat", (0.20, 0.31, 0.17), roughness=0.85)

    bm = bmesh.new()
    segs = 10
    rings = 8
    verts = []
    for r in range(rings):
        t = (r / (rings - 1)) - 0.5
        x = t * 2.2
        bend_y = math.sin(t * 2.5) * 0.12
        rad = 0.22 * (1.0 - 0.15 * t)
        ring = []
        for s in range(segs):
            ang = (s / segs) * math.pi * 2.0
            w = 1.0 + 0.07 * math.sin(ang * 4.0 + t * 5.0)
            ring.append(bm.verts.new((x, bend_y + math.cos(ang) * rad * w, 0.18 + math.sin(ang) * rad * w)))
        verts.append(ring)
    for r in range(rings - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((verts[r][s], verts[r][sn], verts[r + 1][sn], verts[r + 1][s]))
    # Cap ends
    bm.faces.new(reversed(verts[0]))
    bm.faces.new(verts[-1])

    mesh = bpy.data.meshes.new("FallenLog")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("FallenLog", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(log_mat)
    set_smooth(obj)

    # Moss strip on top
    add_balloon_capsule("LogMoss", (-0.65, 0.04, 0.34), (0.55, -0.02, 0.32), 0.12, 0.09, 8, 5, moss_mat)
    export_glb("fallen_log.glb")


def build_fern():
    clear_scene()
    fern_mat = make_mat("FernMat", (0.20, 0.36, 0.18), roughness=0.72)

    bm = bmesh.new()
    frond_count = 10
    for i in range(frond_count):
        ang = (i / frond_count) * math.pi * 2.0 + (i % 2) * 0.25
        arch_len = 0.55 + (i % 3) * 0.08
        arch_h = 0.32 + (i % 2) * 0.10
        segs = 5
        ring_pairs = []
        for s in range(segs):
            t = s / (segs - 1)
            dist = t * arch_len
            z = math.sin(t * math.pi * 0.72) * arch_h + (1.0 - t) * 0.05
            w = math.sin(t * math.pi * 0.88 + 0.15) * 0.085
            cx = math.cos(ang) * dist
            cy = math.sin(ang) * dist
            px = -math.sin(ang) * w
            py = math.cos(ang) * w
            vL = bm.verts.new((cx - px, cy - py, z))
            vR = bm.verts.new((cx + px, cy + py, z))
            ring_pairs.append((vL, vR))
        for s in range(segs - 1):
            aL, aR = ring_pairs[s]
            bL, bR = ring_pairs[s + 1]
            bm.faces.new((aL, aR, bR, bL))

    mesh = bpy.data.meshes.new("Fern")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("Fern", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(fern_mat)
    set_smooth(obj)
    export_glb("fern.glb")


# ---------------------------------------------------------------------------
# 4. BALLOON WHITETAIL BUCK & DOE (facing Blender -Y -> glTF +Z forward!)
# Articulated hierarchy:
#   Torso -> NeckPivot -> HeadPivot -> (EarL, EarR, Antlers)
#         -> TailPivot
#         -> LegLF -> KneeLF, LegRF -> KneeRF, LegLH -> KneeLH, LegRH -> KneeRH
# ---------------------------------------------------------------------------
def build_deer(is_buck=True):
    clear_scene()
    coat_col = (0.46, 0.31, 0.19) if is_buck else (0.50, 0.35, 0.23)
    coat_mat = make_mat("DeerCoat", coat_col, roughness=0.22)
    white_mat = make_mat("DeerWhite", (0.90, 0.88, 0.84), roughness=0.25)
    dark_mat = make_mat("DeerDark", (0.10, 0.08, 0.07), roughness=0.18)
    antler_mat = make_mat("AntlerMat", (0.76, 0.69, 0.54), roughness=0.32)

    # Torso centered at stand height 0.82
    torso = make_empty("Torso", (0, 0, 0.82))
    torso_parts = [
        add_balloon_capsule("Ribcage", (0, -0.05, 0.0), (0, -0.34, 0.04), 0.20, 0.19, 12, 7, coat_mat),
        add_balloon_capsule("Flanks", (0, 0.32, 0.02), (0, -0.05, 0.0), 0.18, 0.20, 12, 7, coat_mat),
        add_balloon_capsule("Belly", (0, 0.24, -0.10), (0, -0.26, -0.08), 0.11, 0.13, 8, 5, white_mat),
        add_balloon_capsule("Throat", (0, -0.34, -0.03), (0, -0.44, 0.14), 0.09, 0.07, 8, 5, white_mat),
    ]
    join_and_clean(torso_parts, "TorsoMesh", parent=torso)

    # Neck & Head (-Y is forward!)
    neck_pivot = make_empty("NeckPivot", (0, -0.34, 0.08), parent=torso)
    add_balloon_capsule("NeckMesh", (0, 0, 0), (0, -0.14, 0.34), 0.11, 0.085, 10, 6, coat_mat, parent=neck_pivot)

    head_pivot = make_empty("HeadPivot", (0, -0.15, 0.35), parent=neck_pivot)
    head_parts = [
        add_sphere("Skull", (0, -0.04, 0.02), (0.095, 0.125, 0.095), coat_mat, 10, 6),
        add_balloon_capsule("Snout", (0, -0.08, 0.0), (0, -0.24, -0.04), 0.075, 0.042, 10, 5, coat_mat),
        add_sphere("Nose", (0, -0.25, -0.04), (0.026, 0.024, 0.022), dark_mat, 8, 5),
        add_sphere("EyeL", (-0.068, -0.09, 0.035), (0.016, 0.018, 0.018), dark_mat, 6, 4),
        add_sphere("EyeR", (0.068, -0.09, 0.035), (0.016, 0.018, 0.018), dark_mat, 6, 4),
    ]
    join_and_clean(head_parts, "HeadMesh", parent=head_pivot)

    # Ears
    for side_lbl, sx in [("EarL", -1), ("EarR", 1)]:
        ep = make_empty(side_lbl, (sx * 0.07, 0.03, 0.08), parent=head_pivot)
        add_balloon_capsule(
            f"{side_lbl}Mesh", (0, 0, 0), (sx * 0.09, 0.05, 0.11), 0.034, 0.016, 8, 5, coat_mat, parent=ep
        )

    # Sculpted branching antlers for Buck
    if is_buck:
        ant_root = make_empty("Antlers", (0, 0.01, 0.10), parent=head_pivot)
        ant_parts = []
        for s in [-1, 1]:
            ant_parts.extend([
                add_balloon_capsule(f"Ped_{s}", (s * 0.04, 0, 0), (s * 0.14, 0.05, 0.15), 0.022, 0.018, 8, 4, antler_mat),
                add_balloon_capsule(f"Main_{s}", (s * 0.14, 0.05, 0.15), (s * 0.22, -0.05, 0.30), 0.018, 0.014, 8, 4, antler_mat),
                add_balloon_capsule(f"Tip_{s}", (s * 0.22, -0.05, 0.30), (s * 0.14, -0.14, 0.41), 0.014, 0.008, 8, 4, antler_mat),
                add_balloon_capsule(f"Brow_{s}", (s * 0.10, 0.03, 0.10), (s * 0.09, -0.09, 0.21), 0.013, 0.007, 6, 4, antler_mat),
                add_balloon_capsule(f"G2_{s}", (s * 0.18, 0.0, 0.22), (s * 0.17, -0.04, 0.37), 0.013, 0.007, 6, 4, antler_mat),
            ])
        join_and_clean(ant_parts, "AntlersMesh", parent=ant_root)

    # White-underside Tail (+Y is back)
    tail_pivot = make_empty("TailPivot", (0, 0.38, 0.08), parent=torso)
    tail_parts = [
        add_balloon_capsule("TailTop", (0, 0, 0), (0, 0.14, 0.08), 0.042, 0.018, 8, 4, coat_mat),
        add_balloon_capsule("TailUnder", (0, 0.01, -0.02), (0, 0.13, 0.05), 0.035, 0.014, 8, 4, white_mat),
    ]
    join_and_clean(tail_parts, "TailMesh", parent=tail_pivot)

    # 4 Articulated 2-segment balloon legs with pinched knees + hooves
    leg_specs = [
        ("LF", -0.13, -0.26),
        ("RF", 0.13, -0.26),
        ("LH", -0.13, 0.28),
        ("RH", 0.13, 0.28),
    ]
    for code, lx, ly in leg_specs:
        hip = make_empty(f"Leg{code}", (lx, ly, -0.06), parent=torso)
        add_balloon_capsule(f"Upper{code}", (0, 0, 0), (0, 0, -0.36), 0.055, 0.040, 8, 5, coat_mat, parent=hip)
        knee = make_empty(f"Knee{code}", (0, 0, -0.36), parent=hip)
        lower_parts = [
            add_sphere(f"Joint{code}", (0, 0, 0), (0.042, 0.042, 0.042), coat_mat, 8, 5),
            add_balloon_capsule(f"Lower{code}", (0, 0, 0), (0, 0, -0.36), 0.036, 0.028, 8, 5, coat_mat),
            add_sphere(f"Hoof{code}", (0, -0.01, -0.38), (0.032, 0.040, 0.030), dark_mat, 8, 5),
        ]
        join_and_clean(lower_parts, f"Lower{code}Mesh", parent=knee)

    export_glb("buck.glb" if is_buck else "doe.glb")


# ---------------------------------------------------------------------------
# 5. BALLOON GRIZZLY BEAR (facing Blender -Y -> glTF +Z forward!)
# ---------------------------------------------------------------------------
def build_bear():
    clear_scene()
    fur_mat = make_mat("BearFur", (0.16, 0.10, 0.06), roughness=0.22)
    snout_mat = make_mat("BearSnout", (0.32, 0.22, 0.15), roughness=0.26)
    claw_mat = make_mat("BearClaw", (0.06, 0.05, 0.04), roughness=0.18)
    teeth_mat = make_mat("BearTeeth", (0.96, 0.94, 0.88), roughness=0.2)
    mouth_mat = make_mat("BearMouth", (0.50, 0.06, 0.14), roughness=0.3)
    eye_mat = make_mat("BearEye", (0.98, 0.65, 0.12), roughness=0.12)

    torso = make_empty("Torso", (0, 0, 0.92))
    torso_parts = [
        add_balloon_capsule("Barrel", (0, 0.42, 0.0), (0, -0.42, 0.02), 0.36, 0.38, 12, 7, fur_mat),
        add_sphere("ShoulderHump", (0, -0.22, 0.24), (0.36, 0.34, 0.30), fur_mat, 10, 6),
        add_sphere("TailStub", (0, 0.54, 0.12), (0.09, 0.09, 0.09), fur_mat, 8, 5),
    ]
    join_and_clean(torso_parts, "BearTorsoMesh", parent=torso)

    neck = make_empty("NeckPivot", (0, -0.45, 0.14), parent=torso)
    head = make_empty("HeadPivot", (0, -0.14, 0.06), parent=neck)

    head_parts = [
        add_sphere("BearSkull", (0, 0, 0), (0.28, 0.29, 0.25), fur_mat, 12, 7),
        add_balloon_capsule("BearSnoutMesh", (0, -0.12, -0.02), (0, -0.32, -0.06), 0.15, 0.11, 10, 5, snout_mat),
        add_sphere("BearNose", (0, -0.34, -0.03), (0.058, 0.045, 0.042), claw_mat, 8, 5),
        add_sphere("BearEarL", (-0.21, 0.08, 0.21), (0.075, 0.045, 0.075), fur_mat, 8, 5),
        add_sphere("BearEarR", (0.21, 0.08, 0.21), (0.075, 0.045, 0.075), fur_mat, 8, 5),
        add_sphere("UpperFangL", (-0.065, -0.27, -0.10), (0.018, 0.018, 0.042), teeth_mat, 6, 4),
        add_sphere("UpperFangR", (0.065, -0.27, -0.10), (0.018, 0.018, 0.042), teeth_mat, 6, 4),
    ]
    join_and_clean(head_parts, "BearHeadMesh", parent=head)

    # Separate Eyes so Three.js can glow them red when enraged!
    add_sphere("EyeL", (-0.11, -0.22, 0.08), (0.028, 0.026, 0.026), eye_mat, 6, 4, parent=head)
    add_sphere("EyeR", (0.11, -0.22, 0.08), (0.028, 0.026, 0.026), eye_mat, 6, 4, parent=head)

    # Articulated roaring JawPivot
    jaw = make_empty("JawPivot", (0, -0.14, -0.10), parent=head)
    jaw_parts = [
        add_balloon_capsule("LowerJaw", (0, 0, 0), (0, -0.18, -0.03), 0.11, 0.08, 8, 5, snout_mat),
        add_sphere("Tongue", (0, -0.09, 0.03), (0.06, 0.08, 0.025), mouth_mat, 6, 4),
        add_sphere("LowerFangL", (-0.055, -0.14, 0.035), (0.015, 0.015, 0.036), teeth_mat, 6, 4),
        add_sphere("LowerFangR", (0.055, -0.14, 0.035), (0.015, 0.015, 0.036), teeth_mat, 6, 4),
    ]
    join_and_clean(jaw_parts, "BearJawMesh", parent=jaw)

    # 4 Thick Clawed Limbs
    for code, lx, ly in [("LF", -0.27, -0.30), ("RF", 0.27, -0.30), ("LH", -0.27, 0.34), ("RH", 0.27, 0.34)]:
        hip = make_empty(f"Leg{code}", (lx, ly, -0.12), parent=torso)
        add_balloon_capsule(f"BearUpper{code}", (0, 0, 0), (0, 0, -0.38), 0.13, 0.11, 8, 5, fur_mat, parent=hip)
        knee = make_empty(f"Knee{code}", (0, 0, -0.38), parent=hip)
        lower_parts = [
            add_balloon_capsule(f"BearLower{code}", (0, 0, 0), (0, 0, -0.34), 0.105, 0.095, 8, 5, fur_mat),
            add_sphere(f"BearPaw{code}", (0, -0.05, -0.36), (0.12, 0.16, 0.075), fur_mat, 8, 5),
        ]
        for cx in [-0.05, 0, 0.05]:
            lower_parts.append(add_sphere(f"Claw{code}_{cx}", (cx, -0.20, -0.38), (0.016, 0.045, 0.016), claw_mat, 5, 4))
        join_and_clean(lower_parts, f"BearLower{code}Mesh", parent=knee)

    export_glb("bear.glb")


# ---------------------------------------------------------------------------
# 6. BALLOON SQUIRREL & RABBIT (facing Blender -Y -> glTF +Z forward!)
# ---------------------------------------------------------------------------
def build_squirrel():
    clear_scene()
    fur_mat = make_mat("SquirrelFur", (0.68, 0.34, 0.12), roughness=0.22)
    belly_mat = make_mat("SquirrelBelly", (0.92, 0.86, 0.76), roughness=0.25)
    dark_mat = make_mat("SquirrelDark", (0.08, 0.06, 0.05), roughness=0.18)

    body = make_empty("Body", (0, 0, 0.24))
    body_parts = [
        add_balloon_capsule("SqTorso", (0, 0.12, -0.02), (0, -0.12, 0.04), 0.11, 0.10, 10, 6, fur_mat),
        add_sphere("SqBelly", (0, -0.04, -0.02), (0.085, 0.11, 0.07), belly_mat, 8, 5),
    ]
    join_and_clean(body_parts, "SquirrelBodyMesh", parent=body)

    head = make_empty("HeadPivot", (0, -0.13, 0.08), parent=body)
    head_parts = [
        add_sphere("SqHead", (0, -0.04, 0.04), (0.085, 0.095, 0.082), fur_mat, 10, 6),
        add_sphere("SqNose", (0, -0.13, 0.03), (0.020, 0.018, 0.018), dark_mat, 6, 4),
        add_sphere("SqEyeL", (-0.055, -0.07, 0.065), (0.016, 0.016, 0.016), dark_mat, 6, 4),
        add_sphere("SqEyeR", (0.055, -0.07, 0.065), (0.016, 0.016, 0.016), dark_mat, 6, 4),
        add_balloon_capsule("SqEarL", (-0.05, 0.01, 0.10), (-0.07, 0.03, 0.18), 0.022, 0.010, 6, 4, fur_mat),
        add_balloon_capsule("SqEarR", (0.05, 0.01, 0.10), (0.07, 0.03, 0.18), 0.022, 0.010, 6, 4, fur_mat),
    ]
    join_and_clean(head_parts, "SquirrelHeadMesh", parent=head)

    # Big iconic curled bushy S-tail
    tail = make_empty("TailPivot", (0, 0.14, 0.02), parent=body)
    tail_parts = [
        add_balloon_capsule("Tail1", (0, 0, 0), (0, 0.12, 0.18), 0.065, 0.095, 8, 5, fur_mat),
        add_balloon_capsule("Tail2", (0, 0.12, 0.18), (0, 0.04, 0.36), 0.095, 0.11, 8, 5, fur_mat),
        add_sphere("TailTip", (0, -0.02, 0.40), (0.085, 0.095, 0.085), fur_mat, 8, 5),
    ]
    join_and_clean(tail_parts, "SquirrelTailMesh", parent=tail)

    for code, lx, ly in [("LF", -0.08, -0.09), ("RF", 0.08, -0.09), ("LH", -0.09, 0.09), ("RH", 0.09, 0.09)]:
        leg = make_empty(f"Leg{code}", (lx, ly, -0.05), parent=body)
        add_balloon_capsule(f"SqLeg{code}", (0, 0, 0), (0, -0.01, -0.17), 0.034, 0.024, 6, 4, fur_mat, parent=leg)

    export_glb("squirrel.glb")


def build_rabbit():
    clear_scene()
    coat_mat = make_mat("RabbitCoat", (0.74, 0.66, 0.56), roughness=0.22)
    inner_mat = make_mat("RabbitInner", (0.94, 0.66, 0.72), roughness=0.25)
    white_mat = make_mat("RabbitWhite", (0.96, 0.96, 0.95), roughness=0.22)
    dark_mat = make_mat("RabbitDark", (0.08, 0.06, 0.05), roughness=0.18)

    body = make_empty("Body", (0, 0, 0.24))
    body_parts = [
        add_balloon_capsule("RbTorso", (0, 0.14, 0.0), (0, -0.12, 0.02), 0.135, 0.11, 10, 6, coat_mat),
        add_sphere("RbChest", (0, -0.08, -0.01), (0.10, 0.10, 0.09), white_mat, 8, 5),
    ]
    join_and_clean(body_parts, "RabbitBodyMesh", parent=body)

    head = make_empty("HeadPivot", (0, -0.14, 0.08), parent=body)
    head_parts = [
        add_sphere("RbHead", (0, -0.03, 0.04), (0.095, 0.11, 0.092), coat_mat, 10, 6),
        add_sphere("RbNose", (0, -0.135, 0.03), (0.022, 0.018, 0.018), inner_mat, 6, 4),
        add_sphere("RbEyeL", (-0.065, -0.07, 0.065), (0.017, 0.018, 0.018), dark_mat, 6, 4),
        add_sphere("RbEyeR", (0.065, -0.07, 0.065), (0.017, 0.018, 0.018), dark_mat, 6, 4),
    ]
    join_and_clean(head_parts, "RabbitHeadMesh", parent=head)

    for side_lbl, sx in [("EarL", -1), ("EarR", 1)]:
        ep = make_empty(side_lbl, (sx * 0.045, 0.01, 0.11), parent=head)
        ear_parts = [
            add_balloon_capsule(f"RbOuter_{side_lbl}", (0, 0, 0), (sx * 0.035, 0.04, 0.23), 0.030, 0.020, 8, 5, coat_mat),
            add_balloon_capsule(f"RbInner_{side_lbl}", (0, -0.012, 0.02), (sx * 0.032, 0.022, 0.20), 0.018, 0.012, 6, 4, inner_mat),
        ]
        join_and_clean(ear_parts, f"Rabbit{side_lbl}Mesh", parent=ep)

    tail = make_empty("TailPivot", (0, 0.17, 0.02), parent=body)
    add_sphere("CottonTail", (0, 0.04, 0.02), (0.062, 0.065, 0.062), white_mat, 8, 5, parent=tail)

    for code, lx, ly, rad in [
        ("LF", -0.08, -0.10, 0.032),
        ("RF", 0.08, -0.10, 0.032),
        ("LH", -0.10, 0.10, 0.052),
        ("RH", 0.10, 0.10, 0.052),
    ]:
        leg = make_empty(f"Leg{code}", (lx, ly, -0.05), parent=body)
        add_balloon_capsule(f"RbLeg{code}", (0, 0, 0), (0, -0.03, -0.17), rad, 0.028, 6, 4, coat_mat, parent=leg)

    export_glb("rabbit.glb")


# ---------------------------------------------------------------------------
# 7. ADDITIONAL FOREST OBJECTS (Stump, Bush, Mushroom Cluster, Tall Grass)
# ---------------------------------------------------------------------------
def build_tree_stump():
    clear_scene()
    trunk_mat = make_mat("TrunkMat", (0.28, 0.20, 0.14), roughness=0.88, metallic=0.0)
    top_mat = make_mat("StumpTopMat", (0.62, 0.48, 0.31), roughness=0.78, metallic=0.0)
    moss_mat = make_mat("StumpMossMat", (0.19, 0.32, 0.16), roughness=0.86, metallic=0.0)

    # Tapered bark side with 5-lobe root buttress flare & cylindrical UV unwrap
    bm = bmesh.new()
    segs = 15
    rings = 6
    verts_by_ring = []
    height = 0.58
    for r in range(rings):
        t = r / (rings - 1)
        z = t * height
        # Top radius ~0.28, root buttresses flare to ~0.48 at bottom
        root_flare = 0.18 * math.exp(-t * 4.5)
        ring_verts = []
        for s in range(segs):
            ang = (s / segs) * math.pi * 2.0
            lobe = 1.0 + 0.28 * math.exp(-t * 4.2) * max(0.0, math.sin(ang * 5.0 + 0.3))
            bark_rib = 1.0 + 0.04 * math.sin(ang * 10.0 + t * 2.0)
            rad = (0.30 - 0.02 * t + root_flare) * lobe * bark_rib
            x = math.cos(ang) * rad
            y = math.sin(ang) * rad
            ring_verts.append(bm.verts.new((x, y, z)))
        verts_by_ring.append(ring_verts)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for r in range(rings - 1):
        for s in range(segs):
            s_next = (s + 1) % segs
            v1 = verts_by_ring[r][s]
            v2 = verts_by_ring[r][s_next]
            v3 = verts_by_ring[r + 1][s_next]
            v4 = verts_by_ring[r + 1][s]
            f = bm.faces.new((v1, v2, v3, v4))
            u0 = (s / segs) * 2.0
            u1 = ((s + 1) / segs) * 2.0
            v0 = (r / (rings - 1)) * 1.5
            v1_uv = ((r + 1) / (rings - 1)) * 1.5
            for loop, uv in zip(f.loops, [(u0, v0), (u1, v0), (u1, v1_uv), (u0, v1_uv)]):
                loop[uv_layer].uv = uv

    bark_mesh = bpy.data.meshes.new("StumpBark")
    bm.to_mesh(bark_mesh)
    bm.free()
    bark_obj = bpy.data.objects.new("StumpBark", bark_mesh)
    bpy.context.collection.objects.link(bark_obj)
    bark_obj.data.materials.append(trunk_mat)
    set_smooth(bark_obj)

    # Slightly uneven saw-cut heartwood top cap
    bm_top = bmesh.new()
    top_ring = []
    outer_ring = []
    for s in range(segs):
        ang = (s / segs) * math.pi * 2.0
        bark_rib = 1.0 + 0.04 * math.sin(ang * 10.0 + 2.0)
        rad_out = 0.28 * bark_rib
        rad_in = 0.24 * bark_rib
        z_cut = height + 0.015 * math.sin(ang * 2.0)
        outer_ring.append(bm_top.verts.new((math.cos(ang) * rad_out, math.sin(ang) * rad_out, z_cut)))
        top_ring.append(bm_top.verts.new((math.cos(ang) * rad_in, math.sin(ang) * rad_in, z_cut + 0.014)))
    center_v = bm_top.verts.new((0.0, 0.0, height + 0.018))
    for s in range(segs):
        sn = (s + 1) % segs
        bm_top.faces.new((outer_ring[s], outer_ring[sn], top_ring[sn], top_ring[s]))
        bm_top.faces.new((top_ring[s], top_ring[sn], center_v))
    top_mesh = bpy.data.meshes.new("StumpTop")
    bm_top.to_mesh(top_mesh)
    bm_top.free()
    top_obj = bpy.data.objects.new("StumpTop", top_mesh)
    bpy.context.collection.objects.link(top_obj)
    top_obj.data.materials.append(top_mat)
    set_smooth(top_obj)

    # Mossy patch hugging one side of root flare
    moss_parts = [
        add_sphere("StumpMoss1", (0.29, 0.14, 0.10), (0.16, 0.14, 0.09), moss_mat, 8, 5),
        add_sphere("StumpMoss2", (0.23, 0.24, 0.07), (0.12, 0.11, 0.07), moss_mat, 8, 5),
    ]
    join_and_clean(moss_parts, "StumpMoss")

    export_glb("tree_stump.glb")


def build_forest_bush():
    clear_scene()
    dark_mat = make_mat("BushDarkMat", (0.12, 0.24, 0.13), roughness=0.80)
    leaf_mat = make_mat("BushLeafMat", (0.19, 0.34, 0.17), roughness=0.76)
    stem_mat = make_mat("TrunkMat", (0.28, 0.20, 0.14), roughness=0.88)

    # Woody base stems merged into 1 mesh
    stems = [
        add_balloon_capsule("Stem1", (0, 0, 0.0), (-0.18, -0.10, 0.42), 0.035, 0.018, 6, 4, stem_mat, pinch_ends=False),
        add_balloon_capsule("Stem2", (0, 0, 0.0), (0.20, 0.08, 0.45), 0.035, 0.018, 6, 4, stem_mat, pinch_ends=False),
        add_balloon_capsule("Stem3", (0, 0, 0.0), (0.04, -0.20, 0.38), 0.032, 0.016, 6, 4, stem_mat, pinch_ends=False),
    ]
    join_and_clean(stems, "BushStems")

    def make_cluster(name, specs, mat):
        bm = bmesh.new()
        for cx, cy, cz, rx, ry, rz, phase in specs:
            sub = bmesh.new()
            bmesh.ops.create_icosphere(sub, subdivisions=1, radius=1.0)
            vmap = {}
            for v in sub.verts:
                disp = 1.0 + 0.18 * math.sin(v.co.x * 4.5 + phase) + 0.14 * math.cos(v.co.y * 5.0 - v.co.z * 3.5)
                px = cx + v.co.x * rx * disp
                py = cy + v.co.y * ry * disp
                pz = max(0.05, cz + v.co.z * rz * disp)
                vmap[v.index] = bm.verts.new((px, py, pz))
            for f in sub.faces:
                bm.faces.new([vmap[v.index] for v in f.verts])
            sub.free()
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat)
        set_smooth(obj)
        return obj

    dark_specs = [
        (0.0, 0.0, 0.38, 0.44, 0.40, 0.34, 0.2),
        (-0.36, 0.14, 0.32, 0.32, 0.30, 0.28, 1.3),
        (0.36, -0.14, 0.30, 0.32, 0.30, 0.26, 2.4),
        (0.10, 0.34, 0.34, 0.30, 0.28, 0.28, 3.5),
    ]
    leaf_specs = [
        (-0.22, -0.26, 0.48, 0.30, 0.28, 0.26, 0.7),
        (0.24, 0.22, 0.54, 0.32, 0.28, 0.28, 1.9),
        (0.0, -0.02, 0.72, 0.34, 0.32, 0.30, 2.8),
        (-0.32, 0.02, 0.56, 0.26, 0.25, 0.24, 4.1),
    ]
    make_cluster("BushDark", dark_specs, dark_mat)
    make_cluster("BushLeaf", leaf_specs, leaf_mat)

    export_glb("forest_bush.glb")


def build_mushroom_cluster():
    clear_scene()
    stem_mat = make_mat("StemMat", (0.84, 0.78, 0.66), roughness=0.65)
    cap_mat = make_mat("CapMat", (0.62, 0.28, 0.14), roughness=0.52)

    mushrooms = [
        ((0.0, 0.0, 0.0), 0.27, 0.026, 0.115, (0.06, -0.04, 0.0)),
        ((-0.11, 0.07, 0.0), 0.20, 0.020, 0.085, (-0.12, 0.10, 0.0)),
        ((0.10, 0.05, 0.0), 0.16, 0.017, 0.072, (0.14, 0.08, 0.0)),
        ((0.03, -0.10, 0.0), 0.14, 0.015, 0.062, (-0.08, -0.14, 0.0)),
    ]

    stem_objs = []
    cap_objs = []
    for idx, (base, h, sr, cr, lean) in enumerate(mushrooms):
        bx, by, bz = base
        tx = bx + lean[0] * 0.35
        ty = by + lean[1] * 0.35
        tz = bz + h
        stem_objs.append(
            add_balloon_capsule(f"MStem_{idx}", (bx, by, bz), (tx, ty, tz), sr * 1.15, sr * 0.85, 7, 4, stem_mat, pinch_ends=False)
        )

        # Organic domed cap
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=5, radius=1.0)
        for v in bm.verts:
            v.co.x *= cr
            v.co.y *= cr
            if v.co.z < 0:
                v.co.z *= cr * 0.18
            else:
                v.co.z *= cr * 0.62
        mesh = bpy.data.meshes.new(f"MCapMesh_{idx}")
        bm.to_mesh(mesh)
        bm.free()
        cap = bpy.data.objects.new(f"MCap_{idx}", mesh)
        cap.location = (tx, ty, tz)
        cap.rotation_euler = (-lean[1] * 1.2, lean[0] * 1.2, 0.0)
        bpy.context.collection.objects.link(cap)
        cap.data.materials.append(cap_mat)
        set_smooth(cap)
        cap_objs.append(cap)

    join_and_clean(stem_objs, "MushroomStems")
    join_and_clean(cap_objs, "MushroomCaps")
    export_glb("mushroom_cluster.glb")


def build_tall_grass():
    clear_scene()
    grass_mat = make_mat("GrassMat", (0.22, 0.36, 0.17), roughness=0.72)
    flower_mat = make_mat("FlowerMat", (0.88, 0.84, 0.62), roughness=0.55)

    bm = bmesh.new()
    blade_count = 12
    flower_tips = []
    for i in range(blade_count):
        ang = (i / blade_count) * math.pi * 2.0 + (i % 3) * 0.22
        r0 = 0.03 + (i % 4) * 0.025
        bx = math.cos(ang) * r0
        by = math.sin(ang) * r0
        h = 0.30 + (i % 4) * 0.045
        arch = 0.12 + (i % 3) * 0.05
        segs = 4
        ring_pairs = []
        for s in range(segs):
            t = s / (segs - 1)
            reach = t * t * arch
            z = t * h
            w = 0.026 * (1.0 - 0.82 * t)
            cx = bx + math.cos(ang) * reach
            cy = by + math.sin(ang) * reach
            px = -math.sin(ang) * w
            py = math.cos(ang) * w
            ring_pairs.append((
                bm.verts.new((cx - px, cy - py, z)),
                bm.verts.new((cx + px, cy + py, z)),
            ))
        for s in range(segs - 1):
            aL, aR = ring_pairs[s]
            bL, bR = ring_pairs[s + 1]
            bm.faces.new((aL, aR, bR, bL))
        if i in (1, 5, 9):
            fx = bx + math.cos(ang) * arch
            fy = by + math.sin(ang) * arch
            flower_tips.append((fx, fy, h))

    g_mesh = bpy.data.meshes.new("TallGrassBlades")
    bm.to_mesh(g_mesh)
    bm.free()
    g_obj = bpy.data.objects.new("TallGrassBlades", g_mesh)
    bpy.context.collection.objects.link(g_obj)
    g_obj.data.materials.append(grass_mat)
    set_smooth(g_obj)

    flower_objs = [
        add_sphere(f"Wildflower_{idx}", pos, (0.024, 0.024, 0.020), flower_mat, 6, 4)
        for idx, pos in enumerate(flower_tips)
    ]
    join_and_clean(flower_objs, "Wildflowers")
    export_glb("tall_grass.glb")


if __name__ == "__main__":
    build_pistol()
    build_pine_tree()
    build_moss_boulder()
    build_fallen_log()
    build_fern()
    build_tree_stump()
    build_forest_bush()
    build_mushroom_cluster()
    build_tall_grass()
    build_deer(is_buck=True)
    build_deer(is_buck=False)
    build_bear()
    build_squirrel()
    build_rabbit()
    print("All 14 Temperate Rain Forest .glb models generated!")
