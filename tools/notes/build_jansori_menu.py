"""설날 글(#137)의 「설 연휴 잔소리 메뉴판」 그림 → public/notes/seollal-korean-lunar-new-year/jansori-menu.webp

인터넷에서 돌던 메뉴판 농담을 우리 재료(토큰 · 글꼴 · 이응이, tools/og/retro.py)로 새로 그린다.
원본 그림은 쓰지 않는다 — 출처를 알 수 없다.
배우는 한국어라 한국어가 크고 영어가 아래 작게 (#122).

  .venv/bin/python tools/notes/build_jansori_menu.py
"""
import io, os, sys

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "og"))
import retro  # noqa: E402

ROOT = retro.ROOT
OUT = os.path.join(ROOT, "public", "notes", "seollal-korean-lunar-new-year", "jansori-menu.webp")
W = 1080

# (한국어, 영어, 값) — 묶음마다 한 칸
MENU = [
    [
        ("어느 대학 갈 거니?", "Which university are you going to?", "100,000원"),
        ("취업 준비는 잘 돼 가니?", "How’s the job hunt going?", "150,000원"),
        ("연봉은 얼마나 받니?", "How much do you make a year?", "500,000원"),
    ],
    [
        ("살 좀 빼야겠다.", "You should lose some weight.", "300,000원"),
    ],
    [
        ("애인 있니?", "Are you seeing anyone?", "100,000원"),
        ("결혼은 언제 하니?", "When are you getting married?", "300,000원"),
        ("애는 언제 가질 거니?", "When are you having kids?", "500,000원"),
    ],
]


def row(ko, en, price):
    return f"""<li>
  <div class="line"><span class="ko q">{ko}</span><span class="dots"></span><span class="price ko">{price}</span></div>
  <p class="en">{en}</p>
</li>"""


def page():
    groups = "\n".join(f"<ul>{''.join(row(*r) for r in g)}</ul>" for g in MENU)
    return f"""<!doctype html><html lang="ko"><head>{retro.head(W, 2000)}
<style>
  html, body {{ height: auto; overflow: visible; }}
  main {{ width: {W}px; padding: 56px; }}
  .card {{ background: var(--surface); border-radius: 28px; padding: 56px 60px 48px; position: relative; }}
  h1 {{ font-size: 64px; line-height: 1.2; text-align: center; }}
  .sub {{ text-align: center; font-size: 30px; color: var(--muted); margin-top: 6px; }}
  .notice {{ margin: 36px auto 8px; padding: 22px 28px; border-radius: 18px; text-align: center;
            background: var(--yellow-bg); color: var(--yellow-ink); }}
  .notice .ko {{ font-size: 32px; line-height: 1.4; font-weight: 700; }}
  .notice .en {{ margin-top: 6px; color: inherit; opacity: .85; }}
  ul {{ list-style: none; margin-top: 34px; padding-top: 30px; border-top: 3px dashed var(--line); }}
  li + li {{ margin-top: 24px; }}
  .line {{ display: flex; align-items: baseline; gap: 16px; }}
  .q {{ font-size: 40px; line-height: 1.3; }}
  .dots {{ flex: 1; border-bottom: 4px dotted color-mix(in srgb, var(--ink) 35%, transparent); transform: translateY(-8px); }}
  .price {{ font-size: 36px; color: var(--coral-ink); white-space: nowrap; }}
  .en {{ font-size: 26px; color: var(--muted); font-weight: 600; margin-top: 2px; }}
  .foot {{ margin-top: 40px; padding-top: 26px; border-top: 3px dashed var(--line);
          display: flex; justify-content: space-between; align-items: center; }}
  .foot .fine {{ font-size: 24px; color: var(--muted); font-weight: 700; line-height: 1.5; }}
  .foot .fine .ko {{ font-size: 26px; font-weight: 700; color: var(--ink); }}
  .ieung {{ position: absolute; right: -14px; top: -44px; width: 150px; transform: rotate(8deg); }}
  .brand {{ margin-top: 30px; justify-content: center; display: flex; font-size: 26px; }}
  .brand img {{ width: 44px; height: 44px; }}
</style></head>
<body class="paper"><main>
  <section class="card ink">
    <img class="ieung" src="{retro.mascot('surprised')}" alt="">
    <h1 class="ko">설 연휴 잔소리 메뉴판</h1>
    <p class="sub d">Seollal Nagging Menu</p>
    <div class="notice">
      <p class="ko">제 걱정은 이제 유료예요. 먼저 결제해 주세요.</p>
      <p class="en">My worries are a paid service now. Please pay first.</p>
    </div>
    {groups}
    <div class="foot">
      <p class="fine"><span class="ko">현금만 받아요.</span><br>Cash only.</p>
      <p class="fine" style="text-align:right"><span class="ko">덕담은 무료!</span><br>Kind wishes are free!</p>
    </div>
  </section>
  {retro.brand()}
</main></body></html>"""


def main():
    cache = os.path.join(HERE, ".cache")
    os.makedirs(cache, exist_ok=True)
    path = os.path.join(cache, "jansori-menu.html")
    with open(path, "w", encoding="utf-8") as f:
        f.write(page())
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": 1600}, color_scheme="light")
        pg.goto(retro.file_url(path), wait_until="networkidle")
        pg.evaluate("document.fonts.ready")
        # 카드는 빼고 본다 — 이응이를 일부러 카드 모서리 밖에 걸쳐 둔다
        over = pg.evaluate("[...document.querySelectorAll('main *:not(.card)')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 30))")
        if over:
            raise SystemExit(f"글자가 넘쳤어요 {over}")
        png = pg.locator("main").screenshot()
        b.close()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    Image.open(io.BytesIO(png)).convert("RGB").save(OUT, "WEBP", quality=88, method=6)
    print("wrote", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
