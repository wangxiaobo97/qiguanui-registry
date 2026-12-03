"""为组件总览生成缩略图：逐页打开文档页，只截首屏示例里的组件本身。

用法（dev server 已起、Chrome 已开调试端口）：
    python3 scripts/make-thumbs.py http://localhost:5175 slug1 slug2 ...

产出 `public/thumbs/<slug>.webp`（1280×800，白底居中，quality 88）。

2 倍尺寸：文档页卡片是两列（每列约 575 CSS px），Retina 下需要 1150 以上，
640 的旧图在卡片里被放大 1.8 倍，边缘全是糊的。

为什么不截整页：组件缩略图要的是「这个东西长什么样」，页面头部与侧栏只会
在 200px 高的卡片里变成一片糊。也不截卡片边框 —— 卡片本身已经有边框了。
"""

import base64
import importlib.util
import io
import os
import sys
import time

from PIL import Image, ImageChops

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cdpverify", os.path.join(here, "cdp-verify.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

BASE = sys.argv[1].rstrip("/")
SLUGS = sys.argv[2:]
OUT = os.path.join(os.path.dirname(here), "public", "thumbs")
os.makedirs(OUT, exist_ok=True)

W, H = 1280, 800

tab = mod.new_tab("about:blank")
cdp = mod.Cdp(mod.ws_connect(tab["webSocketDebuggerUrl"]))
cdp.call("Page.enable")
cdp.call("Runtime.enable")
cdp.call("Emulation.setDeviceMetricsOverride", {
    "width": 1440, "height": 1200, "deviceScaleFactor": 1, "mobile": False,
})


def evaluate(expr):
    result = cdp.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
    return result.get("result", {}).get("value")


def trim(image):
    """裁掉四周纯色留白：不同组件的示例高度差很大，不裁就会在卡片里缩成一粒。"""
    rgb = image.convert("RGB")
    corner = rgb.getpixel((2, 2))
    solid = Image.new("RGB", rgb.size, corner)
    diff = ImageChops.difference(rgb, solid).convert("L").point(lambda v: 255 if v > 8 else 0)
    box = diff.getbbox()
    return rgb.crop(box) if box else rgb


def compose(image):
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    scale = min((W * 0.86) / image.width, (H * 0.82) / image.height, 2.6)
    size = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
    fitted = image.resize(size, Image.LANCZOS)
    canvas.paste(fitted, ((W - size[0]) // 2, (H - size[1]) // 2))
    return canvas


failures = []
for index, slug in enumerate(SLUGS, 1):
    cdp.call("Page.navigate", {"url": f"{BASE}/?view=docs&p={slug}"})

    # 缩略图必须是亮色基准。文档站的暗色选择存在 localStorage，手动切过一次之后
    # 每张图都会变暗 —— 这里显式清掉，别让一次手工操作污染整套素材。
    evaluate(
        "localStorage.removeItem('qiguanui-theme');"
        "document.documentElement.classList.remove('dark');"
    )

    # 轮询而不是固定等待：个别页面（tooltip）首屏要更久，固定 1.4s 会撞上空 DOM。
    rect = None
    for _ in range(24):
        time.sleep(0.3)
        rect = evaluate(
            "(() => { const el = document.querySelector('[data-hero-body]');"
            " if (!el) return null; const r = el.getBoundingClientRect();"
            " return { x: r.x, y: r.y, width: r.width, height: r.height }; })()"
        )
        if rect:
            break
    time.sleep(0.4)  # 入场动画结束再截，否则半透明状态被拍下来
    if not rect or rect["width"] < 2 or rect["height"] < 2:
        failures.append(slug)
        print(f"[{index}/{len(SLUGS)}] {slug} 没有预览区，跳过")
        continue

    shot = cdp.call("Page.captureScreenshot", {
        "format": "png",
        "clip": {"x": rect["x"], "y": rect["y"], "width": rect["width"], "height": rect["height"], "scale": 2},
        "captureBeyondViewport": True,
    })
    raw = Image.open(io.BytesIO(base64.b64decode(shot["data"])))
    compose(trim(raw)).save(os.path.join(OUT, f"{slug}.webp"), "WEBP", quality=88, method=6)
    print(f"[{index}/{len(SLUGS)}] {slug} {raw.width}×{raw.height}")

print(f"完成 {len(SLUGS) - len(failures)} 张；缺预览区：{failures or '无'}")
