import math
import os
from collections import deque
import bpy
import bmesh
import numpy as np

BASE_DIR = "/Users/christopherkeating/Documents/Quest Experiments/experiment-4"
RAW_DIR = os.path.join(BASE_DIR, "assets_raw")
TEX_DIR = os.path.join(BASE_DIR, "public", "textures")
MOD_DIR = os.path.join(BASE_DIR, "public", "models")

os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(MOD_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.55, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def set_smooth(obj):
    if obj.type == "MESH":
        for poly in obj.data.polygons:
            poly.use_smooth = True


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


def add_cylinder(name, loc, r1, r2, depth, segs, mat, rot=(0, 0, 0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r1, radius2=r2, depth=depth)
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


def add_sphere(name, loc, scale, mat, segs=12, rings=8, parent=None):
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


def export_glb(filename):
    path = os.path.join(MOD_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_yup=True,
        export_apply=False,
        export_normals=True,
        export_materials="EXPORT",
    )
    tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
    size_kb = os.path.getsize(path) / 1024.0
    print(f"Exported {filename}: {size_kb:.1f} KB, ~{tris} faces")


# ---------------------------------------------------------------------------
# PART A: Border BFS White-Background Removal -> Clean RGBA Cutout PNGs
# ---------------------------------------------------------------------------
def bilinear_resize_rgba(arr, new_h, new_w):
    h, w, c = arr.shape
    if h == new_h and w == new_w:
        return arr
    ys = np.linspace(0.0, h - 1.0, new_h)
    xs = np.linspace(0.0, w - 1.0, new_w)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    y1 = np.minimum(y0 + 1, h - 1)
    x1 = np.minimum(x0 + 1, w - 1)
    wy = (ys - y0)[:, None, None]
    wx = (xs - x0)[None, :, None]
    out = (
        arr[y0[:, None], x0[None, :]] * (1.0 - wy) * (1.0 - wx)
        + arr[y0[:, None], x1[None, :]] * (1.0 - wy) * wx
        + arr[y1[:, None], x0[None, :]] * wy * (1.0 - wx)
        + arr[y1[:, None], x1[None, :]] * wy * wx
    )
    return out.astype(np.float32)


def isolate_cutout_png(raw_name, out_name, max_dim=768):
    raw_path = os.path.join(RAW_DIR, raw_name)
    out_path = os.path.join(TEX_DIR, out_name)

    img = bpy.data.images.load(raw_path, check_existing=False)
    w, h = img.size[0], img.size[1]
    px = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))
    bpy.data.images.remove(img)

    rgb = px[:, :, :3]
    cmax = rgb.max(axis=2)
    cmin = rgb.min(axis=2)
    diff = cmax - cmin
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    sat = np.where(cmax > 1e-4, diff / cmax, 0.0)

    # Strict near-white candidate mask (safe for interior wood & highlights via border BFS)
    is_bg_candidate = ((cmin > 0.78) & (diff < 0.17)) | ((lum > 0.87) & (sat < 0.14))

    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(1, h - 1):
        if is_bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        if cy > 0 and not visited[cy - 1, cx] and is_bg_candidate[cy - 1, cx]:
            visited[cy - 1, cx] = True
            q.append((cy - 1, cx))
        if cy + 1 < h and not visited[cy + 1, cx] and is_bg_candidate[cy + 1, cx]:
            visited[cy + 1, cx] = True
            q.append((cy + 1, cx))
        if cx > 0 and not visited[cy, cx - 1] and is_bg_candidate[cy, cx - 1]:
            visited[cy, cx - 1] = True
            q.append((cy, cx - 1))
        if cx + 1 < w and not visited[cy, cx + 1] and is_bg_candidate[cy, cx + 1]:
            visited[cy, cx + 1] = True
            q.append((cy, cx + 1))

    alpha = np.where(visited, 0.0, 1.0).astype(np.float32)

    # Identify exterior edge pixels adjacent to background and feather + de-fringe white halo
    adj_bg = np.zeros((h, w), dtype=bool)
    adj_bg[1:, :] |= visited[:-1, :]
    adj_bg[:-1, :] |= visited[1:, :]
    adj_bg[:, 1:] |= visited[:, :-1]
    adj_bg[:, :-1] |= visited[:, 1:]
    edge_px = (~visited) & adj_bg
    alpha = np.where(edge_px & (lum > 0.72), 0.35, alpha)
    alpha = np.where(edge_px & (lum <= 0.72), 0.78, alpha)
    # Remove any bright white tint from outer edge RGB so cutout border blends onto wood edge
    rgb[edge_px & (lum > 0.72)] *= 0.65

    px[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    px[:, :, 3] = alpha

    # Tight bounding box around opaque pixels + 2% padding
    ys_nz, xs_nz = np.where(alpha > 0.25)
    if len(ys_nz) == 0 or len(xs_nz) == 0:
        raise RuntimeError(f"Cutout isolation failed for {raw_name}: 0 opaque pixels!")

    y0, y1 = int(ys_nz.min()), int(ys_nz.max())
    x0, x1 = int(xs_nz.min()), int(xs_nz.max())
    pad = max(4, int(0.02 * max(y1 - y0 + 1, x1 - x0 + 1)))
    y0 = max(0, y0 - pad)
    y1 = min(h - 1, y1 + pad)
    x0 = max(0, x0 - pad)
    x1 = min(w - 1, x1 + pad)
    cropped = px[y0 : y1 + 1, x0 : x1 + 1]

    ch, cw = cropped.shape[:2]
    scale = min(1.0, float(max_dim) / float(max(ch, cw)))
    target_h = max(32, int(round(ch * scale)))
    target_w = max(32, int(round(cw * scale)))
    resized = bilinear_resize_rgba(cropped, target_h, target_w)
    resized[:, :, 3] = np.clip(resized[:, :, 3], 0.0, 1.0)

    border_alpha = min(
        resized[0, :, 3].min(),
        resized[-1, :, 3].min(),
        resized[:, 0, 3].min(),
        resized[:, -1, 3].min(),
    )
    opaque_pct = float((resized[:, :, 3] > 0.5).mean()) * 100.0
    print(
        f"Cutout {out_name}: {target_w}x{target_h}, border_min_alpha={border_alpha:.2f}, opaque_pct={opaque_pct:.1f}%"
    )
    if opaque_pct < 12.0 or opaque_pct > 88.0:
        raise RuntimeError(f"{out_name} alpha isolation out of bounds ({opaque_pct:.1f}%)")

    out_img = bpy.data.images.new(out_name, width=target_w, height=target_h, alpha=True)
    out_img.pixels = resized.reshape(-1).tolist()
    out_img.filepath_raw = out_path
    out_img.file_format = "PNG"
    out_img.save()
    bpy.data.images.remove(out_img)
    return out_path, target_w, target_h


# ---------------------------------------------------------------------------
# PART B: Silhouette-Extruded Pre-Fractured 3D Plywood Cutout Builder
# ---------------------------------------------------------------------------
def build_fractured_cutout(
    png_name,
    glb_name,
    width_m,
    height_m,
    thickness_m,
    zones,
    grid_w=42,
    grid_h=34,
    add_hinge=True,
):
    clear_scene()
    png_path = os.path.join(TEX_DIR, png_name)
    img = bpy.data.images.load(png_path, check_existing=False)
    iw, ih = img.size[0], img.size[1]
    alpha_2d = np.array(img.pixels[:], dtype=np.float32).reshape((ih, iw, 4))[:, :, 3]
    bpy.data.images.remove(img)

    front_mat = make_mat("FrontMat", (1.0, 1.0, 1.0), roughness=0.65)
    back_mat = make_mat("WoodBackMat", (0.76, 0.64, 0.48), roughness=0.82)
    edge_mat = make_mat("WoodEdgeMat", (0.85, 0.72, 0.54), roughness=0.78)
    iron_mat = make_mat("IronHingeMat", (0.14, 0.14, 0.16), roughness=0.5, metallic=0.8)

    # Occupancy grid: row gy=0 is bottom (y_norm near 0), row gy=grid_h-1 is top
    occ = np.zeros((grid_h, grid_w), dtype=bool)
    zone_idx = np.full((grid_h, grid_w), -1, dtype=np.int32)

    for gy in range(grid_h):
        py0 = int((gy / grid_h) * ih)
        py1 = max(py0 + 1, int(((gy + 1) / grid_h) * ih))
        for gx in range(grid_w):
            px0 = int((gx / grid_w) * iw)
            px1 = max(px0 + 1, int(((gx + 1) / grid_w) * iw))
            block = alpha_2d[py0:py1, px0:px1]
            # Preserve delicate antlers/ears/tails using max threshold + mean
            if float(block.mean()) > 0.28 or float(block.max()) > 0.68:
                occ[gy, gx] = True

    if not occ.any():
        raise RuntimeError(f"Empty silhouette occupancy for {glb_name}")

    # Assign each occupied cell to its jagged Voronoi zone seed
    for gy in range(grid_h):
        y_norm = (gy + 0.5) / grid_h
        for gx in range(grid_w):
            if not occ[gy, gx]:
                continue
            x_norm = (gx + 0.5) / grid_w
            best_z = 0
            best_d2 = 1e9
            for zi, (_zname, (zx, zy)) in enumerate(zones):
                # Wood-grain directional fracture wobble
                jx = 0.032 * math.sin(y_norm * 24.0 + zi * 1.7)
                jy = 0.018 * math.cos(x_norm * 18.0 + zi * 1.3)
                dx = (x_norm - zx) + jx
                dy = (y_norm - zy) + jy
                d2 = dx * dx + dy * dy
                if d2 < best_d2:
                    best_d2 = d2
                    best_z = zi
            zone_idx[gy, gx] = best_z

    # Ensure every named zone owns at least one cell (fallback to nearest occupied cell)
    occ_coords = np.argwhere(occ)
    for zi, (_zname, (zx, zy)) in enumerate(zones):
        if not np.any(zone_idx == zi):
            best_cell = None
            best_d2 = 1e9
            for gy, gx in occ_coords:
                dx = ((gx + 0.5) / grid_w) - zx
                dy = ((gy + 0.5) / grid_h) - zy
                d2 = dx * dx + dy * dy
                if d2 < best_d2:
                    best_d2 = d2
                    best_cell = (int(gy), int(gx))
            if best_cell is not None:
                zone_idx[best_cell[0], best_cell[1]] = zi

    half_t = thickness_m * 0.5
    front_y = -half_t  # Blender -Y -> glTF +Z (facing viewer)
    back_y = half_t    # Blender +Y -> glTF -Z

    for zi, (zname, _seed) in enumerate(zones):
        cells = np.argwhere(zone_idx == zi)
        if len(cells) == 0:
            continue

        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")

        front_verts = {}
        back_verts = {}

        def get_corner(ix, iy, is_front):
            cache = front_verts if is_front else back_verts
            key = (ix, iy)
            if key in cache:
                return cache[key]
            x = (ix / grid_w - 0.5) * width_m
            z = (iy / grid_h) * height_m
            y = front_y if is_front else back_y
            v = bm.verts.new((x, y, z))
            cache[key] = v
            return v

        def set_quad_uvs(face, uvs):
            for loop, uv in zip(face.loops, uvs):
                loop[uv_layer].uv = uv

        for gy_np, gx_np in cells:
            gy = int(gy_np)
            gx = int(gx_np)
            u0 = max(0.001, min(0.999, gx / grid_w))
            u1 = max(0.001, min(0.999, (gx + 1) / grid_w))
            v0 = max(0.001, min(0.999, gy / grid_h))
            v1 = max(0.001, min(0.999, (gy + 1) / grid_h))

            # Front quad (normal points toward -Y in Blender = +Z glTF)
            f_v0 = get_corner(gx, gy, True)
            f_v1 = get_corner(gx + 1, gy, True)
            f_v2 = get_corner(gx + 1, gy + 1, True)
            f_v3 = get_corner(gx, gy + 1, True)
            ff = bm.faces.new((f_v0, f_v3, f_v2, f_v1))
            ff.material_index = 0
            set_quad_uvs(ff, [(u0, v0), (u0, v1), (u1, v1), (u1, v0)])

            # Back quad (normal points toward +Y in Blender = -Z glTF)
            b_v0 = get_corner(gx, gy, False)
            b_v1 = get_corner(gx + 1, gy, False)
            b_v2 = get_corner(gx + 1, gy + 1, False)
            b_v3 = get_corner(gx, gy + 1, False)
            bf = bm.faces.new((b_v0, b_v1, b_v2, b_v3))
            bf.material_index = 1
            set_quad_uvs(bf, [(u0 * 1.5, v0 * 1.5), (u1 * 1.5, v0 * 1.5), (u1 * 1.5, v1 * 1.5), (u0 * 1.5, v1 * 1.5)])

            # Side perimeter walls where neighbor is empty or belongs to a different zone
            # Bottom edge (gy - 1)
            if gy == 0 or zone_idx[gy - 1, gx] != zi:
                sf = bm.faces.new((f_v0, f_v1, b_v1, b_v0))
                sf.material_index = 2
                set_quad_uvs(sf, [(u0 * 2.0, 0.0), (u1 * 2.0, 0.0), (u1 * 2.0, 0.25), (u0 * 2.0, 0.25)])
            # Top edge (gy + 1)
            if gy == grid_h - 1 or zone_idx[gy + 1, gx] != zi:
                sf = bm.faces.new((f_v2, f_v3, b_v3, b_v2))
                sf.material_index = 2
                set_quad_uvs(sf, [(u1 * 2.0, 0.0), (u0 * 2.0, 0.0), (u0 * 2.0, 0.25), (u1 * 2.0, 0.25)])
            # Left edge (gx - 1)
            if gx == 0 or zone_idx[gy, gx - 1] != zi:
                sf = bm.faces.new((f_v3, f_v0, b_v0, b_v3))
                sf.material_index = 2
                set_quad_uvs(sf, [(v1 * 2.0, 0.0), (v0 * 2.0, 0.0), (v0 * 2.0, 0.25), (v1 * 2.0, 0.25)])
            # Right edge (gx + 1)
            if gx == grid_w - 1 or zone_idx[gy, gx + 1] != zi:
                sf = bm.faces.new((f_v1, f_v2, b_v2, b_v1))
                sf.material_index = 2
                set_quad_uvs(sf, [(v0 * 2.0, 0.0), (v1 * 2.0, 0.0), (v1 * 2.0, 0.25), (v0 * 2.0, 0.25)])

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

        # Center piece geometry around its centroid so detached pieces tumble cleanly!
        cx = sum(v.co.x for v in bm.verts) / max(1, len(bm.verts))
        cz = sum(v.co.z for v in bm.verts) / max(1, len(bm.verts))
        for v in bm.verts:
            v.co.x -= cx
            v.co.z -= cz

        mesh = bpy.data.meshes.new(zname)
        bm.to_mesh(mesh)
        bm.free()

        obj = bpy.data.objects.new(zname, mesh)
        obj.location = (cx, 0.0, cz)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(front_mat)
        obj.data.materials.append(back_mat)
        obj.data.materials.append(edge_mat)

    if add_hinge:
        add_box("HingePlate", (0.0, half_t + 0.008, 0.045), (0.14, 0.014, 0.09), iron_mat)

    export_glb(glb_name)


# ---------------------------------------------------------------------------
# PART C: Weapon & Hardware GLBs
# ---------------------------------------------------------------------------
def build_vintage_pistol():
    clear_scene()
    blued_mat = make_mat("SlideBluedSteel", (0.11, 0.14, 0.19), roughness=0.24, metallic=0.88)
    frame_mat = make_mat("FrameBluedSteel", (0.10, 0.12, 0.16), roughness=0.35, metallic=0.82)
    walnut_mat = make_mat("WalnutGrip", (0.34, 0.17, 0.09), roughness=0.54, metallic=0.0)
    brass_mat = make_mat("BrassTrim", (0.86, 0.65, 0.22), roughness=0.22, metallic=0.90)
    sight_mat = make_mat("BrassSight", (0.98, 0.80, 0.28), roughness=0.15, metallic=0.0)

    # Lower receiver & tapered target barrel (+Y forward -> glTF -Z)
    add_box("Frame", (0, 0.025, 0.0), (0.026, 0.155, 0.022), frame_mat, bevel=0.003)
    add_cylinder(
        "TargetBarrel",
        (0, 0.105, 0.022),
        0.0095,
        0.0080,
        0.13,
        12,
        blued_mat,
        rot=(math.pi / 2, 0, 0),
    )

    # Sculpted walnut gallery grip
    add_box("GripCore", (0, -0.046, -0.060), (0.025, 0.044, 0.112), frame_mat, bevel=0.004, rot=(0.30, 0, 0))
    for side in (-1, 1):
        add_box(
            f"WalnutPanel_{side}",
            (side * 0.013, -0.046, -0.060),
            (0.007, 0.036, 0.092),
            walnut_mat,
            bevel=0.0025,
            rot=(0.30, 0, 0),
        )
    add_box("BrassButtCap", (0, -0.062, -0.115), (0.029, 0.047, 0.011), brass_mat, bevel=0.002, rot=(0.30, 0, 0))

    # Trigger guard & brass trigger
    add_box("GuardBottom", (0, 0.014, -0.034), (0.013, 0.044, 0.005), frame_mat, bevel=0.001)
    add_box("GuardFront", (0, 0.036, -0.019), (0.013, 0.006, 0.032), frame_mat, bevel=0.001)
    add_box("BrassTrigger", (0, 0.008, -0.018), (0.005, 0.008, 0.022), brass_mat, rot=(-0.35, 0, 0))

    # Machined Slide (named 'Slide' for animated blowback recoil!)
    add_box("Slide", (0, 0.018, 0.024), (0.026, 0.165, 0.027), blued_mat, bevel=0.004)
    # Front brass bead sight + rear notched iron sight
    add_box("FrontSightBlade", (0, 0.155, 0.036), (0.004, 0.010, 0.010), frame_mat)
    add_sphere("FrontBead", (0, 0.153, 0.042), (0.0026, 0.0026, 0.0026), sight_mat, 8, 5)
    for side in (-0.007, 0.007):
        add_box(f"RearNotch_{side}", (side, -0.056, 0.040), (0.005, 0.009, 0.008), frame_mat)

    export_glb("vintage_pistol.glb")


def build_bullseye_paddle():
    clear_scene()
    front_mat = make_mat("PaddleFront", (0.94, 0.89, 0.78), roughness=0.68)
    edge_mat = make_mat("WoodEdgeMat", (0.80, 0.66, 0.48), roughness=0.78)
    iron_mat = make_mat("IronHingeMat", (0.14, 0.14, 0.16), roughness=0.5, metallic=0.8)

    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=0.25, radius2=0.25, depth=0.028)
    mesh = bpy.data.meshes.new("PaddleDisc")
    bm.to_mesh(mesh)
    bm.free()
    disc = bpy.data.objects.new("PaddleDisc", mesh)
    disc.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(disc)
    disc.data.materials.append(front_mat)
    set_smooth(disc)

    add_box("PaddleStem", (0, 0.010, -0.25), (0.065, 0.022, 0.14), edge_mat)
    add_box("PaddleHinge", (0, 0.018, -0.31), (0.10, 0.032, 0.05), iron_mat)
    export_glb("bullseye_paddle.glb")


