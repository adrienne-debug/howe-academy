// 🪜 ULVADD — ＋ Add cards on a levels unit asks "which level?" (her answer 2026-12-24: "yes i think add it"; the plan shown that
//   day: "＋ Add cards asks which level"). Runs the REAL CARDSPLIT + CHECKFIX + ULEVELS + ULVADD blocks, the real unitBatchAdd /
//   unitBatchClose / unitBatchSave and the real stage code (UNIT_STAGES), on a made-up family's levels unit.
//   · the sheet shows "Which level?" on a levels unit only; nothing is picked until she picks; Add without a pick writes nothing
//   · a picked level: the cards land in the deck with stage + family; only a child at or past that level gets them now
//   · a child below that level gets them later, from the stage code, on reaching the level
//   · a new level: one transaction appends it to unitStudies/<id>/stages; its cards carry the new number; no child gets them now
//   · "A new deck" on a levels unit is refused; ?dryrun=1 and not-Mom write nothing
//   · a day-by-day unit and a ready-made path: the sheet and Add are exactly as before
//   · wiring: the hook lines are in place, guarded
//   run: node test_unit_level_add.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
const LA = cut("// ULVADD_START", "// ULVADD_END");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = x => JSON.stringify(x);
// a family's levels unit, as the Builder saves it: two levels, kid "ann" on Level 1, "ben" on Level 2, "cy" not on the unit
const LEVELS = () => ({ u1: { id: "u1", title: "Our Rocks", author: { family: "fam", first: "Mom" }, levels: true, nbInsert: true,
  stages: [{ n: 1, label: "Kinds of rock", weeklyFrom: 0 }, { n: 2, label: "Rock names", weeklyFrom: 0 }],
  decks: [{ key: "Our Rocks", mode: "flip", introCap: 3, cards: [{ name: "igneous", def: "made from melted rock", order: 1, stage: 1, family: "Kinds of rock" }, { name: "granite", def: "a hard speckled rock", order: 2, stage: 2, family: "Rock names" }] }],
  enrolled: { ann: true, ben: true }, kidStage: { ann: { stage: 1 }, ben: { stage: 2 } } } });
const PLAIN = () => ({ u1: { id: "u1", title: "Pond", author: {}, decks: [{ key: "Our Rocks", mode: "flip", introCap: 3, cards: [{ name: "heron", def: "a bird", order: 1, ch: 1 }] }], enrolled: { ann: true, ben: true } } });

function world(o) {
  o = o || {}; const writes = [], els = {}, alerts = [];
  const units = o.units || LEVELS(), store = { "unitStudies/u1/decks/0/cards": JSON.parse(J(units.u1.decks[0].cards)), "unitStudies/u1/stages": units.u1.stages ? JSON.parse(J(units.u1.stages)) : undefined };
  const el = id => els[id] || (els[id] = { id, value: "", innerHTML: "", textContent: "", style: {}, remove() { delete els[id]; } });
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite, Promise, Error,
    unitStudies: units, masteryData: o.mastery || { ann: [], ben: [] }, mom: o.mom !== false,
    _dryRun: () => !!o.dry, cap: s => s ? s[0].toUpperCase() + s.slice(1) : s, mastDefKeyOk: p => !/[.#$\[\]\/]/.test(p), alert: m => alerts.push(m),
    haKeys: m => m, HA_LS: { setItem() {}, getItem() { return null; } }, renderUnits() {}, currData: { subjects: {} },
    db: { ref: p => ({
      transaction: f => { const r = f(store[p] === undefined ? null : JSON.parse(J(store[p]))); store[p] = r; writes.push([p, "tx", JSON.parse(J(r))]); return { then: () => {} }; },
      update: v => writes.push([p, "update", JSON.parse(J(v))]), set: v => writes.push([p, "set", v]) }) },
    document: { getElementById: id => els[id] || null, createElement: () => { const x = { style: {}, remove() { if (els[x.id] === x) delete els[x.id]; } }; return x; }, body: { appendChild: x => { els[x.id] = x; } } } };
  ctx.momHere = () => ctx.mom;
  vm.createContext(ctx);
  vm.runInContext(cut("// CARDSPLIT_START", "// CARDSPLIT_END") + "\n" + cut("// CHECKFIX_START", "// CHECKFIX_END") + "\n" + (o.noLevels ? "" : cut("// ULEVELS_START", "// ULEVELS_END") + "\n") + (o.noAdd ? "" : LA + "\n") + cut("// UNIT_STAGES_START", "// UNIT_STAGES_END") + "\n" +
    ["unitBatchAdd", "unitBatchClose", "unitBatchSave"].map(fn).join("\n") + "\nlet unitBatch=null;\nfunction ubStr(v,n){ return String(v==null?'':v).trim().slice(0,n||120); }\nObject.defineProperty(this,'cardSheet',{get:()=>cardSheet,set:v=>{cardSheet=v;}});", ctx);
  const open = text => { ctx.unitBatchAdd("u1", "Our Rocks"); el("unit-batch-txt").value = text; el("card-sheet-prev"); el("card-sheet-go"); el("unit-batch-msg"); ctx.cardSheetInput(text); return ctx.cardSheet; };
  return { ctx, writes, els, el, alerts, store, open, msg: () => els["unit-batch-msg"].textContent, dest: () => ctx.checkFixDestHTML(ctx.cardSheet) };
}
const on = (w, p) => w.writes.filter(x => x[0] === p);

