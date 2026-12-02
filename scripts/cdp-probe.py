"""最小 CDP 客户端：连上 headless Chrome，开一个页面，等真实时间后读 DOM 文本。

用法：
    # 1) 复制探针到 public（Vite 只 serve public 与 src）
    cp scripts/probe.html public/probe.html
    # 2) 起一个带调试端口的 Chrome
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
        --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-cdp about:blank
    # 3) 跑
    python3 scripts/cdp-probe.py "http://localhost:5175/probe.html" 6

为什么不用 --virtual-time-budget：虚拟时钟下 CSS 过渡永远不结束，Vue 的
离场移除会一直挂在 leaving 状态，读到的结论是假的（踩过）。


只为了在真实时钟（而非 --virtual-time-budget 的虚拟时钟）下验证过渡动画的收尾，
所以不引第三方依赖：手写 WS 握手与帧，够用就行。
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
HOST = "localhost"   # Chrome 只监听 ::1，写 127.0.0.1 会被拒


def new_tab(url):
    target = urllib.parse.quote(url, safe="")
    req = urllib.request.Request(f"http://{HOST}:{PORT}/json/new?{target}", method="PUT")
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.load(resp)


def ws_connect(ws_url):
    host_port, path = ws_url[len("ws://") :].split("/", 1)
    host, port = host_port.split(":")
    sock = socket.create_connection((host, int(port)), timeout=15)
    key = base64.b64encode(os.urandom(16)).decode()
    handshake = (
        f"GET /{path} HTTP/1.1\r\n"
        f"Host: {host}:{port}\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        "Sec-WebSocket-Version: 13\r\n\r\n"
    )
    sock.sendall(handshake.encode())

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
    masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
    sock.sendall(bytes(header) + masked)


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


def evaluate(sock, expression):
    send_text(sock, json.dumps({
        "id": 1,
        "method": "Runtime.evaluate",
        "params": {"expression": expression, "returnByValue": True, "awaitPromise": False},
    }))
    while True:
        opcode, payload = read_frame(sock)
        if opcode != 1:
            continue
        msg = json.loads(payload)
        if msg.get("id") == 1:
            return msg.get("result", {}).get("result", {}).get("value")


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5175/probe.html"
    wait = float(sys.argv[2]) if len(sys.argv) > 2 else 5.0

    tab = new_tab(url)
    sock = ws_connect(tab["webSocketDebuggerUrl"])
    time.sleep(wait)
    print(evaluate(sock, "document.getElementById('out').textContent"))
    print("---- title:", evaluate(sock, "document.title"))
    sock.close()


if __name__ == "__main__":
    main()
