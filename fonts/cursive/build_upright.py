# Builds the notebook's upright cursive font from Playwrite US Trad (SIL OFL 1.1, no reserved name).
# usage: python3 -I mk.py <PlaywriteUSTrad[wght].ttf> <out.woff2> [slant-degrees] [weight]
import sys, math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.subset import Subsetter, Options
src, out = sys.argv[1], sys.argv[2]
deg = float(sys.argv[3]) if len(sys.argv) > 3 else 14.0
wght = float(sys.argv[4]) if len(sys.argv) > 4 else 300
f = instantiateVariableFont(TTFont(src), {"wght": wght})
o = Options(); o.layout_features = ["calt", "kern", "mark", "mkmk", "dist"]; o.name_IDs = ["*"]; o.notdef_outline = True; o.glyph_names = False
s = Subsetter(o); s.populate(unicodes=list(range(0x20, 0x7F)) + [0x2019, 0x2018, 0x201C, 0x201D, 0x2014, 0x2013]); s.subset(f)
t = math.tan(math.radians(deg))
g = f["glyf"]
for name in f.getGlyphOrder():
    gl = g[name]
    if gl.isComposite():
        for c in gl.components:
            if hasattr(c, "x"): c.x = round(c.x - c.y * t)
    elif gl.numberOfContours > 0:
        co = gl.coordinates
        for i in range(len(co)): co[i] = (round(co[i][0] - co[i][1] * t), co[i][1])
    if gl.numberOfContours != 0: gl.recalcBounds(g)
for r in f["name"].names:
    if r.nameID in (1, 4, 16): r.string = "Howe Upright Cursive"
    if r.nameID == 6: r.string = "HoweUprightCursive"
    if r.nameID == 3: r.string = "HoweUprightCursive;upright build of Playwrite US Trad"
h, o2 = f["hhea"], f["OS/2"]   # one set of line metrics everywhere, so the page's writing lines sit the same in every browser
h.ascent, h.descent, h.lineGap = 1500, -500, 0
o2.sTypoAscender, o2.sTypoDescender, o2.sTypoLineGap, o2.usWinAscent, o2.usWinDescent = 1500, -500, 0, 1500, 500
f.flavor = "woff2"; f.save(out)
print(out, len(f.getGlyphOrder()), "glyphs")
