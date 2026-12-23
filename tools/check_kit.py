"""The kit's own check: everything a prototype can't show by itself.

Usage: python tools/check_kit.py [screenshots_folder] [part ...]     parts: pages scroll layers transform touch parts look bundle (all, when none is named)

On its own made-up pages (plain.html, pages.html, parts.html), all by real mouse, keyboard and touch where it matters:
- pages:     the list, search and keys; changes staying on their page (moves, copies, versions, notes, 1.1's saved changes); flip; Tune
- scroll:    fast rulers, rulers and guides that follow scrolling, hiding guides, tabs kept after a reload
- layers:    folding, reordering inside a level, a refused drop, undo and its words
- transform: sliders and boxes in step, dots, clicking on, reset
- touch:     the phone layout: a drag scrolls, a hold moves, the note box, the round button, Just the prototype
- parts:     the parts kit link
- look:      the computer layout: the frame's edges, staying put, true contrast, notes kept however the box is left
- bundle:    one-file pages, the pinned parts kit, no app names in the kit
Then tools/check.py runs on the demo, the starter and the three pages (when no part is named).
"""
import concurrent.futures
import hashlib
import json
import pathlib
import re
import sys
import tempfile

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from bundle import bundle  # noqa: E402
from check import FAKE_STORE, KIT, SIZES, VERSION, check_page, heard, launch, serve  # noqa: E402

RECT = "n => { const e = document.querySelector(`.kit-root [data-name='${n}']`).getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height }; }"


class Run:
    def __init__(self, browser, base, shots, name):
        self.browser, self.base, self.shots, self.name, self.problems, self.errors = browser, base, shots, name, [], []

    def ok(self, cond, words):
        if not cond:
            self.problems.append(f"{self.name}: {words}")

    def open(self, page, size="computer", vp=None, store=False, before="", **ctx):
        view, touch = SIZES[size]
        c = self.browser.new_context(viewport=vp or view, has_touch=touch, is_mobile=touch, device_scale_factor=2, **ctx)
        if store:
            c.add_init_script(FAKE_STORE)
        if before:
            c.add_init_script("if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); " + before + " }")
        p = c.new_page()
        p.set_default_timeout(6000)
        p.on("pageerror", lambda e: self.errors.append(str(e)))
        p.on("console", lambda m: heard(self.errors, m))
        p.goto(self.base + page)
        self.ready(p)
        return p

    @staticmethod
    def ready(p):
        p.wait_for_function("window.Kit && document.querySelector('.kit-screen') && Kit.store().state !== 'loading'")
        p.wait_for_timeout(120)

    def reload(self, p):
        p.reload()
        self.ready(p)


def drag(p, x0, y0, x1, y1, steps=12, hold=None):
    p.mouse.move(x0, y0)
    if hold:
        p.keyboard.down(hold)
    p.mouse.down()
    for k in range(1, steps + 1):
        p.mouse.move(x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps)
    p.mouse.up()
    if hold:
        p.keyboard.up(hold)


def state(p):
    return p.evaluate("Kit.state()")


def moved(p, css):
    return p.evaluate("q => getComputedStyle(document.querySelector(q)).translate", css)


