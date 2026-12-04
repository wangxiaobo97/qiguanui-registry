"""用 CDP 打开页面 → 执行一段 JS → 截图。真实时钟，能拍过渡结束后的样子。

用法：
    # 起一个带调试端口的 Chrome（只需一次）
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
        --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-cdp about:blank

    python3 scripts/cdp-shot.py "http://localhost:5175/?view=docs&p=drawer" .shots/drawer-open.png 1200 \
        "document.querySelector('[data-hero-trigger]').click()"

为什么不用 --screenshot：它拍不到交互后的状态，也控制不了等待。
"""

import base64
import json
import os
import socket
import struct
import sys
import time
import urllib.parse
import urllib.request

PORT = 9222
HOST = "localhost"  # Chrome 只监听 ::1


def new_tab(url):
    target = urllib.parse.quote(url, safe="")
    req = urllib.request.Request(f"http://{HOST}:{PORT}/json/new?{target}", method="PUT")
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.load(resp)


def ws_connect(ws_url):
    host_port, path = ws_url[len("ws://") :].split("/", 1)
    host, port = host_port.split(":")
    sock = socket.create_connection((host, int(port)), timeout=20)
    key = base64.b64encode(os.urandom(16)).decode()
    sock.sendall(
        (
            f"GET /{path} HTTP/1.1\r\nHost: {host}:{port}\r\n"
            "Upgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        ).encode()
    )
    data = b""
    while b"\r\n\r\n" not in data:
        data += sock.recv(4096)
    if b"101" not in data.split(b"\r\n")[0]:
        raise RuntimeError("WebSocket 握手失败: " + data[:120].decode(errors="ignore"))
    return sock


def send_text(sock, text):
    payload = text.encode()
    header = bytearray([0x81])
    length = len(payload)
    if length < 126:
        header.append(0x80 | length)
    elif length < 65536:
        header.append(0x80 | 126)
        header += struct.pack(">H", length)
    else:
        header.append(0x80 | 127)
        header += struct.pack(">Q", length)
    mask = os.urandom(4)
    header += mask
    sock.sendall(bytes(header) + bytes(b ^ mask[i % 4] for i, b in enumerate(payload)))


def read_frame(sock):
    def recv_exact(n):
        buf = b""
        while len(buf) < n:
            chunk = sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError("连接关闭")
            buf += chunk
        return buf

    first = recv_exact(2)
    opcode = first[0] & 0x0F
    length = first[1] & 0x7F
    if length == 126:
        length = struct.unpack(">H", recv_exact(2))[0]
    elif length == 127:
        length = struct.unpack(">Q", recv_exact(8))[0]
    return opcode, recv_exact(length)


class Cdp:
    def __init__(self, sock):
        self.sock = sock
        self.seq = 0

    def call(self, method, params=None):
        self.seq += 1
        mid = self.seq
        send_text(self.sock, json.dumps({"id": mid, "method": method, "params": params or {}}))
        while True:
            opcode, payload = read_frame(self.sock)
            if opcode != 1:
                continue
            msg = json.loads(payload)
            if msg.get("id") == mid:
                return msg.get("result", {})


def main():
    url = sys.argv[1]
    out = sys.argv[2]
    wait = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
    js = sys.argv[4] if len(sys.argv) > 4 else ""

    tab = new_tab(url)
    cdp = Cdp(ws_connect(tab["webSocketDebuggerUrl"]))
    cdp.call("Page.enable")
    cdp.call("Emulation.setDeviceMetricsOverride", {
        "width": int(os.environ.get("SHOT_WIDTH", "1440")), "height": int(os.environ.get("SHOT_HEIGHT", "1000")), "deviceScaleFactor": 1, "mobile": False,
    })
    time.sleep(wait)

    if js:
        result = cdp.call("Runtime.evaluate", {"expression": js, "returnByValue": True})
        print("js:", json.dumps(result.get("result", {}), ensure_ascii=False)[:300])
        time.sleep(0.8)

    shot = cdp.call("Page.captureScreenshot", {"format": "png"})
    with open(out, "wb") as f:
        f.write(base64.b64decode(shot["data"]))
    print("saved", out)


if __name__ == "__main__":
    main()
