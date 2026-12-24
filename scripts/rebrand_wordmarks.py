import os, glob
from PIL import Image, ImageDraw, ImageFont

logo_candidates = glob.glob("app/src/forkRelease/res/drawable-nodpi/lloyd_logo.*")
if not logo_candidates:
    raise FileNotFoundError("lloyd_logo not found")
logo_src = Image.open(logo_candidates[0]).convert("RGBA")

def load_font(size, bold=True):
    paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def make_wordmark(size, text_color):
    w, h = size
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    icon_sz = int(h * 0.88)
    icon = logo_src.resize((icon_sz, icon_sz), Image.LANCZOS)
    ix = int(h * 0.06)
    iy = (h - icon_sz) // 2
    img.paste(icon, (ix, iy), icon)

    draw = ImageDraw.Draw(img)
    font_b = load_font(int(h * 0.44), bold=True)
    font_r = load_font(int(h * 0.44), bold=False)
    tx = ix + icon_sz + int(h * 0.22)
    b1 = draw.textbbox((0, 0), "Lloyd ", font=font_b)
    ty = (h - (b1[3] - b1[1])) // 2 - b1[1]
    draw.text((tx, ty), "Lloyd ", fill=text_color, font=font_b)
    tx2 = tx + (b1[2] - b1[0])
    draw.text((tx2, ty), "Browser", fill=text_color, font=font_r)
    return img

def make_text_only(size, text_color):
    w, h = size
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font_b = load_font(int(h * 0.72), bold=True)
    font_r = load_font(int(h * 0.72), bold=False)
    b1 = draw.textbbox((0, 0), "Lloyd ", font=font_b)
    ty = (h - (b1[3] - b1[1])) // 2 - b1[1]
    draw.text((0, ty), "Lloyd ", fill=text_color, font=font_b)
    draw.text((b1[2] - b1[0], ty), "Browser", fill=text_color, font=font_r)
    return img

for flavor in ["forkRelease", "forkDebug"]:
    for path in glob.glob(f"app/src/{flavor}/res/drawable*/ic_logo_wordmark_*.png"):
        sz = Image.open(path).size
        color = (255, 255, 255, 255) if "private" in path else (32, 18, 58, 255)
        make_wordmark(sz, color).save(path, "PNG")
    for path in glob.glob(f"app/src/{flavor}/res/drawable*/ic_wordmark_logo.png"):
        sz = Image.open(path).size
        logo_src.resize(sz, Image.LANCZOS).save(path, "PNG")
    for path in glob.glob(f"app/src/{flavor}/res/drawable*/ic_wordmark_text_*.png"):
        sz = Image.open(path).size
        color = (255, 255, 255, 255) if "private" in path else (32, 18, 58, 255)
        make_text_only(sz, color).save(path, "PNG")

print("WORDMARK REBRAND OK")