# ---------- pages ----------
def pages(t):
    p = t.open("tools/pages.html", store=True)
    t.ok(p.evaluate("Kit.pages().length") == 14, "14 pages expected")
    t.ok(p.locator(".kit-pl button").count() == 14, "the page list isn't open on a computer")
    # search, arrows and Return; [ and ]
    p.keyboard.press("Meta+KeyK"); p.keyboard.type("cost")
    t.ok(p.locator(".kit-pl button").count() == 1, "search didn't narrow the list")
    p.keyboard.press("Enter")
    t.ok(state(p)["page"] == "TR-005", f"Return should open Costs, got {state(p)['page']}")
    p.locator("body").evaluate("() => document.activeElement.blur()")
    p.keyboard.press("BracketRight"); t.ok(state(p)["page"] == "TR-006", "] didn't go on")
    p.keyboard.press("BracketLeft"); p.keyboard.press("BracketLeft"); t.ok(state(p)["page"] == "TR-004", "[ didn't go back")
    for q in ("TR-011", "settings"):  # by ID and by group
        p.fill(".kit-find", q); t.ok(p.locator(".kit-pl button").count() == (1 if q[0] == "T" else 4), f"search by {q} failed")
    p.fill(".kit-find", "zzz"); t.ok("No page matches" in p.inner_text(".kit-pl"), "an empty search says nothing"); p.fill(".kit-find", "")
    # the prototype's own buttons move the list too
    p.evaluate("Kit.inspect(false)"); p.click("#t2"); p.wait_for_timeout(150)
    t.ok("All lists" in p.inner_text(".kit-pl button.on"), "the list didn't follow the prototype's own button")

    # a change stays on its page, for parts known only by position
    p.evaluate("Kit.goPage(0); Kit.inspect(true); Kit.select(document.querySelector('.page h1')); Kit.nudge(0, 9); Kit.note('Bigger title')")
    t.ok(moved(p, ".page h1") == "0px 9px", "the move wasn't applied")
    for go in ("Kit.goPage(1)", "Kit.goPage(8)"):
        p.evaluate(go); p.wait_for_timeout(80)
        t.ok(moved(p, ".page h1") == "none", f"a change made on TR-001 showed after {go}")
    # the same part on another page has its own change
    p.evaluate("Kit.goPage(1); Kit.select(document.querySelector('.page h1')); Kit.nudge(5, 0)")
    txt = p.evaluate("Kit.changesText()")
    t.ok("TR-001 › " in txt and "TR-002 › " in txt and "move down 9" in txt and "move right 5" in txt, f"Copy changes doesn't name both pages: {txt}")
    p.evaluate("Kit.goPage(0)"); t.ok(moved(p, ".page h1") == "0px 9px", "the first page lost its change")
    # a tab bar shared by every page: a change belongs to the page it was made on
    p.evaluate("Kit.select(document.querySelector('.tabs')); Kit.nudge(0, -7); Kit.goPage(3)"); t.ok(moved(p, ".tabs") == "none", "a shared bar's change showed on another page")
    p.evaluate("Kit.goPage(0)"); t.ok(moved(p, ".tabs") == "0px -7px", "the shared bar's change didn't come back")
    # after the prototype moves itself, still nothing leaks
    p.evaluate("document.getElementById('t2').click()"); p.wait_for_timeout(150); t.ok(moved(p, ".page h1") == "none" and moved(p, ".tabs") == "none", "a change leaked when the prototype moved itself")

    # copies
    p.evaluate("Kit.goPage(0)"); p.wait_for_timeout(60)
    b = p.evaluate("(() => { const r = document.querySelector('.page button').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()")
    p.evaluate("Kit.select(document.querySelector('.page button'))"); drag(p, b[0], b[1], b[0], b[1] + 90, hold="Alt")
    n = "document.querySelectorAll('.kit-root [data-kit-dup]').length"
    t.ok(p.evaluate(n) == 1, "Option-drag made no copy")
    p.evaluate("Kit.goPage(1)"); p.wait_for_timeout(80); t.ok(p.evaluate(n) == 0, "a copy showed on another page")
    t.ok("TR-001 › " in [x for x in p.evaluate("Kit.changesText()").split("\n") if "add a copy" in x][0], "the copy's line doesn't name its page")
    p.evaluate("Kit.goPage(0)"); p.wait_for_timeout(80); t.ok(p.evaluate(n) == 1, "the copy didn't come back")
    # a copy of something shared by every page (the tab bar stays in the page while the pages change)
    p.evaluate("Kit.select(document.getElementById('t1'))"); b = p.evaluate("(() => { const r = document.getElementById('t1').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()")
    drag(p, b[0], b[1], b[0], b[1] - 120, hold="Alt"); t.ok(p.evaluate(n) == 2, "no copy of the shared button")
    p.evaluate("Kit.goPage(2)"); p.wait_for_timeout(80); t.ok(p.evaluate(n) == 0, "a copy of a shared button showed on another page"); p.evaluate("Kit.goPage(0)"); p.wait_for_timeout(80); t.ok(p.evaluate(n) == 2, "the shared button's copy didn't come back")
    # groups
    p.evaluate("Kit.goPage(3); Kit.select([document.querySelector('.page h1'), document.querySelector('.page p')]); Kit.group(); Kit.goPage(4); Kit.tap; Kit.select(document.querySelector('.page h1')); Kit.nudge(0, 3)")
    p.evaluate("Kit.goPage(3)"); t.ok(moved(p, ".page h1") == "none", "a group's page picked up another page's move")

    # versions and onion skin
    before = p.evaluate("Kit.changesText()").split("\n")[3:]
    p.evaluate("Kit.saveVersion('One'); Kit.goPage(1); Kit.select(document.querySelector('.page p')); Kit.nudge(0, 20); Kit.view(0)"); p.wait_for_function("!Kit.state().tweening")
    t.ok(sorted(p.evaluate("Kit.changesText()").split("\n")[3:]) and moved(p, ".page p") == "none" and moved(p, ".page h1") == "5px", f"viewing a version on another page is wrong: {moved(p, '.page p')}, {moved(p, '.page h1')}")
    p.evaluate("Kit.onion(2, 1)"); t.ok(p.evaluate("document.querySelectorAll('.kit-ghost').length") == 1, "onion skin should show this page's one ghost")
    p.evaluate("Kit.goPage(5)"); t.ok(p.evaluate("document.querySelectorAll('.kit-ghost').length") == 0, "onion skin showed another page's ghost")
    p.evaluate("Kit.view(-1)"); p.wait_for_function("!Kit.state().tweening"); t.ok(len(before) > 4, "the version lost its changes")

    # notes: saved with their page, and unharmed while it's closed
    notes = "Object.values(__store.docs).filter(d => d.source === 'prototype')"
    p.evaluate("Kit.goPage(0)"); p.evaluate("Kit.push()"); p.wait_for_timeout(150)
    a = p.evaluate(f"{notes}.find(d => d.text === 'Bigger title')")
    t.ok(a and a["screen"] == "TR-001" and a["screenTitle"] == "All trips" and a["box"]["w"] > 0, f"the note doesn't carry its page: {a}")
    p.evaluate("k => { const e = Object.entries(__store.docs).find(([, d]) => d.text === 'Bigger title'); __store.set(e[0], Object.assign({}, e[1], { status: 'fixed' })); }"); p.wait_for_timeout(80)
    p.evaluate("Kit.goPage(7); Kit.select(document.querySelector('.page p')); Kit.nudge(1, 0)"); p.evaluate("Kit.push()"); p.wait_for_timeout(150)
    b2 = p.evaluate(f"{notes}.find(d => d.text === 'Bigger title')")
    t.ok(b2["box"] == a["box"] and b2["element"], f"a closed page's note lost its place: {b2['box']}")
    t.ok(b2["status"] == "fixed", "a fixed note reopened just because its page closed")
    # and after a reload, on another page, before its own page has been open
    t.reload(p); p.evaluate("Kit.goPage(9)"); p.evaluate("Kit.push()"); p.wait_for_timeout(200)
    c = p.evaluate(f"{notes}.find(d => d.text === 'Bigger title')")
    t.ok(c["screen"] == "TR-001" and c["status"] == "fixed", f"after a reload a closed page's note changed: {c['status']}")
    p.evaluate("Kit.goPage(0)"); p.wait_for_timeout(80); t.ok(moved(p, ".page h1") == "0px 9px", "the change wasn't there after a reload")
    p.evaluate("Kit.goPage(1)"); p.wait_for_timeout(80); t.ok(moved(p, ".page h1") == "5px", "the second page's change wasn't there after a reload")

    # clicking a change goes to its page
    p.evaluate("Kit.goPage(9); Kit.inspect(true)"); p.click(".kit-tabs button:nth-child(3)"); p.locator(".kit-cl button", has_text="Bigger title").click(); p.wait_for_timeout(700)
    t.ok(state(p)["page"] == "TR-001" and state(p)["sel"], "clicking a change didn't go to it")
    p.screenshot(path=str(t.shots / "pages_changes.png"))

    # flip and Tune
    p.evaluate("Kit.inspect(false)"); p.locator(".kit-seg[aria-label='Rows'] button", has_text="Many").click(); p.locator("body").evaluate("() => document.activeElement.blur()")
    p.keyboard.press("f"); t.ok(p.evaluate("Kit.get().custom.Rows") == 0, "F didn't flip back"); p.keyboard.press("f"); t.ok(p.evaluate("Kit.get().custom.Rows") == 1, "F didn't flip forward")
    p.locator(".kit-tune summary").click(); s = p.locator(".kit-tune input[type=range]"); s.focus(); p.keyboard.press("ArrowRight")
    t.ok(p.evaluate("Kit.tune()['Title size']") == 35 and p.evaluate("getComputedStyle(document.querySelector('.page h1')).fontSize") == "35px", "Tune's arrow key didn't change the title")
    bx = s.bounding_box(); near = bx["x"] + 9 + (bx["width"] - 18) * (34.4 - 24) / 20; drag(p, bx["x"] + bx["width"] * .9, bx["y"] + 5, near, bx["y"] + 5)
    t.ok(p.evaluate("Kit.tune()['Title size']") == 34, "Tune's slider didn't click onto its dot")
    p.locator(".kit-tune button", has_text="Reset").click()

    # changes saved by 1.1 (no page): each lands on one page only
    old = json.dumps({"v": 1, "edits": {"p:0.0.0": {"name": "Heading: One trip", "dx": 0, "dy": 11}, "p:0.0.2": {"name": "Rome in the spring gone", "dx": 4}}})
    q = t.open("tools/pages.html", before=f"localStorage.setItem('kit:many-pages-check', {json.dumps(old)});")
    t.ok(moved(q, ".page h1") == "none", "a 1.1 change landed on the wrong page")
    q.evaluate("Kit.goPage(1)"); t.ok(moved(q, ".page h1") == "0px 11px", "a 1.1 change didn't find its page")
    for i in (0, 2, 7):
        q.evaluate(f"Kit.goPage({i})"); t.ok(moved(q, ".page h1") == "none" and moved(q, ".hero") == "none", f"a 1.1 change showed on page {i + 1} too")
    t.reload(q); q.evaluate("Kit.goPage(1)"); t.ok(moved(q, ".page h1") == "0px 11px" and "TR-002 › " in q.evaluate("Kit.changesText()"), "a 1.1 change wasn't kept with its page")