def build_gallery_lantern():
    clear_scene()
    iron_mat = make_mat("LanternIron", (0.13, 0.12, 0.11), roughness=0.55, metallic=0.75)
    brass_mat = make_mat("LanternBrass", (0.72, 0.53, 0.20), roughness=0.35, metallic=0.82)
    bulb_mat = make_mat("LanternBulb", (1.0, 0.80, 0.45), roughness=0.15, metallic=0.0)

    add_cylinder("CordRod", (0, 0, 0.42), 0.012, 0.012, 0.56, 8, iron_mat)
    add_cylinder("CapBrass", (0, 0, 0.14), 0.075, 0.032, 0.08, 12, brass_mat)
    add_cylinder("Shade", (0, 0, 0.06), 0.22, 0.075, 0.11, 14, iron_mat)
    add_sphere("BulbGlobe", (0, 0, -0.02), (0.075, 0.075, 0.095), bulb_mat, 10, 7)
    add_cylinder("GuardCage", (0, 0, -0.06), 0.08, 0.10, 0.12, 8, iron_mat)
    export_glb("gallery_lantern.glb")


def build_trolley_hinge():
    clear_scene()
    iron_mat = make_mat("TrolleyIron", (0.16, 0.16, 0.18), roughness=0.48, metallic=0.80)
    steel_mat = make_mat("WheelSteel", (0.45, 0.46, 0.48), roughness=0.32, metallic=0.90)

    add_box("TrolleyBlock", (0, 0, 0.035), (0.28, 0.09, 0.045), iron_mat, bevel=0.004)
    add_cylinder("HingePin", (0, 0, 0.065), 0.016, 0.016, 0.22, 10, steel_mat, rot=(0, math.pi / 2, 0))
    for wx in (-0.11, 0.11):
        for wy in (-0.048, 0.048):
            add_cylinder(
                f"Wheel_{wx}_{wy}",
                (wx, wy, 0.022),
                0.026,
                0.026,
                0.014,
                10,
                steel_mat,
                rot=(math.pi / 2, 0, 0),
            )
    export_glb("trolley_hinge.glb")


