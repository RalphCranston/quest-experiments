import math
import os
from collections import deque
import bpy
import bmesh
from mathutils import Vector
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
    h, w, _ = arr.shape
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


def dilate_rgb_outward(rgb, solid_mask, iters=14):
    rgb_out = rgb.copy()
    valid = solid_mask.copy()
    h, w = valid.shape
    for _ in range(iters):
        acc = np.zeros_like(rgb_out)
        cnt = np.zeros((h, w), dtype=np.float32)

        inv = ~valid
        u = np.zeros((h, w), dtype=bool)
        u[1:, :] = valid[:-1, :]
        mask_u = inv & u
        acc[1:, :] += np.where(mask_u[1:, :, None], rgb_out[:-1, :], 0.0)
        cnt[1:] += mask_u[1:].astype(np.float32)

        d = np.zeros((h, w), dtype=bool)
        d[:-1, :] = valid[1:, :]
        mask_d = inv & d
        acc[:-1, :] += np.where(mask_d[:-1, :, None], rgb_out[1:, :], 0.0)
        cnt[:-1] += mask_d[:-1].astype(np.float32)

        l = np.zeros((h, w), dtype=bool)
        l[:, 1:] = valid[:, :-1]
        mask_l = inv & l
        acc[:, 1:] += np.where(mask_l[:, 1:, None], rgb_out[:, :-1], 0.0)
        cnt[:, 1:] += mask_l[:, 1:].astype(np.float32)

        r = np.zeros((h, w), dtype=bool)
        r[:, :-1] = valid[:, 1:]
        mask_r = inv & r
        acc[:, :-1] += np.where(mask_r[:, :-1, None], rgb_out[:, 1:], 0.0)
        cnt[:, :-1] += mask_r[:, :-1].astype(np.float32)

        fill = cnt > 0
        rgb_out[fill] = acc[fill] / cnt[fill, None]
        valid = valid | fill
    return rgb_out


def isolate_cutout_png(raw_name, out_name, max_dim=768, bg_mode="white"):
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
    sat = np.divide(diff, cmax, out=np.zeros_like(diff), where=cmax > 1e-4)

    if bg_mode == "chroma_green":
        g = rgb[:, :, 1]
        is_bg_candidate = (g > 0.45) & ((g - rgb[:, :, 0]) > 0.14) & ((g - rgb[:, :, 2]) > 0.14)
    elif bg_mode == "chroma_magenta":
        r = rgb[:, :, 0]
        g = rgb[:, :, 1]
        b = rgb[:, :, 2]
        is_bg_candidate = (r > 0.48) & (b > 0.48) & ((r - g) > 0.16) & ((b - g) > 0.16)
    elif bg_mode == "white_snow":
        is_bg_candidate = (cmin > 0.88) & (diff < 0.08)
    else:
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

    if bg_mode == "chroma_magenta":
        visited = is_bg_candidate.copy()
    else:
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

    adj_bg = np.zeros((h, w), dtype=bool)
    if bg_mode == "white_holes":
        # Punch out enclosed pure-white pockets (e.g. gaps between vines, leaves, branches, limbs)
        hole_seeds = (cmin > 0.90) & (diff < 0.065) & (~visited)
        hole_seen = np.zeros((h, w), dtype=bool)
        ys_s, xs_s = np.where(hole_seeds)
        for sy, sx in zip(ys_s.tolist(), xs_s.tolist()):
            if visited[sy, sx] or hole_seen[sy, sx]:
                continue
            hq = deque([(sy, sx)])
            hole_seen[sy, sx] = True
            comp = [(sy, sx)]
            while hq:
                cy, cx = hq.popleft()
                if cy > 0 and not visited[cy - 1, cx] and not hole_seen[cy - 1, cx] and is_bg_candidate[cy - 1, cx]:
                    hole_seen[cy - 1, cx] = True
                    hq.append((cy - 1, cx))
                    comp.append((cy - 1, cx))
                if cy + 1 < h and not visited[cy + 1, cx] and not hole_seen[cy + 1, cx] and is_bg_candidate[cy + 1, cx]:
                    hole_seen[cy + 1, cx] = True
                    hq.append((cy + 1, cx))
                    comp.append((cy + 1, cx))
                if cx > 0 and not visited[cy, cx - 1] and not hole_seen[cy, cx - 1] and is_bg_candidate[cy, cx - 1]:
                    hole_seen[cy, cx - 1] = True
                    hq.append((cy, cx - 1))
                    comp.append((cy, cx - 1))
                if cx + 1 < w and not visited[cy, cx + 1] and not hole_seen[cy, cx + 1] and is_bg_candidate[cy, cx + 1]:
                    hole_seen[cy, cx + 1] = True
                    hq.append((cy, cx + 1))
                    comp.append((cy, cx + 1))
            if len(comp) >= 20:
                for cy, cx in comp:
                    visited[cy, cx] = True

    adj_bg[1:, :] |= visited[:-1, :]
    adj_bg[:-1, :] |= visited[1:, :]
    adj_bg[:, 1:] |= visited[:, :-1]
    adj_bg[:, :-1] |= visited[:, 1:]
    edge_px = (~visited) & adj_bg

    if bg_mode == "chroma_green":
        adj2 = adj_bg.copy()
        adj2[1:, :] |= adj_bg[:-1, :]
        adj2[:-1, :] |= adj_bg[1:, :]
        adj2[:, 1:] |= adj_bg[:, :-1]
        adj2[:, :-1] |= adj_bg[:, 1:]
        rim_px = (~visited) & adj2
        green_excess = rgb[:, :, 1] - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
        despill = rim_px & (green_excess > 0.0)
        rgb[:, :, 1] = np.where(despill, np.maximum(rgb[:, :, 0], rgb[:, :, 2]), rgb[:, :, 1])
    elif bg_mode == "chroma_magenta":
        adj2 = adj_bg.copy()
        adj2[1:, :] |= adj_bg[:-1, :]
        adj2[:-1, :] |= adj_bg[1:, :]
        adj2[:, 1:] |= adj_bg[:, :-1]
        adj2[:, :-1] |= adj_bg[:, 1:]
        rim_px = (~visited) & adj2
        red_excess = rgb[:, :, 0] - rgb[:, :, 1]
        despill = rim_px & (red_excess > 0.0)
        rgb[:, :, 0] = np.where(despill, rgb[:, :, 1], rgb[:, :, 0])
    elif bg_mode in ("white", "white_holes"):
        # Erode 1px bright pale halo pixels cleanly around dark pine needles/fur/vines
        fringe_lum = 0.72 if bg_mode == "white_holes" else 0.70
        fringe_sat = 0.22 if bg_mode == "white_holes" else 0.20
        white_fringe = edge_px & (lum > fringe_lum) & (sat < fringe_sat)
        visited = visited | white_fringe

    alpha = np.where(visited, 0.0, 1.0).astype(np.float32)

    ys_nz, xs_nz = np.where(alpha > 0.25)
    if len(ys_nz) == 0 or len(xs_nz) == 0:
        raise RuntimeError(f"Cutout isolation failed for {raw_name}: 0 opaque pixels!")

    y0, y1 = int(ys_nz.min()), int(ys_nz.max())
    x0, x1 = int(xs_nz.min()), int(xs_nz.max())
    pad = max(6, int(0.025 * max(y1 - y0 + 1, x1 - x0 + 1)))
    y0 = max(0, y0 - pad)
    y1 = min(h - 1, y1 + pad)
    x0 = max(0, x0 - pad)
    x1 = min(w - 1, x1 + pad)

    crop_rgb = np.clip(rgb[y0 : y1 + 1, x0 : x1 + 1], 0.0, 1.0)
    crop_alpha = alpha[y0 : y1 + 1, x0 : x1 + 1]
    crop_solid = ~visited[y0 : y1 + 1, x0 : x1 + 1]
    crop_rgb = dilate_rgb_outward(crop_rgb, crop_solid, iters=14)

    cropped = np.zeros((crop_rgb.shape[0], crop_rgb.shape[1], 4), dtype=np.float32)
    cropped[:, :, :3] = crop_rgb
    cropped[:, :, 3] = crop_alpha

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
# PART B: Smooth Marching-Squares + Blender 2D Curve Bevel + Binary Slicing
# ---------------------------------------------------------------------------
def _douglas_peucker_closed(pts, eps):
    if len(pts) < 6:
        return pts

    def dp(seq):
        if len(seq) <= 2:
            return seq
        p0 = seq[0]
        p1 = seq[-1]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        den = math.hypot(dx, dy)
        best_i = 0
        best_d = -1.0
        for i in range(1, len(seq) - 1):
            px, py = seq[i]
            if den < 1e-9:
                d = math.hypot(px - p0[0], py - p0[1])
            else:
                d = abs(dy * px - dx * py + p1[0] * p0[1] - p1[1] * p0[0]) / den
            if d > best_d:
                best_d = d
                best_i = i
        if best_d > eps:
            left = dp(seq[: best_i + 1])
            right = dp(seq[best_i:])
            return left[:-1] + right
        return [p0, p1]

    half = len(pts) // 2
    s1 = dp(pts[: half + 1])
    s2 = dp(pts[half:] + [pts[0]])
    return s1[:-1] + s2[:-1]