# ---------- scrolling rulers and guides ----------
def scroll(t):
    p = t.open("tools/plain.html")
    # with Inspect off, moving the pointer adds nothing; with it on, the scale isn't redrawn
    watch = "() => { window.__n = 0; window.__s = 0; const o = new MutationObserver(l => l.forEach(m => { __n += m.addedNodes.length; if (m.target.closest && m.target.closest('.kit-ruler svg')) __s += m.addedNodes.length; })); o.observe(document.body, { childList: true, subtree: true }); }"
    p.evaluate(watch)
    for k in range(40):
        p.mouse.move(500 + k * 5, 200 + k * 8)
    p.evaluate("document.querySelector('.page').scrollTop = 60"); p.wait_for_timeout(80)
    t.ok(p.evaluate("__n") == 0, f"with Inspect off, moving the pointer added {p.evaluate('__n')} things to the page")
    p.evaluate("Kit.inspect(true)"); p.wait_for_timeout(80)
    for turn in (1, 2):  # the first pass may lengthen the scale once, for the longest area it meets
        p.evaluate("__s = 0")
        for k in range(40):
            p.mouse.move(500 + k * 5, 200 + k * 8)
        p.wait_for_timeout(60)
    p.evaluate("document.querySelector('.page').scrollTop = 0"); p.wait_for_timeout(80)
    t.ok(p.evaluate("__s") == 0, "with Inspect on, the ruler's scale was redrawn")

    left = "(() => { const r = document.querySelectorAll('.kit-ruler')[1]; return { slid: +(r.querySelector('g[transform]').getAttribute('transform').match(/translate\\(0 (.+)\\)/) || [0, 0])[1], text: [...r.lastChild.querySelectorAll(':scope > text')].map(x => x.textContent), fixed: r.querySelectorAll('.kit-fixed').length, tag: (r.querySelector('.kit-scrolled') || {}).textContent || '' }; })()"
    p.mouse.move(5, 895)
    p.evaluate("Kit.tap('Films row')"); y0 = p.evaluate(RECT, "Films row")["y"]; page_y = p.evaluate("(() => { const s = document.querySelector('.kit-screen').getBoundingClientRect(), r = document.querySelector('[data-name=\"Films row\"]').getBoundingClientRect(); return (r.y - s.y) / Kit.state().scale; })()")
    p.evaluate("document.querySelector('.page').scrollTop = 240"); p.wait_for_timeout(60); r = p.evaluate(left); sc = state(p)["scale"]
    t.ok(abs(r["slid"] + 240 * sc) < .6, f"the left ruler didn't slide by 240 points: {r['slid']}")
    t.ok(any(abs(float(x) - page_y) < .6 for x in r["text"]), f"the ruler should show the row's place on the page, {page_y:.1f}: {r['text']}")
    t.ok(r["fixed"] == 1, "the bottom bar's stretch isn't shaded"); t.ok(r["tag"] == "Scrolled 240", f"no Scrolled tag: {r['tag']!r}")
    p.wait_for_timeout(300); hint = p.locator(".kit-xh").first.inner_text(); on = page_y - 240
    m = re.match(r"([\d.−-]+) on screen · ([\d.]+) on page", hint); t.ok(m and abs(float(m[1]) - on) < .6 and abs(float(m[2]) - page_y) < .6, f"Top should show both numbers ({on:.1f}, {page_y:.1f}): {hint!r}")
    p.wait_for_timeout(900); t.ok(p.evaluate(left)["tag"] == "", "the Scrolled tag stayed")
    # a fixed bar keeps screen numbers
    p.evaluate("Kit.tap('Bottom bar')"); r = p.evaluate(left); t.ok(r["slid"] == 0 and "on page" not in p.inner_text(".kit-insp"), "a part on a fixed bar should read the screen")
    # Ruler: Screen as in 1.1, Page always the page
    p.evaluate("Kit.deselect()"); p.locator(".kit-seg[aria-label='Ruler counts from'] button", has_text="Screen").click(); p.evaluate("Kit.tap('Films row')"); t.ok(p.evaluate(left)["slid"] == 0, "Screen should ignore scrolling")
    p.evaluate("Kit.deselect()"); p.locator(".kit-seg[aria-label='Ruler counts from'] button", has_text="Page").click(); p.evaluate("Kit.tap('Bottom bar')"); t.ok(abs(p.evaluate(left)["slid"] + 240 * sc) < .6, "Page should count from the top of the content")
    t.reload(p); t.ok(state(p)["ruler"] == "page", "the Ruler choice wasn't remembered"); p.evaluate("Kit.deselect()"); p.locator(".kit-seg[aria-label='Ruler counts from'] button", has_text="Auto").click()
    # sideways
    p.evaluate("document.querySelector('.strip').scrollLeft = 100; Kit.tap('Travel folder')"); p.wait_for_timeout(60)
    top = p.evaluate("document.querySelector('.kit-ruler g[transform]').getAttribute('transform')"); t.ok(abs(float(re.search(r"\(([-\d.]+)", top)[1]) + 100 * sc) < .6, f"the top ruler didn't follow sideways scrolling: {top}")

    # guides: one on the content scrolls with it, one on the bar stays; both are back after a reload
    p.evaluate("Kit.deselect(); document.querySelector('.page').scrollTop = 0"); p.wait_for_timeout(60)
    rt = p.locator(".kit-ruler").first.bounding_box(); s = p.locator(".kit-screen").bounding_box(); X = s["x"] + s["width"] * .5
    bar = p.evaluate(RECT, "Bottom bar")
    drag(p, X, rt["y"] + 8, X, s["y"] + s["height"] * .46); drag(p, X, rt["y"] + 8, X, bar["y"] + bar["h"] * .5)
    lines = "[...document.querySelectorAll('.kit-uguide')].map(l => +l.getAttribute('y1')).sort((a, b) => a - b)"
    a = p.evaluate(lines); t.ok(len(a) == 2, f"two guides expected: {a}")
    p.evaluate("document.querySelector('.page').scrollTop = 150"); p.wait_for_timeout(60); b = p.evaluate(lines)
    t.ok(len(b) == 2 and abs(a[0] - b[0] - 150) < .6 and abs(a[1] - b[1]) < .6, f"guides didn't stick to what they're on: {a} -> {b}")
    p.screenshot(path=str(t.shots / "scroll_guides.png"))
    t.reload(p); p.evaluate("Kit.inspect(true)"); p.wait_for_timeout(60); c = p.evaluate(lines); t.ok(len(c) == 2 and all(abs(x - y) < .6 for x, y in zip(a, c)), f"guides weren't back after a reload: {c}")

    # hiding: by shortcut and by button; not drawn, not grabbed, not snapped to; kept after a reload; a new one shows them all
    p.keyboard.press("Meta+Semicolon"); t.ok(p.evaluate(lines) == [] and len(state(p)["guides"]) == 2, "⌘; should hide the guides and keep them")
    t.ok(p.inner_text(".kit-gt") == "Hidden · 2", f"the toggle should read Hidden · 2: {p.inner_text('.kit-gt')!r}")
    gy = s["y"] + a[0] * sc; drag(p, X, gy, X, gy + 60); t.ok(len(state(p)["guides"]) == 2 and state(p)["guides"][0] == f"y {round(a[0])}", "a hidden guide was grabbed"); p.evaluate("Kit.clear()")
    row = p.evaluate(RECT, "Add button"); target = (gy - row["y"]) / sc
    def snaps():
        p.evaluate("Kit.tap('Add button')"); q = p.evaluate(RECT, "Add button"); cx, cy = q["x"] + q["w"] / 2, q["y"] + q["h"] / 2
        p.mouse.move(cx, cy); p.mouse.down()
        for k in range(1, 13): p.mouse.move(cx, cy + target * sc * k / 12)
        g = p.evaluate("[...document.querySelectorAll('.kit-ov text')].map(e => e.textContent).includes('guide')"); p.mouse.up(); p.evaluate("Kit.clear()"); return g
    t.ok(not snaps(), "a part snapped to a hidden guide")
    t.reload(p); t.ok(not state(p)["guidesOn"], "hidden guides weren't remembered"); p.evaluate("Kit.deselect()")
    p.click(".kit-gt"); t.ok(p.evaluate(lines) == [round(x) for x in a] or len(p.evaluate(lines)) == 2, "the toggle didn't show the guides again"); t.ok(snaps(), "a part didn't snap to a shown guide")
    p.evaluate("Kit.guides(false)"); drag(p, X, rt["y"] + 8, X, s["y"] + s["height"] * .3); t.ok(state(p)["guidesOn"] and len(p.evaluate(lines)) == 3, "a new guide should show them all again")
    p.evaluate("Kit.deselect()"); p.locator(".kit-insp button", has_text="Clear guides · 3").click(); t.ok(state(p)["guides"] == [], "Clear guides didn't clear them")
    p.keyboard.press("Meta+KeyU"); t.ok("off" in p.inner_text(".kit-msg"), "⌘U didn't switch Smart snapping"); p.keyboard.press("Meta+KeyU")

    # the tabs: kept after a reload, and picking a part doesn't switch them
    p.click(".kit-tabs button:nth-child(2)"); p.evaluate("Kit.tap('Ideas row')"); t.ok(state(p)["tab"] == "layers" and "Ideas row" in p.inner_text(".kit-lay li.cur"), "picking a part should stay in Layers and mark it")
    t.reload(p); t.ok(state(p)["tab"] == "layers", "the open tab wasn't remembered")


