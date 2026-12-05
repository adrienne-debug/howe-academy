// test_window_names.js — WINNAMES (2026-12-01). No two files may claim the same name on the page.
//
// The live bug this guards (her report 2026-12-01, the night the 🌱 Garden page was merged: "nothing happens when i click card on
// the crops"): garden.js and gifts.js BOTH put `gdOpen` and `gdBack` on window. Every lazy file registers its button functions
// with Object.assign(window,{…}); whichever file loaded last owned the two names, so Garden's "Card ›" called the gift tracker's
// function (nothing showed), and the other load order would have broken Dad's shared-gifts page. Each file passed its own test,
// because each file is tested alone. Garden's style name `gd-grid` was also the game-decks grid's class in index.html.
// The fix renamed every Garden handler to gdn… and every Garden style name to gdn-…; this test keeps the whole app honest:
//   1. no name is put on window (Object.assign(window,{…})) by two root .js files;
//   2. no such name is also a top-level function in index.html (a lazy file would silently replace it);
//   3. no `window.X =` is set by two root .js files, except the few listed below that share one object on purpose;
//   4. no css class is defined (styled) by two root .js files, except the old overlaps listed below (found 2026-12-01, not fixed here);
//   5. Garden keeps to its own prefix, and nobody else uses it;
//   6. the checker itself catches a planted clash (so a quiet pass means something).
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra ? "  " + extra : "")); } };

const DIR = __dirname;
const isApp = f => /\.js$/.test(f) && !/^test_/.test(f) && !/^vendor/.test(f) && !/^perf_budget/.test(f) && f !== "sw.js";
const FILES = fs.readdirSync(DIR).filter(isApp).sort();
const read = f => fs.readFileSync(path.join(DIR, f), "utf8");
const INDEX = read("index.html");

