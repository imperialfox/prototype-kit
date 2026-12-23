"""Pack a prototype into one file, so it works in the artifact viewer (which can't load other files).

Usage: python tools/bundle.py my_prototype.html out.html

While it's being written, a prototype links its files the normal way: kit.css and kit.js, and, when it uses them,
its app's parts-kit.css, parts-kit.js and settings file. This swaps every local stylesheet and script for the file's own text,
in place and in order. Links to other sites, and everything else in the page, are left alone.
The kit's two files come from beside the page, or, if they aren't there, from this repo.
"""
import pathlib
import re
import sys

KIT = pathlib.Path(__file__).resolve().parent.parent
REMOTE = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|//)", re.I)
# One pass over the page as written: whole comments, styles and scripts are matched too, so nothing inside them is taken for a link.
TAG = re.compile(r"<!--.*?-->|<style\b[^>]*>.*?</style\s*>|<script\b[^>]*>.*?</script\s*>|<link\b[^>]*>", re.I | re.S)


def attr(tag: str, name: str) -> str:
    m = re.search(rf"""\s{name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""", tag, re.I)
    return next((g for g in m.groups() if g is not None), "") if m else ""


def find(ref: str, base: pathlib.Path) -> pathlib.Path:
    path = re.split(r"[?#]", ref)[0]
    for p in (base / path, KIT / pathlib.PurePosixPath(path).name if path.endswith(("kit.css", "kit.js")) else None):
        if p and p.is_file():
            return p
    raise SystemExit(f"Can't find {ref}, which the page links.")


def bundle(html: str, base: pathlib.Path) -> str:
    packed = []

    def css(tag):
        href = attr(tag, "href")
        if "stylesheet" not in attr(tag, "rel").lower() or not href or REMOTE.match(href):
            return tag
        p, media = find(href, base), attr(tag, "media")
        packed.append(p.name)
        return f'<style id="{p.stem}-css"' + (f' media="{media}"' if media else "") + ">\n" + p.read_text(encoding="utf-8") + "\n</style>"

    def js(tag):
        head = tag[: tag.index(">") + 1]
        src = attr(head, "src")
        if not src or REMOTE.match(src):
            return tag
        p, kind = find(src, base), attr(head, "type")
        packed.append(p.name)
        text = re.sub(r"</(script)", r"<\\/\1", p.read_text(encoding="utf-8"), flags=re.I)
        return f'<script id="{p.stem}-js"' + (f' type="{kind}"' if kind else "") + ">\n" + text + "\n</script>"

    def swap(m):
        tag = m.group(0)
        return css(tag) if tag[:5].lower() == "<link" else js(tag) if tag[:7].lower() == "<script" else tag

    html = TAG.sub(swap, html)
    for need in ("kit.css", "kit.js"):
        if packed.count(need) != 1:
            raise SystemExit(f"Expected the page to link {need} once, found {packed.count(need)}.")
    return html


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    src, out = map(pathlib.Path, sys.argv[1:])
    out.write_text(bundle(src.read_text(encoding="utf-8"), src.resolve().parent), encoding="utf-8")
    print(f"Bundled {src.name} → {out} ({out.stat().st_size // 1024} KB)")