console.log("── the question on the sheet ──");
{
  const w = world(), c = w.ctx; w.open("basalt - a dark rock from lava");
  let h = w.dest();
  ok("a levels unit's sheet asks Which level?, with its levels and A new level, nothing picked", /data-ula="1"/.test(h) && /Which level\?/.test(h) && /<option value="" selected>Pick a level/.test(h) && /<option value="1">Level 1 · Kinds of rock/.test(h) && /<option value="2">Level 2 · Rock names/.test(h) && /<option value="new">A new level \(Level 3\)/.test(h) && !/data-ula-who/.test(h));
  c.unitLevelPick("2"); h = w.dest();
  ok("picking Level 2 shows it chosen and says who gets the cards now and who waits", c.cardSheet.level === 2 && /<option value="2" selected>/.test(h) && /Gets these cards now: <b>Ben<\/b>\./.test(h) && /Ann gets them on reaching Level 2\./.test(h), h.slice(h.indexOf("data-ula-who")));
  c.unitLevelPick("1"); h = w.dest();
  ok("Level 1: both children are at or past it", /Gets these cards now: <b>Ann, Ben<\/b>\./.test(h) && !/on reaching/.test(h));
  c.unitLevelPick("new"); c.unitLevelName("  Rock  cycle "); h = w.dest();
  ok("A new level shows a name box, and no child gets its cards now", c.cardSheet.level === "new" && /What this level is called/.test(h) && /value="  Rock  cycle "/.test(h) && /No child gets these cards now\. Ann, Ben get them on reaching Level 3\./.test(h) && J(c.ulaPick(c.unitStudies.u1, c.cardSheet)) === J({ n: 3, label: "Rock cycle", isNew: true }));
  c.unitLevelPick(""); 
  ok("back to no pick", !("level" in c.cardSheet) && c.ulaPick(c.unitStudies.u1, c.cardSheet) === null);
  ok("nothing was written by asking", w.writes.length === 0);
  const p = world({ units: PLAIN() }); p.open("frog - it hops");
  ok("a day-by-day unit's sheet has no such question", !/data-ula/.test(p.dest()) && /Where do they go\?/.test(p.dest()));
}

console.log("── Add without a pick, or to a new deck ──");
{
  const w = world(), c = w.ctx; w.open("basalt - a dark rock from lava"); c.unitBatchSave();
  ok("no level picked → one plain line, nothing written, the sheet stays open", /Pick a level for these cards first/.test(w.msg()) && w.writes.length === 0 && !!c.cardSheet && w.alerts.length === 0);
  c.unitLevelPick("2"); c.checkFixDo("dest", null, "new"); c.checkFixDestName("More rocks"); c.unitBatchSave();
  ok("A new deck on a levels unit is refused in one line, nothing written", /keeps its cards in one deck/.test(w.msg()) && w.writes.length === 0 && !!c.cardSheet);
}

