"""Turns AI-generated (or photographed) wig images into Hair Studio demo assets.

People are cut out of their background with rembg (an open background-removal
model that runs on any OS, unlike the macOS-only Swift script it replaces) and
placed on transparent canvases so they stand on the page's floor.

  python scripts/prepare-look-photos.py portrait <in> <out.webp>
      One person, cut out, standing bottom-centre on a 3:4 canvas.
  python scripts/prepare-look-photos.py sheet <in> <out-dir>
      A turnaround sheet (8 views of one person in a 4x2 grid, read left to
      right, top row first) -> out-dir/spin-0.webp ... spin-7.webp, each view
      kept where the sheet drew it, so the spin doesn't jump.
  python scripts/prepare-look-photos.py object <in> <out.webp>
      A product still, cut out, centred on a square canvas.

Setup once: pip install "rembg[cpu]" pillow (the model downloads on first run).
See docs/hair-studio-demo-photos.md for how the source images are made.
"""

import sys
from pathlib import Path

import onnxruntime as ort
from PIL import Image
from rembg import new_session, remove

PORTRAIT_SIZE = (600, 800)
SPIN_SIZE = (480, 640)
OBJECT_SIZE = (600, 600)
# WebP with alpha is about an eighth of the PNG size for these cut-outs.
SAVE = {"format": "WEBP", "quality": 86, "method": 6}

# birefnet-portrait keeps hair edges (curls, braid ends) far better than the
# default u2net model; products use the general model.
_sessions: dict[str, object] = {}


def session(name: str):
    if name not in _sessions:
        # Without this, onnxruntime's memory arena grows with every image and a
        # sheet's 8 cells run past 14 GB.
        options = ort.SessionOptions()
        options.enable_cpu_mem_arena = False
        _sessions[name] = new_session(name, sess_opts=options)
    return _sessions[name]


def lift(image: Image.Image, model: str) -> Image.Image:
    """The foreground cut out at the image's full size (not cropped)."""
    return remove(image.convert("RGB"), session=session(model)).convert("RGBA")


def alpha_bounds(image: Image.Image) -> tuple[int, int, int, int] | None:
    return image.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()


def fit_scale(size: tuple[int, int], canvas: tuple[int, int], fill: float = 0.97) -> float:
    return min(canvas[0] * fill / size[0], canvas[1] * fill / size[1])


def place(image: Image.Image, scale: float, canvas: tuple[int, int], centred: bool = False) -> Image.Image:
    """Draw `image` scaled onto a transparent canvas, bottom-centre (or centred)."""
    w, h = round(image.width * scale), round(image.height * scale)
    scaled = image.resize((w, h), Image.LANCZOS)
    out = Image.new("RGBA", canvas, (0, 0, 0, 0))
    y = (canvas[1] - h) // 2 if centred else canvas[1] - h
    out.alpha_composite(scaled, ((canvas[0] - w) // 2, y))
    return out


def whole_subject(image: Image.Image, model: str) -> Image.Image:
    lifted = lift(image, model)
    box = alpha_bounds(lifted)
    if box is None:
        sys.exit("No subject found")
    return lifted.crop(box)


def main() -> None:
    if len(sys.argv) != 4:
        sys.exit("usage: prepare-look-photos.py portrait|sheet|object <in> <out>")
    mode, src, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    source = Image.open(src)

    if mode == "portrait":
        subject = whole_subject(source, "birefnet-portrait")
        out.parent.mkdir(parents=True, exist_ok=True)
        place(subject, fit_scale(subject.size, PORTRAIT_SIZE), PORTRAIT_SIZE).save(out, **SAVE)
        print(f"wrote {out}")
    elif mode == "object":
        subject = whole_subject(source, "birefnet-general")
        out.parent.mkdir(parents=True, exist_ok=True)
        place(subject, fit_scale(subject.size, OBJECT_SIZE, 0.86), OBJECT_SIZE, centred=True).save(out, **SAVE)
        print(f"wrote {out}")
    elif mode == "sheet":
        # Views on AI sheets often touch, so cut the sheet into its 4x2 grid
        # first, then lift the person out of each cell. Cells keep their full
        # size, so each view stays where the sheet drew it.
        columns, rows = 4, 2
        cw, ch = source.width // columns, source.height // rows
        scale = fit_scale((cw, ch), SPIN_SIZE, 1)
        out.mkdir(parents=True, exist_ok=True)
        for index in range(columns * rows):
            row, column = divmod(index, columns)
            cell = source.crop((column * cw, row * ch, (column + 1) * cw, (row + 1) * ch))
            place(lift(cell, "birefnet-portrait"), scale, SPIN_SIZE).save(out / f"spin-{index}.webp", **SAVE)
        print(f"wrote {columns * rows} frames to {out}")
    else:
        sys.exit(f"unknown mode {mode}")


if __name__ == "__main__":
    main()
