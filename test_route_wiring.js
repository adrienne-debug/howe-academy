// 🧭 NSROUTE — custom paths slice 3: "Now, back, or not yet?" and "how far?" answered in ONE place (PLAN_custom_paths_2026-12-02.md
// §2c, §5, §10; her words 2026-12-02: "parents could make their own custom paths for their kid … two things start at one time",
// and her "Yes, start them" the same day to slices 1 and 3). WIRING ONLY — nothing changes for anyone. Made-up kids only.
//   1. wiring: one NSROUTE block inside NSSOURCE; the readers' edits, each once; the new names only in the one source and the
//      readers moved to it; no Firebase, no route read or saved, no kid or family name
//   2. the answers: nsKidRoute(kid, area) says now / back / not yet for every card of the unit, and the level, exactly as today's
//      rule (the stage number) does — every stage of both paths, on one path / both / none
//   3. the WHOLE app in the demo sandbox (index.html + games.js + notebooks.js), this tree against the tree minus the feature:
//      every reader's output is identical for every kid (with and without the packs, array- and object-shaped lists, a copy under
//      another id), the Pre-K / K notebooks byte for byte, and nothing is written anywhere
//   run: node test_route_wiring.js
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NB = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/;

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("── 1. wiring ──");
const B0 = "// NSROUTE_START", B1 = "// NSROUTE_END\n";
const a = IDX.indexOf(B0), b = IDX.indexOf(B1), BLOCK = IDX.slice(a, b + B1.length);
const sA = IDX.indexOf("// NSSOURCE_START"), sB = IDX.indexOf("// NSSOURCE_END\n");
ok("one NSROUTE block, inside NSSOURCE, right after _nsRows and before nsKidArea", a > sA && b < sB && IDX.split(B0).length === 2 && IDX.split(B1).length === 2 &&
  a === IDX.indexOf("const _nsRows=") + IDX.slice(IDX.indexOf("const _nsRows=")).indexOf("\n") + 1 && b < IDX.indexOf("function nsKidArea(kid,area){"));
const head = (blk) => { const L = blk.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n); };
ok("its header: 6 lines or fewer, her dated words, the notes pointer", head(BLOCK).length <= 6 && /2026-12-02/.test(head(BLOCK).join("\n")) && /custom paths for their kid/.test(head(BLOCK).join("\n")) && /NOTES_notebook_hub_blocks\.md § NSROUTE/.test(head(BLOCK).join("\n")));
ok("read-only: no Firebase or storage in the block; no route read or saved (the word route appears only in names and comments)", !FB.test(BLOCK) && !/\.route\b|\broute\s*[:=]|"route"/.test(BLOCK.replace(/^\/\/.*$/gm, "")));
ok("no kid or family name in the block or this test", !NAMES.test(BLOCK) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = .*\n/, "")));

// The edits, [this tree, the tree minus the feature]; each must be in the file exactly once.
const EDITS_IDX = [
  ['  const R=_nsRoute(u,kid); if(!R) return null; const n=R.stage;   // NSROUTE: now / back / not yet come from the one answer\n',
   '  const ks=((u.kidStage||{})[kid])||null, n=ks&&Number(ks.stage); if(!n||!(u.enrolled||{})[kid]) return null;\n'],
  ['const st=c&&Number(c.stage), w=c&&R.when(st); if(!c||c.name==null||!w||w==="notyet") return;\n',
   'const st=c&&Number(c.stage); if(!c||c.name==null||!st||st>n) return;\n'],
  ['  const now=held.filter(c=>R.when(c.stage)==="now"), order=', '  const now=held.filter(c=>c.stage===n), order='],
  ['    const K=nsKidArea(kid,"number"), R=K&&nsKidRoute(kid,"number"), lv=R&&NSLADLVL_MAP[R.level]; if(!lv) return null;   // NSROUTE: the level\n',
   '    const K=nsKidArea(kid,"number"), lv=K&&NSLADLVL_MAP[K.stage]; if(!lv) return null;\n'],
  ['    const R=nsKidRoute(kid,"number");   // NSROUTE: each card\'s now / back and the level, from the one answer\n', ''],
  ['stage:c.stage,strand:c.strand,forms:(c.forms||[]).slice(),when:R.when(c)}));\n', 'stage:c.stage,strand:c.strand,forms:(c.forms||[]).slice()}));\n'],
  ['label:K.stageLabel||"",title:K.title||"",cards,level:R.level};\n', 'label:K.stageLabel||"",title:K.title||"",cards};\n']];
