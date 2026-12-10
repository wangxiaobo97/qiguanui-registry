"""模板缩略图：每个模板页按 1440×900 截一张（2 倍像素），落到 1280×800 存 webp。

用法：
    python3 scripts/make-templates.py [slug ...]

为什么固定 1440×900 而不是「按内容裁边」：模板页都套了 AppShell，侧栏是满高的，
整屏截图本身就是一张完整的产品截图；裁边只会把侧栏裁掉一半，反而更怪。900 高
正好落在 16:10，与卡片里的画框比例一致，不会有留白。
"""

import base64
import importlib.util
import io
import os
import sys
import time

from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cdpv", os.path.join(here, "cdp-verify.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

ROOT = os.path.dirname(here)
OUT = os.path.join(ROOT, "public", "previews")
os.makedirs(OUT, exist_ok=True)

BASE = "http://localhost:5175"

# slug → 地址。全部带 view 参数（根路径是文档站），kit 走单独的 view。
PAGES = {
    "customers": f"{BASE}/?view=tpl&t=customers",
    "kit": f"{BASE}/?view=kit",
    # 「开始使用」页的横幅要用一张文档站截图，和模板图同一口径生成
    "docs": f"{BASE}/?view=docs&p=button",
    **{slug: f"{BASE}/?view=tpl&t={slug}" for slug in [
        "contract", "finance", "pipeline", "order-form", "login",
        "workbench", "dashboard", "analytics", "opportunity", "rules",
        "strategies", "events", "inbox", "agents", "market", "icons", "settings",
        "form", "empty", "error", "mobile",
    ]},
}

wanted = sys.argv[1:] or list(PAGES)

tab = mod.new_tab("about:blank")
cdp = mod.Cdp(mod.ws_connect(tab["webSocketDebuggerUrl"]))
cdp.call("Page.enable")
cdp.call("Runtime.enable")
cdp.call("Emulation.setDeviceMetricsOverride", {
    "width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False,
})

# 缩略图必须有一致的基准：先把外观与侧栏收起状态重置成默认，否则上一次在页面上
# 点过暗色 / 收起，这一批图就会跟着变，和设计稿对不上。
cdp.call("Page.navigate", {"url": BASE})
time.sleep(1.0)
cdp.call("Runtime.evaluate", {"expression": (
    "localStorage.setItem('qiguanui-theme','light');"
    "localStorage.setItem('qiguanui.shell.collapsed','0');"
    "document.documentElement.classList.remove('dark');"
)})

for slug in wanted:
    url = PAGES[slug]
    cdp.call("Page.navigate", {"url": url})
    time.sleep(2.6)

    # 页面里的内容有入场动画，等一拍再截，否则会拍到半透明的中间态
    time.sleep(0.4)

    shot = cdp.call("Page.captureScreenshot", {
        "format": "png",
        "clip": {"x": 0, "y": 0, "width": 1440, "height": 900, "scale": 2},
    })
    page = Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB")
    page.resize((1280, 800), Image.LANCZOS).save(
        os.path.join(OUT, f"tpl-{slug}.webp"), "WEBP", quality=88, method=6
    )
    print(f"{slug}: 1440×900@2x → 1280×800")
