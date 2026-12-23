"""Renders Soft Kiln's glaze and clay textures (see src/templates/soft-kiln/DESIGN.md).

The glaze has no color of its own: each pour is a mask (where the glaze is), a
second mask (where it pools and looks deeper) and a neutral shading layer
(shadow and window reflections), so the template can fill it with the owner's
brand colors.

Usage: python3 scripts/soft-kiln-textures.py <out-dir>   (needs numpy, scipy, pillow)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, gaussian_filter1d

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "apps/web/public/templates/soft-kiln")


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise1d(rng, n, sigma, wrap):
    v = gaussian_filter1d(rng.standard_normal(n), sigma, mode="wrap" if wrap else "nearest")
    return v / v.std()


def pour(name, w, h, line, runs, seed, bead, wrap=False, quality=82):
    """line(x 0..1) -> glaze line in px; runs = [(x, half width, length)] in px."""
    rng = np.random.default_rng(seed)
    x = np.arange(w, dtype=np.float32)
    edge = line(x / w) + noise1d(rng, w, 90, wrap) * bead * 0.35 + noise1d(rng, w, 28, wrap) * bead * 0.08
    for cx, half, length in runs:
        dx = np.abs(x - cx)
        if wrap:
            dx = np.minimum(dx, w - dx)
        edge = np.maximum(edge, edge + length * np.exp(-((dx / half) ** 2.2)))
    y = np.arange(h, dtype=np.float32)[:, None]
    pad = 200 if wrap else 0
    if wrap:
        edge = np.concatenate([edge[-pad:], edge, edge[:pad]])
    inside = (y < edge[None, :]).astype(np.float32)
    soft = gaussian_filter(inside, bead * 0.16)
    solid = soft > 0.5
    mask = np.clip((gaussian_filter(solid.astype(np.float32), 0.9) - 0.5) * 1.6 + 0.5, 0, 1)

    padded = np.pad(solid, ((400, 0), (0, 0)), constant_values=True)
    d = distance_transform_edt(padded).astype(np.float32)[400:]
    t = np.clip(d / bead, 0, 1)
    height = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) + 0.34 * np.exp(-(((d - bead * 1.15) / (bead * 1.0)) ** 2))
    # Slow unevenness of the wet surface, away from the edge.
    ripple = gaussian_filter(rng.standard_normal(d.shape).astype(np.float32), (bead * 3.2, bead * 1.5), mode="wrap")
    height = gaussian_filter(height * solid, bead * 0.16) + ripple / ripple.std() * 0.055 * smooth(d, bead, bead * 4)
    gy, gx = np.gradient(height * bead * 0.95)
    inv = 1 / np.sqrt(gx * gx + gy * gy + 1)
    nx, ny = -gx * inv, -gy * inv

    # Two window panes up and to the left, and light bounced off the table.
    def pane(cx, cy, rx, ry, s):
        return smooth(1 - np.abs(nx - cx) / rx, 0, s) * smooth(1 - np.abs(ny - cy) / ry, 0, s)

    spec = 0.92 * pane(-0.1, -0.3, 0.34, 0.13, 0.55) + 0.2 * pane(0.55, 0.4, 0.3, 0.3, 1) + 0.2 * pane(0, 0.62, 0.7, 0.2, 1)
    sheen = smooth(-ny - nx * 0.5, 0.012, 0.075) * 0.1 * smooth(d, bead * 1.5, bead * 5) * smooth(y, 0, bead * 4)  # fades out where the header meets it
    spec = np.clip(spec + sheen, 0, 0.96) * solid
    pool = np.clip(0.8 * np.exp(-d / (bead * 0.32)) + 0.34 * smooth(ny, 0.1, 0.9) + 0.16 * np.exp(-(((d - bead) / bead) ** 2)), 0, 0.92) * mask
    shift = np.roll(solid.astype(np.float32), (int(bead * 0.42), int(bead * 0.18)), axis=(0, 1))
    shift[: int(bead * 0.42)] = 1
    shadow = (0.5 * gaussian_filter(shift, bead * 0.28) + 0.18 * gaussian_filter(shift, bead * 0.9)) * (1 - mask)
    dark = np.clip(shadow + 0.16 * np.exp(-d / (bead * 0.12)) * mask, 0, 0.8)
    spec = spec * mask
    alpha = 1 - (1 - spec) * (1 - dark)
    lum = np.where(alpha > 0, spec / np.maximum(alpha, 1e-4), 0)

    cut = slice(pad, pad + w) if wrap else slice(None)
    to8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    la = Image.merge("RGBA", [Image.fromarray(to8(lum[:, cut]))] * 3 + [Image.fromarray(to8(alpha[:, cut]))])
    la.save(OUT / f"{name}-shade.webp", quality=quality, alpha_quality=85, method=4)
    for part, layer, q in (("mask", mask, 90), ("pool", pool, 75)):
        m = Image.fromarray(to8(layer[:, cut]))
        if part == "pool":
            m = m.resize((m.width // 2, m.height // 2), Image.LANCZOS)
        Image.merge("RGBA", [Image.new("L", m.size, 0)] * 3 + [m]).save(OUT / f"{name}-{part}.webp", quality=60, alpha_quality=q, method=4)


def speckle():
    """Iron specks in stoneware: a seamless tile, dark dots on transparent."""
    rng = np.random.default_rng(4)
    n = 640
    a = np.zeros((n, n), np.float32)
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    for r, count, strength in ((0.8, 330, 0.34), (1.3, 90, 0.42), (2.1, 14, 0.46)):
        for _ in range(count):
            cx, cy = rng.uniform(0, n, 2)
            q = rng.uniform(0.7, 1.4)
            dx = np.abs(xx - cx); dx = np.minimum(dx, n - dx)
            dy = np.abs(yy - cy); dy = np.minimum(dy, n - dy)
            np.maximum(a, strength * rng.uniform(0.5, 1) * np.clip(1.3 - np.sqrt((dx / q) ** 2 + (dy * q) ** 2) / r, 0, 1), out=a)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    Image.merge("RGBA", [Image.new("L", im.size, v) for v in (62, 34, 26)] + [im]).save(OUT / "speckle.webp", quality=70, alpha_quality=80, method=6)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    # The hero's dip, wide screens: deep on the left where the words sit, pulled up on the right.
    # Real glaze settles in broad, rounded rolls. Thin pointed runs read as dripping paint.
    W, H = 2400, 1350
    pour("dip", W, H, lambda u: H * (0.89 - 0.75 * smooth(u, 0.4, 0.78)),
         [(180, 150, 46), (640, 190, 74), (1010, 120, 40), (1290, 105, 110), (1540, 100, 140), (1800, 92, 90), (2130, 130, 70)], 11, 46)
    # A level glaze line for section edges and the phone hero; tiles sideways.
    pour("run", 2000, 240, lambda u: 98 + 0 * u,
         [(210, 120, 34), (560, 150, 78), (900, 90, 26), (1230, 140, 58), (1610, 170, 92), (1880, 80, 24)], 7, 34, wrap=True)
    speckle()
