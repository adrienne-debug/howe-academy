#!/usr/bin/env python3
"""Lessons and little videos → lessons/ (what lessons.js reads). NOTES_app_blocks.md § LESSONS.

    python3 tools/build_lessons.py <teaching-plans folder> <letter-videos/code folder> [fonts folder]

Run it again whenever a new letter, shape or lesson page is finished: the new files and the list (lessons/index.json) are
written, and the app shows them with no code change. The drawing files are copied as they are; the pages come from the same
Python pages that make the printed PDFs, so the app, the paper and the PDF say the same words. Nothing in the two source
folders is written to (they are copied to a temporary folder first).
"""
import sys, os, re, json, shutil, tempfile, types, importlib, html, base64, hashlib, glob
sys.dont_write_bytecode = True
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(REPO, "lessons")
PLANS, CODE = sys.argv[1], sys.argv[2]
FONTS = sys.argv[3] if len(sys.argv) > 3 else None
for d in ("pages", "video", "fonts"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
def put(rel, s):
    with open(os.path.join(OUT, rel), "w", encoding="utf8") as f: f.write(s)

# ── the pages ──────────────────────────────────────────────────────────────────────────────────────────────
for m in ("weasyprint", "pymupdf"): sys.modules[m] = types.ModuleType(m)   # the pages are only read here, never drawn
sys.modules["weasyprint"].HTML = lambda *a, **k: (_ for _ in ()).throw(RuntimeError("not here"))
tmp = tempfile.mkdtemp()
def folder(src, name):
    d = os.path.join(tmp, name); shutil.copytree(src, d, ignore=shutil.ignore_patterns("__pycache__", "*.pyc", "out")); return d
css, pages = {}, []
def style(c):
    c = re.sub(r"@font-face\{[^}]*\}", "", c); c = re.sub(r"\n+", "\n", c).strip()
    k = "p" + hashlib.md5(c.encode()).hexdigest()[:6]; css[k] = c; return k
def sooner(b): return re.sub(r"(big [A-Z], then )(little [a-z]), then (the “[a-z] sound” card)", r"\1\3, then \2", b)   # SOUNDSOON: the sound comes before the little letter now
def add(id, title, subject, body, c, unit=None, stage=None, cards=None, order=0):
    s = style(c); put("pages/%s.html" % id, body.strip() + "\n")
    e = dict(id=id, t=html.unescape(title), s=subject, css=s)
    if unit: e["unit"] = unit
    if stage is not None: e["stage"] = stage if isinstance(stage, list) else [stage]
    if cards: e["cards"] = cards
    pages.append((order, len(pages), e))
def subject(unit): return "Shapes" if unit == "shapes_path" else "Math"   # every page under math/ but the shapes

# Letters: one page a letter. It belongs to the letter's big card, its little card and its sound card.
sys.path.insert(0, folder(os.path.join(PLANS, "build"), "build"))
import letter, letters4, math_page, shapes
def lcards(L): return [["Letters", L, "Letter " + L], ["Lowercase", L.lower(), "Little " + L.lower()], ["Letter Sounds", L.lower() + " sound"]]   # deck, card, and what Mom's Day calls it
add("letter-S", "S says “sss”", "Letters", sooner(letter.H), letter.C, unit="letters_path", cards=lcards("S"), order=100 + ord("S"))
for L, q in letters4.Q.items():
    add("letter-" + L, "%s says “%s”" % (L, q["say"]), "Letters", sooner(letters4.page(L, q)), letters4.C, unit="letters_path", cards=lcards(L), order=100 + ord(L))
# Shapes: the Gon family (lesson, story and song, wall strip) goes with every shape whose sides it counts.
add("gon-family", "Meet the Gon family", "Shapes", shapes.P1 + shapes.P2 + shapes.P3, shapes.C, unit="shapes_path", cards=[["Shapes", s[0]] for s in shapes.S], order=300)
# Math: the coin lesson, the first ten pages (key=(unit, stage)), then the full set (math/build/rest: p_a to p_j).
# Each page names its unit and its stages; two small stages can share a page, and a big one can have two.
add("math-coins", "Taking away with a trade", "Math", math_page.H, math_page.C2, unit="addsub_path", stage=5, order=405)
def fresh(d, name):
    for m in ("plan", "math_page", "draw", "eng"): sys.modules.pop(m, None)
    sys.path.insert(0, folder(d, name))
mdir = os.path.join(PLANS, "math", "build")
fresh(mdir, "math"); M = importlib.import_module("ten")
for p in M.P: add("math-%s-%s" % p["key"], p["t"], subject(p["key"][0]), M.tidy(M.page(p)), M.CSS, unit=p["key"][0], stage=p["key"][1], order=500)
REST = {}; fresh(os.path.join(mdir, "rest"), "rest"); E = importlib.import_module("eng")
for f in sorted(glob.glob(os.path.join(mdir, "rest", "p_*.py"))):
    importlib.import_module(os.path.basename(f)[:-3])
    for p in E.P: REST[p["id"]] = p   # each file starts the engine's list again
FIT = json.load(open(os.path.join(REPO, "tools", "lesson_fit.json")))   # how tight each page is set so it prints on one sheet (tools/lesson_fit.js measures it in a browser)
for p in REST.values():
    if len(sys.argv) > 4 and sys.argv[4].startswith("fit="): FIT[p["id"]] = int(sys.argv[4][4:])
    add("math-" + p["id"], re.sub("<[^>]+>", "", p["t"]), subject(p["u"]), E.render(p)[0], E.CSS + E.TIGHT[FIT.get(p["id"], 0)], unit=p["u"], stage=list(p["ns"]), order=500)
UNITS = ["math_fluency_path", "shapes_path", "addsub_path", "muldiv_path", "fractions_path", "ratio_path", "before_algebra_path", "money_path", "clock_path", "measure_path", "calendar_path"]
for i, (o, n, e) in enumerate(pages):
    if e.get("stage"): pages[i] = (500 + UNITS.index(e["unit"]), e["stage"][0], n, e)
    else: pages[i] = (o, 0, n, e)
# every math stage from Pre-K to 6th grade, by the app's own number and name (test_lessons.js: each one must open a page)
with open(os.path.join(REPO, "test_fixtures", "lesson_math_stages.json"), "w", encoding="utf8") as f: json.dump({u: {str(s["n"]): s["label"] for s in E.S[u]["stages"]} for u in UNITS}, f, ensure_ascii=False, indent=0)
for k, c in css.items(): put("pages/%s.css" % k, c + "\n")
keep = {"pages/%s.html" % e["id"] for *_, e in pages} | {"pages/%s.css" % k for k in css}
for f in os.listdir(os.path.join(OUT, "pages")):
    if "pages/" + f not in keep: os.remove(os.path.join(OUT, "pages", f))

# ── the videos: drawn live by these files ──────────────────────────────────────────────────────────────────
videos = []
def copy(rel, to): shutil.copyfile(os.path.join(CODE, rel), os.path.join(OUT, "video", to)); return "video/" + to
shared = [copy("letters/_places.js", "_places.js"), copy("letters/_friend.js", "_friend.js"), copy("engine.js", "engine.js")]
for f in sorted(os.listdir(os.path.join(CODE, "letters"))):
    m = re.fullmatch(r"([A-Z])\.js", f)
    if m: videos.append(dict(id="letter-" + m[1], kind="letter", key=m[1], files=shared + [copy("letters/" + f, f)], card=["Letters", m[1]]))
if os.path.exists(os.path.join(CODE, "gons.js")):
    g = copy("gons.js", "gons.js")
    for s in shapes.S: videos.append(dict(id="gon-%d" % s[1], kind="gon", key=s[1], files=[g], card=["Shapes", s[0]]))

# ── fonts (only what the pages use) ────────────────────────────────────────────────────────────────────────
if FONTS:
    for w in (400, 500, 600, 700, 800):
        for st in ("normal", "italic"):
            if st == "italic" and w not in (400, 600, 700): continue
            shutil.copyfile(os.path.join(FONTS, "dm-sans/files/dm-sans-latin-%d-%s.woff2" % (w, st)), os.path.join(OUT, "fonts/dm-%d%s.woff2" % (w, "i" if st == "italic" else "")))
    for w in (600, 700): shutil.copyfile(os.path.join(FONTS, "fraunces/files/fraunces-latin-%d-normal.woff2" % w), os.path.join(OUT, "fonts/fr-%d.woff2" % w))
    # the notebooks' own handwriting font, the little letters only
    nb = open(os.path.join(REPO, "notebooks.js"), encoding="utf8").read(); b = re.search(r'NT_REGULAR_B64\s*=\s*"([A-Za-z0-9+/=]+)"', nb)
    from fontTools import subset; from fontTools.ttLib import TTFont; import io
    f = TTFont(io.BytesIO(base64.b64decode(b[1]))); o = subset.Options(); o.flavor = "woff2"; s = subset.Subsetter(o); s.populate(text="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"); s.subset(f); f.flavor = "woff2"; f.save(os.path.join(OUT, "fonts/nt.woff2"))

pages.sort(key=lambda p: p[:3])
files = sorted(f for d in ("pages", "video") for f in glob.glob(os.path.join(OUT, d, "*")))
ver = hashlib.md5(b"".join(open(f, "rb").read() for f in files)).hexdigest()[:8]   # new words or drawings → a new ?v=, so no device keeps an old file
put("index.json", "{\"v\":\"" + ver + "\",\n\"pages\":[\n" + ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":")) for *_, e in pages) + "\n],\n\"videos\":[\n" + ",\n".join(json.dumps(v, ensure_ascii=False, separators=(",", ":")) for v in videos) + "\n]}\n")
shutil.rmtree(tmp)
print(len(pages), "pages,", len(videos), "videos")
