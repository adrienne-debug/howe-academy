// ✍️ LETTERCHART — the big letters are taught one way everywhere: the directions follow the 26-letter chart, and the drill's big-letter card
// shows the plain handwriting letter the notebooks trace (it was a fancy one).   run: node test_letter_chart.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
global.window = {}; eval(SRC);
const NB = window.HoweNotebooks, M = NB.letterStrokes, ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
ok("all 26 big letters have directions", J(Object.keys(M).sort()) === J(ABC)); function J(x) { return JSON.stringify(x); }
const HOP = "FEDPBRNM".split("");
ok("the eight hop-back letters go down, then hop back to the top", HOP.every(l => /^big line down · hop back to the top · /.test(M[l])), HOP.filter(l => !/hop back/.test(M[l])));
ok("no other letter hops back", ABC.filter(l => !HOP.includes(l)).every(l => !/hop back/.test(M[l])));
ok("G ends with a line across", /up to the middle · little line across$/.test(M.G), M.G);
ok("K and X go to the OTHER top corner", /other top corner/.test(M.K) && /other top corner/.test(M.X));
ok("Y: a short slide to the middle, then a long slide to the bottom", /^little line slides to the middle · go to the other top corner · big line slides to the bottom$/.test(M.Y), M.Y);
const B = SRC.slice(SRC.indexOf("// LETTERCHART_START"), SRC.indexOf("// LETTERCHART_END"));
ok("our own words: no program's own phrase in the directions", !/magic c|frog/i.test(Object.values(M).join(" ")) && B.length > 500);
ok("the little letters' directions are untouched", NB.lowerStrokes.a === "magic c · up to the top · back down" && Object.keys(NB.lowerStrokes).length === 26);
const line = IDX.split("\n").find(l => l.includes("LETTERCHART: the same plain letter"));
ok("the drill's big-letter card uses the handwriting letter, single capitals only", line && line.includes('cat==="Letters"&&/^[A-Z]$/.test(it.prompt)&&'));
const a = IDX.indexOf("function mastLetterVis"), src = IDX.slice(a, IDX.indexOf("function _lpEnsureFont", a));
const vis = new Function("_lpEnsureFont", src + ";return mastLetterVis;")(() => {});
ok("…and it draws that letter alone, in the handwriting font, with no sound question", /NoTears/.test(vis("D", "Letters")) && /220px/.test(vis("D", "Letters")) && />D<\/span>$/.test(vis("D", "Letters")), vis("D", "Letters"));
ok("a word in a Letters deck still draws as before", !/^[A-Z]$/.test("Aa") && IDX.includes('const _lf=cat==="Letters"?"font-family:\'Fraunces\',serif;":""'));
{ const was = require("./test_fixtures/letter_chart_out.js").nb(SRC); ok("only the directions changed in notebooks.js (the older pages can be compared)", !/LETTERCHART/.test(was) && /G: "magic C · little line up · stop"/.test(was)); }
ok("no 🔀 in the block", !B.includes("\u{1F500}"));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
