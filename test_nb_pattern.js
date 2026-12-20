// 🔁 NB_PATTERN — "What comes next?": on Tuesday and Thursday the Pre-K daily page's Shape & Color box is a pattern to finish.
// Andrew's ask 2026-12-18 (patterns next, after the research answer) and his pick 2026-12-20 ("Daily box, some days").
// Made-up cards only. Run: node test_nb_pattern.js
//   1. notebooks.js: one NB_PATTERN block, dated; the fixture takes it out, byte for byte
//   2. who gets it: only a child with Color Mixing cards; anyone else prints exactly as before (every Pre-K page)
//   3. which days: Tuesday and Thursday only; the other days keep Shape & Color
//   4. the patterns: Tuesday A B A B; Thursday A B B / A A B / A B C by week; color, shape or both change by week
//   5. the box: six pieces then two empty boxes; the page never shows the two answers; same week = same patterns
const fs = require("fs"), path = require("path");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const OLDSRC = require("./test_fixtures/nb_pattern_out.js").out(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const NB = load(NBSRC), OLD = load(OLDSRC);
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "Dec 21", tuesday: "Dec 22", wednesday: "Dec 23", thursday: "Dec 24", friday: "Dec 25" };
const ctx = (wk, items, d) => ({ weekNum: wk, weekDates: "Dec 21 – Dec 25", weekData: { dates: d || dates, tasks: [] }, masteryItems: items });
const COLORS = ["Red", "Blue", "Yellow", "Green", "Orange", "Purple", "Pink", "Brown", "Black", "White", "Gray"].map(n => ({ subject: "Colors", prompt: n, status: "active", tier: "monthly" }));
const SHAPES = ["Circle", "Square", "Triangle", "Star", "Heart", "Hexagon", "Cube"].map(n => ({ subject: "Shapes", prompt: n, status: "active", tier: "weekly" }));
const BASE = COLORS.concat(SHAPES), MIX = BASE.concat([{ subject: "Color Mixing", prompt: "Red + Yellow", status: "introduction" }]);
const body = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "");
// the daily pages of a book, in order: split on the Shape & Color / Pattern card of each
const boxes = (h) => [...body(h).matchAll(/<div class="slabel" style="margin:0;">(Pattern|Shape &amp; Color[^<]*)<\/div>/g)].map(m => m[1].replace(/ .*/, ""));

console.log("\n1. notebooks.js");
const A = "  // NB_PATTERN_START", B = "  // NB_PATTERN_END\n";
const blk = NBSRC.slice(NBSRC.indexOf(A), NBSRC.indexOf(B) + B.length);
ok(once(NBSRC, A) && once(NBSRC, B) && /2026-12-18/.test(blk) && /2026-12-20/.test(blk) && !/db\.ref|firebase|localStorage/i.test(blk), "one NB_PATTERN block, dated with his words; no Firebase, nothing saved");
ok(!/NB_PATTERN|patForDay|patRowHtml|PAT_UNITS/.test(OLDSRC) && OLDSRC.length < NBSRC.length, "test_fixtures/nb_pattern_out.js takes every NB_PATTERN change out of notebooks.js");

