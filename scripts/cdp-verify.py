"""CDP 分步执行：打开页面后依次执行多段 JS，每段之间等真实时间，打印返回值。

用途：验证 blur 这类「改状态 → 等 Vue flush → 再读 DOM」的链路，
一次 evaluate 读不到，得拆成几步。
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
# Chrome 只监听 127.0.0.1；写 localhost 时 Python 可能先解析到 ::1，直接 connection refused
HOST = os.environ.get("CDP_HOST", "127.0.0.1")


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
    n = len(payload)
    if n < 126:
        header.append(0x80 | n)
    elif n < 65536:
        header.append(0x80 | 126)
        header += struct.pack(">H", n)
    else:
        header.append(0x80 | 127)
        header += struct.pack(">Q", n)
    mask = os.urandom(4)
    header += mask
    masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
    sock.sendall(bytes(header) + masked)


def read_frame(sock):
    def recv_exact(n):
        buf = b""
        while len(buf) < n:
            chunk = sock.recv(n - len(buf))
            if not chunk:
                raise RuntimeError("连接关闭")
            buf += chunk
        return buf

    b0, b1 = recv_exact(2)
    length = b1 & 0x7F
    if length == 126:
        length = struct.unpack(">H", recv_exact(2))[0]
    elif length == 127:
        length = struct.unpack(">Q", recv_exact(8))[0]
    return recv_exact(length).decode()


class Cdp:
    def __init__(self, sock):
        self.sock = sock
        self.id = 0

    def call(self, method, params=None):
        self.id += 1
        send_text(self.sock, json.dumps({"id": self.id, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(read_frame(self.sock))
            if msg.get("id") == self.id:
                return msg.get("result", {})


def main():
    url = sys.argv[1]
    wait = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
    steps = sys.argv[3:]

    tab = new_tab(url)
    cdp = Cdp(ws_connect(tab["webSocketDebuggerUrl"]))
    cdp.call("Page.enable")
    cdp.call("Emulation.setDeviceMetricsOverride", {
        "width": 1440, "height": 1000, "deviceScaleFactor": 1, "mobile": False,
    })
    time.sleep(wait)

    for i, js in enumerate(steps):
        res = cdp.call("Runtime.evaluate", {
            "expression": js, "returnByValue": True, "awaitPromise": True,
        })
        val = res.get("result", {})
        if val.get("subtype") == "error" or "exceptionDetails" in res:
            print(f"[{i}] ERROR", json.dumps(res.get("exceptionDetails", {}), ensure_ascii=False)[:300])
        else:
            print(f"[{i}]", json.dumps(val.get("value", val), ensure_ascii=False)[:400])
        time.sleep(0.35)


if __name__ == "__main__":
    main()