def extract_smooth_loops(alpha_2d, target_res=220, iso=0.45, blur_iters=2):
    ih, iw = alpha_2d.shape
    scale = min(1.0, float(target_res) / float(max(ih, iw)))
    gh = max(48, int(round(ih * scale)))
    gw = max(48, int(round(iw * scale)))

    # Box-downsample into padded grid (zero border ring guarantees closed loops)
    grid = np.zeros((gh + 2, gw + 2), dtype=np.float32)
    for r in range(gh):
        y0 = int((r / gh) * ih)
        y1 = max(y0 + 1, int(((r + 1) / gh) * ih))
        for c in range(gw):
            x0 = int((c / gw) * iw)
            x1 = max(x0 + 1, int(((c + 1) / gw) * iw))
            grid[r + 1, c + 1] = float(alpha_2d[y0:y1, x0:x1].mean())

    # Separable blur softens tiny pixel jaggies cleanly before Marching Squares
    for _ in range(blur_iters):
        tmp = grid.copy()
        tmp[1:-1, :] = 0.25 * grid[:-2, :] + 0.5 * grid[1:-1, :] + 0.25 * grid[2:, :]
        tmp[:, 1:-1] = 0.25 * tmp[:, :-2] + 0.5 * tmp[:, 1:-1] + 0.25 * tmp[:, 2:]
        grid = tmp
        grid[0, :] = 0.0
        grid[-1, :] = 0.0
        grid[:, 0] = 0.0
        grid[:, -1] = 0.0

    # Marching Squares with unique topological edge keys -> exact closed loops
    edge_coords = {}
    adj = {}

    def get_edge(kind, r, c, v0, v1):
        key = (kind, r, c)
        if key not in edge_coords:
            t = 0.5 if abs(v1 - v0) < 1e-6 else max(0.02, min(0.98, (iso - v0) / (v1 - v0)))
            if kind == "H":
                x = (c - 1 + t) / gw
                y = (r - 1) / gh
            else:
                x = (c - 1) / gw
                y = (r - 1 + t) / gh
            edge_coords[key] = (max(0.0, min(1.0, x)), max(0.0, min(1.0, y)))
        return key

    def connect(ea, eb):
        adj.setdefault(ea, []).append(eb)
        adj.setdefault(eb, []).append(ea)

    H, W = grid.shape
    for r in range(H - 1):
        for c in range(W - 1):
            v_bl = float(grid[r, c])
            v_br = float(grid[r, c + 1])
            v_tr = float(grid[r + 1, c + 1])
            v_tl = float(grid[r + 1, c])

            code = (
                (1 if v_bl > iso else 0)
                | (2 if v_br > iso else 0)
                | (4 if v_tr > iso else 0)
                | (8 if v_tl > iso else 0)
            )
            if code == 0 or code == 15:
                continue

            # Edge 0: bottom (H, r, c), 1: right (V, r, c+1), 2: top (H, r+1, c), 3: left (V, r, c)
            edges = {}
            if (code & 1) != ((code >> 1) & 1):
                edges[0] = get_edge("H", r, c, v_bl, v_br)
            if ((code >> 1) & 1) != ((code >> 2) & 1):
                edges[1] = get_edge("V", r, c + 1, v_br, v_tr)
            if ((code >> 2) & 1) != ((code >> 3) & 1):
                edges[2] = get_edge("H", r + 1, c, v_tl, v_tr)
            if ((code >> 3) & 1) != (code & 1):
                edges[3] = get_edge("V", r, c, v_bl, v_tl)

            if code in (5, 10):
                vc = 0.25 * (v_bl + v_br + v_tr + v_tl)
                inside_center = vc > iso
                if code == 5:
                    if inside_center:
                        connect(edges[0], edges[1])
                        connect(edges[2], edges[3])
                    else:
                        connect(edges[0], edges[3])
                        connect(edges[1], edges[2])
                else:
                    if inside_center:
                        connect(edges[0], edges[3])
                        connect(edges[1], edges[2])
                    else:
                        connect(edges[0], edges[1])
                        connect(edges[2], edges[3])
            else:
                keys = list(edges.values())
                if len(keys) == 2:
                    connect(keys[0], keys[1])

    # Stitch graph edges into closed polygon loops
    visited_edges = set()
    loops = []
    for start_key in list(adj.keys()):
        for nxt in adj[start_key]:
            ek = (start_key, nxt) if start_key < nxt else (nxt, start_key)
            if ek in visited_edges:
                continue
            loop = [start_key]
            visited_edges.add(ek)
            prev, curr = start_key, nxt
            while curr != start_key:
                loop.append(curr)
                nbrs = adj.get(curr, [])
                chosen = None
                for cand in nbrs:
                    cek = (curr, cand) if curr < cand else (cand, curr)
                    if cek not in visited_edges:
                        chosen = cand
                        visited_edges.add(cek)
                        break
                if chosen is None:
                    break
                prev, curr = curr, chosen
            if curr == start_key and len(loop) >= 8:
                pts = [edge_coords[k] for k in loop]
                # Shoelace signed area check
                area = 0.0
                for i in range(len(pts)):
                    x1, y1 = pts[i]
                    x2, y2 = pts[(i + 1) % len(pts)]
                    area += (x1 * y2 - x2 * y1)
                if abs(area) * 0.5 >= 0.0012:
                    loops.append(pts)

    # Non-shrinking Taubin smoothing (lambda=+0.45, mu=-0.47) preserves thin boughs & limbs
    clean_loops = []
    for pts in loops:
        n = len(pts)
        for _ in range(4):
            for factor in (0.45, -0.47):
                sm = []
                for i in range(n):
                    p_prev = pts[(i - 1) % n]
                    p_cur = pts[i]
                    p_next = pts[(i + 1) % n]
                    avg_x = 0.5 * (p_prev[0] + p_next[0])
                    avg_y = 0.5 * (p_prev[1] + p_next[1])
                    sx = p_cur[0] + factor * (avg_x - p_cur[0])
                    sy = p_cur[1] + factor * (avg_y - p_cur[1])
                    if p_cur[1] < 0.015:
                        sy = p_cur[1]
                    sm.append((sx, sy))
                pts = sm
        simp = _douglas_peucker_closed(pts, 0.0018)
        if len(simp) >= 6:
            clean_loops.append(simp)

    return clean_loops


