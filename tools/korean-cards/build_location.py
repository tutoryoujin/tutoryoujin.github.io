"""위치 덱(#142) 카드 그림 — 이응이 + 상자 장면을 SVG 로 그려 브라우저로 찍는다.

    .venv/Scripts/python tools/korean-cards/build_location.py         # 전부
    .venv/Scripts/python tools/korean-cards/build_location.py wi dwi  # 몇 장만

→ tools/korean-cards/art/location/<id>.png (512×512, 투명 배경)
그다음 build_images.py --force 로 public/korean-cards/img/location/<id>.webp 를 만든다.
images.json 의 이 덱 항목은 "frame": "keep" — 그림마다 크기를 맞추지(fit) 않는다.
모든 카드가 같은 크기의 같은 상자라야 카드끼리 비교된다.

이응이는 public/mascot/*.webp 그대로 (다시 그리지 않는다). 상자 · 화살표만 여기서 그린다.
준비: .venv/Scripts/pip install playwright==1.49.1 && .venv/Scripts/playwright install chromium
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "og"))
from retro import mascot  # noqa: E402  public/mascot/<표정>.webp → data: 주소
from PIL import Image  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = os.path.join(HERE, "art", "location")
S = 512          # 캔버스
GROUND = 440     # 바닥 선 — 장면마다 같은 높이
INK = "#1b1f45"  # 이응이 테두리와 같은 남색 (토큰 --ink 라이트)
MARK = "#f0643c" # 이응이 그림의 느낌표 · 반짝이 주황 — 화살표 · 점선
STROKE = 5

# 이응이 그림 원본(640×649)에서 몸이 차지하는 자리 — 발바닥 y, 몸 가운데 x, 몸 높이
ART = {
    "neutral": dict(cx=320, foot=562, h=488),
    "sleepy": dict(cx=336, foot=562, h=497),
    "jump": dict(cx=319, foot=562, h=551),
    "run": dict(cx=320, foot=562, h=487),
    "curious": dict(cx=328, foot=562, h=502),
}


# ---------- 부품 ----------

def ieung(art="neutral", cx=256, base=GROUND, h=190, flip=False, extra=""):
    """이응이 한 명. cx · base = 화면에서 몸 가운데 · 발바닥, h = 몸 높이"""
    a = ART[art]
    s = h / a["h"]
    w, hh = 640 * s, 649 * s
    x, y = cx - a["cx"] * s, base - a["foot"] * s
    img = f'<image href="{mascot(art)}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{hh:.1f}" {extra}/>'
    if flip:
        return f'<g transform="translate({2 * cx} 0) scale(-1 1)">{img}</g>'
    return img


def peek(cx, rim, w=176):
    """상자 테두리에 두 손을 걸친 이응이 (위 반쪽). rim = 손이 걸리는 y"""
    s = w / 268  # peek.webp 몸 폭 268 (374×156 중)
    x = cx - 188 * s
    return f'<image href="{mascot("peek")}" x="{x:.1f}" y="{rim - 150 * s:.1f}" width="{374 * s:.1f}" height="{156 * s:.1f}"/>'


def shadow(cx, base, rx):
    return f'<ellipse cx="{cx}" cy="{base}" rx="{rx}" ry="{rx * 0.16:.1f}" fill="{INK}" opacity=".12"/>'


def box(cx=256, base=GROUND, w=200, h=140, open_=False, tape=True, front_only=False, back_only=False):
    """정면에서 조금 내려다본 상자. 윗면은 위로 좁아지는 사다리꼴.
    open_ 이면 뚜껑이 양옆으로 열리고 안쪽이 어둡다.
    back_only / front_only — 열린 상자 안에 무엇을 넣을 때 뒤(안쪽) · 앞(앞면)을 나눠 그린다"""
    x0, x1 = cx - w / 2, cx + w / 2
    top = base - h
    t, i = h * 0.2, w * 0.11  # 윗면 높이 · 안쪽으로 들어간 폭
    lid = f"{x0},{top} {x1},{top} {x1 - i},{top - t} {x0 + i},{top - t}"
    st = f'stroke="{INK}" stroke-width="{STROKE}" stroke-linejoin="round" stroke-linecap="round"'
    parts = []
    if open_:
        # 뒤쪽 뚜껑 둘 (뒤로 젖혀진 날개) + 어두운 안쪽
        fl = t * 1.7
        back = (
            f'<polygon points="{x0 + i},{top - t} {x1 - i},{top - t} {x1 - i * 0.4},{top - t - fl} {x0 + i * 0.4},{top - t - fl}" fill="#e8b97f" {st}/>'
            f'<polygon points="{lid}" fill="#7a4a2a" {st}/>'
        )
        front = (
            f'<rect x="{x0}" y="{top}" width="{w}" height="{h}" rx="6" fill="url(#kraft)" {st}/>'
            # 양옆 날개 — 밖으로 젖혀졌다
            f'<polygon points="{x0},{top} {x0 + i},{top - t} {x0 - w * 0.2},{top - t * 1.6} {x0 - w * 0.22},{top - t * 0.2}" fill="#e8b97f" {st}/>'
            f'<polygon points="{x1},{top} {x1 - i},{top - t} {x1 + w * 0.2},{top - t * 1.6} {x1 + w * 0.22},{top - t * 0.2}" fill="#e8b97f" {st}/>'
            # 앞 날개 — 앞으로 접혀 내려왔다
            f'<polygon points="{x0 + 4},{top} {x1 - 4},{top} {x1 - i * 0.6},{top + t * 1.1} {x0 + i * 0.6},{top + t * 1.1}" fill="#e8b97f" {st}/>'
        )
        if back_only:
            return grain(back)
        if front_only:
            return grain(front)
        return grain(back + front)
    parts.append(f'<rect x="{x0}" y="{top}" width="{w}" height="{h}" rx="6" fill="url(#kraft)" {st}/>')
    parts.append(f'<polygon points="{lid}" fill="#efc893" {st}/>')
    if tape:
        tw = w * 0.13
        parts.append(
            f'<polygon points="{cx - tw / 2},{top - t} {cx + tw / 2},{top - t} {cx + tw / 2},{top + h * 0.3} {cx - tw / 2},{top + h * 0.3}" '
            f'fill="#f6e2bd" {st}/>'
        )
    return grain("".join(parts))


def grain(inner):
    """골판지 결 — 이응이 그림의 점묘 결에 맞춘다. 상자 · 탁자에만 (이응이 그림은 원본 그대로).
    결은 면에만 — 같은 모양을 채움 없이 한 번 더 그려 테두리를 깨끗하게 덮는다"""
    lines = re.sub(r'fill="[^"]*"', 'fill="none"', inner)
    return f'<g filter="url(#grain)">{inner}</g>{lines}'


def table(cx=256, base=GROUND, w=300, top=230):
    """상판 + 다리 둘"""
    st = f'stroke="{INK}" stroke-width="{STROKE}" stroke-linejoin="round"'
    x0 = cx - w / 2
    leg = 18
    return grain(
        f'<rect x="{x0 + 22}" y="{top}" width="{leg}" height="{base - top}" rx="5" fill="#b97a48" {st}/>'
        f'<rect x="{x0 + w - 22 - leg}" y="{top}" width="{leg}" height="{base - top}" rx="5" fill="#b97a48" {st}/>'
        f'<rect x="{x0}" y="{top - 22}" width="{w}" height="26" rx="8" fill="#d39a62" {st}/>'
    )


def arrow(x0, y0, x1, y1, dash=False, bend=0):
    """주황 화살표. bend 를 주면 휜다 (+ 위로)"""
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - bend
    d = f"M{x0},{y0} Q{mx},{my} {x1},{y1}"
    da = 'stroke-dasharray="2 18"' if dash else ""
    return (
        f'<path d="{d}" fill="none" stroke="{MARK}" stroke-width="12" stroke-linecap="round" {da} marker-end="url(#head)"/>'
    )


def ring(cx, cy, rx, ry, arrows=False):
    """바닥에 그린 점선 둘레"""
    out = (
        f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{MARK}" fill-opacity=".1" '
        f'stroke="{MARK}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 16"/>'
    )
    if arrows:  # 둘레를 따라 도는 화살촉 둘
        out += (
            f'<path d="M{cx - 40},{cy + ry} L{cx - 39},{cy + ry}" stroke="{MARK}" stroke-width="12" marker-end="url(#head)"/>'
            f'<path d="M{cx + 40},{cy - ry} L{cx + 39},{cy - ry}" stroke="{MARK}" stroke-width="12" marker-end="url(#head)"/>'
        )
    return out


def road(x0, x1):
    """세로로 지나가는 길 + 횡단보도 (건너다)"""
    top, bot = 330, 492  # 바닥에 누운 길 — 먼 쪽(위)이 좁다
    out = (f'<polygon points="{x0 + 12},{top} {x1 - 12},{top} {x1 + 12},{bot} {x0 - 12},{bot}" fill="#8a8ea6" '
           f'stroke="{INK}" stroke-width="{STROKE}" stroke-linejoin="round"/>')
    for k in range(6):
        y = top + 14 + k * 25
        f = (y - top) / (bot - top)
        a = x0 + 12 - 24 * f + 12
        b = x1 - 12 + 24 * f - 12
        out += f'<rect x="{a:.1f}" y="{y}" width="{b - a:.1f}" height="12" rx="3" fill="#fbf5ec"/>'
    return out


# ---------- 장면 20 ----------

def scene(cid):
    G = GROUND
    if cid == "wi":  # 상자 위
        return shadow(256, G, 120) + box() + ieung(base=G - 140 - 12, h=180)
    if cid == "arae":  # 탁자 위 상자, 그 아래 이응이
        return (shadow(256, G, 170) + table(top=262) + box(base=240, w=150, h=100)
                + ieung(base=G, h=150))
    if cid == "mit":  # 상자를 머리에 인 이응이 — 바로 밑
        return shadow(256, G, 110) + ieung(base=G, h=200) + box(base=G - 196, w=190, h=120)
    if cid == "ap":  # 상자 앞
        return (shadow(256, G, 120) + box(cx=270, base=G - 30) + shadow(220, G + 30, 80)
                + ieung(cx=220, base=G + 34, h=190))
    if cid == "dwi":  # 상자 뒤에 반쯤 숨었다
        return (ieung(cx=338, base=G - 40, h=200) + shadow(240, G, 120) + box(cx=240))
    if cid == "yeop":  # 상자 옆
        return shadow(170, G, 110) + box(cx=170, w=180, h=130) + shadow(385, G, 80) + ieung(cx=385, h=190)
    if cid == "an":  # 열린 상자 안에서 내다본다
        top = G - 140
        return (shadow(256, G, 125) + box(open_=True, back_only=True) + peek(256, top + 4, w=205)
                + box(open_=True, front_only=True))
    if cid == "bak":  # 빈 상자에서 뛰어나왔다
        return (shadow(165, G, 100) + box(cx=165, w=170, h=120, open_=True)
                + arrow(200, 230, 330, 150, dash=True, bend=60)
                + shadow(390, G, 75) + ieung("jump", cx=390, base=G - 24, h=200))
    if cid == "sok":  # 닫힌 상자 속 — 비쳐 보이게
        return (shadow(256, G, 125) + box(w=220, h=160)
                + '<g clip-path="url(#front)" opacity=".7">' + ieung("sleepy", base=G - 8, h=140) + "</g>"
                + f'<rect x="146" y="{G - 160}" width="220" height="160" rx="6" fill="none" stroke="{INK}" stroke-width="{STROKE}" stroke-dasharray="14 10"/>')
    if cid == "sai":  # 상자 둘 사이
        return (shadow(98, G, 80) + box(cx=98, w=140, h=110) + shadow(414, G, 80) + box(cx=414, w=140, h=110)
                + shadow(256, G, 70) + ieung(h=180))
    if cid == "oreunjjok":
        return (shadow(170, G, 110) + box(cx=170, w=180, h=130) + shadow(390, G, 75) + ieung(cx=390, h=180)
                + arrow(300, 222, 470, 222))
    if cid == "oenjjok":
        return (shadow(342, G, 110) + box(cx=342, w=180, h=130) + shadow(122, G, 75) + ieung(cx=122, h=180)
                + arrow(212, 222, 42, 222))
    if cid == "gaunde":  # 상자 셋 중 가운데 위
        b = "".join(shadow(x, G, 70) + box(cx=x, w=130, h=95) for x in (98, 256, 414))
        return b + ieung(base=G - 95 - 9, h=170)
    if cid == "geonneopyeon":  # 길 건너편
        return (road(196, 300) + shadow(102, G, 80) + box(cx=102, w=140, h=105)
                + shadow(408, G, 75) + ieung(cx=408, h=180))
    if cid == "majeunpyeon":  # 상자를 사이에 두고 마주 보는 둘
        return (shadow(256, G, 85) + box(w=150, h=105, tape=False)
                + shadow(96, G, 70) + ieung(cx=96, h=170) + shadow(416, G, 70) + ieung(cx=416, h=170, flip=True))
    if cid == "geuncheo":  # 상자 둘레 안, 가까이
        return (ring(230, G, 220, 58) + shadow(190, G, 100) + box(cx=190, w=170, h=120)
                + ieung(cx=372, base=G + 22, h=170))
    if cid == "jubyeon":  # 상자 둘레를 돈다
        return (ring(256, G - 6, 228, 62, arrows=True) + shadow(256, G - 6, 100) + box(base=G - 6, w=170, h=120)
                + ieung("run", cx=408, base=G + 40, h=150))
    if cid == "yeogi":  # 바로 앞 — 여기
        return (shadow(170, G, 90) + box(cx=170, w=150, h=100) + arrow(170, 150, 170, 270)
                + shadow(360, G, 75) + ieung(cx=360, h=200))
    if cid == "geogi":  # 친구 옆 — 거기
        return (shadow(86, G, 60) + ieung(cx=86, h=160)
                + shadow(300, G, 60) + box(cx=300, w=110, h=80)
                + shadow(432, G, 60) + ieung(cx=432, h=150, flip=True)
                + arrow(140, 200, 290, 280, bend=50))
    if cid == "jeogi":  # 멀리 — 저기
        far = 290
        return (f'<line x1="200" y1="{far}" x2="500" y2="{far}" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".25"/>'
                + shadow(420, far, 40) + box(cx=420, base=far, w=76, h=54)
                + arrow(170, 230, 360, 220, dash=True, bend=60)
                + shadow(110, G, 75) + ieung(cx=110, h=200))
    raise KeyError(cid)


IDS = ["wi", "arae", "ap", "dwi", "yeop", "an", "bak", "sai",
       "oreunjjok", "oenjjok", "gaunde", "geonneopyeon", "majeunpyeon", "geuncheo", "jubyeon",
       "mit", "sok", "yeogi", "geogi", "jeogi"]

DEFS = f"""<defs>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 -3.4 1.3" result="d0"/>
    <feColorMatrix in="d0" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .45 0" result="dots"/>
    <feComposite in="dots" in2="SourceGraphic" operator="in" result="d2"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d2"/></feMerge>
  </filter>
  <linearGradient id="kraft" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e2a96b"/><stop offset="1" stop-color="#cf9459"/>
  </linearGradient>
  <marker id="head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill="{MARK}" stroke="{MARK}" stroke-width="1.5" stroke-linejoin="round"/>
  </marker>
  <clipPath id="front"><rect x="146" y="{GROUND - 160}" width="220" height="160" rx="6"/></clipPath>