# ---------- layers ----------
def layers(t):
    p = t.open("tools/plain.html"); p.evaluate("Kit.inspect(true); Kit.tap('Books row')"); p.click(".kit-tabs button:nth-child(2)")
    li = lambda n: p.locator(".kit-lay li", has=p.locator(f".kit-lt:text-is('{n}')"))
    order = "[...document.querySelectorAll('.list>li')].map(e => e.dataset.name)"
    t.ok(p.evaluate(order)[:3] == ["Shopping row", "Ideas row", "Books row"], "the list doesn't start in order")
    # fold and open
    f = li("List").locator(".kit-fold"); f.click(); t.ok(li("Books row").count() == 0, "folding List didn't hide its rows"); t.reload(p); t.ok(li("Books row").count() == 0, "a fold wasn't remembered")
    li("List").locator(".kit-fold").click(); t.ok(li("Books row").count() == 1, "opening List didn't show its rows")
    # drag Books above Shopping
    a, b = li("Books row").bounding_box(), li("Shopping row").bounding_box(); x = a["x"] + 90
    drag(p, x, a["y"] + a["height"] / 2, x, b["y"] + 3); got = p.evaluate(order)[:3]
    t.ok(got == ["Books row", "Shopping row", "Ideas row"], f"the drag didn't reorder: {got}")
    txt = p.evaluate("Kit.changesText()"); t.ok("List: move Books row to position 1" in txt, f"Copy changes doesn't say it: {txt}")
    t.reload(p); t.ok(p.evaluate(order)[0] == "Books row", "the order wasn't kept after a reload")
    p.evaluate("Kit.saveVersion('Reordered'); Kit.undo && Kit.clear()"); t.ok(p.evaluate(order)[0] == "Shopping row", "Clear didn't put the order back")
    p.evaluate("Kit.view(0)"); p.wait_for_function("!Kit.state().tweening"); t.ok(p.evaluate(order)[0] == "Books row", "a version doesn't keep the order"); p.evaluate("Kit.view(-1)"); p.wait_for_function("!Kit.state().tweening")
    p.evaluate("Kit.undo()"); t.ok(p.evaluate(order)[0] == "Books row", "undo didn't bring the order back"); p.evaluate("Kit.redo()")
    # a drop in another group is refused, says why, and merges nothing
    li("Folders").locator(".kit-fold").click(); p.evaluate("Kit.tap('Shopping row')"); whole = p.evaluate("document.querySelectorAll('.kit-root *').length"); a, b = li("Shopping row").bounding_box(), li("Home folder").bounding_box()
    drag(p, x, a["y"] + a["height"] / 2, x, b["y"] + b["height"] / 2 - 3)
    t.ok("inside their own group" in p.inner_text(".kit-msg") and p.evaluate(order)[0] == "Shopping row" and p.evaluate("document.querySelector('.strip').children.length") == 4 and p.evaluate("document.querySelectorAll('.kit-root *').length") == whole, "a drop in another group should be refused")
    # pointing at a layer lights it up
    li("Ideas row").hover(); t.ok("Ideas row" in p.evaluate("document.querySelector('.kit-ov').textContent"), "pointing at a layer doesn't light it up")
    p.screenshot(path=str(t.shots / "layers.png"))