def _style_and_uv_piece(bm, width_m, height_m):
    """Assign FrontMat(0), WoodBackMat(1), WoodEdgeMat(2) + exact front UVs & smooth perimeter."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    uv_layer = bm.loops.layers.uv.verify()

    for f in bm.faces:
        ny = f.normal.y
        if ny < -0.60:
            # Front painted artwork face (normal points toward Blender -Y = glTF +Z)
            f.material_index = 0
            f.smooth = False
            for loop in f.loops:
                u = max(0.001, min(0.999, loop.vert.co.x / width_m + 0.5))
                v = max(0.001, min(0.999, loop.vert.co.z / height_m))
                loop[uv_layer].uv = (u, v)
        elif ny > 0.60:
            # Back unpainted wood face
            f.material_index = 1
            f.smooth = False
            for loop in f.loops:
                u = (loop.vert.co.x / width_m + 0.5) * 1.5
                v = (loop.vert.co.z / height_m) * 1.5
                loop[uv_layer].uv = (u, v)
        else:
            # Smooth routed bevel & edge rim
            f.material_index = 2
            f.smooth = True
            for loop in f.loops:
                u = ((loop.vert.co.x / width_m + 0.5) + (loop.vert.co.z / height_m)) * 1.5
                v = loop.vert.co.y * 8.0 + 0.5
                loop[uv_layer].uv = (u, v)


def _bisect_piece_recursive(bm, node, out_pieces, width_m, height_m):
    if node[0] == "leaf":
        out_pieces.append((node[1], bm))
        return

    _kind, (u_pt, v_pt), (nx, nz), pos_tree, neg_tree = node
    plane_co = Vector(((u_pt - 0.5) * width_m, 0.0, v_pt * height_m))
    plane_no = Vector((nx, 0.0, nz)).normalized()

    def cut_side(clear_inner, clear_outer):
        sub_bm = bm.copy()
        res = bmesh.ops.bisect_plane(
            sub_bm,
            geom=sub_bm.verts[:] + sub_bm.edges[:] + sub_bm.faces[:],
            plane_co=plane_co,
            plane_no=plane_no,
            clear_inner=clear_inner,
            clear_outer=clear_outer,
        )
        cut_edges = [g for g in res["geom_cut"] if isinstance(g, bmesh.types.BMEdge)]
        if cut_edges:
            fill = bmesh.ops.triangle_fill(sub_bm, edges=cut_edges, use_beauty=True)
            uv_layer = sub_bm.loops.layers.uv.verify()
            for g in fill.get("geom", []):
                if isinstance(g, bmesh.types.BMFace):
                    g.material_index = 2
                    g.smooth = False
                    for loop in g.loops:
                        u = ((loop.vert.co.x / width_m + 0.5) + (loop.vert.co.z / height_m)) * 1.5
                        v = loop.vert.co.y * 8.0 + 0.5
                        loop[uv_layer].uv = (u, v)
        return sub_bm

    bm_pos = cut_side(clear_inner=True, clear_outer=False)
    bm_neg = cut_side(clear_inner=False, clear_outer=True)
    bm.free()

    _bisect_piece_recursive(bm_pos, pos_tree, out_pieces, width_m, height_m)
    _bisect_piece_recursive(bm_neg, neg_tree, out_pieces, width_m, height_m)


def build_smooth_cutout(
    png_name,
    glb_name,
    width_m,
    height_m,
    thickness_m,
    slice_tree,
    add_hinge=False,
    butterfly_wing_pivots=False,
    iso=0.45,
    blur_iters=2,
):
    clear_scene()
    png_path = os.path.join(TEX_DIR, png_name)
    img = bpy.data.images.load(png_path, check_existing=False)
    iw, ih = img.size[0], img.size[1]
    alpha_2d = np.array(img.pixels[:], dtype=np.float32).reshape((ih, iw, 4))[:, :, 3]
    bpy.data.images.remove(img)

    loops = extract_smooth_loops(alpha_2d, target_res=220, iso=iso, blur_iters=blur_iters)
    if not loops:
        raise RuntimeError(f"No smooth silhouette loops found for {glb_name}")

    front_mat = make_mat("FrontMat", (1.0, 1.0, 1.0), roughness=0.65)
    back_mat = make_mat("WoodBackMat", (0.52, 0.38, 0.25), roughness=0.82)
    edge_mat = make_mat("WoodEdgeMat", (0.58, 0.43, 0.28), roughness=0.76)
    iron_mat = make_mat("IronHingeMat", (0.14, 0.14, 0.16), roughness=0.5, metallic=0.8)

    # Create smooth extruded + routed-bevel 2D curve
    curve_data = bpy.data.curves.new(f"{glb_name}_curve", type="CURVE")
    curve_data.dimensions = "2D"
    curve_data.fill_mode = "BOTH"
    curve_data.extrude = thickness_m * 0.5
    curve_data.bevel_depth = 0.0020
    curve_data.bevel_resolution = 2

    for pts in loops:
        sp = curve_data.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, (u, v) in enumerate(pts):
            sp.points[i].co = ((u - 0.5) * width_m, v * height_m, 0.0, 1.0)
        sp.use_cyclic_u = True

    curve_obj = bpy.data.objects.new(f"{glb_name}_tmp", curve_data)
    bpy.context.collection.objects.link(curve_obj)
    bpy.context.view_layer.objects.active = curve_obj
    curve_obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh_obj = bpy.context.view_layer.objects.active

    bm = bmesh.new()
    bm.from_mesh(mesh_obj.data)
    bpy.data.objects.remove(mesh_obj, do_unlink=True)

    # Transform curve axes (X, Y=height, Z=depth) -> (X, -Z=depth facing -Y front, Y=height +Z)
    for v in bm.verts:
        ox, oy, oz = v.co.x, v.co.y, v.co.z
        v.co.x = ox
        v.co.y = -oz
        v.co.z = oy

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0004)
    _style_and_uv_piece(bm, width_m, height_m)

    pieces = []
    _bisect_piece_recursive(bm, slice_tree, pieces, width_m, height_m)

    for zname, pbm in pieces:
        if len(pbm.verts) == 0 or len(pbm.faces) == 0:
            pbm.free()
            continue

        if butterfly_wing_pivots and zname == "Piece_WingL":
            cx = max(v.co.x for v in pbm.verts)
        elif butterfly_wing_pivots and zname == "Piece_WingR":
            cx = min(v.co.x for v in pbm.verts)
        else:
            cx = sum(v.co.x for v in pbm.verts) / len(pbm.verts)
        cz = sum(v.co.z for v in pbm.verts) / len(pbm.verts)
        for v in pbm.verts:
            v.co.x -= cx
            v.co.z -= cz

        pmesh = bpy.data.meshes.new(zname)
        pbm.to_mesh(pmesh)
        pbm.free()

        pobj = bpy.data.objects.new(zname, pmesh)
        pobj.location = (cx, 0.0, cz)
        bpy.context.collection.objects.link(pobj)
        pobj.data.materials.append(front_mat)
        pobj.data.materials.append(back_mat)
        pobj.data.materials.append(edge_mat)

    if add_hinge:
        half_t = thickness_m * 0.5
        add_box("HingePlate", (0.0, half_t + 0.009, 0.045), (0.14, 0.014, 0.09), iron_mat)

    export_glb(glb_name)


# Fracture Split Trees (tightened head/eye kill zones + tighter boss vitals)
EIGHT_PIECE_BUCK_TREE = (
    "split",
    (0.50, 0.33),
    (0.0, -1.0),
    ("leaf", "Piece_Legs"),
    (
        "split",
        (0.50, 0.50),
        (1.0, 0.0),
        (
            "split",
            (0.74, 0.745),
            (0.0, 1.0),
            ("leaf", "Piece_Antlers"),
            (
                "split",
                (0.62, 0.53),
                (0.25, 0.97),
                (
                    "split",
                    (0.70, 0.61),
                    (0.18, 0.984),
                    (
                        "split",
                        (0.82, 0.68),
                        (1.0, 0.0),
                        ("leaf", "Piece_Muzzle"),
                        (
                            "split",
                            (0.67, 0.68),
                            (1.0, 0.0),
                            ("leaf", "Piece_Head"),
                            ("leaf", "Piece_Neck"),
                        ),
                    ),
                    ("leaf", "Piece_Neck"),
                ),
                ("leaf", "Piece_Heart"),
            ),
        ),
        (
            "split",
            (0.33, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Hind"),
            ("leaf", "Piece_Torso"),
        ),
    ),
)

EIGHT_PIECE_IBEX_TREE = (
    "split",
    (0.50, 0.30),
    (0.0, -1.0),
    ("leaf", "Piece_Legs"),
    (
        "split",
        (0.52, 0.50),
        (1.0, 0.0),
        (
            "split",
            (0.78, 0.67),
            (-0.20, 0.98),
            ("leaf", "Piece_Antlers"),
            (
                "split",
                (0.76, 0.54),
                (0.0, 1.0),
                (
                    "split",
                    (0.89, 0.61),
                    (1.0, 0.0),
                    ("leaf", "Piece_Muzzle"),
                    (
                        "split",
                        (0.76, 0.61),
                        (1.0, 0.0),
                        ("leaf", "Piece_Head"),
                        ("leaf", "Piece_Neck"),
                    ),
                ),
                (
                    "split",
                    (0.64, 0.45),
                    (0.0, 1.0),
                    ("leaf", "Piece_Neck"),
                    ("leaf", "Piece_Heart"),
                ),
            ),
        ),
        (
            "split",
            (0.33, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Hind"),
            ("leaf", "Piece_Torso"),
        ),
    ),
)

SEVEN_PIECE_BOAR_TREE = (
    "split",
    (0.50, 0.25),
    (0.0, -1.0),
    ("leaf", "Piece_Legs"),
    (
        "split",
        (0.50, 0.50),
        (1.0, 0.0),
        (
            "split",
            (0.68, 0.55),
            (1.0, 0.0),
            (
                "split",
                (0.80, 0.54),
                (0.0, 1.0),
                (
                    "split",
                    (0.82, 0.65),
                    (1.0, 0.0),
                    ("leaf", "Piece_Snout"),
                    (
                        "split",
                        (0.75, 0.76),
                        (0.0, 1.0),
                        ("leaf", "Piece_Crest"),
                        ("leaf", "Piece_Head"),
                    ),
                ),
                ("leaf", "Piece_Jaw"),
            ),
            (
                "split",
                (0.58, 0.56),
                (0.0, 1.0),
                ("leaf", "Piece_Shoulder"),
                ("leaf", "Piece_Heart"),
            ),
        ),
        (
            "split",
            (0.31, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Hind"),
            ("leaf", "Piece_Torso"),
        ),
    ),
)

FIVE_PIECE_DOE_TREE = (
    "split",
    (0.50, 0.33),
    (0.0, -1.0),
    ("leaf", "Piece_Legs"),
    (
        "split",
        (0.54, 0.50),
        (1.0, 0.0),
        (
            "split",
            (0.66, 0.60),
            (0.35, 0.94),
            ("leaf", "Piece_Head"),
            ("leaf", "Piece_Heart"),
        ),
        (
            "split",
            (0.33, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Hind"),
            ("leaf", "Piece_Torso"),
        ),
    ),
)

FIVE_PIECE_SOW_TREE = (
    "split",
    (0.50, 0.25),
    (0.0, -1.0),
    ("leaf", "Piece_Legs"),
    (
        "split",
        (0.50, 0.50),
        (1.0, 0.0),
        (
            "split",
            (0.67, 0.55),
            (1.0, 0.0),
            ("leaf", "Piece_Head"),
            ("leaf", "Piece_Heart"),
        ),
        (
            "split",
            (0.31, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Hind"),
            ("leaf", "Piece_Torso"),
        ),
    ),
)


def make_three_piece_tree(tail_name="Piece_Tail"):
    return (
        "split",
        (0.62, 0.50),
        (1.0, 0.0),
        ("leaf", "Piece_Head"),
        (
            "split",
            (0.33, 0.50),
            (-1.0, 0.0),
            ("leaf", tail_name),
            ("leaf", "Piece_Body"),
        ),
    )


THREE_PIECE_BUTTERFLY_TREE = (
    "split",
    (0.43, 0.50),
    (-1.0, 0.0),
    ("leaf", "Piece_WingL"),
    (
        "split",
        (0.57, 0.50),
        (1.0, 0.0),
        ("leaf", "Piece_WingR"),
        ("leaf", "Piece_Body"),
    ),
)


EIGHT_PIECE_BOSS_TREE = (
    "split",
    (0.50, 0.27),
    (0.0, -1.0),
    (
        "split",
        (0.50, 0.18),
        (-1.0, 0.0),
        ("leaf", "Piece_PawL"),
        ("leaf", "Piece_PawR"),
    ),
    (
        "split",
        (0.42, 0.55),
        (-1.0, 0.0),
        ("leaf", "Piece_ShoulderL"),
        (
            "split",
            (0.58, 0.55),
            (1.0, 0.0),
            ("leaf", "Piece_ShoulderR"),
            (
                "split",
                (0.50, 0.70),
                (0.0, 1.0),
                (
                    "split",
                    (0.50, 0.83),
                    (0.0, 1.0),
                    ("leaf", "Piece_UpperBack"),
                    ("leaf", "Piece_Head"),
                ),
                (
                    "split",
                    (0.50, 0.57),
                    (0.0, 1.0),
                    ("leaf", "Piece_ChestGuard"),
                    (
                        "split",
                        (0.50, 0.46),
                        (0.0, 1.0),
                        ("leaf", "Piece_Heart"),
                        ("leaf", "Piece_Belly"),
                    ),
                ),
            ),
        ),
    ),
)

SEVEN_PIECE_SHARK_TREE = (
    "split",
    (0.50, 0.32),
    (0.0, -1.0),
    ("leaf", "Piece_Fins"),
    (
        "split",
        (0.50, 0.66),
        (0.0, 1.0),
        ("leaf", "Piece_Dorsal"),
        (
            "split",
            (0.45, 0.50),
            (-1.0, 0.0),
            ("leaf", "Piece_Tail"),
            (
                "split",
                (0.78, 0.50),
                (1.0, 0.0),
                (
                    "split",
                    (0.86, 0.46),
                    (0.0, 1.0),
                    ("leaf", "Piece_Head"),
                    ("leaf", "Piece_Jaw"),
                ),
                (
                    "split",
                    (0.65, 0.50),
                    (1.0, 0.0),
                    ("leaf", "Piece_Gill"),
                    ("leaf", "Piece_Torso"),
                ),
            ),
        ),
    ),
)

FIVE_PIECE_DOLPHIN_TREE = (
    "split",
    (0.50, 0.36),
    (0.0, -1.0),
    ("leaf", "Piece_Belly"),
    (
        "split",
        (0.50, 0.68),
        (0.0, 1.0),
        ("leaf", "Piece_Dorsal"),
        (
            "split",
            (0.68, 0.50),
            (1.0, 0.0),
            ("leaf", "Piece_Head"),
            (
                "split",
                (0.36, 0.50),
                (-1.0, 0.0),
                ("leaf", "Piece_Tail"),
                ("leaf", "Piece_Torso"),
            ),
        ),
    ),
)


# ---------------------------------------------------------------------------
# PART C: Weapon & Gallery Hardware GLBs
# ---------------------------------------------------------------------------
def build_vintage_pistol():
    clear_scene()
    blued_mat = make_mat("SlideBluedSteel", (0.11, 0.14, 0.19), roughness=0.24, metallic=0.88)
    frame_mat = make_mat("FrameBluedSteel", (0.10, 0.12, 0.16), roughness=0.35, metallic=0.82)
    walnut_mat = make_mat("WalnutGrip", (0.34, 0.17, 0.09), roughness=0.54, metallic=0.0)
    brass_mat = make_mat("BrassTrim", (0.86, 0.65, 0.22), roughness=0.22, metallic=0.90)
    sight_mat = make_mat("BrassSight", (0.98, 0.80, 0.28), roughness=0.15, metallic=0.0)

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
    add_box("GuardBottom", (0, 0.014, -0.034), (0.013, 0.044, 0.005), frame_mat, bevel=0.001)
    add_box("GuardFront", (0, 0.036, -0.019), (0.013, 0.006, 0.032), frame_mat, bevel=0.001)
    add_box("BrassTrigger", (0, 0.008, -0.018), (0.005, 0.008, 0.022), brass_mat, rot=(-0.35, 0, 0))
    add_box("Slide", (0, 0.018, 0.024), (0.026, 0.165, 0.027), blued_mat, bevel=0.004)
    add_box("FrontSightBlade", (0, 0.155, 0.036), (0.004, 0.010, 0.010), frame_mat)
    add_sphere("FrontBead", (0, 0.153, 0.042), (0.0026, 0.0026, 0.0026), sight_mat, 8, 5)
    for side in (-0.007, 0.007):
        add_box(f"RearNotch_{side}", (side, -0.056, 0.040), (0.005, 0.009, 0.008), frame_mat)

    export_glb("vintage_pistol.glb")


def build_vintage_uzi():
    """Gallery Micro-Uzi SMG: barrel along Blender +Y (Three.js -Z forward), +Z up."""
    clear_scene()
    steel_mat = make_mat("SlideBluedSteel", (0.11, 0.13, 0.17), roughness=0.28, metallic=0.88)
    frame_mat = make_mat("FrameBluedSteel", (0.14, 0.15, 0.18), roughness=0.38, metallic=0.82)
    walnut_mat = make_mat("WalnutGrip", (0.34, 0.17, 0.09), roughness=0.52, metallic=0.0)
    brass_mat = make_mat("BrassTrim", (0.86, 0.65, 0.22), roughness=0.24, metallic=0.90)
    sight_mat = make_mat("BrassSight", (0.98, 0.80, 0.28), roughness=0.15, metallic=0.0)

    # Boxy stamped steel receiver (centered around grip)
    add_box("UziReceiver", (0, 0.005, 0.028), (0.040, 0.200, 0.044), steel_mat, bevel=0.003)
    # Top cover ribs & charging knob
    add_box("TopCover", (0, 0.002, 0.052), (0.032, 0.172, 0.008), frame_mat, bevel=0.002)
    add_cylinder("ChargingKnob", (0, -0.018, 0.062), 0.010, 0.008, 0.016, 10, frame_mat)
    # Ventilated front barrel shroud nut + protruding SMG barrel
    add_cylinder(
        "BarrelShroud",
        (0, 0.125, 0.028),
        0.015,
        0.014,
        0.045,
        12,
        frame_mat,
        rot=(math.pi / 2, 0, 0),
    )
    add_cylinder(
        "UziBarrel",
        (0, 0.175, 0.028),
        0.0085,
        0.0085,
        0.082,
        12,
        steel_mat,
        rot=(math.pi / 2, 0, 0),
    )
    # Walnut foregrip cheek panels flanking forward receiver
    for side in (-1, 1):
        add_box(
            f"ForegripWood_{side}",
            (side * 0.021, 0.062, 0.022),
            (0.007, 0.072, 0.028),
            walnut_mat,
            bevel=0.002,
        )
        add_box(
            f"GripWalnut_{side}",
            (side * 0.015, -0.016, -0.048),
            (0.007, 0.036, 0.076),
            walnut_mat,
            bevel=0.002,
            rot=(0.14, 0, 0),
        )
    # Center pistol grip & trigger guard
    add_box("UziGrip", (0, -0.016, -0.050), (0.028, 0.044, 0.096), frame_mat, bevel=0.003, rot=(0.14, 0, 0))
    add_box("UziGuard", (0, 0.026, -0.018), (0.014, 0.046, 0.006), frame_mat, bevel=0.001)
    add_box("UziTrigger", (0, 0.022, -0.004), (0.005, 0.008, 0.022), brass_mat, rot=(-0.3, 0, 0))
    # Extended 32-round vertical steel magazine protruding cleanly from bottom of grip
    add_box("StickMagazine", (0, -0.026, -0.135), (0.021, 0.032, 0.132), frame_mat, bevel=0.002, rot=(0.14, 0, 0))
    add_box("MagFloorplate", (0, -0.036, -0.200), (0.025, 0.036, 0.008), brass_mat, bevel=0.001, rot=(0.14, 0, 0))
    # Iron sights + bright brass front bead
    add_box("FrontSightPost", (0, 0.095, 0.058), (0.006, 0.009, 0.012), frame_mat)
    add_sphere("FrontBead", (0, 0.095, 0.065), (0.0028, 0.0028, 0.0028), sight_mat, 8, 5)
    for side in (-0.009, 0.009):
        add_box(f"RearEar_{side}", (side, -0.086, 0.058), (0.005, 0.008, 0.010), frame_mat)

    export_glb("vintage_uzi.glb")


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
    # 1. Isolate ALL 28 painted-wood cutouts (9 Temperate + 8 Snowy Mountain + 8 Tropical Jungle + 3 Bonus Swarm)
    cutout_jobs = [
        # Temperate biome
        ("cutout_buck_raw.jpg", "cutout_buck.png", 768, "white_holes"),
        ("cutout_doe_raw.jpg", "cutout_doe.png", 768, "white_holes"),
        ("cutout_squirrel_raw.jpg", "cutout_squirrel.png", 512, "white_holes"),
        ("cutout_rabbit_raw.jpg", "cutout_rabbit.png", 512, "white_holes"),
        ("cutout_bear_charge_raw.jpg", "cutout_bear_charge.png", 768, "white_holes"),
        ("cutout_bear_maul_raw.jpg", "cutout_bear_maul.png", 768, "white_holes"),
        ("scenery_pine_raw.jpg", "scenery_pine.png", 768, "white_holes"),
        ("scenery_cedar_raw.jpg", "scenery_cedar.png", 768, "white_holes"),
        ("scenery_stump_bush_raw.jpg", "scenery_stump_bush.png", 512, "white_holes"),
        ("scenery_log_rock_raw.jpg", "scenery_log_rock.png", 512, "white_holes"),
        # Snowy High Mountain biome
        ("cutout_ibex_male_raw.jpg", "cutout_ibex_male.png", 768, "white_holes"),
        ("cutout_ibex_female_raw.jpg", "cutout_ibex_female.png", 768, "white_holes"),
        ("cutout_hawk_raw.jpg", "cutout_hawk.png", 512, "white_holes"),
        ("cutout_marmot_raw.jpg", "cutout_marmot.png", 512, "white_holes"),
        ("cutout_yeti_charge_raw.jpg", "cutout_yeti_charge.png", 768, "white"),
        ("cutout_yeti_maul_raw.jpg", "cutout_yeti_maul.png", 768, "white"),
        ("scenery_snow_pine_raw.jpg", "scenery_snow_pine.png", 768, "white_snow"),
        ("scenery_snow_boulder_raw.jpg", "scenery_snow_boulder.png", 512, "white"),
        # Tropical Jungle biome
        ("cutout_boar_male_raw.jpg", "cutout_boar_male.png", 768, "white_holes"),
        ("cutout_boar_female_raw.jpg", "cutout_boar_female.png", 768, "white_holes"),
        ("cutout_monkey_raw.jpg", "cutout_monkey.png", 512, "white_holes"),
        ("cutout_snake_raw.jpg", "cutout_snake.png", 512, "white_holes"),
        ("cutout_gorilla_charge_raw.jpg", "cutout_gorilla_charge.png", 768, "white_holes"),
        ("cutout_gorilla_maul_raw.jpg", "cutout_gorilla_maul.png", 768, "white_holes"),
        ("scenery_jungle_tree_raw.jpg", "scenery_jungle_tree.png", 768, "white_holes"),
        ("scenery_jungle_bush_raw.jpg", "scenery_jungle_bush.png", 512, "white_holes"),
        # Weather Bonus Swarm Critters
        ("cutout_frog_raw.jpg", "cutout_frog.png", 512, "white_holes"),
        ("cutout_snow_hare_raw.jpg", "cutout_snow_hare.png", 512, "chroma_green"),
        ("cutout_morpho_raw.jpg", "cutout_morpho.png", 512, "white_holes"),
        # Underwater Reef biome & Abyssal Bonus
        ("cutout_shark_raw.jpg", "cutout_shark.png", 768, "chroma_green"),
        ("cutout_dolphin_raw.jpg", "cutout_dolphin.png", 768, "chroma_green"),
        ("cutout_crab_raw.jpg", "cutout_crab.png", 512, "white_holes"),
        ("cutout_eel_raw.jpg", "cutout_eel.png", 512, "white_holes"),
        ("cutout_barracuda_raw.jpg", "cutout_barracuda.png", 512, "chroma_green"),
        ("cutout_kraken_charge_raw.jpg", "cutout_kraken_charge.png", 768, "white_holes"),
        ("cutout_kraken_maul_raw.jpg", "cutout_kraken_maul.png", 768, "white_holes"),
        ("scenery_kelp_raw.jpg", "scenery_kelp.png", 768, "white_holes"),
        ("scenery_coral_raw.jpg", "scenery_coral.png", 512, "white_holes"),
        ("cutout_jellyfish_raw.jpg", "cutout_jellyfish.png", 512, "chroma_magenta"),
        ("cutout_anglerfish_raw.jpg", "cutout_anglerfish.png", 512, "chroma_magenta"),
    ]
    for raw_n, out_n, md, bg_m in cutout_jobs:
        isolate_cutout_png(raw_n, out_n, md, bg_mode=bg_m)

    # 2. Export ALL 25 smooth routed-bevel 3D wooden cutout GLBs
    build_smooth_cutout("cutout_buck.png", "cutout_buck.glb", 1.45, 1.38, 0.028, EIGHT_PIECE_BUCK_TREE)
    build_smooth_cutout("cutout_doe.png", "cutout_doe.glb", 1.35, 1.22, 0.028, FIVE_PIECE_DOE_TREE)
    build_smooth_cutout("cutout_squirrel.png", "cutout_squirrel.glb", 0.52, 0.46, 0.024, make_three_piece_tree("Piece_Tail"))
    build_smooth_cutout("cutout_rabbit.png", "cutout_rabbit.glb", 0.54, 0.48, 0.024, make_three_piece_tree("Piece_Hind"))
    build_smooth_cutout("cutout_bear_charge.png", "cutout_bear_charge.glb", 1.55, 1.48, 0.036, EIGHT_PIECE_BOSS_TREE)
    build_smooth_cutout("cutout_bear_maul.png", "cutout_bear_maul.glb", 1.65, 1.75, 0.032, ("leaf", "Piece_Maul"), add_hinge=False)
    build_smooth_cutout("scenery_pine.png", "scenery_pine.glb", 2.80, 4.40, 0.035, ("leaf", "Scenery_Pine"), add_hinge=False, iso=0.32, blur_iters=3)
    build_smooth_cutout("scenery_cedar.png", "scenery_cedar.glb", 2.85, 4.30, 0.035, ("leaf", "Scenery_Cedar"), add_hinge=False, iso=0.32, blur_iters=3)
    build_smooth_cutout("scenery_stump_bush.png", "scenery_stump_bush.glb", 1.75, 1.05, 0.030, ("leaf", "Scenery_StumpBush"), add_hinge=False)
    build_smooth_cutout("scenery_log_rock.png", "scenery_log_rock.glb", 1.90, 0.85, 0.030, ("leaf", "Scenery_LogRock"), add_hinge=False)

    build_smooth_cutout("cutout_ibex_male.png", "cutout_ibex_male.glb", 1.48, 1.38, 0.028, EIGHT_PIECE_IBEX_TREE)
    build_smooth_cutout("cutout_ibex_female.png", "cutout_ibex_female.glb", 1.30, 1.18, 0.028, FIVE_PIECE_DOE_TREE)
    build_smooth_cutout("cutout_hawk.png", "cutout_hawk.glb", 0.78, 0.52, 0.024, make_three_piece_tree("Piece_Wing"), add_hinge=False)
    build_smooth_cutout("cutout_marmot.png", "cutout_marmot.glb", 0.50, 0.54, 0.024, make_three_piece_tree("Piece_Hind"))
    build_smooth_cutout("cutout_yeti_charge.png", "cutout_yeti_charge.glb", 1.62, 1.65, 0.036, EIGHT_PIECE_BOSS_TREE)
    build_smooth_cutout("cutout_yeti_maul.png", "cutout_yeti_maul.glb", 1.70, 1.82, 0.032, ("leaf", "Piece_Maul"), add_hinge=False)
    build_smooth_cutout("scenery_snow_pine.png", "scenery_snow_pine.glb", 2.80, 4.40, 0.035, ("leaf", "Scenery_SnowPine"), add_hinge=False, iso=0.30, blur_iters=3)
    build_smooth_cutout("scenery_snow_boulder.png", "scenery_snow_boulder.glb", 1.95, 1.05, 0.032, ("leaf", "Scenery_SnowBoulder"), add_hinge=False)

    build_smooth_cutout("cutout_boar_male.png", "cutout_boar_male.glb", 1.45, 1.05, 0.028, SEVEN_PIECE_BOAR_TREE)
    build_smooth_cutout("cutout_boar_female.png", "cutout_boar_female.glb", 1.32, 0.96, 0.028, FIVE_PIECE_SOW_TREE)
    build_smooth_cutout("cutout_monkey.png", "cutout_monkey.glb", 0.68, 0.62, 0.024, make_three_piece_tree("Piece_Tail"), add_hinge=False)
    build_smooth_cutout("cutout_snake.png", "cutout_snake.glb", 0.62, 0.58, 0.024, make_three_piece_tree("Piece_Tail"))
    build_smooth_cutout("cutout_gorilla_charge.png", "cutout_gorilla_charge.glb", 1.62, 1.62, 0.036, EIGHT_PIECE_BOSS_TREE)
    build_smooth_cutout("cutout_gorilla_maul.png", "cutout_gorilla_maul.glb", 1.72, 1.82, 0.032, ("leaf", "Piece_Maul"), add_hinge=False)
    build_smooth_cutout("scenery_jungle_tree.png", "scenery_jungle_tree.glb", 2.95, 4.45, 0.035, ("leaf", "Scenery_JungleTree"), add_hinge=False)
    build_smooth_cutout("scenery_jungle_bush.png", "scenery_jungle_bush.glb", 1.95, 1.05, 0.032, ("leaf", "Scenery_JungleBush"), add_hinge=False)

    build_smooth_cutout("cutout_frog.png", "cutout_frog.glb", 0.36, 0.28, 0.022, make_three_piece_tree("Piece_Hind"), add_hinge=False)
    build_smooth_cutout("cutout_snow_hare.png", "cutout_snow_hare.glb", 0.38, 0.46, 0.024, make_three_piece_tree("Piece_Hind"), add_hinge=False)
    build_smooth_cutout(
        "cutout_morpho.png",
        "cutout_morpho.glb",
        0.38,
        0.28,
        0.018,
        THREE_PIECE_BUTTERFLY_TREE,
        add_hinge=False,
        butterfly_wing_pivots=True,
    )

    build_smooth_cutout("cutout_shark.png", "cutout_shark.glb", 1.55, 0.92, 0.028, SEVEN_PIECE_SHARK_TREE)
    build_smooth_cutout("cutout_dolphin.png", "cutout_dolphin.glb", 1.42, 0.86, 0.028, FIVE_PIECE_DOLPHIN_TREE)
    build_smooth_cutout("cutout_crab.png", "cutout_crab.glb", 0.58, 0.44, 0.024, make_three_piece_tree("Piece_Hind"))
    build_smooth_cutout("cutout_eel.png", "cutout_eel.glb", 0.70, 0.48, 0.024, make_three_piece_tree("Piece_Tail"))
    build_smooth_cutout("cutout_barracuda.png", "cutout_barracuda.glb", 0.86, 0.36, 0.022, make_three_piece_tree("Piece_Tail"), add_hinge=False)
    build_smooth_cutout("cutout_kraken_charge.png", "cutout_kraken_charge.glb", 1.65, 1.65, 0.036, EIGHT_PIECE_BOSS_TREE)
    build_smooth_cutout("cutout_kraken_maul.png", "cutout_kraken_maul.glb", 1.75, 1.85, 0.032, ("leaf", "Piece_Maul"), add_hinge=False)
    build_smooth_cutout("scenery_kelp.png", "scenery_kelp.glb", 2.85, 4.45, 0.035, ("leaf", "Scenery_Kelp"), add_hinge=False, iso=0.30, blur_iters=3)
    build_smooth_cutout("scenery_coral.png", "scenery_coral.glb", 1.95, 1.10, 0.032, ("leaf", "Scenery_Coral"), add_hinge=False)
    build_smooth_cutout("cutout_jellyfish.png", "cutout_jellyfish.glb", 0.54, 0.72, 0.018, make_three_piece_tree("Piece_Hind"), add_hinge=False)
    build_smooth_cutout("cutout_anglerfish.png", "cutout_anglerfish.glb", 0.60, 0.48, 0.020, make_three_piece_tree("Piece_Tail"), add_hinge=False)

    # 3. Export 5 weapon & hardware GLBs
    build_vintage_pistol()
    build_vintage_uzi()
    build_bullseye_paddle()
    build_gallery_lantern()
    build_trolley_hinge()

    print("All 40 smooth cutout PNGs and 45 Timberline Gallery GLB models generated!")