</defs>"""


def svg(cid):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{DEFS}'
            f'{scene(cid)}</svg>')


def crop_all(paths, pad=10):
    """모든 장면을 같은 틀로 자른다 — 그림들이 차지한 자리를 다 합친 정사각형.
    장면마다 따로 자르면 상자 크기가 카드마다 달라진다"""
    ims = {p: Image.open(p).convert("RGBA") for p in paths}
    boxes = [im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox() for im in ims.values()]
    l, t = min(b[0] for b in boxes) - pad, min(b[1] for b in boxes) - pad
    r, b = max(b[2] for b in boxes) + pad, max(b[3] for b in boxes) + pad
    side = max(r - l, b - t)
    cx, cy = (l + r) / 2, (t + b) / 2
    frame = (round(cx - side / 2), round(cy - side / 2), round(cx + side / 2), round(cy + side / 2))
    for p, im in ims.items():
        im.crop(frame).save(p)
    return frame


def main():
    ids = sys.argv[1:] or IDS
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": S, "height": S})
        for cid in ids:
            pg.set_content(f'<html><body style="margin:0;background:transparent">{svg(cid)}</body></html>')
            pg.wait_for_timeout(200)
            out = os.path.join(OUT, f"{cid}.png")
            pg.locator("svg").screenshot(path=out, omit_background=True)
            print("ok  ", cid)
        b.close()
    if ids == IDS:  # 몇 장만 다시 찍을 땐 틀을 못 정한다 — 전부 찍을 때만 자른다
        print("frame", crop_all([os.path.join(OUT, f"{c}.png") for c in IDS]))


if __name__ == "__main__":
    main()
