// ✋ UNITDO — a hands-on box in each unit block (his ask 2026-12-18: use a unit in the notebook in a way "that is different than, say,
// drills"; the plan he was shown: draw and label, sort into groups, compare two, tell it back, teach someone at home; "the builder
// picks … but mom can go in and adjust").
// Runs the REAL notebooks.js against a baseline = this tree with UNITDO taken out (test_fixtures/unit_do_out.js). Checks:
//  · wiring: one block right after UNITPACK, three guarded one-line hooks; with the block out the notebook is the baseline;
//  · a notebook where no units share a page is the baseline byte for byte (the box lives on shared pages only);
//  · one box a block, above the Challenge; the five kinds; the builder's turn by week and by unit; what fits the cards;
//  · only cards in learning / learned are ever named — never a coming-up card, never a story, a group or an answer;
//  · Mom's pick (ins.doBox): a kind, "off", a kind that does not fit → the builder's pick;
//  · Pre-K / Kindergarten wording, no sorting; the height formula; escaping;
//  · index.html: Mom only, one targeted write, inert in ?dryrun=1, nothing stored = builder picks.
// Heights were measured in headless Chrome (60 random notebooks, 204 boxes: no box over its height, no block over the formula).
//   run: node test_unit_do.js
const fs = require("fs"), path = require("path");
const OUT = require("./test_fixtures/unit_do_out.js");
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = nbSrc.indexOf("  // UNITDO_START"), n1 = nbSrc.indexOf("  // UNITDO_END\n");
ok("notebooks.js: one UNITDO block, after UNITPACK (right after UNITGAME, the block's other extra)", n0 > 0 && n1 > n0 && cnt(nbSrc, "// UNITDO_START") === 1 && cnt(nbSrc, "// UNITDO_END") === 1 && nbSrc.lastIndexOf("  // UNITGAME_END\n", n0) + "  // UNITGAME_END\n".length === n0);
const blk = nbSrc.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
const hooks = nbSrc.split("\n").filter(l => /   \/\/ UNITDO$/.test(l));
ok("three hook lines, each guarded by typeof (the block can be taken out)", hooks.length === 3 && hooks.every(l => /typeof ud(BoxH|BoxHTML|Set) === "function"/.test(l)), hooks);
ok("the box sits right before the Challenge, in the height and in the markup", /udBoxH\(ins, opts\)\);   \/\/ UNITDO\n\s+parts\.push\(\(typeof ugH === "function" && ugH\(ins, opts\)\) \|\| 62\);/.test(nbSrc) && /udBoxHTML\(ins, _t, opts\);   \/\/ UNITDO\n\s+var ch = '<div style="height:62px/.test(nbSrc));
ok("no kid or family name in the code, no database call, no 🔀", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")) && !/\bdb\b|\.ref\(|\.set\(\s*["']|\.update\(|\.remove\(|firebase/i.test(code) && blk.indexOf("\u{1F500}") < 0);
ok("the code never reads the coming-up cards, a story or a group", !/\.next\b|\.bio\b|\.group\b|\.sub\b|\.extras\b/.test(code));

const TYPES = { libk: "lib78" };
const loadW = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w; };
const PEEK = "  window.__ud = { H: upBlockH, set: udSet, plan: udPlan, boxH: udBoxH, html: udBoxHTML, UD_H: UD_H };\n";
const W = loadW(nbSrc.slice(0, n1) + PEEK + nbSrc.slice(n1)), UD = W.__ud;
const NB = loadW(nbSrc).HoweNotebooks, NB0 = loadW(OUT.nb(nbSrc)).HoweNotebooks;
ok("library loads with the block and without it", !!NB && !!NB0 && !!UD);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const KIDS = ["lincoln", "ellis", "lucy", "julian", "caleb", "kidz", "libk"];
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week16",
  weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", nbGrade: "7th Grade", masteryItems: [], reviewCap: 2 }, extra || {});
const card = (name, id) => ({ name, group: "GROUPWORD" + id, sub: "SUBWORD" + id, bio: "STORYWORD" + id + " lives near the pond.", portrait: { emoji: "🐸" } });
const unit = (id, title, nLearn, nDone, o) => Object.assign({ unitId: id, title, emoji: "🐸", days: {},
  learning: Array.from({ length: nLearn }, (_, i) => card("NOW" + id + i, id + i)), learned: Array.from({ length: nDone }, (_, i) => card("DONE" + id + i, id + "d" + i)),
  next: [{ name: "NEXT" + id + "a" }, { name: "NEXT" + id + "b" }], extras: [], activities: [] }, o || {});