console.log("── Add to a level she picked ──");
{
  const w = world(), c = w.ctx; w.open("basalt - a dark rock from lava\nmarble - a smooth rock that was limestone"); c.unitLevelPick("2"); c.unitBatchSave();
  const deck = on(w, "unitStudies/u1/decks/0/cards");
  ok("the deck gets the cards by ONE transaction, each with Level 2's number and name", deck.length === 1 && J(deck[0][2].slice(2)) === J([{ name: "basalt", def: "a dark rock from lava", order: 3, stage: 2, family: "Rock names" }, { name: "marble", def: "a smooth rock that was limestone", order: 4, stage: 2, family: "Rock names" }]), deck[0] && deck[0][2]);
  ok("the cards already there are untouched", J(deck[0][2].slice(0, 2)) === J(LEVELS().u1.decks[0].cards));
  ok("no level was added to the unit's list", on(w, "unitStudies/u1/stages").length === 0);
  ok("Ben (on Level 2) gets them in his list; Ann (on Level 1) gets nothing at all", on(w, "mastery/ben_custom_items").length === 1 && J(on(w, "mastery/ben_custom_items")[0][2].map(x => x.name)) === '["basalt","marble"]' && w.writes.every(x => !/^mastery\/ann/.test(x[0])), w.writes.map(x => x[0]));
  ok("every write is to the deck's cards or Ben's own lists", w.writes.every(x => x[0] === "unitStudies/u1/decks/0/cards" || /^mastery\/ben(_custom_items|_settings\/definitions)$/.test(x[0])), w.writes.map(x => x[0]));
  ok("the sheet closes and the note names Ben only", !c.cardSheet && w.alerts.length === 1 && /2 cards added to Our Rocks/.test(w.alerts[0]) && /Ben/.test(w.alerts[0]) && !/Ann/.test(w.alerts[0]), w.alerts);
  // Ann reaches Level 2 later: the stage code hands her the new cards with the old one
  const u = JSON.parse(J(LEVELS().u1)); u.decks[0].cards = deck[0][2];
  const r = c._ustApply(u, "ann", 2, "", "", "");
  ok("when Ann reaches Level 2 the stage code hands her all three of its cards", !!r && J((c.masteryData.ann || []).map(i => i.prompt)) === '["granite","basalt","marble"]', c.masteryData.ann);

  const s = world(), sc = s.ctx; s.open("pumice - a rock that floats"); sc.unitLevelPick("1"); sc.checkFixDo("start", null, true); sc.unitBatchSave();
  ok("Level 1 with Active learning: both children get the card, started now", on(s, "mastery/ann_custom_items").length === 1 && on(s, "mastery/ben_custom_items").length === 1 && on(s, "mastery/ann").length === 1 && on(s, "mastery/ben").length === 1 && J(on(s, "unitStudies/u1/decks/0/cards")[0][2][2]) === J({ name: "pumice", def: "a rock that floats", order: 3, stage: 1, family: "Kinds of rock" }));
}

