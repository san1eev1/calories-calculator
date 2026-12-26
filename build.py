#!/usr/bin/env python3
"""Builds the app into dist/.

shell.html, app.css, app.js, food_db.json and the font become one index.html; the
service worker, manifest, icons and barcode decoder from web/ sit next to it.

The page carries a Content-Security-Policy that names its two inline scripts by
sha256, so the hashes must be computed from exactly the text between the tags.

    python3 build.py             -> dist/  (used by the iOS and Android projects)
    python3 build.py -o docs     -> docs/  (committed; GitHub Pages serves this folder)
"""
import argparse, base64, hashlib, json, pathlib, shutil, subprocess

ROOT = pathlib.Path(__file__).resolve().parent
WEB = ["manifest.webmanifest", "zxing.js", "zxing.LICENSE.txt", "pdf.js", "pdf.worker.js", "pdf.LICENSE.txt", "ocr.js", "ocr.worker.js", "ocr.core.js", "eng.traineddata.gz", "ocr.LICENSE.txt", "anek-latin.LICENSE.txt", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "foods.webp"]

def read(name):
    return (ROOT / name).read_text(encoding="utf-8")

def digest(text):
    return base64.b64encode(hashlib.sha256(text.encode("utf-8")).digest()).decode("ascii")

def compact(js):
    """Shorter names and no comments, so the page is smaller and the published copy is hard to read. Needs `npm ci` first."""
    tool = ROOT / "node_modules/.bin/terser"
    if not tool.exists():
        print("terser isn't installed, so the code isn't compacted (npm ci)")
        return js
    done = subprocess.run([str(tool), "--compress", "--mangle", "--ecma", "2020"], input=js, capture_output=True, text=True, encoding="utf-8")
    if done.returncode: raise SystemExit(done.stderr[:2000])
    return done.stdout.replace("</script", "<\\/script")

def build(out_dir):
    css, js, foods = read("app.css"), read("app.js").replace("/*__HEALTH__*/", read("health.js") + "\n" + read("train.js") + "\n" + read("programs.js") + "\n" + read("report.js") + "\n" + read("findings.js") + "\n" + read("plan.js") + "\n" + read("voice.js") + "\n" + read("hindi.js") + "\n" + read("photos.js") + "\n" + read("recipes.js") + "\n" + read("cycle.js") + "\n" + read("phonefile.js")).replace("/*__MORE__*/", read("more.js") + "\n" + read("women.js") + "\n" + read("men.js") + "\n" + read("tour.js")), read("food_db.json").replace("</", "<\\/")
    js = compact(js)
    font = base64.b64encode((ROOT / "web/anek-latin.woff2").read_bytes()).decode("ascii")
    hashes = " ".join(f"'sha256-{digest(b)}'" for b in ("\nconst FOOD_DB = " + foods + ";\n", "\n" + js + "\n"))
    # No unsafe-inline for scripts: even if an unescaped string reached the markup it could
    # not run. 'strict-dynamic' lets app.js load zxing.js, pdf.js and ocr.js. The only outside
    # hosts allowed are the two AI services (with the person's own key) Open Food Facts (labels by barcode or name) and PubMed (studies).
    csp = "; ".join(["default-src 'none'", f"script-src {hashes} 'strict-dynamic'", "style-src 'unsafe-inline'", "font-src data:",
                     "img-src 'self' data: blob:", "media-src 'self' blob:", "connect-src 'self' https://generativelanguage.googleapis.com https://api.anthropic.com https://world.openfoodfacts.org https://eutils.ncbi.nlm.nih.gov", "manifest-src 'self'", "worker-src 'self'",
                     "object-src 'none'", "base-uri 'none'", "form-action 'none'"])
    html = read("shell.html")
    # One id for this build, in the page and in the service worker, so the app can tell whether it is current.
    sources = [read("shell.html"), css, js, foods, csp, read("web/sw.js"), read("products.json")]
    version = hashlib.sha256("".join(sources).encode() + b"".join((ROOT / "web" / n).read_bytes() for n in WEB)).hexdigest()[:12]
    release = json.loads(read("package.json"))["version"]
    for mark, text in (("__CSP__", csp), ("__VERSION__", f"{release} {version}"), ("/*__CSS__*/", css.replace("__FONT__", "data:font/woff2;base64," + font)),
                       ("/*__FOODDB__*/", foods), ("/*__APPJS__*/", js)):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, text)
    out = pathlib.Path(out_dir)
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    for name in WEB: shutil.copy(ROOT / "web" / name, out / name)
    shutil.copy(ROOT / "products.json", out / "products.json")
    (out / "sw.js").write_text(read("web/sw.js").replace("__VERSION__", version), encoding="utf-8")
    (out / ".nojekyll").touch()
    print(f"Built {out}/ version {version}, index.html {len(html.encode()):,} bytes")

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("-o", "--output", default="dist")
    build(p.parse_args().output)
