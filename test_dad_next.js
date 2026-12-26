/*
 * Node tests — 🧺 DADNEXT (her ask 2026-12-26, yes the same day): one big "next job" laundry card at the top of Dad's Day with one Done
 * button, the typing box under it, and what he types moves the load ("towels are in the dryer") instead of starting one with that name.
 * Runs the app's own laundry code (line, stages, split, basket, undo) with made-up loads; every write is recorded.
 *   run:  node test_dad_next.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra).slice(0, 500) + ")" : "")); } }
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return src.slice(i, j); };
const fn = name => { const i = src.indexOf("\nfunction " + name + "(") + 1; if (!i) throw new Error("missing " + name); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && --d === 0) return src.slice(i, k + 1); } };
// Every laundry block in one piece: from the laundry line to the end of the stage buttons, plus the card itself.
const LINE = cut("// LAUNDRYLINE_START", "// LAUNDRYLINE_END"), REST = cut("const LAUNDRY_STAGES=", "// LAUNDRY_STAGEROW_END"), NEXT = cut("// DADNEXT_START", "// DADNEXT_END");
const T0 = Date.parse("2026-12-08T13:00:00"), H = 36e5, DAY = "2026-12-08";

function world(loads, o) {
  o = o || {}; const writes = [], ls = {}, copy = v => JSON.parse(JSON.stringify(v)); let now = T0;
  const ref = p => ({ update: v => writes.push(["update", p, copy(v)]), set: v => writes.push(["set", p, copy(v)]), remove: () => writes.push(["rm", p]), on() {}, off() {}, once: () => Promise.resolve({ val: () => null }) });
  const RD = Date, D = class extends RD { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
  const iso = ms => { const d = new RD(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const els = { "dad-say": { value: "" }, "laundry-label": { value: "" } };
  const ctx = { console, Date: D, HA_LS: { getItem: k => ls[k] || null, setItem: (k, v) => { ls[k] = v; } }, HA_IS_HOWE: false, db: { ref }, _dryRun: () => !!o.dry, momHere: () => false, dadAwardOk: () => false, _kioskD: () => o.link !== false,
    kcKid: null, kid: "", laundryData: copy(loads || {}), laundryTimes: {}, momBlocks: {}, tab: "moms-plan", mpSubView: "dad", renderAll() {}, renderMomsPlan() { ctx.paints++; }, paints: 0,
    calendarData: {}, ROSTER: ["ava", "ben"], SL_KIDS: ["ava", "ben"], KID_NAME: { ava: "Ava", ben: "Ben" }, cap: s => s.charAt(0).toUpperCase() + s.slice(1), _hhIsoLocal: iso, mwTodayIso: () => DAY, _todayStr: () => DAY,
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), hhRender() {}, mwToast() {}, kitPinGate() {}, confirm: () => o.confirm !== false, setInterval: () => 0, setTimeout: () => 0,
    document: { body: { appendChild(e) { els[e.id] = e; } }, createElement: () => ({ id: "", innerHTML: "", style: {} }), getElementById: id => els[id] || null, querySelector: () => null }, dadFoldOpen: {}, daddayData: {} };
  vm.createContext(ctx); vm.runInContext(LINE + "\n" + REST + "\n" + NEXT + "\nllSyncKidRows=function(){}; laundryLine=" + JSON.stringify(o.line || {}) + ";" + (o.quick ? "qlData=" + JSON.stringify(o.quick) + ";" : ""), ctx);
  const c = { writes, els, run: e => vm.runInContext(e, ctx), tick: ms => { now += ms; } };
  c.L = () => { const d = c.run("laundryData"), r = {}; Object.keys(d).forEach(k => { r[d[k].label] = d[k].stage; }); return r; };
  c.jobs = () => copy(c.run("dadNxJobs().jobs.map(function(j){ return j.txt; })")); c.next = () => c.jobs()[0] || "";
  c.done = () => { c.tick(1000); const m = /dadNxDone\('[^']*','[^']*'\)/.exec(c.run("dadNextHTML()")); return m ? c.run(m[0]) : null; };
  c.say = t => { c.tick(1000); els["dad-say"].value = t; c.run("dadSaySend()"); }; c.ask = () => { const a = c.run("dadNxAsk"); return a ? copy(a.opts.map(x => x.t)) : null; }; c.msg = () => c.run("dadNxMsg");
  c.pick = t => { c.tick(1000); c.run("dadNxPick(" + c.ask().findIndex(x => x.indexOf(t) >= 0) + ")"); };
  c.html = () => c.run("dadNextHTML()"); return c;
}
const W = (label, h, x) => Object.assign({ label, stage: "washer", ts: T0 - h * H }, x);
const LINEUP = { mode: "rotate", asOf: DAY, next: "towel", caps: { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 }, items: { towel: { label: "Kitchen towels", order: 0, doer: "dad" }, dark: { label: "Darks", order: 1, doer: "dad" }, mum: { label: "Whites", order: 2, doer: "mom" } } };

console.log("1. The next job");
{ const c = world({ a: W("Towels", 2.5), b: W("Sheets", 1.3, { stage: "dryer" }), c: W("Rugs", 1, { stage: "fold" }) });
  ok("a finished dryer comes out first when a wet load waits for it, then the wet load, then the pile", JSON.stringify(c.jobs()) === JSON.stringify(["Take Sheets out and fold", "Move Towels to the dryer", "Put Rugs away"]), c.jobs());
  c.done(); ok("Done folds it in one tap, no question; the next job is up", c.L().Sheets === "fold" && c.next() === "Move Towels to the dryer", [c.L(), c.next()]);
  c.done(); ok("Done again: into the dryer, one tap", c.L().Towels === "dryer");
  ok("each tap is one targeted laundry/<id> write", c.writes.filter(w => /^laundry\//.test(w[1])).length === 2 && c.writes.every(w => w[1] !== "laundry"), c.writes);
  c.done(); c.done(); ok("put away until only the dryer is left: nothing to do right now, and when", c.next() === "" && /Nothing to do right now/.test(c.html()) && /next job shows here at about 2:00 PM/.test(c.html()), c.html());
  c.tick(61 * 6e4); ok("the dryer finishes: its job is next", c.next() === "Take Towels out and fold", c.next()); }
{ const c = world({ a: W("Towels", 2), b: W("Sheets", 0.2, { stage: "dryer" }) });
  ok("the dryer still runs: the wet load isn't offered, it says it waits", c.next() === "" && /<b>Towels<\/b> is waiting for the dryer/.test(c.html()), c.jobs()); }
{ const c = world({ a: W("Towels", 2) }); const m = /dadNxDone\([^)]*\)/.exec(c.html())[0]; c.tick(1000); c.run(m); c.tick(100); c.run(m); c.tick(5000); c.run(m);
  ok("a double tap, or an old button, never does the next step too", c.L().Towels === "dryer"); }
{ const c = world({ a: W("Towels", 2, { by: "mom" }), b: W("Rugs", 0.5, { stage: "fold", by: "ben" }) });
  ok("Mom's late load is his too, said as hers; a child's fresh pile is not", JSON.stringify(c.jobs()) === '["Move Towels to the dryer"]' && /s load\. The washer finished/.test(c.html()) && /Late\./.test(c.html()), [c.jobs(), c.html()]); }
{ const c = world({}, { line: LINEUP });
  ok("a load given to him on the line, not started: that's the job; Mom's isn't", JSON.stringify(c.jobs()) === '["Start washing Kitchen towels","Start washing Darks"]', c.jobs());
  c.done(); const id = Object.keys(c.run("laundryData"))[0]; ok("Done starts it on the line, as his", c.L()["Kitchen towels"] === "washer" && c.run("laundryLine.log['" + DAY + "'].towel.load") === id && c.run("laundryData['" + id + "'].by") === "dad");
  ok("the washer is full now: Darks waits", c.next() === ""); }
{ const c = world({ a: W("Wool", 2, { cycle: [{ k: "wash" }, { k: "airdry", m: 60 }], step: 0 }), h: W("Shirts", 9, { stage: "airdry", hang: true, cycle: [{ k: "airdry", m: 60 }], step: 0 }) });
  ok("a load with its own steps, and a hung one", JSON.stringify(c.jobs().sort()) === '["Take Shirts down and fold","Wool: next step, air dry"]', c.jobs()); }
{ const c = world({}); ok("nothing at all: a short card and the box", /No laundry waiting/.test(c.html()) && /id="dad-say"/.test(c.html()) && !/dadNxDone/.test(c.html())); }

console.log("2. What he types");
const S = () => world({ a: W("Towels", 1.5), b: W("Ben's clothes", 1.2, { stage: "dryer" }), c: W("Ava's clothes", 1, { stage: "fold" }) }, { line: LINEUP });
[["towels are in the dryer", "Towels", "dryer"], ["Put the towels in the dryer!", "Towels", "dryer"], ["took towels out of the washer and put them in the dryer", "Towels", "dryer"], ["towel folded", "Towels", "fold"], ["towels in the basket", "Towels", "basket"],
  ["Bens clothes are folded", "Ben's clothes", "fold"], ["ben\u2019s clothes folded and put away", "Ben's clothes", undefined], ["put away ava's clothes", "Ava's clothes", undefined], ["hung the towels up", "Towels", "airdry"], ["put it in the dryer", "Towels", "dryer"], ["folded", "Ben's clothes", "fold"]]
  .forEach(([t, l, st]) => { const c = S(); c.say(t); const A = c.L(); ok("\u201C" + t + "\u201D", A[l] === st && !c.ask() && Object.keys(A).length === (st ? 3 : 2), [A, c.ask(), c.msg()]);
    c.run("dadNxUndo()"); ok("   \u2026 Undo puts it back", c.L()[l] === { "Towels": "washer", "Ben's clothes": "dryer", "Ava's clothes": "fold" }[l], c.L()); });
{ const c = S(); c.say("clothes are put away"); ok("clothes, put away: only Ava's are in the fold pile, so hers", !c.L()["Ava's clothes"] && c.L()["Ben's clothes"] === "dryer", c.L()); }
{ const c = world({ a: W("Ben's clothes", 1.2, { stage: "dryer" }), b: W("Ava's clothes", 1.2, { stage: "dryer" }) }); c.say("clothes are folded");
  ok("it could be two loads: it asks which, nothing moves", c.ask().length === 2 && !c.writes.length, c.ask()); c.pick("Ava"); ok("the tap answers it", c.L()["Ava's clothes"] === "fold" && c.L()["Ben's clothes"] === "dryer" && !c.ask()); }
["I need to put the towels in the dryer", "are the towels in the dryer?", "towels aren't folded", "don't put away the towels"].forEach(t => { const c = S(); c.say(t); ok("\u201C" + t + "\u201D moves nothing by itself", !c.writes.length && !!c.ask(), [c.writes, c.ask()]); });
{ const c = S(); c.say("what do I do next?"); ok("asking what's next tells him", /Next: Take Ben's clothes out and fold/.test(c.msg()), c.msg()); }
{ const c = S(); c.say("done"); ok("just \u201Cdone\u201D does the job on the card", c.L()["Ben's clothes"] === "fold"); }
{ const c = S(); c.say("towels"); ok("a load's name alone: where is it?", c.ask().indexOf("In the dryer") >= 0 && !c.writes.length); c.pick("Put away"); ok("\u2026 and the tap does it", !c.L().Towels); }
{ const c = S(); c.say("the washer is done"); ok("the washer is done: the app's own where-to question, nothing moved", c.L().Towels === "washer" && c.run("_lspId") === "a" && !c.writes.length); }
{ const c = S(); c.say("towels are in the washer"); ok("already there: it says so", /already in the washer/.test(c.msg()) && !c.writes.length, c.msg()); }
{ const c = S(); c.say("darks are in the dryer"); const id = Object.keys(c.run("laundryData")).find(k => c.run("laundryData")[k].label === "Darks");
  ok("a load on today's line he never tapped Start on: started and moved", c.L().Darks === "dryer" && c.run("laundryLine.log['" + DAY + "'].dark.load") === id);
  c.run("dadNxUndo()"); ok("\u2026 Undo takes back both, and it's in line again", !c.L().Darks && !c.run("laundryLine.log['" + DAY + "'].dark"), c.L()); }
{ const c = S(); c.say("kitchen towels are in the dryer"); ok("the fuller name wins over a shorter one", c.L()["Kitchen towels"] === "dryer" && c.L().Towels === "washer", c.L()); }
{ const c = S(); c.say("blankets are in the dryer"); ok("a load it doesn't know: asks, writes nothing", !c.writes.length && c.ask().some(x => /New load: Blankets/.test(x)), c.ask()); c.pick("New load"); ok("\u2026 the tap adds it where he said", c.L().Blankets === "dryer"); }
{ const c = S(); c.say("Rugs"); ok("a plain name still starts a load, as the box always did", c.L().Rugs === "washer"); c.run("dadNxUndo()"); ok("\u2026 with Undo", !c.L().Rugs); }
{ const c = S(); c.say("started a load of rugs"); ok("\u201Cstarted a load of rugs\u201D is called Rugs", c.L().Rugs === "washer", c.L()); }
{ const c = S(); c.say("fix the back gate latch"); ok("a sentence that isn't laundry starts nothing by itself", !c.writes.length && c.ask().length === 1); }
{ const c = world({ a: W("Wool", 1.5, { cycle: [{ k: "wash" }, { k: "dry" }], step: 0 }) }); c.say("wool is in the dryer"); ok("a load with its own steps lands on its dryer step", c.L().Wool === "dryer" && c.run("laundryData.a.step") === 1); }
{ const c = world({ a: W("Wool", 1.5, { alert: "Low heat" }) }, { confirm: false }); c.say("wool is in the dryer"); ok("a \u26A0\uFE0F load asks first; Not yet = it stays", c.L().Wool === "washer" && !c.writes.length); }
{ const c = world({ a: W("Towels", 1.5) }, { dry: true }); c.say("towels are in the dryer"); c.say("Rugs"); ok("a dry run writes nothing", !c.writes.length && c.L().Towels === "dryer"); }
{ const c = world({ a: W("Towels", 1.5) }, { link: false }); c.say("towels are in the dryer"); ok("Dad's Day opened off his link: the ordinary next step still works", c.L().Towels === "dryer"); }
{ const c = S(); c.els["laundry-label"].value = "towels are in the dryer"; c.run("laundryAdd('dad')"); ok("the same words in My day's box move the load too", c.L().Towels === "dryer" && Object.keys(c.L()).length === 3, c.L());
  c.els["laundry-label"].value = "towels are in the dryer"; c.tick(50); c.run("laundryAdd()"); ok("Mom's box is as it was", c.L()["towels are in the dryer"] === "washer"); }

console.log("2b. The quick buttons, by name");
{ const PW = [{ k: "prewash" }, { k: "wash" }, { k: "dry" }], Q = { _set: true, dog: { emoji: "\u{1F415}", label: "Dog stuff", steps: PW, who: { mom: true, dad: true }, slot: true, bin: true, todo: "Wash the dog bed cover", order: 0 }, king: { label: "Sheets (king)", steps: PW, who: { dad: true }, order: 1 }, queen: { label: "Sheets (queen)", steps: PW, who: { dad: true }, order: 2 }, mums: { label: "Silks", steps: PW, who: { mom: true }, order: 3 } };
  const w = () => world({}, { line: LINEUP, quick: Q }), one = c => { const d = c.run("laundryData"), k = Object.keys(d); return k.length === 1 ? Object.assign({ id: k[0] }, d[k[0]]) : null; };
  let c = w(); c.say("dog stuff"); let l = one(c);
  ok("\u201Cdog stuff\u201D = its button: that button's steps, the wash-today bin, a slot on the line, the to-do", l && l.quick === "dog" && l.stage === "bin" && l.cycle.length === 3 && l.by === "dad" && !!c.run("laundryLine.jump['" + DAY + "']")[l.id] && !!c.run("daddayData['" + DAY + "'].todos")[l.id], l);
  ok("the card shows the plain name", /Dog stuff/.test(c.html()) && !/started by Dad/.test(c.html()), c.html());
  c.say("what now?"); c.run("dadNxUndo()"); ok("Undo takes back the load, the slot and the to-do, even after typing something else", !one(c) && !c.run("laundryLine.jump['" + DAY + "']")[l.id] && !c.run("daddayData['" + DAY + "'].todos")[l.id] && ["laundry/", "dadday/" + DAY + "/todos/"].every(p => c.writes.some(x => x[0] === "rm" && x[1] === p + l.id)), c.writes);
  c = w(); c.say("started the dog stuff"); l = one(c); ok("\u201Cstarted the dog stuff\u201D: past the bin, in its first step", l && l.quick === "dog" && l.stage === "prewash", l);
  c = w(); c.say("dog stuff is in the dryer"); c.pick("New load"); l = one(c); ok("\u2026 in the dryer: its own dryer step", l && l.quick === "dog" && l.stage === "dryer" && l.step === 2, l); c.run("dadNxUndo()"); ok("\u2026 one Undo", !one(c));
  c = w(); c.say("sheets"); ok("two buttons fit: it asks", !c.writes.length && c.ask().length === 3, c.ask()); c.pick("queen"); l = one(c); ok("\u2026 the tap starts that one", l && l.quick === "queen" && l.stage === "prewash", l);
  c = w(); c.say("dog towels"); l = one(c); ok("a name that isn't the button's stays a plain load", l && !l.quick && l.stage === "washer", l);
  c = w(); c.say("silks"); l = one(c); ok("a button that isn't his is a plain load too", l && !l.quick, l);
  c = w(); const row = c.html().split('id="dad-next-quick"')[1] || "", at = c.html().indexOf('id="dad-next-quick"');
  ok("a row of his buttons above the box, not Mom's", (row.match(/dadNxQuick\(/g) || []).length === 3 && !/Silks/.test(row) && at > c.html().indexOf('id="dad-next-job"') && at < c.html().indexOf('id="dad-say"'), row.slice(0, 200));
  c.tick(1000); c.run("dadNxQuick('dog')"); c.tick(100); c.run("dadNxQuick('dog')"); l = one(c); ok("a tap starts that load once, a double tap too", l && l.quick === "dog" && l.stage === "bin", c.L()); c.run("dadNxUndo()"); ok("\u2026 with Undo", !one(c) && !c.run("laundryLine.jump['" + DAY + "']")[l.id]);
  ok("no quick buttons set up for him: no row", !/dad-next-quick/.test(world({}).html()));
  c = w(); c.say("dog stuff"); c.tick(2000); c.say("dog stuff is in the washer"); l = one(c); ok("a second line about it moves the same load", !!l && l.stage !== "bin", c.L()); }

console.log("3. On the page");
{ const c = world({ a: W("<b>Rugs", 1.5) }); c.say("rugs\"<img src=x onerror=1> maybe if so"); ok("names are escaped", !/<b>Rugs|<img/.test(c.html())); }
const R = fn("renderDadsDay");
ok("the card is drawn first, ahead of Today at a glance", R.indexOf("dadNextHTML()") > 0 && R.indexOf("dadNextHTML()") < R.indexOf("dadGlanceHTML(iso,dn)"));
ok("the load on the card isn't listed again under Late, and it's not \u201Call caught up\u201D", /filter\(function\(x\)\{ return !nx\|\|x\.id!==nx\.id; \}\)/.test(fn("dadGlLateHTML")) && /!late&&!nx/.test(fn("dadGlanceHTML")));
ok("My day's start-a-load row is folded on Dad's page only", /P\.dad&&typeof dadNextHTML==="function"\)\?'<details class="dad-fold"/.test(fn("momDayStripHTML")));
ok("no whole-node laundry write in the block", !/ref\(['"]laundry['"]\)/.test(NEXT) && /_lbWrite\(\)/.test(NEXT));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
