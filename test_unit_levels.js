// 🪜 ULEVELS — levels on a family-made unit (her answer 2026-12-24: "yes i think add it"). Runs the REAL ULEVELS block with the
//   REAL ✚ Builder (UNITBUILD + UNITTRACK), then hands the saved record to the REAL stage code (UNIT_STAGES) and the notebook's
//   unit reader, to prove a family's levels behave as a ready-made path's stages.
//   · Name it shows the switch (day by day only); on → the fill screen is Level 1, Level 2 … with a name and the cards box only
//   · the record: stages 1..k for the levels that have a card, every card with stage + family and no ch, levels:true, no track,
//     no activities; switch off or four boxes → the record the Builder always made
//   · a level with no card is skipped and the rest renumbered; lines a level cannot hold are named on the screen
//   · the stage code on that record: Start at Level 2 hands out Level 2's cards only; "ready to move up" → next is Level 3;
//     the Start form's stage list is hers; a plain enroll is refused (staged units enroll through the form)
//   · the notebook's unit reader builds its block from the record
//   · ＋ Add cards on a levels unit: one plain line, nothing written; any other unit is not held
//   · wiring: the hook lines are in place, guarded; the block writes nothing itself
//   run: node test_unit_levels.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
const LV = cut("// ULEVELS_START", "// ULEVELS_END");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };

