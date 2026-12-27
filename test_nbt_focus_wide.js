// 🔍 NBTFOCUSWIDE — Close up opens a full-width box large too (her "Build all four", 2026-12-27, to the print and tablet check: on an
// upright tablet a box as wide as the page stayed at page width in Close up, 70% of paper size on an iPad, 50% on an 8-inch tablet).
// Slices the block and the real nbtFocusStepsAt / nbtFocusSteps out of the index.html beside this file and runs them in a vm.
//  · wiring: one block after NBTFOCUS, it wraps nbtFocusStepsAt and nbtFocusFit and changes no other line; no database call;
//  · upright iPad and upright small tablet: a full-width box comes in a left half and a right half, about twice as big, the halves
//    overlap, every part of the box is in some stop, rows go top to bottom;
//  · a half-width card, an iPad on its side: exactly as before;
//  · the part label is redrawn once when a layout ends with another number of parts;
//  · the fixture takes the block out cleanly.   run: node test_nbt_focus_wide.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const A = "// NBTFOCUSWIDE_START", B = "// NBTFOCUSWIDE_END\n";
const a = src.indexOf(A), b = src.indexOf(B);
ok("one NBTFOCUSWIDE block, after NBTFOCUS (right after NBTCAL, where no other block is pinned)", a > 0 && b > a && cnt(src, A) === 1 && cnt(src, "// NBTFOCUSWIDE_END") === 1 && src.slice(0, a).endsWith("// NBTCAL_END\n") && src.indexOf("// NBTFOCUS_END\n") < a);
const blk = src.slice(a, b), code = blk.split("\n").filter(l => !/^\/\//.test(l)).join("\n");
ok("it wraps nbtFocusStepsAt and nbtFocusFit, nothing else", /const nfwAt0=nbtFocusStepsAt; nbtFocusStepsAt=function\(/.test(code) && /const nfwFit0=nbtFocusFit; nbtFocusFit=function\(/.test(code) && cnt(code, "=function(") === 2);
ok("no database call, no stored value, no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|setItem|HA_LS/.test(code) && blk.indexOf("\u{1F500}") < 0);
const FX = require("./test_fixtures/nbt_focus_wide_out.js");
const outSrc = FX.out(src);
ok("the fixture takes the block out, and only the block", outSrc.length === src.length - (b + B.length - a) && outSrc.indexOf("NBTFOCUSWIDE") < 0 && FX.out(outSrc) === outSrc && /^\d{4}-\d\d-\d\d[a-z]$/.test(FX.controlChain));

// ── run the real functions ──
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = src.indexOf("{", i); for (let k = j; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && --d === 0) return src.slice(i, k + 1); } };
const CONSTS = /const NBTF_KMAX=[\d.]+;/.exec(src)[0] + /const NBTF_MOST=\d+;/.exec(src)[0];
const mk = withBlock => {
  const ctx = { nbtView: null, bars: 0, fits: 0 };
  vm.createContext(ctx);
  vm.runInContext(CONSTS + "\n" + fn("nbtFocusSteps") + "\n" + fn("nbtFocusStepsAt") + "\nfunction nbtFocusFit(){ fits++; if(nbtView) nbtView._fSteps=nbtView._next; }\nfunction nbtBarRender(){ bars++; }\n" + (withBlock ? code : "") +
    "\nthis.steps=(bl,sw,sh)=>JSON.parse(JSON.stringify(nbtFocusSteps(bl,sw,sh))); this.at=(bl,sw,sh,f)=>JSON.parse(JSON.stringify(nbtFocusStepsAt(bl,sw,sh,f))); this.fit=()=>nbtFocusFit(); this.setView=v=>{ nbtView=v; };", ctx);
  return ctx;
};
const NEW = mk(true), OLD = mk(false);
// a page like a 3rd grader's Monday: two full-width boxes, a row of two half-width cards, a full-width box
const PAGE = [{ x: 40, y: 150, w: 736, h: 60 }, { x: 40, y: 250, w: 736, h: 120 }, { x: 40, y: 400, w: 360, h: 180 }, { x: 416, y: 400, w: 360, h: 180 }, { x: 40, y: 610, w: 736, h: 300 }];
const FULL = [{ x: 40, y: 150, w: 736, h: 200 }, { x: 40, y: 500, w: 736, h: 200 }];
const HALF = [{ x: 40, y: 150, w: 360, h: 300 }, { x: 416, y: 150, w: 360, h: 300 }];
const covered = (st, box) => { for (let y = box.y; y < box.y + box.h; y += 7) for (let x = box.x; x < box.x + box.w; x += 7) if (!st.some(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h + 0.5)) return [x, y]; return null; };
const SCREENS = [["an upright iPad", 810, 896], ["an upright small tablet", 600, 776]];

console.log("── full-width boxes come in halves, big ──");
SCREENS.forEach(([nm, sw, sh]) => {
  const o = OLD.steps(FULL, sw, sh), n = NEW.steps(FULL, sw, sh);
  const oldK = Math.max.apply(null, o.map(s => s.k)), newK = Math.min.apply(null, n.map(s => s.k));
  ok(nm + ": before, a full-width box showed at " + oldK.toFixed(2) + "; now every stop is at least 1.5 times that (" + newK.toFixed(2) + ")", oldK < 1.25 && newK >= 1.5 * oldK && newK <= 3.2, [oldK, newK]);
  ok(nm + ": the stops come in left and right pairs, left first", n.length % 2 === 0 && n.every((s, i) => s.half === (i % 2 ? "r" : "l")) && n.every((s, i) => i % 2 === 0 || (s.y === n[i - 1].y && s.x > n[i - 1].x)), n);
  ok(nm + ": the two halves share a strip, so a word at the middle is whole in one", n.every((s, i) => i % 2 === 0 || n[i - 1].x + n[i - 1].w - s.x >= 40), n.map(s => [s.x, s.w]));
  ok(nm + ": a half is no wider than the screen shows", n.every(s => s.w * s.k <= sw + 1));
  ok(nm + ": every bit of both boxes is inside some stop", FULL.every(bx => covered(n, bx) === null), FULL.map(bx => covered(n, bx)));
  ok(nm + ": rows go down the page", n.every((s, i) => i < 2 || s.y >= n[i - 2].y));
});
console.log("── a real page ──");
{
  const o = OLD.steps(PAGE, 810, 896), n = NEW.steps(PAGE, 810, 896);
  ok("upright iPad: more stops than before, none smaller than before, all of the page's boxes covered", n.length > o.length && Math.min.apply(null, n.map(s => s.k)) >= Math.min.apply(null, o.map(s => s.k)) && PAGE.every(bx => covered(n, bx) === null), [o.length, n.length]);
  ok("upright iPad: no stop is left under 1.25 that is as wide as the screen", n.every(s => !(s.k < 1.25 && s.w * s.k >= 810 * 0.8)), n);
}
console.log("── what stays as it was ──");
ok("half-width cards on an upright iPad: the same stops as before", JSON.stringify(NEW.steps(HALF, 810, 896)) === JSON.stringify(OLD.steps(HALF, 810, 896)) && OLD.steps(HALF, 810, 896).length > 0);
ok("an iPad on its side (1080×708): full-width boxes the same as before", JSON.stringify(NEW.steps(FULL, 1080, 708)) === JSON.stringify(OLD.steps(FULL, 1080, 708)));
ok("an iPad on its side: the real page the same as before", JSON.stringify(NEW.steps(PAGE, 1080, 708)) === JSON.stringify(OLD.steps(PAGE, 1080, 708)));
ok("a small tablet on its side (960×457): a box that already shows at 1.25 or more stays as before", JSON.stringify(NEW.steps(FULL, 960, 457)) === JSON.stringify(OLD.steps(FULL, 960, 457)) && OLD.steps(FULL, 960, 457).every(s => s.k >= 1.25));
ok("a small tablet on its side: a stop as wide as the whole page (under 1.25) comes in halves", NEW.steps([{ x: 0, y: 100, w: 816, h: 150 }, { x: 0, y: 600, w: 816, h: 150 }], 960, 457).every(s => s.half && s.k > 2));
ok("a stage too small to lay out (sh under 80): the same as before", JSON.stringify(NEW.at(FULL, 810, 60, 1)) === JSON.stringify(OLD.at(FULL, 810, 60, 1)));
ok("no blocks: one whole-page stop, split like any wide stop or left alone, never empty", NEW.steps([], 810, 896).length >= 1 && NEW.steps([], 1080, 708).length === OLD.steps([], 1080, 708).length);
ok("the most a stop is blown up stays 3.2", [PAGE, FULL, HALF].every(bl => SCREENS.concat([["wide", 2000, 1200]]).every(([nm, sw, sh]) => NEW.steps(bl, sw, sh).every(s => s.k <= 3.2 + 1e-9))));

console.log("── the part label ──");
{
  const c = mk(true), v = { _next: [1, 2, 3, 4, 5, 6] }; c.setView(v);
  c.fit(); ok("first layout: no extra redraw", c.bars === 0 && c.fits === 1);
  c.fit(); ok("same number of parts: no redraw", c.bars === 0);
  v._next = [1, 2, 3, 4, 5, 6, 7, 8]; c.fit();
  ok("a layout that ends with another number of parts: the bar is drawn once more", c.bars === 1);
  c.fit(); ok("and not again", c.bars === 1);
  c.setView(null); let threw = false; try { c.fit(); } catch (e) { threw = true; }
  ok("no notebook open: nothing happens", !threw && c.bars === 1);
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