console.log("── Add to a new level ──");
{
  const w = world(), c = w.ctx; w.open("erosion - wearing rock away\nmagma - melted rock under the ground"); c.unitLevelPick("new"); c.unitLevelName("Rock cycle"); c.unitBatchSave();
  const st = on(w, "unitStudies/u1/stages"), deck = on(w, "unitStudies/u1/decks/0/cards");
  ok("ONE transaction appends Level 3 to the unit's list, the two levels before it untouched", st.length === 1 && J(st[0][2]) === J(LEVELS().u1.stages.concat([{ n: 3, label: "Rock cycle", weeklyFrom: 0 }])), st);
  ok("the cards carry Level 3 and its name", deck.length === 1 && deck[0][2].slice(2).every(x => x.stage === 3 && x.family === "Rock cycle") && deck[0][2].length === 4);
  ok("no child gets them now, and nothing else is written", w.writes.length === 2 && w.writes.every(x => !/^mastery\//.test(x[0])), w.writes.map(x => x[0]));
  const n = world(), nc = n.ctx; n.open("erosion - wearing rock away"); nc.unitLevelPick("new"); nc.unitBatchSave();
  ok("a new level left without a name is called Level 3", J(on(n, "unitStudies/u1/stages")[0][2][2]) === J({ n: 3, label: "Level 3", weeklyFrom: 0 }) && on(n, "unitStudies/u1/decks/0/cards")[0][2][2].family === "Level 3");
  // the stage code sees the new level once the unit's copy has it
  const u = JSON.parse(J(LEVELS().u1)); u.stages = st[0][2]; u.decks[0].cards = deck[0][2];
  ok("the stage code lists Level 3 with its two cards, after Level 2", J(c._ustStagesWithCards(u).map(x => x.n)) === "[1,2,3]" && c._ustCards(u, 3).length === 2);
}

console.log("── nothing written when it must not be ──");
{
  const d = world({ dry: true }), dc = d.ctx; d.open("basalt - a dark rock"); dc.unitLevelPick("new"); dc.unitBatchSave();
  ok("?dryrun=1: Add says so and writes nothing, not even the new level", /Dry run/.test(d.msg()) && d.writes.length === 0);
  const m = world(), mc = m.ctx; m.open("basalt - a dark rock"); mc.unitLevelPick("2"); mc.mom = false; mc.unitBatchSave();
  ok("not Mom: nothing written", m.writes.length === 0);
  const e = world(), ec = e.ctx; e.open("granite - already there"); ec.unitLevelPick("new"); ec.unitBatchSave();
  ok("nothing new to add → no new level is made either", e.writes.length === 0 && /Nothing new to add/.test(e.msg()));
}

console.log("── other units are as before ──");
{
  const run = o => { const w = world(Object.assign({ units: PLAIN() }, o)); w.open("frog - it hops\ntoad - it is bumpy"); w.ctx.unitBatchSave(); return { writes: w.writes, alerts: w.alerts, msg: w.msg() }; };
  ok("a day-by-day unit: Add writes exactly what it wrote without this block", J(run({})) === J(run({ noAdd: true })) && J(run({})) === J(run({ noAdd: true, noLevels: true })) && run({}).writes.length > 2);
  ok("its cards carry no level and both children get them", (() => { const r = run({}); const dk = r.writes.find(x => x[0] === "unitStudies/u1/decks/0/cards")[2]; return dk.slice(1).every(c => !("stage" in c) && !("family" in c)) && r.writes.some(x => x[0] === "mastery/ann_custom_items") && r.writes.some(x => x[0] === "mastery/ben_custom_items"); })());
  const path = { u1: Object.assign(LEVELS().u1, { starter: "u1" }) }; delete path.u1.levels;
  const w = world({ units: path }); w.open("basalt - a dark rock"); 
  ok("a ready-made path: no question, and Add is not stopped", !/data-ula/.test(w.dest()) && (w.ctx.unitBatchSave(), w.writes.length > 0));
  const h = world({ noAdd: true }); h.open("basalt - a dark rock"); h.ctx.unitBatchSave();
  ok("without this block, a levels unit still waits (ULEVELS)", /needs a level/.test(h.msg()) && h.writes.length === 0);
}

console.log("── wiring ──");
{
  const save = fn("unitBatchSave");
  ok("Add asks first thing, before it reads the sheet or writes", /const msg=document\.getElementById\("unit-batch-msg"\);\n  if\(\(typeof ulaCheck==="function"\)\?ulaCheck\(u,cardSheet,msg\):\(typeof ulvAddHold==="function"&&ulvAddHold\(u,msg\)\)\) return;/.test(save) && save.indexOf("ulaCheck") < save.indexOf("db.ref("));
  ok("the new level is written after the dry-run stop and before the deck", save.indexOf("Dry run") < save.indexOf("ulaStage(u,_ulaS)") && save.indexOf("ulaStage(u,_ulaS)") < save.indexOf('db.ref("unitStudies/"+unitBatch.unitId+"/decks/"'));
  ok("the deck's card and the children's list go through guarded hooks", /arr\.push\(\(typeof ulaCard==="function"\)\?ulaCard\(u,_ulaS,nc\):nc\)/.test(save) && /filter\(k=>u\.enrolled\[k\]&&\(typeof ulaKidGets!=="function"\|\|ulaKidGets\(u,k,_ulaS\)\)\)/.test(save));
  ok("the sheet draws the question through one guarded line", /if\(typeof ulaDestHTML==="function"\) h\+=ulaDestHTML\(S,u\);/.test(fn("checkFixDestHTML")));
  ok("the block's only write is the stages transaction, behind the live check", (LA.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("unitStudies\/"\+u\.id\+"\/stages"\)\.transaction\(/.test(LA) && !/\.set\(|\.update\(|\.remove\(/.test(LA) && /_dryRun\(\)\)\) return null;/.test(LA));
  ok("no child's name in the block", !/lincoln|ellis|lucy|julian/i.test(LA));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
