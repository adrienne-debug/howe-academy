import sys, re
from shapely.geometry import LineString, Point, Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import letters as L
S = 5.0; PEN = 11.5; WX = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
def lines(d):
    toks = re.findall(r"[MLCD]|-?\d+(?:\.\d+)?", d); i = 0; out = []; cur = None; dots = []
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    while i < len(toks):
        c = toks[i]; i += 1
        if c == "M": cur = [(num() * WX, num())]; out.append(cur)
        elif c == "L": cur.append((num() * WX, num()))
        elif c == "D": dots.append((num() * WX, num()))
        elif c == "C":
            p0 = cur[-1]; p1 = (num() * WX, num()); p2 = (num() * WX, num()); p3 = (num() * WX, num())
            for k in range(1, 17):
                t = k / 16; u = 1 - t
                cur.append(tuple(u**3*p0[j] + 3*u*u*t*p1[j] + 3*u*t*t*p2[j] + t**3*p3[j] for j in (0, 1)))
    return out, dots
def shape(d):
    ls, dots = lines(d)
    parts = [LineString(l).buffer(PEN / 2, cap_style=1, join_style=1, resolution=6) for l in ls if len(l) > 1]
    parts += [Point(p).buffer(PEN * 0.7, resolution=6) for p in dots]
    return unary_union(parts).simplify(0.25)
def glyph(d):
    g = shape(d); pen = TTGlyphPen(None)
    polys = g.geoms if isinstance(g, MultiPolygon) else [g]
    for p in polys:
        p = orient(p, -1)
        for ring in [p.exterior] + list(p.interiors):
            pts = [(round(x * S), round(y * S)) for x, y in list(ring.coords)[:-1]]
            pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath()
    return pen.glyph()
glyphs = {".notdef": TTGlyphPen(None).glyph(), "space": TTGlyphPen(None).glyph()}
adv = {".notdef": 300, "space": 260}; cmap = {32: "space"}
for ch, v in L.LOWER.items():
    lo, hi, body, a = v
    if lo is None: forms = {"": body, ".low": L.B_LOW + body, ".high": L.B_HIGH + body}
    else: forms = {"": lo + body, ".low": lo + body, ".high": hi + body}
    for sfx, d in forms.items():
        glyphs[ch + sfx] = glyph(d); adv[ch + sfx] = round(a * WX * S)
    cmap[ord(ch)] = ch
for ch, (d, a) in L.UPPER.items():
    glyphs[ch] = glyph(d); adv[ch] = round(a * WX * S); cmap[ord(ch)] = ch
for gn, (d, a, chars) in L.OTHER.items():
    glyphs[gn] = glyph(d); adv[gn] = round(a * WX * S)
    for c in chars: cmap[ord(c)] = gn
order = list(glyphs)
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (adv[g], 0) for g in order})
fb.setupHorizontalHeader(ascent=1500, descent=-500)
fb.setupNameTable({"familyName": "Howe Plain Cursive", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=1500, sTypoDescender=-500, usWinAscent=1500, usWinDescent=500, sxHeight=500, sCapHeight=950)
fb.setupPost()
lc = list(L.LOWER); hi = list(L.HIGH_END); lowend = [c for c in lc if c not in hi]
def allf(cs): return " ".join(f"{c} {c}.low {c}.high" for c in cs)
fea = f"""
@lc = [{' '.join(lc)}]; @lcLow = [{' '.join(c+'.low' for c in lc)}]; @lcHigh = [{' '.join(c+'.high' for c in lc)}];
@lowEnd = [{allf(lowend)} {' '.join(L.CAP_JOIN)}]; @highEnd = [{allf(hi)}];
feature calt {{
  sub @lowEnd @lc' by @lcLow;
  sub @highEnd @lc' by @lcHigh;
}} calt;
"""
addOpenTypeFeaturesFromString(fb.font, fea)
fb.save(sys.argv[1])
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1]); f.flavor = "woff2"; f.save(sys.argv[1].replace(".ttf", ".woff2"))
import os; print(os.path.getsize(sys.argv[1]), os.path.getsize(sys.argv[1].replace(".ttf", ".woff2")))
