"""逐个打开模板页，检查标题、横向溢出、破图与 console 报错。

用法：
    python3 scripts/check-templates.py http://localhost:5175
"""

import importlib.util
import os
import sys
import time

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cdpverify", os.path.join(here, "cdp-verify.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5175"

PAGES = {
    "customers": f"{base}/?view=tpl&t=customers",
    "kit": f"{base}/?view=kit",
    **{slug: f"{base}/?view=tpl&t={slug}" for slug in [
        "workbench", "dashboard", "analytics", "opportunity", "rules", "strategies",
        "events", "inbox", "agents", "market", "icons", "settings",
        "form", "empty", "error", "mobile",
    ]},
}

tab = mod.new_tab("about:blank")
ws = mod.ws_connect(tab["webSocketDebuggerUrl"])
cdp = mod.Cdp(ws)
cdp.call("Page.enable")
cdp.call("Runtime.enable")
cdp.call("Emulation.setDeviceMetricsOverride", {
    "width": 1440, "height": 1000, "deviceScaleFactor": 1, "mobile": False,
})

bad = []
for name, url in PAGES.items():
    cdp.call("Page.navigate", {"url": url})
    time.sleep(1.8)

    res = cdp.call("Runtime.evaluate", {
        "expression": """(() => {
            const h1 = document.querySelector('h1');
            const imgs = [...document.images];
            return {
                h1: h1 ? h1.textContent.trim() : '',
                overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
                brokenImages: imgs.filter(i => !i.complete || i.naturalWidth === 0).length,
                images: imgs.length,
                nav: document.querySelectorAll('aside a[aria-current="page"]').length,
            };
        })()""",
        "returnByValue": True,
    })
    val = res.get("result", {}).get("value", {})
    flag = ""
    if not val.get("h1") or val.get("overflowX") or val.get("brokenImages"):
        flag = "  <-- CHECK"
        bad.append(name)
    print(
        f"{name:12} h1={val.get('h1','')!r:16} imgs={val.get('images')} "
        f"broken={val.get('brokenImages')} overflowX={val.get('overflowX')}{flag}"
    )

print("\n需要复查:", bad or "无")