# ---------- transform ----------
def transform(t):
    p = t.open("tools/plain.html"); p.evaluate("Kit.inspect(true); Kit.tap('Add button')")
    row = lambda lab: p.locator(".kit-xr", has=p.locator(f".kit-xl:text-is('{lab}')"))
    val = lambda lab: float(row(lab).locator(".kit-xb").input_value())
    w = lambda: p.evaluate("document.querySelector('.add').offsetWidth")
    t.ok(p.locator(".kit-xr").count() == 5 and p.locator(".kit-xr .kit-sl i").count() == 5, "five sliders, each with its dot, expected")
    s = row("Width").locator("input[type=range]"); b = s.bounding_box(); y = b["y"] + b["height"] / 2; at = lambda v: b["x"] + 9 + (b["width"] - 18) * (v - 8) / (402 - 8)
    drag(p, at(56), y, at(200), y); t.ok(abs(val("Width") - 200) < 6 and abs(w() - val("Width")) < 1, f"slider, box and part out of step: {val('Width')}, {w()}")
    t.ok(state(p)["undo"] == ["Resize"], f"one drag should be one undo step: {state(p)['undo']}")
    drag(p, at(val("Width")), y, at(59), y); t.ok(val("Width") == 56 and not state(p)["edits"], f"dragging near the dot should click onto it: {val('Width')}")
    row("Width").locator(".kit-xb").fill("90"); p.keyboard.press("Enter"); t.ok(abs(float(s.input_value()) - 90) < .6 and w() == 90, "typing didn't move the slider")
    s = row("Width").locator("input[type=range]"); s.dblclick(position={"x": 60, "y": b["height"] / 2}); t.ok(val("Width") == 56, "double-click didn't go back to the dot")
    row("Left").locator(".kit-xb").fill("+30"); p.keyboard.press("Enter"); t.ok(state(p)["edits"]["n:Add button"]["dx"] == 30, "typing +30 in Left failed"); row("Left").locator(".kit-xz").click(); t.ok(not state(p)["edits"], "the reset arrow didn't go back")
    # arrow keys can leave the dot
    s = row("Corners").locator("input[type=range]"); s.focus(); p.keyboard.press("ArrowLeft"); t.ok(val("Corners") == 27.5, f"an arrow key couldn't leave the dot: {val('Corners')}")


