"""Every page of a prototype in one picture, with a list of anything that looks wrong.

Usage: python tools/sheet.py page.html out_folder [light|dark] [iphone|ipad]

The prototype needs the pages start option (without it, the sheet is the one screen). In out_folder:
- sheet.jpg    every page, with its ID and name; a red dot marks one with something to look at
- report.json  what to look at, page by page
- 00.jpg, …    each page at full size
What it looks for: errors, NaN, undefined or null on screen, sideways scroll, words cut off, pictures that didn't load,
and buttons under 44 points. A small button may still be fine when the row around it takes the tap, so look before changing one.
"""
import concurrent.futures
import html
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from check import KIT, heard, launch, serve  # noqa: E402

SIZE = {"iphone": (402, 874), "ipad": (820, 1180)}
LOOK_FOR = r"""() => {
  const R = document.querySelector('.kit-root'), S = document.querySelector('.kit-screen').getBoundingClientRect(), out = new Set();
  const words = e => (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 28);
  const shown = e => { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (r.width < 1 || r.height < 1 || x < S.left || x > S.right || y < S.top || y > S.bottom) return false;
    const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e)); };
  const bad = R.innerText.match(/\b(NaN|undefined|null)\b/); if (bad) out.add(`“${bad[0]}” on screen`);
  if (document.documentElement.scrollWidth > innerWidth + 1) out.add('sideways scroll');
  R.querySelectorAll('button,a,input,select,[role="button"]').forEach(e => { const r = e.getBoundingClientRect(); if ((r.width < 43.5 || r.height < 43.5) && shown(e)) out.add(`small to tap: ${words(e)} ${Math.round(r.width)} × ${Math.round(r.height)}`); });
  R.querySelectorAll('img').forEach(e => { if (e.complete && !e.naturalWidth && shown(e)) out.add('a picture didn’t load: ' + (e.alt || e.getAttribute('src') || '').slice(0, 40)); });
  R.querySelectorAll('*').forEach(e => { if (e.children.length || !e.textContent.trim() || e instanceof SVGElement) return; const cs = getComputedStyle(e); if (cs.overflowX === 'hidden' && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 8 && shown(e)) out.add('words cut off: ' + words(e)); });
  return [...out]; }"""


def start(pw, url, look, device):
    browser = launch(pw)
    w, h = SIZE[device]
    # An iPad's screen is shown without its frame by giving the frame room at full size; the picture is then cut to the screen.
    view = {"width": w, "height": h} if device == "iphone" else {"width": 1500, "height": 1320}
    ctx = browser.new_context(viewport=view, color_scheme=look, has_touch=device == "iphone", is_mobile=device == "iphone", reduced_motion="reduce")
    page, errors = ctx.new_page(), []
    page.on("pageerror", lambda e: errors.append(str(e)[:140]))
    page.on("console", lambda m: heard(errors, m))
    page.goto(url)
    page.wait_for_function("window.Kit && document.querySelector('.kit-screen')")
    page.evaluate("Kit.inspect(false)")
    if device != "iphone":
        page.evaluate("Kit.set('Device', 1)")
    page.add_style_tag(content=".kit-fab{display:none!important}")
    page.wait_for_timeout(700)
    return browser, page, errors


def shoot(task):
    """A share of the pages, in its own browser."""
    url, look, device, out, todo = task
    rows = []
    with sync_playwright() as pw:
        browser, page, errors = start(pw, url, look, device)
        for i in todo:
            errors.clear()
            page.evaluate("i => Kit.pages().length && Kit.goPage(i)", i)
            page.wait_for_timeout(500)
            page.locator(".kit-screen").screenshot(path=str(out / f"{i:02}.jpg"), type="jpeg", quality=80)
            rows.append((i, [f"error: {e}" for e in errors] + page.evaluate(LOOK_FOR)))
        browser.close()
    return rows


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, out = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
    look = "dark" if "dark" in sys.argv[3:] else "light"
    device = "ipad" if "ipad" in sys.argv[3:] else "iphone"
    out.mkdir(parents=True, exist_ok=True)
    base = KIT if KIT in src.parents else src.parent
    srv = serve(base)
    url = f"http://127.0.0.1:{srv.server_address[1]}/{src.relative_to(base).as_posix()}"
    with sync_playwright() as pw:
        browser, page, _ = start(pw, url, look, device)
        pages = page.evaluate("Kit.pages()") or [{"id": "", "name": "The one screen", "group": ""}]
        browser.close()
    shares = [list(range(len(pages)))[k::4] for k in range(4)]
    with concurrent.futures.ProcessPoolExecutor(4) as pool:
        found = dict(r for rows in pool.map(shoot, [(url, look, device, out, s) for s in shares if s]) for r in rows)
    srv.shutdown()

    report = [{**p, "picture": f"{i:02}.jpg", "problems": found[i]} for i, p in enumerate(pages)]
    (out / "report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    w, h = SIZE[device]
    tall = round(201 * h / w)
    cells = "".join(f'<div><p><small>{html.escape(r["id"])}</small> {html.escape(r["name"])}{" <b>●</b>" if r["problems"] else ""}</p><img src="{r["picture"]}"></div>' for r in report)
    (out / "sheet.html").write_text('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:24px;font:600 14px system-ui;background:#ececf0;display:grid;grid-template-columns:repeat(auto-fill,201px);gap:22px 16px}'
                                    f"p{{margin:0;height:20px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}}img{{width:201px;height:{tall}px;border-radius:22px;display:block;margin-top:6px}}small{{color:#6c6c72}}b{{color:#c22}}</style>" + cells, encoding="utf-8")
    with sync_playwright() as pw:
        browser = launch(pw)
        page = browser.new_page(viewport={"width": 48 + min(13, max(4, len(report))) * 217 - 16, "height": 600})
        page.goto((out / "sheet.html").as_uri())
        page.wait_for_function("[...document.images].every(i => i.complete)")
        page.screenshot(path=str(out / "sheet.jpg"), type="jpeg", quality=80, full_page=True)
        browser.close()
    flagged = [r for r in report if r["problems"]]
    print(f"{len(report)} pages, {len(flagged)} with something to look at. Picture: {out / 'sheet.jpg'}")
    for r in flagged:
        more = len(r["problems"]) - 4
        print("-", r["id"], r["name"], "|", " ; ".join(re.sub(r"\s+", " ", x) for x in r["problems"][:4]) + (f" ; and {more} more" if more > 0 else ""))


if __name__ == "__main__":
    main()
