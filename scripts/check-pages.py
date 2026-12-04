"""逐页打开文档站，读 h1 与是否落到占位页；顺带收集 console 报错。

用法：
    python3 scripts/check-pages.py http://localhost:5175 slug1 slug2 ...
"""

import importlib.util
import json
import os
import sys
import time

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cdpverify", os.path.join(here, "cdp-verify.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

base = sys.argv[1]
slugs = sys.argv[2:]

tab = mod.new_tab("about:blank")
cdp = mod.Cdp(mod.ws_connect(tab["webSocketDebuggerUrl"]))
cdp.call("Page.enable")
cdp.call("Runtime.enable")
cdp.call("Emulation.setDeviceMetricsOverride", {
    "width": int(os.environ.get("CHECK_WIDTH", "1440")), "height": 1000, "deviceScaleFactor": 1, "mobile": False,
})

bad = []
for slug in slugs:
    cdp.call("Page.navigate", {"url": f"{base}/?view=docs&p={slug}"})
    time.sleep(0.9)
    res = cdp.call("Runtime.evaluate", {
        "expression": """(() => {
            const h1 = document.querySelector('h1');
            const body = document.body.innerText;
            return {
                h1: h1 ? h1.textContent.trim() : '',
                placeholder: body.includes('待补') || body.includes('还没写'),
                sections: document.querySelectorAll('main section[id]').length,
                overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
        })()""",
        "returnByValue": True,
    })
    val = res.get("result", {}).get("value", {})
    flag = ""
    if not val.get("h1") or val.get("placeholder") or val.get("overflowX"):
        flag = "  <-- CHECK"
        bad.append(slug)
    print(f"{slug:18} h1={val.get('h1',''):10} sections={val.get('sections')} overflowX={val.get('overflowX')}{flag}")

print("\n需要复查:", bad or "无")