// names in Object.assign(window,{ a, b, c: fn, … }) — the block may run over several lines
function assignNames(src) {
  const out = new Set(), K = "Object.assign(window,{";
  let i = 0;
  while ((i = src.indexOf(K, i)) >= 0) {
    let j = i + K.length, depth = 1, nest = 0, cur = "";
    const parts = [];
    for (; j < src.length; j++) {
      const ch = src[j];
      if (ch === "{") { depth++; nest++; }
      else if (ch === "(" || ch === "[") nest++;
      else if (ch === "}") { depth--; if (depth === 0) break; nest--; }
      else if (ch === ")" || ch === "]") nest--;
      if (ch === "," && nest === 0) { parts.push(cur); cur = ""; } else cur += ch;
    }
    parts.push(cur);
    parts.forEach(p => { const m = /^\s*([A-Za-z_$][\w$]*)\s*(:|$)/.exec(p.replace(/\/\/[^\n]*/g, "").trim()); if (m) out.add(m[1]); });
    i = j;
  }
  return out;
}
// window.NAME = …  (an assignment, not a comparison)
function windowSets(src) { const out = new Set(), re = /\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g; let m; while ((m = re.exec(src))) out.add(m[1]); return out; }
// css classes a file STYLES: .prefix-name{ … } selectors inside its css text
function cssDefs(src) { const out = new Set(), re = /(?:^|[\s,}>+~`"'])\.([a-z][a-z0-9]*-[a-z0-9-]+)(?=[\s,{:.>+~\[])/g; let m; while ((m = re.exec(src))) out.add(m[1]); return out; }
function indexFunctions(src) { const out = new Set(), re = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm; let m; while ((m = re.exec(src))) out.add(m[1]); return out; }

function clashes(sources, indexSrc) {
  const by = {}, wby = {}, cby = {};
  Object.keys(sources).forEach(f => {
    assignNames(sources[f]).forEach(n => (by[n] = by[n] || []).push(f));
    windowSets(sources[f]).forEach(n => (wby[n] = wby[n] || []).push(f));
    cssDefs(sources[f]).forEach(n => (cby[n] = cby[n] || []).push(f));
  });
  const idx = indexFunctions(indexSrc || "");
  const two = o => Object.keys(o).filter(n => o[n].length > 1).sort().map(n => n + " ← " + o[n].join(" + "));
  return { names: Object.keys(by).length, same: two(by), overIndex: Object.keys(by).filter(n => idx.has(n)).sort().map(n => n + " ← " + by[n].join(" + ")), sets: two(wby), css: two(cby), by };
}

const SRC = {}; FILES.forEach(f => { SRC[f] = read(f); });
const R = clashes(SRC, INDEX);

// On purpose: one shared object built by several files, or a browser property. Each needs its reason here.
const SETS_OK = {
  HA_GARDEN_PACKS: "the crop packs share one registry: each does window.HA_GARDEN_PACKS = window.HA_GARDEN_PACKS || {}",
  HoweUSPics: "us_pics_1.js and us_pics_2.js are two halves of one picture set",
  _plMomOk: "library.js and play.js set the same Mom check (as on main 2026-12-01)",
  _plLoading: "acttime.js and fullhouse.js each fetch play.js the way index.html's Play tab does, and set its own \"play.js is coming\" flag so the tab never fetches it twice (FULLHOUSE 2026-12-04)",
  onload: "the browser's own window.onload, not an app name",
};
// Old overlaps found by this test's first run on main (2026-12-01). Not this fix's to change; no NEW one may join them.
const CSS_OLD = { "envs-top": 1, "envs-btn": 1, "envs-card": 1, "gf-card": 1 };   // envs-*: classes.js + env.js · gf-card: games.js + gifts.js

console.log("\n── every root .js file (" + FILES.length + ") ──");
ok("the checker reads the files: more than 300 names are put on window, and garden.js's are among them", R.names > 300 && R.by.gdnOpen && R.by.gdnOpen.join() === "garden.js" && R.by.gdnBack && R.by.gdnSec, String(R.names));
ok("1. no name is put on window by two files", R.same.length === 0, R.same.join(" | "));
ok("2. no name a lazy file puts on window is also a top-level function in index.html", R.overIndex.length === 0, R.overIndex.join(" | "));
const setsBad = R.sets.filter(s => !SETS_OK[s.split(" ← ")[0]]);
ok("3. no window.X = is set by two files (but for the shared ones listed with their reasons)", setsBad.length === 0, setsBad.join(" | "));
const cssBad = R.css.filter(s => !CSS_OLD[s.split(" ← ")[0]]);
ok("4. no css class is styled by two files (but for the old overlaps listed)", cssBad.length === 0, cssBad.join(" | "));
ok("…and every listed exception still exists (a stale exception is removed, not kept)", Object.keys(SETS_OK).every(n => R.sets.some(s => s.split(" ← ")[0] === n)) && Object.keys(CSS_OLD).every(n => R.css.some(s => s.split(" ← ")[0] === n)),
  JSON.stringify([Object.keys(SETS_OK).filter(n => !R.sets.some(s => s.split(" ← ")[0] === n)), Object.keys(CSS_OLD).filter(n => !R.css.some(s => s.split(" ← ")[0] === n))]));

console.log("\n── 🌱 Garden keeps to its own names ──");
const G = SRC["garden.js"] || "";
const gNames = [...assignNames(G)], gCss = [...cssDefs(G)];
ok("5a. every handler garden.js puts on window starts with gdn", gNames.length >= 20 && gNames.every(n => /^gdn[A-Z]/.test(n)), gNames.filter(n => !/^gdn[A-Z]/.test(n)).join(" "));
ok("5b. every css class garden.js styles starts with gdn-", gCss.length >= 30 && gCss.every(n => /^gdn-/.test(n)), gCss.filter(n => !/^gdn-/.test(n)).join(" "));
ok("5c. garden.js draws no class=\"gd-…\" and calls no old gd… handler (the names the gift tracker and the game-decks grid use)", !/(?<![A-Za-z0-9_])gd-[a-z]/.test(G) && !/\bgd(Open|Back|Sec|Pick|Every|Has)\b/.test(G));
// GARDENSPACES 2026-12-02: gardenspaces.js is part of the Garden page itself — garden.js loads it and draws its HTML, so that HTML
// uses garden.js's classes and calls garden.js's gdn… handlers. It may only USE them: it puts no name on window but its own
// HA_GARDEN_SPACES, styles no class, and so owns nothing a clash could come from.
const GARDEN_PARTS = { "gardenspaces.js": "the Spaces list's HTML builders, drawn by garden.js",
  "gardenworkpage.js": "Work and weeds' HTML builders (GARDENWORKPAGE 2026-12-03), drawn by garden.js",
  "gardenharvest.js": "the Harvest log's HTML builders (GARDENHARVEST 2026-12-03), drawn by garden.js" };
const others = FILES.filter(f => f !== "garden.js" && !GARDEN_PARTS[f]).filter(f => /\bgdn[A-Z]|(?<![A-Za-z0-9_])gdn-/.test(SRC[f]));
ok("5d. nobody else uses Garden's prefix: no other root .js file and not index.html", others.length === 0 && !/\bgdn[A-Z]|(?<![A-Za-z0-9_])gdn-/.test(INDEX), others.join(" "));
const partsOwn = Object.keys(GARDEN_PARTS).filter(f => SRC[f] !== undefined && (assignNames(SRC[f]).size || cssDefs(SRC[f]).size || [...windowSets(SRC[f])].some(n => !/^HA_GARDEN_/.test(n))));
ok("5d'. a Garden part file only uses Garden's names: it puts nothing on window but its HA_GARDEN_ object and styles no class", Object.keys(GARDEN_PARTS).every(f => SRC[f] !== undefined) && partsOwn.length === 0, partsOwn.join(" "));
ok("5e. the gift tracker still owns gdOpen and gdBack, alone", R.by.gdOpen && R.by.gdOpen.join() === "gifts.js" && R.by.gdBack && R.by.gdBack.join() === "gifts.js", JSON.stringify([R.by.gdOpen, R.by.gdBack]));
ok("5f. index.html's game-decks grid keeps its gd-grid class, and garden.js no longer styles it", /class="gd-grid"/.test(INDEX) && !/\.gd-grid/.test(G));

console.log("\n── the checker catches a planted clash (the 2026-12-01 bug, put back in memory only) ──");
const old = Object.assign({}, SRC, { "garden.js": G.replace(/\bgdnOpen\b/g, "gdOpen").replace(/\bgdnBack\b/g, "gdBack").replace(/gdn-grid/g, "gd-grid") });
const P1 = clashes(old, INDEX);
ok("6a. garden.js claiming gdOpen and gdBack again is caught, naming both files", P1.same.length === 2 && P1.same.every(s => /garden\.js/.test(s) && /gifts\.js/.test(s)) && /^gdBack/.test(P1.same[0]) && /^gdOpen/.test(P1.same[1]), P1.same.join(" | "));
const P2 = clashes(Object.assign({}, SRC, { "zz_planted.js": "Object.assign(window,{\n  zzOne, renderAll,\n  zzTwo:function(){ return {a:1,b:[2,3]}; }, zzThree });\nwindow.renderGarden = 1;\nconst CSS=`.gdn-wrap{color:red}`;" }), INDEX);
ok("6b. a new file that re-uses an index.html function name is caught (renderAll)", P2.overIndex.some(s => /^renderAll ← zz_planted\.js/.test(s)), P2.overIndex.join(" | "));
ok("6c. …its window.renderGarden = is caught as set by two files", P2.sets.some(s => /^renderGarden ← /.test(s) && /zz_planted\.js/.test(s) && /garden\.js/.test(s)), P2.sets.join(" | "));
ok("6d. …and its copy of a Garden css class is caught", P2.css.some(s => /^gdn-wrap ← /.test(s)), P2.css.join(" | "));
ok("6e. a several-line Object.assign with an inline function is read whole (zzOne, zzTwo, zzThree) and nothing inside the function is taken for a name", ["zzOne", "zzTwo", "zzThree"].every(n => P2.by[n]) && !P2.by.a && !P2.by.b);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