const gen = (N, kid, units, extra) => N.generate(kid, mk(kid, units, extra));
const boxes = h => (h.match(/<div data-ud="[a-z]+"[\s\S]*?(?=<div style="height:62px;box-sizing:border-box;border:1\.5px dashed)/g) || []);
const kindsOf = h => (h.match(/data-ud="([a-z]+)"/g) || []).map(s => s.slice(9, -1));
const THREE = [unit("fr", "Frogs", 2, 4), unit("sn", "Snakes", 3, 3), unit("rk", "Rocks", 1, 2)];

console.log("── no shared page = the notebook without the box, byte for byte ──");
KIDS.forEach(kid => {
  const one = gen(NB, kid, [THREE[1]]), one0 = gen(NB0, kid, [THREE[1]]);
  ok(kid + ": one unit → identical, no box", one.student === one0.student && one.parent === one0.parent && one.student.indexOf("data-ud=") < 0);
  const none = gen(NB, kid, []), none0 = gen(NB0, kid, []);
  ok(kid + ": no unit → identical", none.student === none0.student && none.parent === none0.parent);
});

console.log("── one box a block, above the Challenge ──");
KIDS.forEach(kid => {
  const g = gen(NB, kid, THREE), g0 = gen(NB0, kid, THREE), h = g.student;
  ok(kid + ": three blocks on one page, one box each, each right before its Challenge", cnt(h, 'data-up="1"') === 3 && cnt(h, "data-ud=") === 3 && boxes(h).length === 3 && cnt(h, "🎯 Challenge") === 3, kindsOf(h));
  ok(kid + ": taking the boxes out of the page gives the page without the block; the parent page is untouched", h.replace(/<div data-ud="[a-z]+"[\s\S]*?(?=<div style="height:62px;box-sizing:border-box;border:1\.5px dashed)/g, "") === g0.student && g.parent === g0.parent);
  const bx = boxes(h).join("");
  ok(kid + ": a box names only cards being learned or learned — never a coming-up card, a story, a group", /NOW|DONE/.test(bx) && !/NEXT|STORYWORD|GROUPWORD|SUBWORD/.test(bx));
});

console.log("── the builder's pick ──");
{ const kindAt = (wk, units, extra) => kindsOf(gen(NB, "kidz", units, Object.assign({ weekNum: "week" + wk }, extra || {})).student);
  const seen = {}; for (let wk = 1; wk <= 5; wk++) seen[kindAt(wk, THREE)[0]] = 1;
  ok("over five weeks the first unit gets all five kinds in turn", Object.keys(seen).sort().join() === "compare,draw,sort,teach,tell", seen);
  ok("the same week and cards → the same page (nothing random)", gen(NB, "kidz", THREE).student === gen(NB, "kidz", THREE).student);
  const FIVE = Array.from({ length: 5 }, (_, i) => unit("u" + i, "Unit" + i, 1, 4));
  let same = 0; for (let wk = 1; wk <= 10; wk++) { const k = kindAt(wk, FIVE); if (k.length < 5) same = 99; for (let i = 1; i < k.length; i++) if (k[i] === k[i - 1]) same++; }
  ok("units next to each other on a page never get the same kind (ten weeks, five like units)", same === 0, same);
  const plan = (u, wk, i, grade) => { const list = []; for (let k = 0; k <= i; k++) list.push(k === i ? u : {}); UD.set({ nbGrade: grade || "4th Grade" }, "week" + wk, list); return UD.plan(u); };
  const one = unit("a", "A", 1, 0), two = unit("a", "A", 1, 1), three = unit("a", "A", 3, 0);
  const all = (u, grade) => { const s = {}; for (let wk = 0; wk < 20; wk++) { const p = plan(u, wk, 0, grade); s[p ? p.kind : "none"] = 1; } return Object.keys(s).sort().join(); };
  ok("one card: draw, tell, teach only (nothing to sort or compare)", all(one) === "draw,teach,tell", all(one));
  ok("two or three cards: compare joins; four or more: sort joins", all(two) === "compare,draw,teach,tell" && all(three) === "compare,draw,teach,tell" && all(unit("a", "A", 2, 2)) === "compare,draw,sort,teach,tell");
  ok("a unit with no card in learning or learned gets no box (and coming-up cards never count)", plan(unit("a", "A", 0, 0), 3, 0) === null && UD.boxH(unit("a", "A", 0, 0)) === 0);
  ok("a card with no name is never picked", all(unit("a", "A", 0, 0, { learning: [{ name: "" }, { name: "  " }, null] })) === "none");
  const mixed = unit("a", "A", 2, 3, { doBox: "compare" }); let good = 0;
  for (let wk = 0; wk < 12; wk++) { const p = plan(mixed, wk, 0); if (/^NOW/.test(p.a.name) && /^DONE/.test(p.b.name)) good++; }
  ok("compare pairs a card of this week with one already learned (new tied to old)", good === 12, good);
  const three2 = Object.assign({}, three, { doBox: "compare" }); let diff = 0; for (let wk = 0; wk < 12; wk++) { const p = plan(three2, wk, 0); if (p.a.name !== p.b.name) diff++; }
  ok("compare never pairs a card with itself", diff === 12);
  const tb = unit("a", "A", 2, 3, { doBox: "tell" }); let old = 0; for (let wk = 0; wk < 12; wk++) if (/^DONE/.test(plan(tb, wk, 0).a.name)) old++;
  ok("tell it back asks for an already-learned card when there is one (its story is not on the page)", old === 12 && /^NOW/.test(plan(unit("a", "A", 2, 0, { doBox: "tell" }), 1, 0).a.name));
  const names = {}; for (let wk = 0; wk < 12; wk++) names[plan(unit("a", "A", 2, 4, { doBox: "draw" }), wk, 0).a.name] = 1;
  ok("the card changes from week to week (every card gets a turn)", Object.keys(names).length === 6, names);
  const many = unit("a", "A", 5, 12, { doBox: "sort" }), ps = plan(many, 2, 0);
  ok("sort lists at most 8 names, all from the unit's cards, none twice", ps.kind === "sort" && ps.names.length === 8 && new Set(ps.names).size === 8 && ps.names.every(n => /^(NOW|DONE)a/.test(n)));
  const longN = unit("a", "A", 0, 0, { learning: Array.from({ length: 5 }, (_, i) => ({ name: "A very long card name that goes on and on and on number " + i })), doBox: "sort" });
  ok("names too long for the two lines → no sort for that unit (another kind instead, never a cut name)", plan(longN, 2, 0).kind !== "sort");
  // the units that are still to come never feed the box, whatever the kind
  const tease = unit("a", "A", 1, 0, { next: Array.from({ length: 6 }, (_, i) => ({ name: "NEXTa" + i })) }); let leak = 0;
  ["draw", "sort", "compare", "tell", "teach"].forEach(k => { for (let wk = 0; wk < 6; wk++) { tease.doBox = k; UD.set({}, "week" + wk, [tease]); if (/NEXT/.test(UD.html(tease))) leak++; } });
  ok("a coming-up card is never named in any kind of box", leak === 0, leak);
}

console.log("── Mom's pick ──");
{ const pick = v => kindsOf(gen(NB, "kidz", [Object.assign({}, THREE[0], { doBox: v }), THREE[1], THREE[2]]).student);
  const base = pick(undefined);
  ["draw", "sort", "compare", "tell", "teach"].forEach(k => ok("pinned " + k + " → that unit prints " + k + "; the others keep the builder's pick", pick(k)[0] === k && pick(k).slice(1).join() === base.slice(1).join()));
  ok("off → no box in that block, the other two keep theirs", pick("off").join() === base.slice(1).join());
  ok("junk or an empty pick → the builder's pick", pick("zzz").join() === base.join() && pick("").join() === base.join() && pick(null).join() === base.join());
  const small = v => kindsOf(gen(NB, "kidz", [unit("a", "A", 1, 0, { doBox: v }), THREE[1], THREE[2]]).student);
  ok("a pinned kind that does not fit the cards (sort or compare with one card) → the builder's pick, still one box", small("sort").length === 3 && small("sort")[0] !== "sort" && small("compare")[0] !== "compare" && small("sort").join() === small(undefined).join());
}

console.log("── Pre-K and Kindergarten ──");
{ ["Pre-K", "PreK", "Kindergarten", "K"].forEach(gr => {
    let sorts = 0, write = 0, n = 0;
    for (let wk = 1; wk <= 10; wk++) { const h = gen(NB, "julian", THREE, { weekNum: "week" + wk, nbGrade: gr }).student; kindsOf(h).forEach(k => { n++; if (k === "sort") sorts++; }); if (/Write one thing you remember|Label the parts/.test(boxes(h).join(""))) write++; }
    ok(gr + ": boxes print, never a sort, never an ask to write or label", n === 30 && sorts === 0 && write === 0, [n, sorts, write]);
  });
  ok("a pinned sort is not printed for a Pre-K child", kindsOf(gen(NB, "julian", [Object.assign({}, THREE[0], { doBox: "sort" }), THREE[1]], { nbGrade: "Pre-K" }).student)[0] !== "sort");
  const big = boxes(gen(NB, "kidz", [Object.assign({}, THREE[0], { doBox: "tell" }), THREE[1]], { nbGrade: "1st Grade" }).student)[0], lit = boxes(gen(NB, "kidz", [Object.assign({}, THREE[0], { doBox: "tell" }), THREE[1]], { nbGrade: "Pre-K" }).student)[0];
  ok("1st grade and up write it themselves; a little one tells a grown-up", /Write one thing you remember/.test(big) && /Tell a grown-up one thing you remember/.test(lit) && lit.length > 100);
  ok("ctx.grade wins over ctx.nbGrade (the level Mom set)", kindsOf(gen(NB, "kidz", [Object.assign({}, THREE[0], { doBox: "sort" }), THREE[1]], { nbGrade: "7th Grade", grade: "Kindergarten" }).student)[0] !== "sort");
}

console.log("── the formula, blank answers, escaping ──");
{ const u = unit("a", "A", 2, 4), bare = UD.H(u);   // no udSet for this object → no box
  ok("a block nobody set up (a direct call) has no box: height and markup as before", UD.boxH(u) === 0 && UD.html(u) === "");
  ["draw", "sort", "compare", "tell", "teach"].forEach(k => { const v = unit("a", "A", 2, 4, { doBox: k }); UD.set({}, "week3", [v]);
    const h = UD.html(v);
    ok(k + ": the block grows by exactly the box's fixed height + the 7px gap; the box states that height", UD.H(v) === bare + UD.UD_H[k] + 7 && h.indexOf('data-ud="' + k + '" style="height:' + UD.UD_H[k] + 'px;box-sizing:border-box;') > 0 && /overflow:hidden/.test(h)); });
  const off = unit("a", "A", 2, 4, { doBox: "off" }); UD.set({}, "week3", [off]); ok("off: the block's height is unchanged", UD.H(off) === bare);
  ok("no box is taller than a Challenge and a half except the two with room to draw or sort", UD.UD_H.compare <= 70 && UD.UD_H.tell <= 70 && UD.UD_H.teach <= 70 && UD.UD_H.draw <= 130 && UD.UD_H.sort <= 130);
  const x = unit("a", "A", 0, 0, { learning: [{ name: '<b>Tom & "Jerry"</b>' }, { name: "<i>Two</i>" }, { name: "Three<" }, { name: "Fo&ur" }] }); let raw = 0;
  ["draw", "sort", "compare", "tell", "teach"].forEach(k => { x.doBox = k; UD.set({}, "week1", [x]); const h = UD.html(x); if (/<b>Tom|<i>Two|Three<[^\/]|Fo&ur/.test(h) || h.indexOf("&lt;") < 0) raw++; });
  ok("card names are escaped in every kind", raw === 0, raw);
  const eight = Array.from({ length: 8 }, (_, i) => unit("u" + i, "Unit" + i, 2, 5)), h8 = gen(NB, "kidz", eight).student;
  ok("eight small units still pack (all eight blocks print, each with a box, on shared pages)", cnt(h8, 'data-up="1"') + cnt(h8, '<div class="page-label">Unit Study — ') >= 8 && cnt(h8, "data-ud=") === cnt(h8, 'data-up="1"') && cnt(h8, 'data-up="1"') >= 6, [cnt(h8, 'data-up="1"'), cnt(h8, "data-ud=")]);
  ok("junk in the units list never throws", (() => { try { gen(NB, "kidz", [THREE[0], null, "x", { title: "No cards" }, THREE[1]]); UD.set(null, null, null); UD.set({}, "x", [null, 3]); return UD.plan(null) === null && UD.plan("x") === null; } catch (e) { return false; } })());
}

console.log("── beside a paper game (UNITGAME, the same block) ──");
if (/\/\/ UNITGAME_START/.test(nbSrc)) {
  const WG = loadW(nbSrc.slice(0, n1) + "  window.__g = { game: ugGame };\n" + nbSrc.slice(n1)).__g;
  const ROCKS = ["Granite", "Marble", "Slate", "Quartz", "Basalt", "Pumice", "Shale", "Flint", "Opal", "Jade", "Gneiss", "Chert"];
  const story = n => "The rock called " + n + " is story number " + ROCKS.indexOf(n) + " and it is used for building things.";
  const mkU = (id, names) => ({ unitId: id, title: "Rocks" + id, emoji: "💎", days: {}, learning: [{ name: "Brand new " + id, bio: "A new one this week.", portrait: { emoji: "💎" } }],
    learned: names.map(n => ({ name: n, bio: story(n), portrait: { emoji: "💎" } })), next: [], extras: [], activities: [] });
  const vis = s => s.replace(/<[^>]+>/g, " ");
  let hiddenWeeks = 0, leaks = 0, both = 0, listWeeks = 0;
  for (let wk = 1; wk <= 12; wk++) ["draw", "sort", "compare", "tell", "teach", undefined].forEach(pin => {
    const A = Object.assign(mkU("a", ROCKS), pin ? { doBox: pin } : {}), B = mkU("b", ROCKS.slice(0, 5));
    const opts = { grade: "4th Grade", weekNum: wk, seed: "Student", off: false };
    const h = gen(NB, "kidz", [A, B], { weekNum: "week" + wk, grade: "4th Grade", nbKid: "Student" }).student;
    [A, B].forEach((u, ui) => { const G = WG.game(u, opts); if (!G) return;
      const blockAt = h.indexOf(">" + u.title + "<"), blk = h.slice(blockAt, h.indexOf('data-up="1"', blockAt) > 0 ? h.indexOf('data-up="1"', blockAt) : h.indexOf('<div class="page-label">', blockAt) > 0 ? h.indexOf('<div class="page-label">', blockAt) : h.length);
      const box = (blk.match(/<div data-ud="[a-z]+"[\s\S]*?(?=<div data-ug=|<div style="height:62px)/) || [""])[0];
      if (box && blk.indexOf("data-ug=") > 0) both++;
      if (G.kind === "list") { listWeeks++; return; }
      hiddenWeeks++;
      if (G.cards.some(c => new RegExp("\\b" + c.name + "\\b", "i").test(vis(box)))) leaks++; });
  });
  ok("a block can carry both a game and a box", both > 20, both);
  ok("on a week the word search hides its words (clues), the box never names one of them — every kind, pinned or not", hiddenWeeks > 10 && listWeeks > 10 && leaks === 0, [hiddenWeeks, listWeeks, leaks]);
  const g1 = gen(NB, "kidz", [mkU("a", ROCKS)], { weekNum: "week3", grade: "4th Grade", nbKid: "Student" }).student;
  ok("a unit alone on its page that keeps its block for a game gets its box too", cnt(g1, "data-ug=") === 1 ? cnt(g1, "data-ud=") === 1 : true);
} else ok("no paper game in this tree: nothing to check", true);

console.log("── index.html: Mom's adjust ──");
const h0 = html.indexOf("// UNITDO_START"), h1 = html.indexOf("// UNITDO_END\n");
ok("index.html: one UNITDO block; one line in the notebook context, one on the unit's card", h0 > 0 && h1 > h0 && cnt(html, "// UNITDO_START") === 1 && cnt(html, "// UNITDO_END") === 1 &&
  cnt(html, 'try{ if(typeof udAttach==="function") udAttach(kid,units); }catch(e){}   // ✋ UNITDO') === 1 && cnt(html, 'if(typeof udPickRowHTML==="function") h+=udPickRowHTML(kid,u);   // ✋ UNITDO') === 1);
const hb = html.slice(h0, h1);
ok("the pick row is inside the Mom-only part of the unit card", (() => { const at = html.indexOf("udPickRowHTML(kid,u);   // ✋ UNITDO"), mom = html.lastIndexOf("if(momHere() && u.nbInsert!==false){", at); return mom > 0 && at - mom < 2500 && html.slice(mom, at).indexOf("\n  }\n") < 0; })());
ok("one write, to the one unit's own key, behind db && !_dryRun(); no whole-node set", cnt(hb, "db.ref(") === 1 && hb.indexOf('if(typeof db!=="undefined"&&db&&!_dryRun()){ const r=db.ref("notebookSettings/"+kid+"/unitDo/"+unitId); if(val) r.set(val); else r.remove(); }') > 0 && blkNo(hb));
function blkNo(s) { return !/\.update\(|ref\("notebookSettings"\)|ref\("notebookSettings\/"\+kid\)\./.test(s) && s.indexOf("\u{1F500}") < 0; }
{ const run = (opt) => {
    const writes = [], ls = {}; const env = { notebookSettings: opt.settings || {}, momHere: () => opt.mom !== false, _dryRun: () => !!opt.dry, HA_LS: { setItem: (k, v) => { ls[k] = v; } },
      db: opt.noDb ? null : { ref: p => ({ set: v => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) } };
    const f = new Function("notebookSettings", "momHere", "_dryRun", "HA_LS", "db", hb + "\nreturn { nbUnitDo, nbUnitDoSet, udAttach, udPickRowHTML, UD_PICKS };");
    return { api: f(env.notebookSettings, env.momHere, env._dryRun, env.HA_LS, env.db), writes, ls, env };
  };
  let r = run({}); r.api.nbUnitDoSet("kidz", "frogs", "sort");
  ok("Mom picks a kind → one set at notebookSettings/<kid>/unitDo/<unit>, kept on the device too", JSON.stringify(r.writes) === '[["set","notebookSettings/kidz/unitDo/frogs","sort"]]' && r.api.nbUnitDo("kidz", "frogs") === "sort" && /"unitDo":\{"frogs":"sort"\}/.test(r.ls.ha_nb_settings));
  r.api.nbUnitDoSet("kidz", "frogs", "");
  ok("back to Builder picks → the key is removed (nothing stored)", JSON.stringify(r.writes[1]) === '["remove","notebookSettings/kidz/unitDo/frogs"]' && r.api.nbUnitDo("kidz", "frogs") === "" && !("frogs" in r.env.notebookSettings.kidz.unitDo));
  r = run({ mom: false }); r.api.nbUnitDoSet("kidz", "frogs", "off");
  ok("not Mom → nothing changes, nothing written", r.writes.length === 0 && r.api.nbUnitDo("kidz", "frogs") === "");
  r = run({ dry: true }); r.api.nbUnitDoSet("kidz", "frogs", "off");
  ok("?dryrun=1 → no database write", r.writes.length === 0);
  r = run({}); r.api.nbUnitDoSet("kidz", "frogs", "zzz");
  ok("a value that is not on the list is stored as Builder picks", r.writes[0][0] === "remove" && r.api.nbUnitDo("kidz", "frogs") === "");
  r = run({ settings: { kidz: { unitDo: { frogs: "tell", rocks: "off", bad: "zzz" } } } });
  const us = r.api.udAttach("kidz", [{ unitId: "frogs" }, { unitId: "rocks" }, { unitId: "bad" }, { unitId: "snakes" }, null]);
  ok("the notebook gets Mom's pick as ins.doBox; nothing stored or junk → no doBox at all", us[0].doBox === "tell" && us[1].doBox === "off" && !("doBox" in us[2]) && !("doBox" in us[3]));
  const row = r.api.udPickRowHTML("kidz", { id: "frogs" });
  ok("the row: seven choices, the stored one selected, plain words", cnt(row, "<option") === 7 && /value="tell" selected/.test(row) && cnt(row, " selected") === 1 && /Builder picks \(changes each week\)/.test(row) && /No box/.test(row));
  ok("the menu's kinds are the notebook's kinds", r.api.UD_PICKS.map(p => p[0]).filter(v => v && v !== "off").join() === "draw,sort,compare,tell,teach" && Object.keys(UD.UD_H).join() === "draw,sort,compare,tell,teach");
  ok("a change redraws nothing (the menu shows its own pick, so no list can jump)", !/render[A-Z]\w*\(|innerHTML/.test(hb));
}
ok("the take-out fixture leaves nothing of UNITDO behind, and index.html without it is a real page", !/UNITDO/.test(OUT.nb(nbSrc)) && !/UNITDO/.test(OUT.html(html)) && OUT.html(html).length > html.length - 6000);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