if __name__ == "__main__":
    # 1. Isolate transparent PNGs from all 9 raw wood-painted images
    isolate_cutout_png("cutout_buck_raw.jpg", "cutout_buck.png", 768)
    isolate_cutout_png("cutout_doe_raw.jpg", "cutout_doe.png", 768)
    isolate_cutout_png("cutout_squirrel_raw.jpg", "cutout_squirrel.png", 512)
    isolate_cutout_png("cutout_rabbit_raw.jpg", "cutout_rabbit.png", 512)
    isolate_cutout_png("cutout_bear_charge_raw.jpg", "cutout_bear_charge.png", 768)
    isolate_cutout_png("cutout_bear_maul_raw.jpg", "cutout_bear_maul.png", 768)
    isolate_cutout_png("scenery_pine_raw.jpg", "scenery_pine.png", 768)
    isolate_cutout_png("scenery_stump_bush_raw.jpg", "scenery_stump_bush.png", 512)
    isolate_cutout_png("scenery_log_rock_raw.jpg", "scenery_log_rock.png", 512)

    # 2. Build pre-fractured thick plywood cutout GLBs
    build_fractured_cutout(
        "cutout_buck.png",
        "cutout_buck.glb",
        width_m=1.45,
        height_m=1.38,
        thickness_m=0.028,
        zones=[
            ("Piece_Head", (0.76, 0.78)),
            ("Piece_Neck", (0.66, 0.58)),
            ("Piece_Heart", (0.58, 0.44)),
            ("Piece_Torso", (0.42, 0.46)),
            ("Piece_Hind", (0.24, 0.46)),
            ("Piece_Legs", (0.45, 0.16)),
        ],
        grid_w=44,
        grid_h=36,
    )

    build_fractured_cutout(
        "cutout_doe.png",
        "cutout_doe.glb",
        width_m=1.35,
        height_m=1.22,
        thickness_m=0.028,
        zones=[
            ("Piece_Head", (0.76, 0.78)),
            ("Piece_Heart", (0.60, 0.48)),
            ("Piece_Torso", (0.42, 0.48)),
            ("Piece_Hind", (0.24, 0.46)),
            ("Piece_Legs", (0.46, 0.16)),
        ],
        grid_w=42,
        grid_h=34,
    )

    build_fractured_cutout(
        "cutout_squirrel.png",
        "cutout_squirrel.glb",
        width_m=0.52,
        height_m=0.46,
        thickness_m=0.024,
        zones=[
            ("Piece_Head", (0.74, 0.65)),
            ("Piece_Body", (0.48, 0.36)),
            ("Piece_Tail", (0.20, 0.62)),
        ],
        grid_w=28,
        grid_h=24,
    )

    build_fractured_cutout(
        "cutout_rabbit.png",
        "cutout_rabbit.glb",
        width_m=0.54,
        height_m=0.48,
        thickness_m=0.024,
        zones=[
            ("Piece_Head", (0.72, 0.68)),
            ("Piece_Body", (0.46, 0.42)),
            ("Piece_Hind", (0.24, 0.32)),
        ],
        grid_w=28,
        grid_h=24,
    )

    build_fractured_cutout(
        "cutout_bear_charge.png",
        "cutout_bear_charge.glb",
        width_m=1.55,
        height_m=1.48,
        thickness_m=0.036,
        zones=[
            ("Piece_Head", (0.50, 0.76)),
            ("Piece_Heart", (0.50, 0.48)),
            ("Piece_ShoulderL", (0.26, 0.62)),
            ("Piece_ShoulderR", (0.74, 0.62)),
            ("Piece_UpperBack", (0.50, 0.90)),
            ("Piece_Belly", (0.50, 0.28)),
            ("Piece_PawL", (0.24, 0.18)),
            ("Piece_PawR", (0.76, 0.18)),
        ],
        grid_w=44,
        grid_h=38,
    )

    build_fractured_cutout(
        "cutout_bear_maul.png",
        "cutout_bear_maul.glb",
        width_m=1.65,
        height_m=1.75,
        thickness_m=0.032,
        zones=[("Piece_Maul", (0.50, 0.50))],
        grid_w=40,
        grid_h=40,
        add_hinge=False,
    )

    build_fractured_cutout(
        "scenery_pine.png",
        "scenery_pine.glb",
        width_m=2.80,
        height_m=4.40,
        thickness_m=0.035,
        zones=[("Scenery_Pine", (0.50, 0.50))],
        grid_w=28,
        grid_h=40,
        add_hinge=False,
    )

    build_fractured_cutout(
        "scenery_stump_bush.png",
        "scenery_stump_bush.glb",
        width_m=1.75,
        height_m=1.05,
        thickness_m=0.030,
        zones=[("Scenery_StumpBush", (0.50, 0.50))],
        grid_w=32,
        grid_h=22,
        add_hinge=False,
    )

    build_fractured_cutout(
        "scenery_log_rock.png",
        "scenery_log_rock.glb",
        width_m=1.90,
        height_m=0.85,
        thickness_m=0.030,
        zones=[("Scenery_LogRock", (0.50, 0.50))],
        grid_w=34,
        grid_h=20,
        add_hinge=False,
    )

    # 3. Export weapon & gallery hardware GLBs
    build_vintage_pistol()
    build_bullseye_paddle()
    build_gallery_lantern()
    build_trolley_hinge()

    print("All 9 cutout PNGs and 13 Timberline Shooting Gallery GLB models generated!")