const EDITS_NB = [
  ['    // NSROUTE (index.html, custom paths slice 3): the app hands each card\'s "now" / "back" (c.when) and how far the kid has got\n    // (M.level); the kinds\' stage ranges use the level. A ctx without them (built by hand) gets today\'s rule from the stage.\n    var level = parseInt(M.level, 10); if (!(level >= 1)) level = stage;\n    var whenOf = function (c, cs) { var w = c && c.when; return (w === "now" || w === "back" || w === "notyet") ? w : cs === stage ? "now" : cs < stage ? "back" : "notyet"; };\n', ''],
  ['      var cs = c ? parseInt(c.stage, 10) : NaN, w = whenOf(c, cs);\n      if (!(cs >= 1) || w === "notyet") return;\n', '      var cs = c ? parseInt(c.stage, 10) : NaN;\n      if (!(cs >= 1) || cs > stage) return;\n'],
  ['|| level < st[0] || level > st[1]) return;\n', '|| stage < st[0] || stage > st[1]) return;\n'],
  ['cardStage: cs, now: w === "now" }; order.push(e); }\n        else { if (cs > e.cardStage) e.cardStage = cs; if (w === "now") e.now = true; }\n', 'cardStage: cs }; order.push(e); }\n        else if (cs > e.cardStage) e.cardStage = cs;\n'],
  ['    var curL = mpShuffle(order.filter(function (e) { return e.now; }), rnd);\n    var revL = mpShuffle(order.filter(function (e) { return !e.now; }), rnd);\n',
   '    var curL = mpShuffle(order.filter(function (e) { return e.cardStage === stage; }), rnd);\n    var revL = mpShuffle(order.filter(function (e) { return e.cardStage < stage; }), rnd);\n'],
  ['label: M.label || "", current: e.now, cardStage:', 'label: M.label || "", current: e.cardStage === stage, cardStage:'],
  ['v: e.v, current: e.now, cardStage: e.cardStage, b: e.b }; }) };', 'v: e.v, current: e.cardStage === stage, cardStage: e.cardStage, b: e.b }; }) };']];
const once = (s, x) => s.split(x).length === 2;
ok("every index.html edit is there exactly once (" + EDITS_IDX.length + ")", EDITS_IDX.every((e) => once(IDX, e[0])), EDITS_IDX.filter((e) => !once(IDX, e[0])).map((e) => e[0].slice(0, 70)));
ok("every notebooks.js edit is there exactly once, all inside NB_MATHPLAY's engine (" + EDITS_NB.length + ")", EDITS_NB.every((e) => once(NB, e[0])) &&
  EDITS_NB.every((e) => NB.indexOf(e[0]) > NB.indexOf("  function mpWeek(") && NB.indexOf(e[0]) < NB.indexOf("  var MP_ESC = ")), EDITS_NB.filter((e) => !once(NB, e[0])).map((e) => e[0].slice(0, 70)));
const strip = (s, E) => { E.forEach((e) => { s = s.replace(e[0], () => e[1]); }); return s; };
const BASE_IDX = strip(IDX.replace(BLOCK, ""), EDITS_IDX), BASE_NB = strip(NB, EDITS_NB);
ok("the baseline has no trace of it", !/NSROUTE|nsKidRoute|_nsRoute|\bwhenOf\b|\.when\b/.test(BASE_IDX.slice(BASE_IDX.indexOf("// NSSOURCE_START"), BASE_IDX.indexOf("// NSSOURCE_END"))) && !/NSROUTE|whenOf|M\.level|e\.now\b/.test(BASE_NB) && !/NSROUTE|nsKidRoute|_nsRoute/.test(BASE_IDX));
ok("…and differs from this tree only by the block and the edits (byte count)", IDX.length - BASE_IDX.length === BLOCK.length + EDITS_IDX.reduce((n, e) => n + e[0].length - e[1].length, 0) &&
  NB.length - BASE_NB.length === EDITS_NB.reduce((n, e) => n + e[0].length - e[1].length, 0));