function world(o) {
  o = o || {}; const writes = [], tx = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite, WeakMap, Promise, setTimeout, clearTimeout,
    unitStudies: o.units || {}, momHere: () => o.mom !== false, _dryRun: () => !!o.dry,
    db: { ref: p => ({ set: v => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: v => writes.push(["update", p, v]), transaction: f => { const r = f(null); tx.push([p, r]); return { then: cb => { cb({ committed: r !== undefined }); return { catch: () => {} }; } }; } }) },
    window: { HA_FAMILY: { familyId: "fam", familyName: "A Family" } }, HA_LS: { getItem: () => "Mom", setItem: () => {} }, cap: s => s,
    renderAll: () => {}, renderUnits: () => {}, openUnit: () => {}, gwShowToast: () => {}, alert: m => { ctx.alerted = m; },
    document: { getElementById: () => null }, lrSafeUrl: u => String(u || ""), currData: { subjects: {} }, masteryData: o.mastery || {},
    mastDefKeyOk: n => !/[.#$\[\]\/]/.test(String(n)), MAST_MASTERY_TIER_DEFAULT: "monthly", mastTierAtLeast: () => false, _unitPortrait: () => "", _nbActKeys: () => [], nbUnitDays: () => ({}), unitActPoints: a => a.points || 0 };
  vm.createContext(ctx);
  vm.runInContext(cut("// UNITTRACK_START", "// UNITTRACK_END") + "\n" + cut("// UNITBUILD_START", "// UNITBUILD_END") + "\n" + LV + "\n" + cut("// UNIT_STAGES_START", "// UNIT_STAGES_END") + "\n" +
    ["lrClean", "lrList", "lrStr", "lrDate", "haKidUnits", "_unitCharDeck", "haBuildUnitInsight", "_unitActs", "_unitStagedEnrollPending", "unitEnroll"].map(fn).join("\n") +
    "\nObject.defineProperty(this,'ubForm',{get:()=>ubForm,set:v=>{ubForm=v;}});", ctx);
  return { ctx, writes, tx };
}
const add = (c, di, kind, text) => { c.document.getElementById = id => id === "ub-in-" + kind + "-" + di ? { value: text } : null; const n = c.ubAddLines(di, kind); c.document.getElementById = () => null; return n; };
// a three-level unit: Level 1 (2 cards), Level 2 left empty, Level 3 (2 cards), Level 4 (1 card, no name)
function build(c, o) {
  o = o || {}; c.ubOpen(); c.ubSet("title", "Our Rocks"); if (o.levels !== false) c.ulvSet(true); if (o.boxes) c.ubSet("mode", "boxes");
  c.ubGo("fill"); c.ubDayTitle(0, "Kinds of rock"); add(c, 0, "cards", "igneous | made from melted rock\nsedimentary | made in layers");
  c.ubDayAdd(); c.ubDayTitle(1, "Empty one");
  c.ubDayAdd(); c.ubDayTitle(2, "Rock names"); add(c, 2, "cards", "granite | a hard speckled rock\nbasalt | a dark rock from lava");
  c.ubDayAdd(); add(c, 3, "cards", "geode | a hollow rock with crystals inside");
  if (o.extras) add(c, 0, "books", "Rocks and Minerals | DK");
  c.ubAllCards().forEach(x => c.ubKeep(x.c.id)); return c.ubRecord(c.ubForm);
}

console.log("── in the ✚ Builder ──");
{
  const w = world(), c = w.ctx; c.ubOpen();
  let h = c.ubPageHTML();
  ok("Name it shows the levels switch, off", /data-ulv-pick="1"/.test(h) && /This unit has levels/.test(h) && /ulvSet\(true\)/.test(h) && !c.ulvOn(c.ubForm));
  c.ulvSet(true); h = c.ubPageHTML();
  ok("a tap turns it on and the button now turns it off", c.ulvOn(c.ubForm) && /ulvSet\(false\)/.test(h) && /holds cards only/.test(h));
  c.ubSet("mode", "boxes"); h = c.ubPageHTML();
  ok("four boxes: no switch, and levels do not apply", !/data-ulv-pick/.test(h) && !c.ulvOn(c.ubForm));
  c.ubSet("mode", "days"); c.ubSet("title", "Our Rocks"); c.ubGo("fill"); h = c.ubPageHTML();
  ok("the fill screen is Level 1 with a name and the cards box only", /data-ulv-level="1"/.test(h) && />Level 1</.test(h) && /What this level is called/.test(h) && (h.match(/data-ub-box=/g) || []).length === 1 && /data-ub-box="cards"/.test(h) && !/data-ub-day=/.test(h) && !/>Day 1</.test(h));
  ok("the step tab reads Level by level", /2 Level by level/.test(h) && !/2 Day by day/.test(h));
  c.ubDayAdd(); h = c.ubPageHTML();
  ok("＋ Add a level adds Level 2", /Add a level/.test(h) && /data-ulv-level="2"/.test(h) && c.ubForm.days.length === 2);
  add(c, 1, "cards", "granite | a hard rock"); c.ubGo("check"); h = c.ubPageHTML();
  ok("the check screen names the card's level, not a day", />Level 2</.test(h) && !/>Day 2</.test(h));
  c.ulvSet(false); h = c.ubPageHTML();
  ok("levels off: the check screen says Day again", />Day 2</.test(h) && !/>Level 2</.test(h));
  c.ubGo("fill"); h = c.ubPageHTML();
  ok("levels off: the day-by-day screen is back, all five boxes", /2 Day by day/.test(h) && /data-ub-day="1"/.test(h) && (h.match(/data-ub-box=/g) || []).length === 10 && !/data-ulv-level/.test(h));
  ok("nothing was written by any of it", w.writes.length === 0 && w.tx.length === 0);
  const w2 = world(), c2 = w2.ctx; build(c2, { extras: true }); c2.ubGo("fill");
  ok("a book typed on a day is named as left out, on the levels screen", /data-ulv-extras="1"/.test(c2.ubPageHTML()) && /1 book, video or activity line you typed will be left out/.test(c2.ubPageHTML()));
}

console.log("── the record ──");
let REC;
{
  const u = build(world().ctx); REC = u;
  ok("stages: one per level that has a card, numbered 1, 2, 3 in her order, named by her", JSON.stringify(u.stages) === JSON.stringify([{ n: 1, label: "Kinds of rock", weeklyFrom: 0 }, { n: 2, label: "Rock names", weeklyFrom: 0 }, { n: 3, label: "Level 3", weeklyFrom: 0 }]), u.stages);
  const cs = u.decks[0].cards;
  ok("every card carries its level and its level's name, and no day", cs.length === 5 && JSON.stringify(cs.map(x => [x.name, x.stage, x.family])) === JSON.stringify([["igneous", 1, "Kinds of rock"], ["sedimentary", 1, "Kinds of rock"], ["granite", 2, "Rock names"], ["basalt", 2, "Rock names"], ["geode", 3, "Level 3"]]) && cs.every(x => !("ch" in x)), cs);
  ok("cards keep their back, order and Mom's tick", cs.every((x, i) => x.def && x.order === i + 1 && x.checked && x.checked.by === "Mom"));
  ok("it is marked as a family's levels unit, with no days and no activities", u.levels === true && !("track" in u) && !("activities" in u) && u.nbInsert === true && u.author && !u.starter);
  ok("one deck, the Builder's shape", u.decks.length === 1 && u.decks[0].key === "Our Rocks" && u.decks[0].mode === "flip" && u.decks[0].introCap === 3);
  const x = build(world().ctx, { extras: true });
  ok("a book typed on a day is not saved in a levels unit", !("track" in x) && JSON.stringify(x).indexOf("Rocks and Minerals") < 0);
  const off = build(world().ctx, { levels: false });
  ok("switch off → the Builder's own record: days, ch on cards, no stages", !("stages" in off) && !("levels" in off) && off.track && off.track.days.length === 4 && off.decks[0].cards.every(c => c.ch >= 1 && !("stage" in c) && !("family" in c)));
  const bx = world().ctx; bx.ubOpen(); bx.ubSet("title", "Our Rocks"); bx.ulvSet(true); bx.ubSet("mode", "boxes"); bx.ubGo("fill"); add(bx, "all", "cards", "granite | a hard rock"); 
  ok("four boxes with the switch left on → no stages either", (() => { bx.ubGo("days"); bx.ubAllCards().forEach(q => bx.ubKeep(q.c.id)); const r = bx.ubRecord(bx.ubForm); return !("stages" in r) && !("levels" in r) && !!r.track; })());
  const w = world(), c = w.ctx; build(c); c.ubSave();
  ok("Save is still the Builder's ONE create, with the stages inside", w.tx.length === 1 && /^unitStudies\/our_rocks$/.test(w.tx[0][0]) && w.tx[0][1].stages.length === 3 && w.writes.length === 0, w.tx.map(t => t[0]));
  const d = world({ dry: true }), dc = d.ctx; build(dc); dc.ubSave();
  ok("?dryrun=1 writes nothing", d.tx.length === 0 && d.writes.length === 0);
}

console.log("── the stage code reads her levels ──");
{
  const u = JSON.parse(JSON.stringify(REC));
  const w = world({ units: { our_rocks: u }, mastery: {} }), c = w.ctx;
  ok("the unit counts as staged, with her three levels to pick from", c._unitStagedEnrollPending(u) === true && JSON.stringify(c._ustStagesWithCards(u).map(s => s.n)) === "[1,2,3]" && JSON.stringify(c._ustFamilies(u, 2)) === '["Rock names"]');
  c.unitEnroll("our_rocks", "kid");
  ok("a plain enroll is refused: a levels unit starts through the Start form", !(u.enrolled || {}).kid && w.writes.length === 0 && !c.masteryData.kid);
  const r = c._ustApply(u, "kid", 2, "", "", "");
  const items = c.masteryData.kid || [], bank = c.masteryData.kid_custom_items || [];
  ok("Start at Level 2 hands out Level 2's cards only", !!r && JSON.stringify(items.map(i => i.prompt)) === '["granite","basalt"]' && JSON.stringify(bank.map(b => b.name)) === '["granite","basalt"]' && items.every(i => i.status === "introduction" && i.subject === "Our Rocks" && i.answer), items);
  ok("the deck's drill settings and the cards' backs ride along", c.masteryData.kid_settings.cat_modes["Our Rocks"] === "flip" && c.masteryData.kid_settings.definitions.granite === "a hard speckled rock");
  u.kidStage = { kid: { stage: 2 } }; u.enrolled = { kid: true };
  let s = c.unitStageStatus(u, "kid");
  ok("while learning: Level 2, 2 cards, not ready, next is Level 3", s.stage === 2 && s.total === 2 && s.learn === 2 && s.ready === false && s.next && s.next.n === 3, s);
  items.forEach(i => { i.status = "active"; });
  s = c.unitStageStatus(u, "kid");
  ok("both on the ladder → ready to move up to Level 3", s.ready === true && s.on === 2 && s.next.n === 3 && s.next.label === "Level 3");
  const w2 = world({ units: { our_rocks: JSON.parse(JSON.stringify(REC)) }, mastery: {} }), c2 = w2.ctx;
  c2._ustApply(c2.unitStudies.our_rocks, "kid", 1, "Kinds of rock", "", "");
  ok("Start at Level 1, already knows it → its cards go straight on the ladder as review", (c2.masteryData.kid || []).length === 2 && c2.masteryData.kid.every(i => i.status === "active" && i.placed === true));
  const ins = c.haBuildUnitInsight("kid", u);
  // PAGETHINK (2026-12-27): coming up next leaves out the levels below the child's own
  ok("the notebook's unit reader builds its block from her cards", !!ins && ins.title === "Our Rocks" && JSON.stringify(ins.learned.map(x => x.name)) === '["granite","basalt"]' && ins.learned[0].bio === "a hard speckled rock" && JSON.stringify(ins.next.map(x => x.name)) === '["geode"]', ins && ins.next);
}

console.log("── ＋ Add cards waits ──");
{
  const c = world().ctx, msg = { textContent: "" };
  ok("on a levels unit: one plain line, and Add stops", c.ulvAddHold(REC, msg) === true && /needs a level/.test(msg.textContent) && /nothing was added/.test(msg.textContent));
  ok("a day-by-day unit, a ready-made path and no unit are never held", c.ulvAddHold({ id: "a", author: {}, decks: [] }, msg) === false && c.ulvAddHold({ id: "money_path", starter: "money_path", stages: [{ n: 1 }], levels: true }, msg) === false && c.ulvAddHold({ id: "b", stages: [{ n: 1 }] }, msg) === false && c.ulvAddHold(null, msg) === false);
  // ULVADD (newer) turned this line into the "which level?" question: it comes out first, so this reads ULEVELS' own line
  const old = require("./test_fixtures/unit_level_add_out.js").out(src), at = old.indexOf("function unitBatchSave("), save = old.slice(at, old.indexOf("\n}\n", at));
  ok("unitBatchSave asks before it reads the sheet or writes", /const msg=document\.getElementById\("unit-batch-msg"\);\n  if\(typeof ulvAddHold==="function"&&ulvAddHold\(u,msg\)\) return;/.test(save) && save.indexOf("ulvAddHold") < save.indexOf("db.ref("));
}

console.log("── wiring ──");
{
  ok("ubRecord stamps the levels through one guarded line, after the record is whole", /\n  if\(typeof ulvStamp==="function"\) ulvStamp\(f,u\);[^\n]*\n(  if\([^\n]*\n)*  return u;\n\}/.test(fn("ubRecord")));
  ok("Name it draws the switch through one guarded line", /if\(typeof ulvNameHTML==="function"\) h\+=ulvNameHTML\(f\);/.test(fn("ubNameHTML")));
  ok("the fill screen hands over through one guarded line, first thing", /^function ubFillHTML\(f\)\{\n  if\(typeof ulvOn==="function"&&ulvOn\(f\)\) return ulvFillHTML\(f\);/.test(fn("ubFillHTML")));
  ok("the check screen's label is guarded", /\(\(typeof ulvOn==="function"&&ulvOn\(f\)\)\?"Level ":"Day "\)\+\(x\.di\+1\)/.test(fn("ubCheckHTML")));
  ok("the block writes nothing itself", !/db\.ref|\.transaction\(|HA_LS|localStorage/.test(LV));
  ok("no child's name in the block", !/lincoln|ellis|lucy|julian/i.test(LV));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
