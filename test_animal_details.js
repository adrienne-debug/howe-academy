/*
 * ANDETAIL — 📋 About an animal. Andrew's words 2026-12-16: "Animals only have a name and picture, with no vet, birthday or food details."
 * The ANDETAIL block of house.js runs alone in a bare vm with a recording database and made-up animals (Rex, Spot), and this proves:
 *   A  the card: nothing written yet → Mom sees "＋ Add details", a kid's device sees no card; filled in → everyone reads the lines
 *      (birthday with the age, food, the vet's phone as a tap-to-call link, notes with their line breaks); only Mom has ✎ Edit;
 *   B  the age: years, "1 year", months, weeks, days; none for a date still to come; 🎉 on the birthday;
 *   C  ✎ Edit shows the six boxes filled from what is saved; typing redraws nothing; Save = ONE multi-path update of only the boxes
 *      that changed, household/animals/<id>/info/<field>; a cleared box = null; nothing changed = no write; a bad date is not kept;
 *      text is tidied and cut to size; Cancel writes nothing;
 *   D  Mom only; a made-up animal id does nothing; ?dryrun=1 changes the device only; the name and picture are never touched;
 *      the page has the one marked line; plain text, no shuffle emoji.
 *   run: node test_animal_details.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), J = JSON.stringify;
const BLK = HOUSE.slice(HOUSE.indexOf("// ANDETAIL_START"), HOUSE.indexOf("// ANDETAIL_END"));
function mk(o) { o = o || {};
  const w = { writes: [], draws: 0, mom: o.mom === undefined ? true : o.mom, dry: !!o.dry, today: o.today || "2026-12-16" };
  const hd = { animals: JSON.parse(J(o.animals || { a1: { name: "Rex", emoji: "🐕", order: 1 }, a2: { name: "Spot", emoji: "🦎", order: 2 } })) };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array, householdData: hd, householdOnValue: () => { w.heard = (w.heard || 0) + 1; },
    anList: () => hd.animals, anTagOk: a => !!hd.animals[a], anMom: () => w.mom, anRedraw: () => { w.draws++; }, hpToday: () => w.today,
    anCard: (t, i) => "<card><h>" + t + "</h>" + i + "</card>", anMuted: t => "<m>" + t + "</m>", _hhBtn: (on, txt) => '<button onclick="' + on + '">' + txt + "</button>",
    esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), _hhWrite: () => !w.dry,
    db: { ref: p => ({ update: v => { w.writes.push(["update", p || "", JSON.parse(J(v))]); }, set: v => { w.writes.push(["set", p]); } }) } };
  vm.createContext(ctx); vm.runInContext(BLK + "\nthis.get=function(e){ return eval(e); };", ctx);
  w.hd = hd; w.run = e => ctx.get(e); return w; }
const FULL = { bday: "2023-03-04", kind: "Beagle mix", food: "1 cup dry food\nmorning and night", vet: "Oak Street Vet", vetph: "(555) 010-2030", notes: "Allergic to chicken" };

console.log("\n── A · the card ──");
{ const w = mk(); let h = w.run("anInfoHTML('a1')");
  ok("nothing written yet, Mom: the card says so and offers ＋ Add details", /📋 About Rex/.test(h) && /Nothing written down yet/.test(h) && /anInfoOpen\('a1'\)[^<]*>＋ Add details/.test(h), h);
  w.mom = false; ok("nothing written yet, a kid's device: no card", w.run("anInfoHTML('a1')") === "");
  const f = mk({ mom: false, animals: { a1: { name: "Rex", emoji: "🐕", info: FULL } } }); h = f.run("anInfoHTML('a1')");
  ok("filled in, a kid's device: every line is there to read", ["March 4, 2023", "3 years old", "Beagle mix", "1 cup dry food<br>morning and night", "Oak Street Vet", "Allergic to chicken"].every(s => h.indexOf(s) >= 0), h);
  ok("the vet's phone is a tap-to-call link", /<a href="tel:5550102030"[^>]*>\(555\) 010-2030<\/a>/.test(h));
  ok("a kid's device has no ✎ Edit, and the edit tap does nothing", !/anInfoOpen/.test(h) && (f.run("anInfoOpen('a1')"), f.run("anInfoEd") === "") && !/<input/.test(f.run("anInfoHTML('a1')")));
  f.mom = true; ok("Mom has ✎ Edit", /anInfoOpen\('a1'\)[^<]*>✎ Edit/.test(f.run("anInfoHTML('a1')")));
  const p = mk({ animals: { a1: { name: "Rex", info: { food: "Hay" } } } }); h = p.run("anInfoHTML('a1')");
  ok("only the filled lines show", /🥣 Food/.test(h) && /Hay/.test(h) && !/Birthday/.test(h) && !/Vet/.test(h));
  const x = mk({ mom: false, animals: { a1: { name: "Rex", info: { notes: "<b>hi</b>" } } } });
  ok("what she typed is shown as text", x.run("anInfoHTML('a1')").indexOf("&lt;b>hi&lt;/b>") >= 0);
  ok("an id that is not an animal: nothing", w.run("anInfoHTML('zzz')") === ""); }

console.log("\n── B · the age ──");
{ const w = mk(), age = (b, t) => w.run("anInfoAge('" + b + "','" + t + "')");
  ok("years", age("2023-03-04", "2026-12-16") === "3 years old" && age("2023-12-17", "2026-12-16") === "2 years old" && age("2023-12-16", "2026-12-16") === "3 years old");
  ok("1 year, months, weeks, days", age("2025-11-01", "2026-12-16") === "1 year old" && age("2026-05-20", "2026-12-16") === "6 months old" && age("2026-11-10", "2026-12-16") === "1 month old" && age("2026-11-25", "2026-12-16") === "3 weeks old" && age("2026-12-10", "2026-12-16") === "6 days old" && age("2026-12-15", "2026-12-16") === "1 day old");
  ok("a date still to come, or not a date: no age", age("2027-01-01", "2026-12-16") === "" && age("soon", "2026-12-16") === "");
  const b = mk({ mom: false, today: "2026-03-04", animals: { a1: { name: "Rex", info: { bday: "2023-03-04" } } } });
  ok("on the birthday: 🎉 today!", /🎉 <b>today!<\/b>/.test(b.run("anInfoHTML('a1')")) && /3 years old/.test(b.run("anInfoHTML('a1')")));
  b.today = "2026-03-05"; ok("not the day after", !/🎉/.test(b.run("anInfoHTML('a1')"))); }

console.log("\n── C · ✎ Edit and Save ──");
{ const w = mk({ animals: { a1: { name: "Rex", emoji: "🐕", order: 1, info: { food: "Hay", vet: "Dr. A" } }, a2: { name: "Spot" } } });
  w.run("anInfoOpen('a1')"); let h = w.run("anInfoHTML('a1')");
  ok("the six boxes, filled from what is saved", (h.match(/oninput="anInfoSet\(/g) || []).length === 6 && />Hay<\/textarea>/.test(h) && /value="Dr\. A"/.test(h) && /type="date"/.test(h) && /type="tel"/.test(h) && /💾 Save/.test(h));
  ok("only that animal's card is open", !/<input/.test(w.run("anInfoHTML('a2')")));
  const d0 = w.draws; w.run("anInfoSet('food',{value:'  1 cup dry food  '})"); w.run("anInfoSet('bday',{value:'2023-03-04'})"); w.run("anInfoSet('vet',{value:''})"); w.run("anInfoSet('nope',{value:'x'})");
  ok("typing redraws nothing and writes nothing", w.draws === d0 && w.writes.length === 0);
  const u = w.run("anInfoSave('a1')"), W = w.writes;
  ok("💾 Save = ONE multi-path update of only what changed (food tidied, birthday new, vet cleared = null)", W.length === 1 && W[0][0] === "update" && W[0][1] === "" && J(W[0][2]) === J({ "household/animals/a1/info/bday": "2023-03-04", "household/animals/a1/info/food": "1 cup dry food", "household/animals/a1/info/vet": null }), W);
  ok("the device has it at once; the name, picture and order are untouched; the card is shut", J(w.hd.animals.a1) === J({ name: "Rex", emoji: "🐕", order: 1, info: { food: "1 cup dry food", bday: "2023-03-04" } }) && w.run("anInfoEd") === "" && w.heard === 1, w.hd.animals.a1);
  W.length = 0; w.run("anInfoOpen('a1')"); const u2 = w.run("anInfoSave('a1')");
  ok("Save with nothing changed: no write", W.length === 0 && J(u2) === "{}");
  w.run("anInfoOpen('a1')"); w.run("anInfoSet('bday',{value:'last spring'})"); w.run("anInfoSet('vetph',{value:'call 555-0102 <now>'})"); w.run("anInfoSet('kind',{value:'k'.repeat(200)})"); w.run("anInfoSave('a1')");
  ok("a birthday that is not a date is not kept (the old one is cleared, as she emptied it); the phone keeps digits and signs; text is cut to size", W.length === 1 && W[0][2]["household/animals/a1/info/bday"] === null && W[0][2]["household/animals/a1/info/vetph"] === "555-0102" && W[0][2]["household/animals/a1/info/kind"].length === 80, W);
  W.length = 0; w.run("anInfoOpen('a1')"); w.run("anInfoSet('food',{value:''})"); w.run("anInfoSet('vetph',{value:''})"); w.run("anInfoSet('kind',{value:''})"); w.run("anInfoSave('a1')");
  ok("every box emptied: each field null, and no empty info left on the device", W.length === 1 && Object.keys(W[0][2]).length === 3 && Object.values(W[0][2]).every(v => v === null) && !("info" in w.hd.animals.a1), [W, w.hd.animals.a1]);
  W.length = 0; w.run("anInfoOpen('a2')"); w.run("anInfoSet('food',{value:'Crickets'})"); w.run("anInfoOpen('')");
  ok("Cancel: nothing written, nothing kept", W.length === 0 && !w.hd.animals.a2.info && w.run("anInfoEd") === "");
  w.run("anInfoOpen('a2')"); ok("opening again starts from what is saved, not the cancelled typing", !/Crickets/.test(w.run("anInfoHTML('a2')"))); }

console.log("\n── D · who, and what stays put ──");
{ const k = mk({ mom: false }); k.run("anInfoEd='a1'"); k.run("anInfoForm={food:'x'}");
  ok("not Mom: Save does nothing", k.run("anInfoSave('a1')") === null && k.writes.length === 0 && !k.hd.animals.a1.info);
  const w = mk(); w.run("anInfoOpen('zzz')");
  ok("a made-up animal: nothing opens, nothing saves", w.run("anInfoEd") === "" && w.run("anInfoSave('zzz')") === null && w.writes.length === 0);
  w.run("anInfoOpen('a1')"); w.run("anInfoSet('food',{value:'Kibble'})");
  ok("Save for an animal whose card is not the open one: nothing", w.run("anInfoSave('a2')") === null && w.writes.length === 0);
  const d = mk({ dry: true }); d.run("anInfoOpen('a1')"); d.run("anInfoSet('food',{value:'Kibble'})"); d.run("anInfoSave('a1')");
  ok("?dryrun=1: on the device only, nothing written", d.writes.length === 0 && d.hd.animals.a1.info.food === "Kibble");
  ok("the block is marked, with his words and the date", BLK.length > 1500 && /2026-12-16/.test(BLK) && /Animals only have a name and/.test(BLK));
  ok("one database write in the block, behind _hhWrite(), a multi-path update", (BLK.match(/db\.ref\(/g) || []).length === 1 && /if\(_hhWrite\(\)\) db\.ref\(\)\.update\(upd\)/.test(BLK) && !/\.set\(/.test(BLK.replace(/anInfoSet\(/g, "")));
  ok("the animal's page has the one marked line, behind typeof, after 🔴 Now", (HOUSE.match(/\/\*ANDETAIL\*\//g) || []).length === 1 && /\/\*ANDETAIL\*\/if\(typeof anInfoHTML==="function"\) h\+=anInfoHTML\(aid\);\/\*ANDETAIL_\*\//.test(HOUSE) && HOUSE.indexOf("/*ANDETAIL*/") > HOUSE.indexOf("function anAnimalHTML(aid)") && HOUSE.indexOf("/*ANDETAIL*/") < HOUSE.indexOf("anTodoHTML(aid)/*DUTYANIM*/"));
  ok("no shuffle emoji; no pop-up dialogs", BLK.indexOf("\u{1F500}") < 0 && !/\b(confirm|alert|prompt)\(/.test(BLK)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
