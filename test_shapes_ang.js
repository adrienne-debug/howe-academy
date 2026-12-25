// 📐 SHAPESANG — the Shapes Path's stage 6, Measuring angles: quarter / half / full turn, straight angle, protractor, and reading
// an angle off a protractor (30, 45, 60, 90, 120, 135, 150 degrees). Andrew 2026-12-24, on the 3rd–4th grade build list ("send out
// tons of sessions and get all the things built and done"; the list moved measuring angles onto the Shapes Path). Made-up kids only.
// Run: node test_shapes_ang.js
//   1. index.html: SP_STAGES has 6 stages, stage 6 last with its 12 names; stages 1–5 as before; one SHAPESANG block between
//      SHAPESUP and SHAPE_SIDES; one hook line in mastShapeVis; starterVer 3; no 🔀; nothing written
//   2. drawings: every new name draws a real, well-formed picture in the drill and in the notebook; a protractor's ray points at
//      the size its name says; the drawing text is the same in both files; every older shape draws byte for byte as before
//   3. the fixture takes SHAPESANG out of index.html and notebooks.js and is in the control chain
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = require("./test_fixtures/geo_vol_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const HTML = require("./test_fixtures/geo_vol_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const FX = require("./test_fixtures/shapes_ang_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const NEWN = ["Quarter turn", "Half turn", "Full turn", "Straight angle", "Protractor", "30 degrees", "45 degrees", "60 degrees", "90 degrees", "120 degrees", "135 degrees", "150 degrees"];

console.log("\n1. index.html");
const spOf = (H) => new Function(H.slice(H.indexOf("const SP_STAGES=["), H.indexOf("function _spDecks(){")) + "; return SP_STAGES;")();
const SP = spOf(HTML), OLDHTML = FX.out(HTML), SPOLD = spOf(OLDHTML);
const flat = (st) => st.fams.reduce((a, f) => a.concat(f[1]), []);
ok(SP.length === 6 && SP[5].n === 6 && SP[5].label === "Measuring angles", "SP_STAGES: 6 stages, Measuring angles last");
ok(J(flat(SP[5])) === J(NEWN), "stage 6 holds the 12 new names, in order");
ok(J(SP.slice(0, 5)) === J(SPOLD) && SPOLD.length === 5, "stages 1–5 are what they were");
const all = SP.reduce((a, s) => a.concat(flat(s)), []);
ok(new Set(all.map((x) => x.toLowerCase())).size === all.length, "no name twice on the path");
const A = "// SHAPESANG_START", B = "// SHAPESANG_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// SHAPESUP_END") && HTML.indexOf(B) < HTML.indexOf("// SHAPE_SIDES_START"), "one SHAPESANG block, between SHAPESUP and SHAPE_SIDES (so every slice of the drill picture carries it)");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § SHAPESANG/.test(blk), "its header: the dated ask, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage, no kid or family name; no 🔀 in index.html");
ok(once(HTML, '  if(typeof spAngVis==="function"){ const g=spAngVis(name,px); if(g) return g; }   // SHAPESANG'), "one hook line in mastShapeVis, after every older picture");
ok(/shapes_path:\(\)=>\(\{ id:"shapes_path", starter:"shapes_path", starterVer:3,/.test(HTML), "the starter unit is starterVer 3, so a family's copy is offered ＋ Add the new stages (Mom's tap)");

console.log("\n2. Drawings");
const visOf = (H) => new Function(H.slice(H.indexOf("function mastShapeVis("), H.indexOf("// SHAPE_SIDES_START")) + "\n" + H.slice(H.indexOf("function mastShapePoly("), H.indexOf("let mastSides=")) + "\nreturn mastShapeVis;")();
const vis = visOf(HTML), visOld = visOf(OLDHTML);
const TAGS = /<(polygon|polyline|circle|path|line|rect|ellipse)\b/g;
const wellFormed = (s) => /^<svg[^>]*>[\s\S]*<\/svg>$/.test(s) && (s.match(/<(polygon|polyline|circle|path|line|rect|ellipse)\b[^>]*\/>/g) || []).length === (s.match(TAGS) || []).length && !/NaN|undefined|Infinity/.test(s);
ok(NEWN.every((n) => [26, 54, 210].every((px) => vis(n, px) !== n.charAt(0) && wellFormed(vis(n, px)))), "drill: every new name draws a real, well-formed picture at every size", NEWN.filter((n) => vis(n, 60) === n.charAt(0) || !wellFormed(vis(n, 60))));
ok(new Set(NEWN.map((n) => vis(n, 210))).size === NEWN.length, "drill: no two new names share a picture");
ok(NEWN.every((n) => visOld(n, 60) === n.charAt(0)), "before SHAPESANG these names had no picture (the fixture really takes it out)");
const OLDN = SPOLD.reduce((a, s) => a.concat(flat(s)), []);
ok(OLDN.every((n) => [26, 54, 210].every((px) => vis(n, px) === visOld(n, px))), "drill: every older shape's picture is the same as before, at every size");
// the ray of "N degrees" ends where the protractor says N
const angFns = new Function(blk.slice(blk.indexOf("// ANGDRAW_START"), blk.indexOf("// ANGDRAW_END")) + "\nreturn { angDraw: angDraw, angDeg: angDeg, angPt: angPt, angProtractor: angProtractor };")();
const S = { ink: "#111", hot: "#e00", fill: "#fff", sw: 2, th: 1, fine: true };
ok([30, 45, 60, 90, 120, 135, 150].every((d) => { const e = angFns.angPt(40, 66, 39, d); return angFns.angDraw(d + " degrees", S).indexOf('x1="40" y1="66" x2="' + e[0] + '" y2="' + e[1] + '"') > 0; }), "an angle's second arm leaves the middle of the protractor toward its own number");
ok(angFns.angDeg("45 degrees") === 45 && angFns.angDeg("45 Degrees ") === 45 && angFns.angDeg("200 degrees") === null && angFns.angDeg("Circle") === null && angFns.angDraw("Circle", S) === null && angFns.angDraw("Triangle", S) === null, "angDeg / angDraw answer only for stage 6 names");
ok(!/x2=/.test(angFns.angProtractor(70, S, true).split("<line").filter((l) => l.indexOf('stroke="#e00"') > 0).slice(1).join("")) && angFns.angProtractor(70, S, true).split('stroke="#e00"').length === 2, "a blank protractor has only the arm along 0 (the child draws the other)");
ok((angFns.angProtractor(null, S).match(/<text /g) || []).length === 7 && [0, 30, 60, 90, 120, 150, 180].every((d) => angFns.angProtractor(null, S).indexOf(">" + d + "</text>") > 0), "the protractor is numbered 0 to 180 by thirties");
global.window = {};
eval(SRC);
const NB = window.HoweNotebooks;
ok(NEWN.every((n) => !/NO DRAWING/.test(NB.juSvgShape(n)) && wellFormed(NB.juSvgShape(n)) && !/NO DRAWING/.test(NB.juSvgShape(n.toLowerCase()))), "notebook: every new name has a drawing (any letter case)", NEWN.filter((n) => /NO DRAWING/.test(NB.juSvgShape(n))));
const NA = "  // SHAPESANG_START", NB_ = "  // SHAPESANG_END\n";
const nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NB_) + NB_.length);
ok(once(SRC, NA) && once(SRC, NB_) && /2026-12-24/.test(nblk) && !FB.test(nblk) && !NAMES.test(nblk), "notebooks.js: one SHAPESANG block, dated, no Firebase, no names");
const draw = (s) => s.slice(s.indexOf("// ANGDRAW_START"), s.indexOf("// ANGDRAW_END")).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
ok(draw(blk).length > 2000 && draw(blk) === draw(nblk), "the same drawing text in the drill (index.html) and the notebook (notebooks.js)");
const OLDNB = (() => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(FX.nb(SRC), c); return c.window.HoweNotebooks; })();
const opts = [undefined, { size: 40 }, { fill: "#fde68a", dashed: false }, { stroke: "#111", size: 120 }];
ok(OLDN.concat(["round", "ball", "rhombus", "7gon", "Blob"]).every((n) => opts.every((o) => NB.juSvgShape(n, o) === OLDNB.juSvgShape(n, o))), "notebook: every older shape (and an unknown one) draws byte for byte as before");
ok(NEWN.every((n) => /NO DRAWING/.test(OLDNB.juSvgShape(n))), "notebook: before, these names were the NO DRAWING box");

console.log("\n3. The fixture");
ok(!/SHAPESANG|spAngVis|Measuring angles/.test(OLDHTML) && /starterVer:2,   \/\/ SHAPESUP/.test(OLDHTML) && OLDHTML.length < HTML.length && FX.out(OLDHTML) === OLDHTML, "shapes_ang_out.js takes every SHAPESANG change out of index.html (no trace left), and leaves a tree without it alone");
ok(!/SHAPESANG|OLDERUNITS/.test(FX.nb(SRC)) && FX.nb(FX.nb(SRC)) === FX.nb(SRC), "its nb() takes SHAPESANG and OLDERUNITS out of notebooks.js");
ok(typeof FX.controlChain === "string" && FX.controlChain >= "2026-12-24", "it is in the control chain (test_drill_pause takes it out by itself)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