# ---------- touch ----------
def touch(t):
    p = t.open("tools/plain.html", "phone"); cdp = p.context.new_cdp_session(p)
    def finger(x0, y0, x1, y1, hold=0, steps=10):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]}); p.wait_for_timeout(hold or 10)
        for k in range(1, steps + 1):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + (x1 - x0) * k / steps, "y": y0 + (y1 - y0) * k / steps}]}); p.wait_for_timeout(12)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); p.wait_for_timeout(60)
    top = lambda: p.evaluate("document.querySelector('.page').scrollTop")
    # the sheet: opens from the round button, closes with a swipe down
    p.locator(".kit-fab").click(); p.wait_for_timeout(400); t.ok(state(p)["open"], "the round button didn't open the controls")
    g = p.locator(".kit-panel .kit-grab").bounding_box(); finger(200, g["y"] + 12, 200, g["y"] + 160); p.wait_for_timeout(350); t.ok(not state(p)["open"], "a swipe down didn't close the controls")
    # the button drags to the other side and stays there
    f = p.locator(".kit-fab").bounding_box(); finger(f["x"] + 12, f["y"] + 24, 60, 300); p.wait_for_timeout(400); f = p.locator(".kit-fab").bounding_box(); t.ok(f["x"] < 60 and not state(p)["open"], f"the round button didn't settle on the left: {f}")
    t.reload(p); t.ok(p.locator(".kit-fab").bounding_box()["x"] < 60, "the round button's side wasn't remembered")
    # Inspect: a drag scrolls, even over the picked part; a hold moves
    p.evaluate("Kit.inspect(true); Kit.tap('Ideas row')"); p.wait_for_timeout(350); r = p.evaluate(RECT, "Ideas row"); x, y = r["x"] + 120, r["y"] + r["h"] / 2
    t.ok(p.evaluate("getComputedStyle(document.querySelector('.kit-ruler')).display") == "none", "rulers should be off until asked for")
    finger(x, y, x, y - 120); p.wait_for_timeout(2300); t.ok(top() > 60 and not state(p)["edits"], f"a quick drag should scroll and change nothing: {top()}, {state(p)['edits']}")
    p.evaluate("document.querySelector('.page').scrollTop = 0"); p.wait_for_timeout(250); r = p.evaluate(RECT, "Ideas row"); y = r["y"] + r["h"] / 2; finger(x, y, x + 40, y + 60, hold=420)
    e = state(p)["edits"].get("n:Ideas row", {}); t.ok(top() == 0 and (e.get("dx") or e.get("dy")), f"holding then dragging should move the part: {e}"); p.evaluate("Kit.clear()")
    # the card never covers the picked part
    p.evaluate("document.querySelector('.page').scrollTop = 0; Kit.tap('Phrases row')"); p.wait_for_timeout(450); r, c = p.evaluate(RECT, "Phrases row"), p.locator(".kit-insp").bounding_box(); t.ok(r["y"] + r["h"] <= c["y"] + 1, "the card covers the picked part")
    # the note box goes to the top while typing, and its words are kept
    p.locator(".kit-note").tap(); p.wait_for_timeout(350); c, r = p.locator(".kit-insp").bounding_box(), p.evaluate(RECT, "Phrases row"); t.ok(c["y"] <= 0.5 and r["y"] >= c["y"] + c["height"] - 1 and r["y"] < 874 * .5, f"the note box should be at the top, with its part just under it: {c}, {r}")
    p.keyboard.type("Shorter please"); p.screenshot(path=str(t.shots / "touch_note.png")); p.keyboard.press("Enter"); p.wait_for_timeout(350); t.ok(state(p)["edits"].get("n:Phrases row", {}).get("note") == "Shorter please", "the note wasn't kept"); t.ok(p.locator(".kit-insp").bounding_box()["y"] > 300, "the card didn't go back down")
    # leaving the note by tapping another part keeps it too
    p.evaluate("document.querySelector('.page').scrollTop = 0; Kit.tap('Shopping row')"); p.wait_for_timeout(350); p.locator(".kit-note").tap(); p.keyboard.type("Bold"); r = p.evaluate(RECT, "Garden row"); p.touchscreen.tap(r["x"] + 50, r["y"] + 20); p.wait_for_timeout(300); t.ok(state(p)["edits"].get("n:Shopping row", {}).get("note") == "Bold", "a note was lost when another part was tapped")
    # every tab and section, at least 44 points tall
    p.evaluate("Kit.tap('Shopping row')"); p.locator(".kit-chips button", has_text="Position and size").click(); p.wait_for_timeout(400)
    small = p.evaluate("[...document.querySelectorAll('.kit-insp button, .kit-insp summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && !e.closest('.kit-crumbs,.kit-seg,.kit-xr,.kit-fs:not([open])>:not(summary)') && !e.classList.contains('kit-grab') && r.height < 43.5; }).map(e => e.textContent.slice(0, 20) + ' ' + e.getBoundingClientRect().height)"); t.ok(not small, f"too small to tap: {small}")
    for i, want in ((2, "Layers"), (3, "Changes"), (1, "Properties")):
        b = p.locator(f".kit-tabs button:nth-child({i})"); t.ok(b.bounding_box()["height"] >= 43.5, f"the {want} tab is too small"); b.click()
    p.screenshot(path=str(t.shots / "touch_full.png"))
    # Just the prototype, and back with two fingers
    p.evaluate("Kit.clean()"); p.wait_for_timeout(350); t.ok(float(p.evaluate("getComputedStyle(document.querySelector('.kit-fab')).opacity")) < .05, "the round button should hide")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 150, "y": 400, "id": 0}, {"x": 250, "y": 400, "id": 1}]}); cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); p.wait_for_timeout(350)
    t.ok(not state(p)["clean"], "two fingers didn't bring the round button back")
    # pages by touch
    q = t.open("tools/pages.html", "phone"); q.locator(".kit-fab").click(); q.wait_for_timeout(400); q.locator(".kit-panel [aria-label='Next page']").click(); t.ok(state(q)["page"] == "TR-002", "Next page in the sheet failed")
    q.locator(".kit-pl button", has_text="Costs").click(); q.wait_for_timeout(300); t.ok(state(q)["page"] == "TR-005" and not state(q)["open"], "picking a page should open it and close the sheet")


