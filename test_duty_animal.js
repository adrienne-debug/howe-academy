/*
 * DUTYANIM — 🐾 a rotating duty can belong to an animal. Andrew's words 2026-12-16: "Animal chores can't be rotating duties yet. fix this".
 * duty.js runs in a bare vm with a recording database and her animals, and this proves:
 *   A  the form: "🐾 For which animal" lists her animals (none = no such line); a tap picks one, a second tap takes it off, several
 *      can be picked; ＋ Rotating duty on an animal's page opens the form with that animal picked and its picture;
 *   B  the writes: a new duty's animals ride in its ONE set; adding or taking off an animal later is in the ONE update (off = null);
 *      an edit that leaves the animals alone does not write them; nothing in ?dryrun=1;
 *   C  the animal's page: its duties with today's person and "✓ done" once ticked, not another animal's duty, not a stopped one;
 *      ✎ Change and ＋ Rotating duty for Mom only; a kid's device sees the rows without the buttons, and nothing when there are none;
 *   D  the duty itself is DUTYOWN's: the same person each day with or without an animal; a removed animal's tag is just not shown;
 *      another family gets nothing; house.js has the one marked line on the animal page.
 *   run: node test_duty_animal.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), J = JSON.stringify;
const ANIMALS = { a1: { name: "Biscuit", emoji: "🐕", order: 1 }, a2: { name: "Hoppy", emoji: "🐸", order: 2 } };
function mk(o) { o = o || {};
  const w = { writes: [], today: o.today || "2026-12-17", ls: {}, toasts: [], mom: o.mom === undefined ? true : o.mom, dry: !!o.dry };
  const hd = { duties: JSON.parse(J(o.duties || {})), animals: JSON.parse(J(o.animals === undefined ? ANIMALS : o.animals)) };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array, ROSTER: ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: o.howe === undefined ? true : o.howe,
    householdData: hd, householdOnValue: () => {}, momHere: () => w.mom, mwToast: m => { w.toasts.push(m); },
    anList: () => hd.animals, anIds: () => Object.keys(hd.animals).filter(k => hd.animals[k] && hd.animals[k].name).sort(),
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => w.dry, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    renderAllSoon: () => {}, renderAll: () => {}, bankDirect: () => "bd1", bankDirectRemove: () => {},
    HA_LS: { getItem: k => (k in w.ls ? w.ls[k] : null), setItem: (k, v) => { w.ls[k] = String(v); } },
    db: { ref: p => ({ set: v => { w.writes.push(["set", p, JSON.parse(J(v))]); }, remove: () => { w.writes.push(["remove", p]); }, update: v => { w.writes.push(["update", p, JSON.parse(J(v))]); },
      orderByKey: () => ({ startAt: cut => ({ on: (ev, cb) => { w.listen = { path: p, cut, cb }; } }) }) }) } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctx);
  w.hd = hd; w.run = e => ctx.get(e); w.hear = data => { w.run("dutyAttach()"); w.listen.cb({ val: () => data }); };
  return w; }
const DOG = { label: "Feed Biscuit", emoji: "🐕", pts: 12, alert: true, from: "2026-12-14", animals: { a1: true }, v: { "2026-12-14": { people: ["lincoln", "ellis", "lucy"], step: 1 } } };

console.log("\n── A · the form ──");
{ const w = mk(); w.run("dutyEdOpen('__new')"); let f = w.run("dutyEdHTML()");
  ok("“🐾 For which animal” lists her animals, none picked", /For which animal/.test(f) && /dutyEdAnimal\('a1'\)/.test(f) && /🐕 Biscuit/.test(f) && /🐸 Hoppy/.test(f) && J(w.run("dutyEd.d.animals")) === "{}");
  w.run("dutyEdAnimal('a1')"); w.run("dutyEdAnimal('a2')"); w.run("dutyEdAnimal('nope')");
  ok("a tap picks one, several can be picked, a made-up id is ignored", J(w.run("dutyEd.d.animals")) === J({ a1: true, a2: true }) && /class="ce-chip sel" onclick="dutyEdAnimal\('a1'\)"/.test(w.run("dutyEdHTML()")));
  w.run("dutyEdAnimal('a1')"); ok("a second tap takes it off", J(w.run("dutyEd.d.animals")) === J({ a2: true }));
  w.run("dutyEdOpen('__new','a2')");
  ok("＋ Rotating duty from Hoppy's page: Hoppy picked, the frog as the picture", J(w.run("dutyEd.d.animals")) === J({ a2: true }) && w.run("dutyEd.d.emoji") === "🐸");
  const n = mk({ animals: {} }); n.run("dutyEdOpen('__new')");
  ok("no animals yet: the form has no animal line", !/For which animal/.test(n.run("dutyEdHTML()"))); }

console.log("\n── B · the writes ──");
{ const w = mk(); w.run("dutyEdOpen('__new','a1')"); w.run("dutyEdField('label',{value:'Feed Biscuit'})"); w.run("dutyEdAddP('lincoln')"); w.run("dutyEdAddP('ellis')"); const id = w.run("dutyEdSave()"), W = w.writes;
  ok("a new duty: ONE set, the animal in it", W.length === 1 && W[0][0] === "set" && W[0][1] === "household/duties/" + id && J(W[0][2].animals) === J({ a1: true }), W);
  W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdField('pts',{value:'9'})"); w.run("dutyEdSave()");
  ok("an edit that leaves the animals alone does not write them", W.length === 1 && W[0][0] === "update" && !("animals" in W[0][2]), W);
  W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdAnimal('a2')"); w.run("dutyEdSave()");
  ok("a second animal: in the ONE update", W.length === 1 && W[0][0] === "update" && W[0][1] === "household/duties/" + id && J(W[0][2].animals) === J({ a1: true, a2: true }), W);
  W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdAnimal('a1')"); w.run("dutyEdAnimal('a2')"); w.run("dutyEdSave()");
  ok("all animals taken off: animals = null in the ONE update, and gone on the device", W.length === 1 && W[0][2].animals === null && !w.hd.duties[id].animals, W);
  const p = mk(); p.run("dutyEdOpen('__new')"); p.run("dutyEdField('label',{value:'Mail'})"); p.run("dutyEdAddP('lincoln')"); p.run("dutyEdAddP('ellis')"); p.run("dutyEdSave()");
  ok("a duty with no animal saves no animals field", p.writes.length === 1 && !("animals" in p.writes[0][2]));
  const d = mk({ dry: true }); d.run("dutyEdOpen('__new','a1')"); d.run("dutyEdField('label',{value:'X'})"); d.run("dutyEdAddP('lincoln')"); d.run("dutyEdAddP('ellis')"); d.run("dutyEdSave()");
  ok("?dryrun=1: nothing written", d.writes.length === 0); }

console.log("\n── C · the animal's page ──");
{ const duties = { own_dog: DOG, own_frog: Object.assign({}, DOG, { label: "Mist the frog", emoji: "🐸", animals: { a2: true } }), own_old: Object.assign({}, DOG, { label: "Old one", off: "2026-12-15" }), own_mail: Object.assign({}, DOG, { label: "Mail", animals: undefined }) };
  const w = mk({ today: "2026-12-15", duties }); w.hear({}); let h = w.run("dutyAnimalHTML('a1')");   // 12-15 = Ellis
  ok("Biscuit's page: his duty, today's person, not checked off yet", /🔁 Rotating duties/.test(h) && /🐕 Feed Biscuit/.test(h) && /Today: <b>Ellis<\/b>/.test(h) && /not checked off yet/.test(h), h.slice(0, 500));
  ok("not the frog's duty, not a duty with no animal, not a stopped one", !/Mist the frog/.test(h) && !/Mail/.test(h) && !/Old one/.test(h));
  ok("Mom: ✎ Change on the row and ＋ Rotating duty for this animal", /dutyEdOpen\('own_dog'\)/.test(h) && /dutyEdOpen\('__new','a1'\)/.test(h));
  w.run("dutyToggle('ellis','2026-12-15','own_dog')"); ok("once ticked: ✓ done", /✓ done/.test(w.run("dutyAnimalHTML('a1')")));
  w.mom = false; h = w.run("dutyAnimalHTML('a1')");
  ok("not Mom: the rows without the buttons", /Feed Biscuit/.test(h) && !/dutyEdOpen/.test(h));
  const e = mk({ mom: false }); ok("not Mom and no duty for the animal: nothing at all", e.run("dutyAnimalHTML('a1')") === "");
  const m = mk(); ok("Mom, none yet: the card says so and offers ＋ Rotating duty", /None yet/.test(m.run("dutyAnimalHTML('a1')")) && /dutyEdOpen\('__new','a1'\)/.test(m.run("dutyAnimalHTML('a1')")));
  ok("an id that is not one of her animals: nothing", m.run("dutyAnimalHTML('zzz')") === "");
  w.mom = true; w.run("dutyEdOpen()"); ok("the 🔁 Rotating duties list names the animal on the duty's line", /for 🐕 Biscuit/.test(w.run("dutyEdHTML()"))); }

console.log("\n── D · nothing else moved ──");
{ const a = mk({ duties: { own_dog: DOG } }), b = mk({ duties: { own_dog: Object.assign({}, DOG, { animals: undefined }) } });
  const seq = w => { const o = []; for (let i = 0; i < 20; i++) o.push(J(w.run("dutyDay('" + new Date(Date.parse("2026-12-14T00:00:00Z") + i * 864e5).toISOString().slice(0, 10) + "')"))); return o.join("|"); };
  ok("20 days: the same people and rows with and without an animal on the duty", seq(a) === seq(b));
  const g = mk({ duties: { own_dog: DOG }, animals: { a2: ANIMALS.a2 } }); g.run("dutyEdOpen()");
  ok("the animal was removed: the duty goes on, the tag is not shown, its old page has no card data", !/Biscuit<\/b>.*for /.test(g.run("dutyEdHTML()")) && !/ · for /.test(g.run("dutyEdHTML()")) && g.run("dutyDay('2026-12-17')").filter(d => d.own).length === 1 && g.run("dutyAnimalHTML('a1')") === "");
  const o = mk({ howe: false, duties: { own_dog: DOG } }); ok("another family: no card", o.run("dutyAnimalHTML('a1')") === "");
  const v = mk({ duties: { own_dog: DOG } }); const ctxless = vm.createContext({ console, Date, Math, JSON, Object, String, Number, Array, ROSTER: ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: true, householdData: { duties: { own_dog: DOG } }, momHere: () => true, _todayStr: () => "2026-12-17" });
  vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctxless); ctxless.get("dutyEdOpen('__new')");
  ok("where the animals code is not there (anIds missing): the form still draws, with no animal line", /The order of turns/.test(ctxless.get("dutyEdHTML()")) && !/For which animal/.test(ctxless.get("dutyEdHTML()")));
  ok("house.js: one marked line on the animal's page, behind typeof", (HJS.match(/\/\*DUTYANIM\*\//g) || []).length === 1 && /anTodoHTML\(aid\)\/\*DUTYANIM\*\/\+\(\(typeof dutyAnimalHTML==="function"\)\?dutyAnimalHTML\(aid\):''\)\/\*DUTYANIM_\*\/\+anSchedHTML\(aid\)/.test(HJS));
  const blk = DJS.slice(DJS.indexOf("// DUTYANIM_START"), DJS.indexOf("// DUTYANIM_END"));
  ok("the block is marked and writes nothing itself (the animals ride in DUTYOWN's one set / one update)", blk.length > 800 && !/db\.ref\(/.test(blk) && (DJS.match(/db\.ref\(/g) || []).length === (DJS.slice(0, DJS.indexOf("// DUTYANIM_START")).match(/db\.ref\(/g) || []).length);
  ok("no shuffle emoji", DJS.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