// Who may ask it: the one source itself, and the readers moved to it (each in its own block).
const blockOf = (s, k) => s.slice(s.indexOf("// " + k + "_START"), s.indexOf("// " + k + "_END\n"));
let outside = IDX; ["NSSOURCE", "NSLADLVL", "NB_MATHPLAY_WIRE"].forEach((k) => { outside = outside.replace(blockOf(IDX, k), ""); });
ok("nothing outside NSSOURCE and the moved readers (NSLADLVL, NB_MATHPLAY_WIRE) names nsKidRoute / _nsRoute", !/\b(nsKidRoute|_nsRoute)\b/.test(outside) && !/nsKidRoute|_nsRoute/.test(NB + GJS));
ok("_nsRoute (the unit in hand) is the one source's own: only NSSOURCE calls it", !/\b_nsRoute\b/.test(IDX.replace(blockOf(IDX, "NSSOURCE"), "")));
ok("the moved readers no longer compare stage numbers for now / back / level: NSLADLVL reads R.level, the wire hands c.when + level, the engine reads them",
  !/NSLADLVL_MAP\[K\.stage\]/.test(blockOf(IDX, "NSLADLVL")) && /NSLADLVL_MAP\[R\.level\]/.test(blockOf(IDX, "NSLADLVL")) && /when:R\.when\(c\)/.test(blockOf(IDX, "NB_MATHPLAY_WIRE")) &&
  !/cs > stage\)|e\.cardStage === stage|e\.cardStage < stage|stage < st\[0\]/.test(NB.slice(NB.indexOf("  function mpWeek("), NB.indexOf("  var MP_ESC = "))));
ok("nsKidArea itself takes held and now from the one answer", /const R=_nsRoute\(u,kid\)/.test(blockOf(IDX, "NSSOURCE")) && !/st>n\)|c\.stage===n\)/.test(blockOf(IDX, "NSSOURCE")));
ok("notebooks.js still names no one-source function (it only reads ctx)", !/nsKidArea|NSSOURCE|NSLADLVL|nsLad/.test(NB));