# ---------- the parts kit link ----------
def parts(t):
    p = t.open("tools/parts.html"); cls = lambda: p.evaluate("document.querySelector('.kit-screen').className")
    p.evaluate("Kit.set('Look', 1)"); t.ok("pk-dark" in cls(), "Dark didn't reach the parts"); p.evaluate("Kit.set('Look', 0)"); t.ok("pk-light" in cls() and "pk-dark" not in cls(), "Light didn't reach the parts")
    sp = "getComputedStyle(document.documentElement).getPropertyValue('--pk-speed').trim()"
    n = p.evaluate(sp); p.evaluate("Kit.set('Motion', 1)"); slow = p.evaluate(sp); t.ok(float(slow or 0) == 4 * float(n or 1), f"Slow didn't slow the parts: {n} -> {slow}")
    p.evaluate("Kit.set('Motion', 2)"); t.ok(p.evaluate("Parts.motion.reduced === true || (typeof Parts.motion.reduced === 'function' && Parts.motion.reduced())"), "Reduce didn't reach the parts"); p.evaluate("Kit.set('Motion', 0)")
    p.evaluate("Kit.set('Transparency', 1)"); t.ok("glass-solid" in cls(), "Reduce transparency didn't reach the parts"); p.evaluate("Kit.set('Transparency', 0)")
    t.ok("Parts kit 1.5.0" in p.inner_text(".kit-foot"), "the parts version isn't shown")
    p.evaluate("Kit.inspect(true)"); name = lambda n: (p.evaluate("n => Kit.tap(n)", n), p.inner_text(".kit-insp"))[1]
    for part, want in (("Tab bar", "Tab bar (4)"), ("Reminders switch", "Switch (21)"), ("Picker", "Segmented control (23)"), ("Glass button", "Glass button (12)"), ("Title", "Large title (3)"), ("Dock", "Tab bar with search (6)")):
        t.ok(f"Kit part · {want}" in name(part), f"{part} should read Kit part · {want}")
    t.ok("Kit part" not in name("Odd corner"), "a plain box isn't a kit part")
    t.ok("Not a kit corner" in p.inner_text(".kit-xf") and p.locator(".kit-xh.kit-bad").count() == 1, "a corner off the kit isn't flagged"); t.ok("Kit value · --r-card" in name("Kit corner"), "a kit corner isn't named")
    t.ok("Kit\n" in name("Tab bar") + "\n" and p.locator(".kit-row", has_text="Motion").inner_text().endswith("Kit"), "Motion should read Kit")
    p.evaluate("document.querySelector('[data-name=\"Picker\"]').style.setProperty('--dur-rise', '600ms')"); t.ok("--dur-rise 600ms" in name("Picker"), "a part's own timing isn't shown")
    # every pk- class the parts kit documents has a name here
    # corners in the kit's words
    p.evaluate("Kit.tap('Odd corner'); Kit.field('r', '26')"); t.ok("use `--r-large` (26)" in p.evaluate("Kit.changesText()"), "Copy changes should name the kit corner"); p.evaluate("Kit.field('r', '23')"); t.ok("not a kit corner" in p.evaluate("Kit.changesText()"), "Copy changes should say 23 isn't a kit corner")
    # the slider clicks onto the named corners
    s = p.locator(".kit-xr", has=p.locator(".kit-xl:text-is('Corners')")).locator("input[type=range]"); b = s.bounding_box(); at = lambda v: b["x"] + 9 + (b["width"] - 18) * v / 60; y = b["y"] + b["height"] / 2
    drag(p, at(23), y, at(14.6), y); t.ok(state(p)["edits"]["n:Odd corner"]["r"] == 14, f"the corner slider didn't click onto 14: {state(p)['edits']}")
    # flipping a setting: here only, said in Copy changes, and gone when flipped back
    p.locator(".kit-panel summary", has_text="Parts kit").click(); seg = p.locator(".kit-seg[aria-label='segmented.style']"); was = p.evaluate("Parts.current.segmented.style"); seg.locator("button:not(.on)").first.click(); now = p.evaluate("Parts.current.segmented.style")
    t.ok(now != was and f"Setting `segmented.style` → {now}" in p.evaluate("Kit.changesText()"), "flipping a setting didn't work or isn't said"); seg = p.locator(".kit-seg[aria-label='segmented.style']"); seg.locator("button:not(.on)").first.click(); t.ok("Setting `" not in p.evaluate("Kit.changesText()"), "a setting flipped back is still listed")
    p.evaluate("Parts.settings({ tabBar: { fold: true } })"); t.ok("differs from the parts kit: tabBar.fold true" in p.evaluate("Kit.changesText()"), "the app's differences aren't in the header")
    p.screenshot(path=str(t.shots / "parts.png")); t.reload(p); t.ok(p.evaluate("Parts.current.segmented.style") == was, "a flip should last for the page only")
    # without the parts kit on the page, it says so
    c = t.browser.new_context(viewport=SIZES["computer"][0]); q = c.new_page(); q.route("**/parts-kit.js", lambda r: r.fulfill(body="", content_type="text/javascript")); q.goto(t.base + "tools/parts.html"); t.ready(q); q.evaluate("Kit.inspect(true)"); t.ok("isn’t on this page" in q.inner_text(".kit-foot") and "isn’t on this page" in q.inner_text(".kit-msg"), "parts: true without the parts kit should say so"); c.close()


