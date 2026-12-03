#!/usr/bin/env python3
"""生成品牌素材：apple-touch-icon.png（180）与 og.png（1200×630）。

几何与 public/favicon.svg 完全一致（32 单位画布：圆角 9、圆环 r7.4 / 线宽 3.2、
尾巴 17.6,17.4 → 23.4,23.8（起点在环内，才读成 Q 而不是放大镜）），改一处就要同步改另一处。

    python3 scripts/make-brand-assets.py

算法：先按 SS 倍放大画，再缩回目标尺寸 —— PIL 不做抗锯齿，直接画会有毛边。
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

BLUE = (37, 99, 235)  # --color-blue-600 #2563EB
INK = (15, 23, 42)  # slate-900
MUTED = (71, 85, 105)  # slate-600
FAINT = (148, 163, 184)  # slate-400
HAIRLINE = (226, 232, 240)  # slate-200
BG = (255, 255, 255)

SS = 4  # 超采样倍数

# Hiragino Sans GB：index 0 = W3，index 2 = W6。机器上没装 PingFang，用这个代替。
FONT_CJK = "/System/Library/Fonts/Hiragino Sans GB.ttc"


def font(size: int, weight: int = 2) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_CJK, size * SS, index=weight)


def draw_mark(draw: ImageDraw.ImageDraw, x: float, y: float, size: float) -> None:
    """在 (x, y) 画 size×size 的标记，坐标按 32 单位画布等比换算。"""
    u = size * SS / 32.0
    ox, oy = x * SS, y * SS

    draw.rounded_rectangle(
        [ox, oy, ox + 32 * u, oy + 32 * u],
        radius=9 * u,
        fill=BLUE,
    )

    ring_r = 7.4 * u
    ring_w = 3.6 * u
    cx, cy = ox + 16 * u, oy + 15.2 * u
    draw.ellipse(
        [cx - ring_r - ring_w / 2, cy - ring_r - ring_w / 2, cx + ring_r + ring_w / 2, cy + ring_r + ring_w / 2],
        outline=(255, 255, 255),
        width=round(ring_w),
    )

    tail = [(ox + 17.6 * u, oy + 17.4 * u), (ox + 23.4 * u, oy + 23.8 * u)]
    draw.line(tail, fill=(255, 255, 255), width=round(ring_w), joint="curve")
    for px, py in tail:  # 圆头
        r = ring_w / 2
        draw.ellipse([px - r, py - r, px + r, py + r], fill=(255, 255, 255))


def make_icon(path: Path, size: int) -> None:
    img = Image.new("RGBA", (size * SS, size * SS), (0, 0, 0, 0))
    draw_mark(ImageDraw.Draw(img), 0, 0, size)
    img.resize((size, size), Image.LANCZOS).save(path)
    print(f"  {path.name}  {size}×{size}")


def make_og(path: Path, w: int = 1200, h: int = 630) -> None:
    img = Image.new("RGB", (w * SS, h * SS), BG)
    draw = ImageDraw.Draw(img)

    draw_mark(draw, 88, 84, 84)

    f_title = font(76, 2)
    draw.text((200 * SS, 96 * SS), "QiguanUI", font=f_title, fill=INK)

    f_tag = font(24, 0)
    tag = "Vue 3 组件库"
    tag_w = draw.textlength(tag, font=f_tag)
    draw.rounded_rectangle(
        [200 * SS, 190 * SS, 200 * SS + tag_w + 28 * SS, 190 * SS + 40 * SS],
        radius=8 * SS,
        fill=(239, 246, 255),
    )
    draw.text((214 * SS, 197 * SS), tag, font=f_tag, fill=(37, 99, 235))

    f_sub = font(34, 0)
    draw.text(
        (88 * SS, 268 * SS),
        "45 个组件族 · 57 个组件类 · 53 个图标",
        font=f_sub,
        fill=MUTED,
    )

    draw.line([(88 * SS, 380 * SS), (w * SS - 88 * SS, 380 * SS)], fill=HAIRLINE, width=2 * SS)

    f_meta = font(26, 0)
    draw.text((88 * SS, 424 * SS), "registry · CLI · llms.txt", font=f_meta, fill=MUTED)
    draw.text((88 * SS, 470 * SS), "复制即用，不需要构建期依赖", font=f_meta, fill=FAINT)
    draw.text((88 * SS, 540 * SS), "qiguanui-docs.app.workbuddy.host", font=font(22, 0), fill=FAINT)

    img.resize((w, h), Image.LANCZOS).save(path)
    print(f"  {path.name}  {w}×{h}")


if __name__ == "__main__":
    print("生成品牌素材：")
    make_icon(PUBLIC / "apple-touch-icon.png", 180)
    make_og(PUBLIC / "og.png")