// ── the two worlds: the whole app in the demo sandbox, + games.js + notebooks.js ────────────────────────────────────
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "routewire-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IDX);
function boot(indexPath, nbSrc) {
  const clock = S.makeClock(Date.parse("2026-11-30T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(GJS, dev.ctx); vm.runInContext(nbSrc, dev.ctx);
  return { dev, db, mark: db.log.length, run: (e) => vm.runInContext(e, dev.ctx) };
}
const NEW = boot(path.join(__dirname, "index.html"), NB), OLD = boot(path.join(dir, "index.html"), BASE_NB);
ok("both worlds boot; the baseline has no nsKidRoute, this tree has it", NEW.run("typeof nsKidRoute") === "function" && OLD.run("typeof nsKidRoute") === "undefined" && OLD.run("typeof nsKidArea") === "function");
[NEW, OLD].forEach((W) => W.dev.momOn());

// Made-up kids: every number stage 0–8 (0 = not on it) × every shapes stage 0–3, with and without the packs' cards.
const FIRST = ["sam", "ava", "max", "zoe", "eli", "ivy", "leo", "mia", "noa"];
const KIDS = [];
for (let n = 0; n <= 8; n++) for (let s = 0; s <= 3; s++) for (const p of [false, true]) KIDS.push({ id: FIRST[n] + s + (p ? "p" : ""), n, s, p });
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path(), SHP = NEW.dev.get("STARTER_UNITS").shapes_path();
ok("the starter units: 8 number stages, 20 shapes stages (SHAPESUP 2026-12-13: + Shape parts, Lines & angles; SHAPESANG 2026-12-24: + Measuring angles; GEOVOL 2026-12-25: + stages 7–10; GEOM78 2026-12-28: + stages 11–20)", MFP.stages.length === 8 && SHP.stages.length === 20);
const n100 = NEW.run("_mfpNum100Cards()"), qlc = NEW.run("_mfpQlCards()"), QLD = NEW.run("MFP_QL_DECK");
function family(shape) {   // shape: "arrays" | "objects" (Firebase lists, the number path copied under another id)
  const u = JSON.parse(J(MFP)), v = JSON.parse(J(SHP));
  u.enrolled = {}; u.kidStage = {}; v.enrolled = {}; v.kidStage = {};
  KIDS.forEach((k) => { if (k.n) { u.enrolled[k.id] = true; u.kidStage[k.id] = { stage: k.n }; } if (k.s) { v.enrolled[k.id] = true; v.kidStage[k.id] = { stage: k.s }; } });
  u.kidStage.ghost = { stage: 3 };              // a row left behind without enrolled → off the path
  u.enrolled.txt = true; u.kidStage.txt = { stage: "4" };   // a stage saved as text
  const md = {}, nbs = {};
  KIDS.concat([{ id: "ghost" }, { id: "txt", n: 4 }]).forEach((k) => {
    const items = [];
    _cards(u, k.n).forEach((c, i) => items.push({ id: k.id + "_n" + i, subject: c.deck, prompt: String(c.name), status: i % 5 === 0 ? "introduction" : "active", tier: i % 3 ? "weekly" : "graduated", drop_count: 0 }));
    _cards(v, k.s).forEach((c, i) => items.push({ id: k.id + "_s" + i, subject: c.deck, prompt: String(c.name), status: i % 4 === 0 ? "introduction" : "active", tier: "monthly", drop_count: 0 }));
    if (k.p) { n100.slice(0, 30).forEach((c, i) => items.push({ id: k.id + "_h" + i, subject: "Numbers", prompt: String(c.name), status: i < 3 ? "introduction" : "active", tier: "weekly", drop_count: 0 }));
      qlc.forEach((c, i) => items.push({ id: k.id + "_q" + i, subject: QLD, prompt: c.name, status: "active", tier: "weekly", drop_count: 0 })); }
    md[k.id] = items; md[k.id + "_custom_items"] = []; md[k.id + "_settings"] = {};
    nbs[k.id] = { ladders: { number: { on: true, lv: ["prek", "k", "g1"][(k.n || 0) % 3] } } };
  });
  if (shape === "objects") {
    u.id = "mfp_copy";
    [u, v].forEach((x) => { x.decks = Object.fromEntries(x.decks.map((d, i) => [i, Object.assign({}, d, { cards: Object.fromEntries(d.cards.map((c, j) => [j, c])) })])); x.stages = Object.fromEntries(x.stages.map((st, i) => [i, st])); });
    return { us: { mfp_copy: u, shapes_path: v }, md, nbs };
  }
  return { us: { math_fluency_path: u, shapes_path: v }, md, nbs };
}
function _cards(u, n) { const out = []; if (!n) return out; u.decks.forEach((d) => d.cards.forEach((c) => { if (c.stage <= n) out.push({ deck: d.key, name: c.name }); })); return out; }
function load(W, F) { W.dev.set("unitStudies", JSON.parse(J(F.us))); W.dev.set("masteryData", JSON.parse(J(F.md))); W.dev.set("notebookSettings", JSON.parse(J(F.nbs))); W.run("_nsgMap=null"); }

// ── 2. the answers: today's rule, from one place ────────────────────────────────────────────────────────────────────
console.log("\n── 2. nsKidRoute answers as today's rule does ──");
{ const F = family("arrays"); load(NEW, F); load(OLD, F);
  const bad = [];
  KIDS.concat([{ id: "ghost" }, { id: "txt", n: 4, s: 0 }, { id: "nobody" }]).forEach((k) => {
    [["number", k.n, MFP], ["shapes", k.s, SHP]].forEach(([area, n, U]) => {
      const R = NEW.run("nsKidRoute(" + J(k.id) + "," + J(area) + ")"), Kold = OLD.run("nsKidArea(" + J(k.id) + "," + J(area) + ")");
      if (!n) { if (R !== null || Kold !== null) bad.push(k.id + " " + area + ": off the area → null"); return; }
      if (!R || R.stage !== n || R.level !== n || R.stage !== Kold.stage) { bad.push(k.id + " " + area + ": stage/level"); return; }
      const nowSet = new Set(Kold.now.map((c) => c.deck + "|" + c.name)), heldSet = new Set(Kold.held.map((c) => c.deck + "|" + c.name));
      U.decks.forEach((d) => d.cards.forEach((c) => {
        const w = R.when(c), want = c.stage === n ? "now" : c.stage < n ? "back" : "notyet", key = d.key + "|" + c.name;
        if (w !== want || R.when(c.stage) !== want || (w === "now") !== nowSet.has(key) || (w !== "notyet") !== heldSet.has(key)) bad.push(k.id + " " + area + " " + key + ": " + w + " ≠ " + want);
      }));
    });
  });
  ok("for " + KIDS.length + " made-up kids × both areas (number 1–8, shapes 1–3, on one / both / none): stage, level = stage, and every card's now / back / not yet match today's rule and the baseline's now / held", !bad.length, bad.slice(0, 6));
  const R = NEW.run('nsKidRoute("max0","number")');
  ok("when() of a card with no stage, stage 0 or text that isn't a number → null (not on the path's stages), as nsKidArea skips them", R.when({}) === null && R.when(0) === null && R.when("x") === null && R.when(null) === null && R.when("2") === "now" && R.when({ stage: "1" }) === "back");
  ok("not enrolled → null; a stage saved as text \"4\" → 4; an unknown area → null", NEW.run('nsKidRoute("ghost","number")') === null && NEW.run('nsKidRoute("txt","number")').stage === 4 && NEW.run('nsKidRoute("max0","patterns")') === null && NEW.run('nsKidRoute("","number")') === null);
  NEW.run('unitStudies={}'); ok("a family without the unit → null", NEW.run('nsKidRoute("max0","number")') === null);
}

// ── 3. every reader, this tree against the baseline ─────────────────────────────────────────────────────────────────
console.log("\n── 3. every reader's output is the baseline's (whole app, demo sandbox) ──");
const strip2 = (o) => { if (!o || typeof o !== "object") return o; const c = JSON.parse(J(o)); if (c.mathPlay) { delete c.mathPlay.level; (c.mathPlay.cards || []).forEach((x) => { delete x.when; }); } return c; };
const VIEWS = (W, k) => {
  const q = (e) => { try { return J(W.run(e)); } catch (x) { return "ERR " + String(x && x.message); } };
  const K = J(k), out = {};
  ["number", "shapes"].forEach((ar) => { out["nsKidArea " + ar] = q("nsKidArea(" + K + "," + J(ar) + ")");
    ["drill", "notebook", "games", "sprint"].forEach((sf) => { out["nsCardsFor " + ar + " " + sf] = q("nsCardsFor(" + K + "," + J(ar) + "," + J(sf) + ")"); }); });
  ["nsLadLevel", "nsLadLineHtml", "nbLadderCardHtml", "nbLadderCtx", "nbLadNumNote", "nbNumStageCtx", "nbShapeStageCtx", "ntrainHeld", "nbMathPlayOn"].forEach((f) => { out[f] = q(f + "(" + K + ")"); });
  out.ladState = q("nbLadderState(" + K + ",'number')"); out.ladLevel = q("nbLadderLevelOf(" + K + ",'number')");
  out.numRow = q("nbNumStageRowHtml(" + K + ",{prek:true})"); out.shapeRow = q("nbShapeStageRowHtml(" + K + ",{prek:true},true)"); out.mpRow = q("nbMathPlayRowHtml(" + K + ",{prek:true})");
  try { out.mathPlay = J(strip2({ mathPlay: W.run("nbMathPlayCtx(" + K + ")") }).mathPlay); } catch (x) { out.mathPlay = "ERR"; }
  Object.keys(W.run("unitStudies")).forEach((id) => { const U = "unitStudies[" + J(id) + "]";
    out["row " + id] = q("nsRowSkillsHtml(" + U + "," + K + ",esc)"); out["status " + id] = q("unitStageStatus(" + U + "," + K + ")");
    out["num100 " + id] = q("mfpNum100RowHtml(" + U + "," + K + ",esc,(a,b,c)=>a+b+c)"); out["ql " + id] = q("mfpQlRowHtml(" + U + "," + K + ",esc,(a,b,c)=>a+b+c)"); });
  out.num100Status = q("mfpNum100Status(" + K + ")"); out.qlStatus = q("mfpQlStatus(" + K + ")");
  const items = "masteryData[" + K + "]";
  W.run("Object.keys(NS_GAME_FORMS)").forEach((g) => { out["game " + g] = q("(nsGameItems(" + K + "," + items + "," + J(g) + ")||[]).map(i=>i.id)"); });
  out.sprint = q("(nsSprintItems(" + K + "," + items + ")||[]).map(i=>i.id)");
  out.sprintScoped = q("(nsSprintScoped(" + K + "," + items + "," + items + ")||[]).map(i=>i.id)");
  out.sprintRounds = q("nsSprintRounds(" + K + ",'Numbers',[{cards:(" + items + "||[]).filter(i=>i.subject==='Numbers').map(i=>({name:i.prompt}))}])");
  return out;
};
let nbBuilt = 0;
for (const shape of ["arrays", "objects"]) {
  const F = family(shape); load(NEW, F); load(OLD, F);
  const diff = [], kidsHere = KIDS.concat([{ id: "ghost" }, { id: "txt" }, { id: "nobody" }]);
  let views = 0;
  kidsHere.forEach((k) => { const A = VIEWS(NEW, k.id), B = VIEWS(OLD, k.id); Object.keys(B).forEach((v) => { views++; if (A[v] !== B[v]) diff.push(k.id + " · " + v); }); });
  ok(shape + ": every reader's output is the baseline's for " + kidsHere.length + " kids (" + views + " views: nsKidArea / nsCardsFor per surface, the ladder's level, state, line and card, the notebook stage lines and ctx, Math play's ctx (less its two new fields), the kid-row skills, stage status, both packs' rows and status, every game's items, sprints, Number Train)",
    !diff.length && views > 4000, diff.slice(0, 8));
  // (with object-shaped decks unitStageStatus throws in BOTH trees — today's code, untouched here; Firebase hands a 0…n list back as an array)
  const errs = Object.entries(VIEWS(NEW, "ava2p")).filter(([n, v]) => /^ERR/.test(v) && !(shape === "objects" && /^status /.test(n))).map(([n, v]) => n + " " + v);
  ok(shape + ": the sample kid's views all ran (no reader threw in the sandbox" + (shape === "objects" ? "; stage status aside, as in the baseline" : "") + ")", !errs.length, errs);
  // the Math play ctx: its two new fields say today's answer
  const mpBad = [];
  KIDS.filter((k) => k.n).forEach((k) => { const M = NEW.run("nbMathPlayCtx(" + J(k.id) + ")");
    if (!M || M.level !== k.n || !M.cards.every((c) => c.when === (c.stage === k.n ? "now" : "back"))) mpBad.push(k.id); });
  ok(shape + ": ctx.mathPlay's level is the stage and each card's when is now (this stage) or back (earlier), never not yet", !mpBad.length, mpBad);
  // every Pre-K / K notebook, from the app's own ctx, both weeks, byte for byte
  const GEN = NEW.run("HoweNotebooks.GENERATORS"), pk = Object.keys(GEN).filter((g) => GEN[g].prek);
  const nbDiff = [];
  KIDS.forEach((k) => {
    const cN = NEW.run("haNbContext(" + J(k.id) + ")"), cO = OLD.run("haNbContext(" + J(k.id) + ")");
    if (J(strip2(cN)) !== J(cO)) nbDiff.push(k.id + " ctx");
    pk.forEach((g) => ["week12", "week13"].forEach((wk) => {
      const gn = (W, c) => J(W.run("HoweNotebooks").generate(g, Object.assign(JSON.parse(J(c)), { weekNum: wk })));
      const x = gn(NEW, cN), y = gn(OLD, cO); nbBuilt++;
      if (x !== y) nbDiff.push(k.id + " " + wk + " notebook");
      if (k.n && wk === "week12" && gn(NEW, strip2(cN)) !== x) nbDiff.push(k.id + " hand-built ctx");   // the engine's fallback (no when / level) = the same page
    }));
  });
  ok(shape + ": haNbContext (less Math play's two new fields) and every Pre-K / K notebook (student + guide, " + pk.length + " notebooks × 2 weeks × " + KIDS.length + " kids) are byte for byte the baseline's; a ctx without when / level prints the same page", !nbDiff.length && nbBuilt > 100, nbDiff.slice(0, 8));
  if (shape === "arrays") { const mp = KIDS.filter((k) => k.n >= 1 && k.n <= 5).some((k) => /Math Play — Week/.test(NEW.run("HoweNotebooks").generate(pk[0], NEW.run("haNbContext(" + J(k.id) + ")")).student));
    ok("…and the comparison is real: kids on stages 1–5 do get a Math play page", mp); }
}
ok("nothing written anywhere, in either world (" + (NEW.db.log.length - NEW.mark) + " / " + (OLD.db.log.length - OLD.mark) + " writes)", NEW.db.log.length === NEW.mark && OLD.db.log.length === OLD.mark);
ok("nothing saved to the device either (no route, no setting)", !/route/i.test(J(NEW.dev.ctx.localStorage._map ? [...NEW.dev.ctx.localStorage._map.keys()] : [])));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