# ---------- the computer layout ----------
def look(t):
    p = t.open("tools/pages.html", vp={"width": 1440, "height": 900}); scr = lambda: p.locator(".kit-screen").bounding_box()
    # Inspect doesn't move an iPhone
    a = scr(); p.keyboard.press("i"); p.wait_for_timeout(350); b = scr(); t.ok(abs(a["x"] - b["x"]) < 1 and abs(a["width"] - b["width"]) < 1, f"the frame moved when Inspect opened: {a} -> {b}"); p.keyboard.press("i")
    # drag the right edge to iPad and Mac and back: the edge stays under the pointer
    for want, to in (("ipad", 1050), ("mac", 1435), ("iphone", 700)):
        z = p.locator(".kit-rz-e").bounding_box(); x, y = z["x"] + z["width"] / 2 - 1, z["y"] + z["height"] / 2; d0 = p.locator(".kit-box").bounding_box(); off = x - (d0["x"] + d0["width"])
        p.mouse.move(x, y); p.mouse.down(); worst = 0
        for k in range(1, 25):
            mx = x + (to - x) * k / 24; p.mouse.move(mx, y); p.wait_for_timeout(20); d = p.locator(".kit-box").bounding_box(); 
            if k < 14: worst = max(worst, abs(mx - off - (d["x"] + d["width"])))
        dev = p.evaluate("Kit.get().device"); p.mouse.up(); p.wait_for_timeout(500); t.ok(p.evaluate("Kit.get().device") == want, f"dragging to {to} should reach {want}, got {dev}"); t.ok(worst < 4 or want == "mac", f"the edge left the pointer by {worst:.0f} on the way to {want}")
        w = p.evaluate("document.querySelector('.kit-screen').offsetWidth"); t.ok(w == {"iphone": 402, "ipad": 820, "mac": 1440}[want], f"{want} settled at {w}")
    # true contrast
    c = p.evaluate("Kit.contrast('#hero')"); t.ok(c["ok"] and c["ratio"] > 8, f"white on the red gradient should pass: {c}"); c = p.evaluate("Kit.contrast('#faint')"); t.ok(not c["ok"] and c["ratio"] < 2, f"white on the pale gradient should fail: {c}")
    # a picked part keeps its real colours, until ⌥ is held
    p.keyboard.press("i"); p.evaluate("Kit.select(document.querySelector('.hero'))"); tint = "document.querySelectorAll('.kit-ov path[fill-rule]').length"; t.ok(p.evaluate(tint) == 0, "a picked part is tinted"); p.keyboard.down("Alt"); t.ok(p.evaluate(tint) > 0, "⌥ didn't show the spacing"); p.keyboard.up("Alt"); t.ok(p.evaluate(tint) == 0, "the spacing stayed")
    # N for a note; kept by clicking another page straight from typing
    p.keyboard.press("n"); p.keyboard.type("Warmer"); p.locator(".kit-pl button", has_text="Packing").click(); p.wait_for_timeout(150); t.ok(state(p)["page"] == "TR-003" and "Note: Warmer" in p.evaluate("Kit.changesText()"), "a note was lost, or its click was, when leaving the box")
    # P, \ and the View menu
    p.evaluate("Kit.inspect(false)"); p.keyboard.press("p"); p.wait_for_timeout(300); t.ok(not state(p)["open"], "P didn't hide the page list"); p.keyboard.press("p")
    p.keyboard.press("Backslash"); p.wait_for_timeout(300); t.ok(state(p)["clean"] and not p.locator(".kit-bar").is_visible(), "\\ should leave just the prototype"); p.keyboard.press("Escape"); t.ok(not state(p)["clean"], "Esc didn't bring the controls back")
    p.locator(".kit-bar button[aria-label='View']").click(); t.ok(p.locator(".kit-pop").is_visible(), "the View menu didn't open"); p.locator(".kit-pop button", has_text="Skeleton").click(); t.ok(p.evaluate("Kit.get().skeleton"), "Skeleton from the View menu failed"); p.keyboard.press("Escape"); p.evaluate("Kit.set('View', 0)")
    p.screenshot(path=str(t.shots / "look.png"))
    # follows the device's look
    q = t.open("tools/plain.html", color_scheme="dark"); t.ok(q.evaluate("Kit.get().look") == 1, "it should open dark on a dark device")


# ---------- one-file pages ----------
def packed(t):
    v = (KIT / "tools/vendor/parts-kit/VERSION.md").read_text(encoding="utf-8")
    for f in ("parts-kit.css", "parts-kit.js"):
        t.ok(hashlib.sha256((KIT / "tools/vendor/parts-kit" / f).read_bytes()).hexdigest() in v, f"{f} isn't the pinned copy")
    for f in ("kit.js", "kit.css", "tools/bundle.py", "tools/sheet.py", "tools/check.py"):
        t.ok(not re.search(r"suki|vocal|VS-\d", (KIT / f).read_text(encoding="utf-8"), re.I), f"{f} names an app")
    t.ok((KIT / "CHANGELOG.md").read_text(encoding="utf-8").split("\n## ")[1].startswith(VERSION), "the changelog's newest version isn't the kit's")
    with tempfile.TemporaryDirectory() as d:
        src = (KIT / "tools/parts.html").read_text(encoding="utf-8").replace("<script src=\"../kit.js\">", "<!-- <script src=\"nothing.js\"></script> --><script src=\"../kit.js\">")
        out = pathlib.Path(d) / "one.html"; out.write_text(bundle(src, KIT / "tools"), encoding="utf-8")
        srv = serve(pathlib.Path(d)); c = t.browser.new_context(viewport=SIZES["computer"][0]); p = c.new_page(); asked = []
        p.on("request", lambda r: asked.append(r.url)); p.on("pageerror", lambda e: t.errors.append(str(e))); p.goto(f"http://127.0.0.1:{srv.server_address[1]}/one.html"); t.ready(p)
        t.ok(p.evaluate("Parts.version + ' ' + Kit.version") == f"1.5.0 {VERSION}", "the one-file page doesn't carry both kits"); t.ok(len([a for a in asked if "favicon" not in a]) == 1, f"the one-file page still loads other files: {asked}"); c.close(); srv.shutdown()


JOBS = {"pages": pages, "scroll": scroll, "layers": layers, "transform": transform, "touch": touch, "parts": parts, "look": look, "bundle": packed}


def job(name, base, shots):
    with sync_playwright() as pw:
        browser = launch(pw); t = Run(browser, base, shots, name)
        try:
            JOBS[name](t)
        except Exception as e:
            t.problems.append(f"{name}: the check itself stopped: {' '.join(str(e).split())[:300]}")
        t.problems += [f"{name}: error: {e[:200]}" for e in t.errors[:3]]
        browser.close()
    return t.problems


def main():
    args = sys.argv[1:]; names = [a for a in args if a in JOBS]; rest = [a for a in args if a not in JOBS]
    shots = pathlib.Path(rest[0] if rest else "kit-check").resolve(); shots.mkdir(parents=True, exist_ok=True)
    srv = serve(KIT); base = f"http://127.0.0.1:{srv.server_address[1]}/"; problems, notes, todo = [], [], names or list(JOBS)
    with concurrent.futures.ProcessPoolExecutor(4) as pool:
        for p in pool.map(job, todo, [base] * len(todo), [shots] * len(todo)):
            problems += p
    if not names:
        for page in ("demo.html", "starter.html", "tools/plain.html", "tools/pages.html", "tools/parts.html"):
            p, n = check_page(KIT / page, shots / pathlib.Path(page).stem); problems += [f"{page}: {x}" for x in p]; notes += [f"{page}: {x}" for x in n]
    srv.shutdown()
    print(json.dumps({"ok": not problems, "kit": VERSION, "checked": todo, "problems": problems, "notes": notes, "screenshots": str(shots)}, indent=2, ensure_ascii=False)); sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