console.log("\n2. Who gets it");
{ let same = true, kinds = 0;
  ["week20", "week26", "week27"].forEach(wk => [[], BASE, COLORS].forEach(items => { const n = NB.generate("julian", ctx(wk, items)), o = OLD.generate("julian", ctx(wk, items)); kinds++; if (n.student !== o.student || n.parent !== o.parent) same = false; }));
  ok(same && kinds === 9, "a child with no Color Mixing card: every Pre-K page prints exactly as before (9 books compared)");
  const o = OLD.generate("julian", ctx("week26", MIX)), ob = OLD.generate("julian", ctx("week26", BASE));
  ok(o.student === ob.student, "before this change a Color Mixing card changed nothing in the notebook (so the box is the only difference)");
  const n = NB.generate("julian", ctx("week26", MIX));
  ok(n.parent === o.parent && n.student !== o.student, "with a Color Mixing card: the student pages change, the parent pages do not");
  const dl = (a, b) => { const x = a.split("\n"), y = b.split("\n"); let i = 0; while (i < x.length && x[i] === y[i]) i++; return i; };
  const cut = (h) => h.replace(/<div class="card card-blue" style="flex-shrink:0;">\n        <div style="display:flex;align-items:center;justify-content:space-between;">[\s\S]*?<div class="path-wrap">/g, "<BOX>").replace(/<span class="todo-txt">(Finish<br>pattern|Trace<br>shape|Shape &amp;<br>color)<\/span>/g, "<CHIP>");
  ok(cut(n.student) === cut(o.student), "…and only inside that one box and its checklist chip; every other card on every page is untouched", dl(cut(n.student), cut(o.student)));
  ok(/pattern/i.test(body(NB.generate("lucy", ctx("week26", MIX)).student)) === /pattern/i.test(body(OLD.generate("lucy", ctx("week26", MIX)).student)) && NB.generate("lucy", ctx("week26", MIX)).student === OLD.generate("lucy", ctx("week26", MIX)).student, "another kid's notebook (not the Pre-K page) is untouched even with such a card");
}

console.log("\n3. Which days");
{ const n = NB.generate("julian", ctx("week26", MIX));
  ok(J(boxes(n.student)) === J(["Shape", "Pattern", "Shape", "Pattern", "Shape"]), "Monday, Wednesday, Friday keep Shape & Color; Tuesday and Thursday are the pattern", boxes(n.student));
  ok((body(n.student).match(/What comes next\?/g) || []).length === 2 && (body(n.student).match(/Finish<br>pattern/g) || []).length === 2, "two pattern boxes, and those two days' checklist chip says “Finish pattern”");
  const three = { monday: "Dec 21", wednesday: "Dec 23", friday: "Dec 25" };
  ok(J(boxes(NB.generate("julian", ctx("week26", MIX, three)).student)) === J(["Shape", "Shape", "Shape"]), "a week with no Tuesday or Thursday: no pattern box");
  ok(DAYS.every(d => (NB.patForDay(ctx("week26", MIX), d, "week26", { shape: "Circle", colorPair: ["Red", "#dc2626"] }, {}) !== null) === (d === "tuesday" || d === "thursday")) && NB.patForDay(ctx("week26", BASE), "tuesday", "week26", { shape: "Circle", colorPair: ["Red", "#dc2626"] }, {}) === null, "patForDay: only those two days, only with a Color Mixing card");
}

