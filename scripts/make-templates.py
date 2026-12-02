"""模板缩略图：整页截图裁到内容本身，再统一成 16:10 白底。

用法：
    python3 scripts/make-templates.py

为什么不直接截 1440×900 缩放到 800×500：页面内容撑不满一屏，下半张会是
一大片页面底色，卡片里看着像没加载完。这里先按内容裁边，再等比放到画布中央 ——
四种页面高度差很大，只有这样才能让它们在同一行卡片里视觉重量接近。
"""

import base64
import importlib.util
import io
import os
import time

from PIL import Image, ImageChops

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cdpv", os.path.join(here, "cdp-verify.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

ROOT = os.path.dirname(here)
OUT = os.path.join(ROOT, "public", "previews")
os.makedirs(OUT, exist_ok=True)

W, H = 800, 500

PAGES = [
    # 第三个参数是截取高度：kit 页很长（4800+），截太高会缩成一片糊，只取首屏
    ("customers", "http://localhost:5175/", 900),
    ("kit", "http://localhost:5175/?view=kit", 900),
]

tab = mod.new_tab("about:blank")
cdp = mod.Cdp(mod.ws_connect(tab["webSocketDebuggerUrl"]))
cdp.call("Page.enable")
cdp.call("Runtime.enable")
cdp.call("Emulation.setDeviceMetricsOverride", {
    "width": 1440, "height": 1400, "deviceScaleFactor": 1, "mobile": False,
})


def trim(image, bg):
    solid = Image.new("RGB", image.size, bg)
    diff = ImageChops.difference(image, solid).convert("L").point(lambda v: 255 if v > 6 else 0)
    box = diff.getbbox()
    return image.crop(box) if box else image


for name, url, keep in PAGES:
    cdp.call("Page.navigate", {"url": url})
    time.sleep(2.6)

    shot = cdp.call("Page.captureScreenshot", {
        "format": "png",
        "clip": {"x": 0, "y": 0, "width": 1440, "height": keep, "scale": 1},
    })
    page = Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB")
    page = trim(page, page.getpixel((2, keep - 2)))

    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    scale = min((W * 0.96) / page.width, (H * 0.94) / page.height)
    size = (round(page.width * scale), round(page.height * scale))
    canvas.paste(page.resize(size, Image.LANCZOS), ((W - size[0]) // 2, (H - size[1]) // 2))
    canvas.save(os.path.join(OUT, f"{name}.png"), optimize=True)
    print(f"{name}: 裁后 {page.width}×{page.height} → {W}×{H}")
