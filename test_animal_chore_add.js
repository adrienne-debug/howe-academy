/*
 * 🐾 ANIMALS ＋ Chore, and 🦗 — his ask 2026-12-08: "there isn't a way to add new animal chores that I can find here" and "if there's a
 * cricket, that would be cool for the crickets, for an emoji for that". house.js ANIMALS (anChoreAdd, anChoreDone, anRender's card,
 * the ＋ Chore buttons, AN_KINDS) and hcAdd's one line.
 *
 * ＋ Chore opens Household's own ＋ Add a chore card over the Animals page, set to 🐾 Animals (and the animal, on its page). The card's
 * own Save (hcAddSave → hhAddSave) writes the one new row, tagged in that same write. Nothing is written by opening or closing it.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad) with Take over on.
 * Made-up animals: two dogs (Rex, Max), a gecko (Spot). No real family's or pet's names.
 *   0. the code: the words and the date, no write in the open/close taps, 🦗 in the emoji row (🐸 still right before 🐾).
 *   1. an animal's page: ＋ Chore on 📅 Schedule; the tap opens the card (Area 🐾 Animals lit), writes nothing.
 *   2. Save: ONE set of the new row, area animals, tagged to Rex; the card closes; it is on Rex's Schedule and kid_b's chores list.
 *   3. All animals: ＋ Chore opens it with no animal picked; Save files it under "Not tagged yet".
 *   4. Cancel: nothing written; the draft forgets the animal and the area; Household's own ＋ Add carries no animal.
 *   5. a kid's device: no button, the tap does nothing; a dry run's Save writes nothing.
 *   6. 🦗: offered, saved, guessed from cricket words (and a gecko chore is still the gecko's).
 * run: node test_animal_chore_add.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = path.join(__dirname, "index.html");
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };

// ── 0. the code ──
console.log("0. the code");
const BLK = HOUSE.slice(HOUSE.indexOf("// ANIMALS_START"), HOUSE.indexOf("// ANIMALS_END"));
const fnOf = n => { const w = code(BLK), i = w.indexOf("function " + n + "("); return i < 0 ? "" : w.slice(i, w.indexOf("\nfunction ", i + 5)); };
ok("his words and the date are in the block", /2026-12-08/.test(BLK) && /there isn't a way to add new animal chores that I can find here/.test(BLK) && /for an emoji for that/.test(BLK));
ok("anChoreAdd / anChoreDone write nothing (no db, no _hhWrite)", fnOf("anChoreAdd") && fnOf("anChoreDone") && !/\bdb\b|_hhWrite|\.set\(|\.update\(/.test(fnOf("anChoreAdd") + fnOf("anChoreDone")));
ok("anChoreAdd is Mom only", /if\(!anMom\(\)/.test(fnOf("anChoreAdd")));
ok("hcAdd (Household's own ＋ Add) drops a draft's animal", /function hcAdd\(room\)\{ if\(!hcMom\(\)\) return; \/\*ANIM\*\/delete hhAdd\.animal; \/\*ANIM_\*\/if\(room/.test(HOUSE));
ok("no 🔀", HOUSE.indexOf("\u{1F500}") < 0);

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "animals", verdict: "", note: "", level: 1 }, o);
const AN = { rex: "an_t_rex", max: "an_t_max", spot: "an_t_spot" };
function household() {
  const h = HW.household("on");
  h.animals = { [AN.rex]: { name: "Rex", emoji: "🐕", order: 1, ts: 1 }, [AN.max]: { name: "Max", emoji: "🐕", order: 2, ts: 2 }, [AN.spot]: { name: "Spot", emoji: "🦎", order: 3, ts: 3 } };
  h.jobs.an_c_dog.animal = AN.rex;
  return h;
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
const writesOf = (w, m) => w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
(async function () {
  const T0 = Date.now();
  const w = await HW.world({ household: household(), index: INDEX });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000); await w.at(2026, 11, 20, 8, 0);
  vm.runInContext(HOUSE, A.ctx, { filename: "house.js" }); vm.runInContext(HJS, A.ctx, { filename: "health.js" });
  const R = e => A.run(e);
  R('var _gid=document.getElementById.bind(document); document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_gid(id); };');   // the draft's fields are read from hhAdd
  const draw = (D, aid) => { const r = e => D.run(e), c = D.ctx.document.getElementById("content"); c.innerHTML = ""; r(SETV + 'mpSubView="animals"; anWho="' + (aid || "") + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
  const page = aid => draw(A, aid);
  const call = e => { const mk = w.mark(); const r = R("JSON.stringify(" + e + ")"); return { r: r === undefined ? null : JSON.parse(r), w: writesOf(w, mk) }; };
  const card = h => between(h, '<div class="ce-sheet open"', "");

  // ── 1. an animal's page ──
  console.log("1. an animal's page");
  let p = page(AN.rex);
  const sch = between(p, "📅 Schedule", "</div>");
  ok("📅 Schedule on Rex's page has ＋ Chore (anChoreAdd for Rex)", /onclick="anChoreAdd\('an_t_rex'\)"[^>]*>＋ Chore</.test(sch), sch.slice(0, 400));
  ok("…no card open yet", !/ce-sheet open/.test(p));
  const o1 = call('anChoreAdd("' + AN.rex + '")'); p = page(AN.rex);
  ok("the tap writes nothing", o1.w.length === 0, o1.w);
  ok("…the ＋ Add a chore card is over Rex's page", /＋ Add a chore/.test(card(p)) && /🐕 Rex/.test(p.slice(0, p.indexOf('<div class="ce-sheet open"'))), card(p).slice(0, 300));
  // PETCARE (2026-12-28): a pet's job hides Room, Area and Level behind one small button, so the card says whose it is first.
  ok("…it says it is for Rex, with no Area row", /For 🐕 Rex/.test(card(p)) && !/🐾 Animals<\/button>/.test(card(p)));
  call('hcFold("pet|more")'); p = page(AN.rex);
  ok("…its Area is 🐾 Animals, lit", /class="ce-chip sel"[^>]*>🐾 Animals</.test(card(p)), (card(p).match(/<button[^>]*>🐾 Animals<\/button>/) || [""])[0]);
  ok("…the draft: area animals, Rex, a repeating chore, blank words", J(JSON.parse(R('JSON.stringify({a:hhAdd.area,an:hhAdd.animal,k:hhAdd.kind,l:hhAdd.label,e:hhAdd.emoji})'))) === J({ a: "animals", an: AN.rex, k: "chore", l: "", e: "" }));

  // ── 2. Save ──
  console.log("2. Save");
  R('hhAdd.label="Brush the dogs"; hhAdd.emoji="🪮"; hhAdd.who="kid_b"; hhAdd.slot="chores"; hhAdd.cad="wk:5";');
  const s1 = call("hcAddSave()"), id1 = s1.r; await w.flush(0);
  const row = w.get("household/jobs/" + id1);
  ok("ONE write: a set of household/jobs/<new id>", id1 && s1.w.length === 1 && s1.w[0].op === "set" && s1.w[0].path === "household/jobs/" + id1, s1.w);
  ok("…the row: Brush the dogs, kid_b, Saturdays, area animals, tagged to Rex (no map)", row && row.label === "Brush the dogs" && row.who === "kid_b" && row.cad === "wk:5" && row.area === "animals" && row.animal === AN.rex && row.animals === undefined && row.status === "active", row);
  p = page(AN.rex);
  ok("…the card is closed; the draft forgets the animal and the area", !/ce-sheet open/.test(p) && R("hhAdd.animal===undefined&&hhAdd.area===''&&anHc===false") === true);
  ok("…it is Rex's chore now (anOf) and on his 📅 Schedule; not Max's", JSON.parse(R('JSON.stringify(anOf("' + AN.rex + '"))')).indexOf(id1) >= 0 && JSON.parse(R('JSON.stringify(anOf("' + AN.max + '"))')).indexOf(id1) < 0 && JSON.parse(R('JSON.stringify(anSchedData("' + AN.rex + '").some(function(d){ return d.cells&&d.cells["' + id1 + '"]; }))')) === true);
  const L = HW.lists(A), onB = Object.keys(L).filter(k => !/\/raw$/.test(k) && J(L[k]).indexOf('"Brush the dogs"') >= 0);
  ok("…on kid_b's chores list, nobody else's, once a day", onB.length > 0 && onB.every(k => /^chores\/kid_b\//.test(k) && count(J(L[k]), '"Brush the dogs"') === 1), onB);

  // ── 3. All animals ──
  console.log("3. All animals");
  p = page("");
  ok("the 🏷 card on All animals has ＋ Chore (no animal)", /onclick="anChoreAdd\(''\)"[^>]*>＋ Chore</.test(between(p, "🏷 Which animal", "")));
  const o3 = call("anChoreAdd('')");
  ok("…the tap writes nothing; the draft is area animals with no animal", o3.w.length === 0 && R("hhAdd.area==='animals'&&hhAdd.animal===undefined") === true && /＋ Add a chore/.test(card(page(""))));
  R('hhAdd.label="Wipe the gecko glass"; hhAdd.who="mom"; hhAdd.slot=""; hhAdd.cad="daily";');
  const s3 = call("hcAddSave()"), id3 = s3.r; await w.flush(0);
  ok("Save: ONE set, area animals, no tag", id3 && s3.w.length === 1 && s3.w[0].path === "household/jobs/" + id3 && w.get("household/jobs/" + id3).area === "animals" && w.get("household/jobs/" + id3).animal === undefined, s3.w);
  p = page("");
  ok("…it is under \"Not tagged yet\", with Spot's chip dashed as the guess", /Wipe the gecko glass/.test(between(p, "Not tagged yet", "Tagged ·")) && /dashed #A0622D[^>]*>🦎 Spot\?</.test(between(p, "Wipe the gecko glass", "border-bottom")));

  // ── 4. Cancel ──
  console.log("4. Cancel");
  const mk4 = w.mark();
  R('anChoreAdd("' + AN.max + '"); hhAdd.label="half typed";'); R("hcClose()"); p = page(AN.max);
  ok("✕ on the card: closed, nothing written", !/ce-sheet open/.test(p) && writesOf(w, mk4).length === 0);
  ok("…the draft forgets Max and the 🐾 area", R("hhAdd.animal===undefined&&hhAdd.area===''") === true);
  R('anChoreAdd("' + AN.max + '")'); R('mpSubView="house"; hcAdd()');
  ok("Household's own ＋ Add, even with an animal's draft open: no animal on the draft", R("hcId==='__add'&&hhAdd.animal===undefined") === true);
  R("hcClose()"); page("");
  ok("…and the Animals page, drawn again, shows no card of Household's", !/ce-sheet open/.test(page("")) && R("anHc") === false);
  ok("a card left open on Household is not drawn over the Animals page", (function () { R('mpSubView="house"; hcAdd()'); const h = page(""); R("hcClose()"); return !/ce-sheet open/.test(h); })());

  // ── 5. a kid's device; a dry run ──
  console.log("5. not Mom; a dry run");
  { const Kd = w.boot("K", "devK", {}); await w.flush(5000); vm.runInContext(HOUSE, Kd.ctx, { filename: "house.js" });
    const mk = w.mark(); Kd.run('anChoreAdd("' + AN.rex + '")');
    ok("a kid's device: anChoreAdd does nothing (no card, no write)", Kd.run("typeof hcId==='undefined'||hcId===''") === true && writesOf(w, mk).length === 0);
    ok("…and there is no ＋ Chore to tap (the page is Mom only)", !/anChoreAdd/.test(draw(Kd, AN.rex))); }
  { const D = w.boot("D", "devD", { mom: true }); await w.flush(5000); vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); D.ctx.location.search = "?dryrun=1";
    D.run('var _gid=document.getElementById.bind(document); document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_gid(id); };');
    const before = J(w.get("")), mk = w.mark();
    D.run('anChoreAdd("' + AN.rex + '"); hhAdd.label="Dry dog chore"; hhAdd.who="kid_a"; hhAdd.slot="chores"; hhAdd.cad="daily";'); const r = D.run("hcAddSave()"); await w.flush(5000);
    ok("?dryrun=1: ＋ Chore and Save write nothing; the database byte for byte the same", !!r && writesOf(w, mk).length === 0 && J(w.get("")) === before, writesOf(w, mk)); }

  // ── 6. 🦗 ──
  console.log("6. 🦗");
  const kinds = JSON.parse(R('JSON.stringify(AN_KINDS.map(function(k){ return k[0]; }))'));
  ok("🦗 is in the emoji row once, right after 🦎; 🐸 still right before the 🐾 catch-all", kinds.filter(k => k === "🦗").length === 1 && kinds[kinds.indexOf("🦎") + 1] === "🦗" && kinds[kinds.length - 1] === "🐾" && kinds[kinds.length - 2] === "🐸", kinds);
  R("anAddToggle()");
  ok("…offered in ＋ Add an animal", /onclick="anFormEmoji\('🦗'\)"[^>]*>🦗</.test(page("")));
  const cr = call('anAddSave("Chirpy","🦗")'); await w.flush(0);
  ok("…saved as 🦗 (one set of the new animal)", cr.r && cr.w.length === 1 && w.get("household/animals/" + cr.r + "/emoji") === "🦗" && /🦗 Chirpy/.test(page("")));
  const g = l => R('anGuess({label:' + J(l) + '})');
  ok("the guess: cricket / crickets → Chirpy", ["Feed the crickets", "Mist the cricket bin"].every(l => g(l) === cr.r), ["Feed the crickets", "Mist the cricket bin"].map(g));
  ok("…a gecko chore is still Spot's", g("Wipe the gecko glass") === AN.spot);

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