console.log("\n4. The patterns");
{ const pick = { shape: "Circle", colorPair: ["Red", "#dc2626"] }, cur = { shapes: ["Circle", "Square", "Triangle"], colors: [["Red", "#dc2626"], ["Blue", "#2563eb"], ["Gray", "#6b7280"], ["White", "#f3f4f6"], ["Light blue", "#93c5fd"]] };
  const P = (wk, d, pk) => NB.patForDay(ctx(wk, MIX), d, wk, pk || pick, cur);
  const key = (t) => t.shape + "/" + t.name, letters = (p) => { const m = {}; let n = 0; return p.tokens.concat(p.next).map(t => { const k = key(t); if (!(k in m)) m[k] = "ABC"[n++]; return m[k]; }).join(""); };
  ok([20, 21, 22, 23, 24, 25].every(w => letters(P("week" + w, "tuesday")) === "ABABABAB"), "Tuesday is always A B A B (the first kind of pattern)");
  ok(J([24, 25, 26, 27, 28, 29].map(w => letters(P("week" + w, "thursday")))) === J(["ABBABBAB", "AABAABAA", "ABCABCAB", "ABBABBAB", "AABAABAA", "ABCABCAB"]), "Thursday takes turns week by week: A B B, A A B, A B C", [24, 25, 26, 27, 28, 29].map(w => letters(P("week" + w, "thursday"))));
  const modes = [24, 25, 26].map(w => P("week" + w, "tuesday")), by = {}; modes.forEach(p => { by[p.mode] = p; });
  ok(by[0] && by[1] && by[2], "over three weeks the pattern changes by color only, by shape only, and by both");
  ok(by[0].tokens.every(t => t.shape === "Circle") && new Set(by[0].tokens.map(t => t.name)).size === 2, "color only: the same shape, two colors");
  ok(by[1].tokens.every(t => t.name === "Red") && new Set(by[1].tokens.map(t => t.shape)).size === 2, "shape only: the same color, two shapes");
  ok(new Set(by[2].tokens.map(t => t.shape)).size === 2 && new Set(by[2].tokens.map(t => t.name)).size === 2, "both: two shapes in two colors");
  let all = []; for (let w = 1; w <= 40; w++) ["tuesday", "thursday"].forEach(d => { const p = P("week" + w, d); all = all.concat(p.tokens, p.next); });
  ok(all.every(t => t.shape === "Circle" || /^(Square|Triangle|Star|Heart|Diamond|Rectangle|Oval|Hexagon)$/.test(t.shape)) && all.every(t => /^#[0-9a-f]{6}$/i.test(t.hex)), "40 weeks: every piece is a simple shape with a real color");
  ok(all.every(t => /^(Red|Blue|Yellow|Green|Orange|Purple|Pink)$/.test(t.name)), "…and a bright crayon color (never white, gray, or a light / dark shade)", [...new Set(all.map(t => t.name))]);
  ok(P("week26", "tuesday").tokens[0].shape === "Circle" && P("week26", "tuesday").tokens[0].name === "Red", "the first piece is the day's own shape in the day's own color");
  const odd = P("week25", "tuesday", { shape: "Cube", colorPair: ["White", "#f3f4f6"] });
  ok(odd.tokens[0].shape === "Circle" && odd.tokens[0].name !== "White" && new Set(odd.tokens.map(key)).size === 2, "a day whose shape is a solid or whose color is white still gets a clear pattern (a circle, a bright color)", odd.tokens[0]);
  const br = P("week26", "tuesday", { shape: "Star", colorPair: ["Brown", "#92400e"] });
  ok(br.tokens[0].name === "Brown" && br.tokens[0].shape === "Star" && br.tokens.slice(1).every(t => t.name === "Brown" || /^(Red|Blue|Yellow|Green|Orange|Purple|Pink)$/.test(t.name)), "the day's own color is kept even when it is brown, gray or black (real crayons); only the other colors are picked bright");
  ok(J(P("week26", "thursday")) === J(P("week26", "thursday")) && J(P("week26", "thursday")) !== J(P("week27", "thursday")), "the same week always makes the same pattern; the next week a different one");
}

console.log("\n5. The box");
{ const n = body(NB.generate("julian", ctx("week26", MIX)).student);
  const card = n.slice(n.indexOf('<div class="slabel" style="margin:0;">Pattern</div>'), n.indexOf('<div class="path-wrap">', n.indexOf('<div class="slabel" style="margin:0;">Pattern</div>')));
  const cells = (card.match(/<div class="shape-cell"/g) || []).length, blanks = (card.match(/stroke-dasharray="7 6"/g) || []).length, filled = (card.match(/fill="#[0-9a-f]{6}"/gi) || []).length;
  ok(cells === 8 && blanks === 2 && filled === 6, "six colored pieces, then two empty dashed boxes", [cells, blanks, filled]);
  ok(card.lastIndexOf('fill="#') < card.indexOf('stroke-dasharray="7 6"') && /<rect x="6" y="6" width="68" height="68" rx="10" fill="none"/.test(card), "the two empty boxes come last and are plain squares: no shape, no color (the child's to draw)");
  ok(/What comes next\?/.test(card) && /Say the pattern out loud · then draw and color the next two/.test(card) && !/Trace<|Color it /.test(card), "its words: “What comes next?” and one plain line; no trace / color-it cells that day");
  ok(/recap-chip">⭐ /.test(n) && /recap-chip">🎨 /.test(n), "the closing “Look what I learned today” chips still name the day's shape and color");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
