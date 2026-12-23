"""Create the missing card thumbnails in images/thumbs/. Run after adding a project or archive image.

Usage:  python tools/make-thumbs.py      (needs Pillow)
Existing thumbnails are left alone, because some were cropped by hand. Delete one to regenerate it.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'images'
for folder, prefix, size in (('projects', '', 800), ('archive', 'archive-', 480)):
    for src in sorted((ROOT / folder).iterdir()):
        out = ROOT / 'thumbs' / f'{prefix}{src.stem}.webp'
        if src.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp') or out.exists():
            continue
        im = Image.open(src).convert('RGBA')
        flat = Image.new('RGBA', im.size, 'white')
        flat.alpha_composite(im)
        flat.thumbnail((size, size), Image.LANCZOS)
        flat.convert('RGB').save(out, quality=78, method=6)
        print('created', out.name)
