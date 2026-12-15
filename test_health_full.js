/*
 * ❤️ HEALTHFULL — ⚙ All chore options on ＋ Add health item (his ask 2026-12-15: "I want to be able to add a health or pet chore that
 * has all of the options as other chores"). health.js HEALTHFULL (hadjAllOpts, hadjFullHTML, hadjFullDone), the button on the short
 * ＋ Add health item card, and hpgRender's two insertions. A pet chore already opens the full card (test_animal_chore_add.js).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad), Take over on.
 *   0. the code: his words and the date; the open / close taps write nothing; inside HEALTHADJ (so health_adjust_out.js takes it out).
 *   1. ＋ Add health item: the short card has ⚙ All chore options; the tap writes nothing and swaps to Household's ＋ Add a chore card
 *      over the Health page, with the name typed, the person and Area 🧼 Health kept, and every chore option on it.
 *   2. Save: ONE set of the new row (Household's own save), area health, with an option the short card does not have; the card
 *      closes; the item is on that person's Health page and on their list.
 *   3. Cancel: nothing written; the draft forgets 🧼 Health; Household's own ＋ Add then starts with no Health area.
 *   4. a kid's device: no button, the tap does nothing. A copied "every N days" draft: no button (it keeps its N).
 * run: node test_health_full.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HAO = require(path.join(__dirname, "test_fixtures", "health_adjust_out.js"));
const INDEX = path.join(__dirname, "index.html");
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };

// ── 0. the code ──
console.log("0. the code");
const BLK = HJS.slice(HJS.indexOf("// HEALTHFULL_START"), HJS.indexOf("// HEALTHFULL_END"));
ok("one HEALTHFULL block, with his words and the date", count(HJS, "// HEALTHFULL_START") === 1 && count(HJS, "// HEALTHFULL_END") === 1 && /2026-12-15/.test(BLK) && /I want to be able to add a health or pet chore that\n\/\/ has all of the options as other chores/.test(BLK));
ok("the block writes nothing (no db, no _hhWrite, no set / update)", BLK.length > 500 && !/\bdb\b|_hhWrite|\.set\(|\.update\(|\.remove\(/.test(code(BLK)));
ok("hadjAllOpts is Mom only, Take over on (hadjOk)", /function hadjAllOpts\(\)\{ if\(!hadjOk\(\)/.test(BLK));
ok("it sits inside HEALTHADJ, so health_adjust_out.js takes it out with the rest", HJS.indexOf("// HEALTHADJ_START") < HJS.indexOf("// HEALTHFULL_START") && HJS.indexOf("// HEALTHFULL_END") < HJS.indexOf("// HEALTHADJ_END") && !/hadjFull|HEALTHFULL|hadjAllOpts/.test(HAO.outHealth(HJS)));
ok("the full card keeps its scroll place on a redraw (hadjKeep → hcKeep, CLAUDE.md: a tap never jumps a list back to the top)", /function hadjKeep\(el\)\{[^\n]*if\(hadjFull&&typeof hcKeep==="function"\) hcKeep\(el\);/.test(HJS));
ok("no 🔀", HJS.indexOf("\u{1F500}") < 0);

const SETV = 'haMomOn(); tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
const writesOf = (w, m) => w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
(async function () {
  const T0 = Date.now();
  const w = await HW.world({ household: HW.household("on"), index: INDEX });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB", { kid: "kid_b" });
  await w.flush(60000); await w.at(2026, 11, 20, 8, 0);
  [A, B].forEach(D => { vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); vm.runInContext(HJS, D.ctx, { filename: "health.js" }); });
  const R = e => A.run(e);
  R('var _gid=document.getElementById.bind(document); document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_gid(id); };');   // the draft's fields are read from hhAdd
  const draw = (D, who) => { const c = D.ctx.document.getElementById("content"); c.innerHTML = ""; D.run(SETV + 'mpSubView="health"; hpgWho="' + who + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
  const page = who => draw(A, who);
  const call = e => { const mk = w.mark(); const r = R("JSON.stringify(" + e + ")"); return { r: r === undefined ? null : JSON.parse(r), w: writesOf(w, mk) }; };
  const card = h => between(h, '<div class="ce-sheet open"', "");

  // ── 1. the swap ──
  console.log("1. ＋ Add health item ▸ ⚙ All chore options");
  page("kid_b"); await w.flush(5000);   // the chore history (the 28 dots) loads on the first draw
  let p = page("kid_b");
  ok("kid_b's Health page has ＋ Add health item", /onclick="hadjAdd\('kid_b'\)"/.test(p));
  const mk1 = w.mark();
  R("hadjAdd('kid_b')"); p = page("kid_b");
  ok("the short card: ＋ Add health item, with ⚙ All chore options beside Cancel and Save", /＋ Add health item/.test(card(p)) && /onclick="hadjAllOpts\(\)"[^>]*>⚙ All chore options</.test(card(p)) && /hadjSave\(\)/.test(card(p)), card(p).slice(-700));
  ok("…the short card has no room, level, clock time or who-else on it", !/Clock time|Who else can do it|>Level</.test(card(p)));
  R('hhAdd.label="Take allergy pill"; hhAdd.emoji="💊";');
  R("hadjAllOpts()"); p = page("kid_b");
  const c1 = card(p);
  ok("the tap (and opening the short card) wrote nothing", writesOf(w, mk1).length === 0, writesOf(w, mk1));
  ok("…one card is open: Household's ＋ Add a chore, over kid_b's Health page", count(p, 'class="ce-sheet open"') === 1 && /＋ Add a chore/.test(c1) && !/＋ Add health item</.test(c1) && /✅ Daily health/.test(p.slice(0, p.indexOf('<div class="ce-sheet open"'))), c1.slice(0, 300));
  ok("…the draft kept: the name, the emoji, kid_b, area health, a repeating chore", J(JSON.parse(R('JSON.stringify({l:hhAdd.label,e:hhAdd.emoji,w:hhAdd.who,a:hhAdd.area,k:hhAdd.kind})'))) === J({ l: "Take allergy pill", e: "💊", w: "kid_b", a: "health", k: "chore" }) && /value="Take allergy pill"/.test(c1));
  ok("…its Area is 🧼 Health, lit", /class="ce-chip sel"[^>]*>🧼 Health</.test(c1), (c1.match(/<button[^>]*>🧼 Health<\/button>/) || [""])[0]);
  ok("…every chore option is on it: what Household's ＋ Add a chore has: room, level, how often with One time, time of day, who, who else, Save", ["Room", "Level", "How often", ">One time<", "Time of day", "Usually", "Who else can do it", "hcAddSave()"].every(x => c1.indexOf(x) >= 0), ["Room", "Level", "How often", ">One time<", "Time of day", "Usually", "Who else can do it", "hcAddSave()"].filter(x => c1.indexOf(x) < 0));
  ok("…the state: the short card is closed, the full one is this page's", R("hadjId===''&&hadjFull===true&&hcId==='__add'") === true);

  // ── 2. Save ──
  console.log("2. Save");
  R('hhAdd.cad="wk:2"; hhAdd.can={kid_c:true};');   // Wednesdays, and kid_c can do it too: "who else" is not on the short card
  const s2 = call("hcAddSave()"), id2 = s2.r; await w.flush(0);
  const row = w.get("household/jobs/" + id2);
  ok("ONE write: a set of household/jobs/<new id>", id2 && s2.w.length === 1 && s2.w[0].op === "set" && s2.w[0].path === "household/jobs/" + id2, s2.w);
  ok("…the row: Take allergy pill, kid_b, Wednesdays, area health, kid_c can do it too", row && row.label === "Take allergy pill" && row.who === "kid_b" && row.cad === "wk:2" && row.area === "health" && row.status === "active" && J(row).indexOf("kid_c") > 0, row);
  p = page("kid_b");
  ok("…the card is closed; the draft forgets 🧼 Health", !/ce-sheet open/.test(p) && R("hadjFull===false&&hhAdd.area===''&&hcId===''") === true, R("JSON.stringify([hadjFull,hhAdd.area,hcId])"));
  ok("…it is on kid_b's Health page (✅ Daily health)", /Take allergy pill/.test(between(p, "✅ Daily health", 'id="hpg-cards"')));
  const L = HW.lists(A), onB = Object.keys(L).filter(k => /\/raw$/.test(k) && J(L[k]).indexOf('"Take allergy pill"') >= 0);
  ok("…and on kid_b's own list, nobody else's", onB.length > 0 && onB.every(k => /\/kid_b\//.test(k)), onB);

  // ── 3. Cancel ──
  console.log("3. Cancel");
  const mk3 = w.mark();
  R("hadjAdd('mom')"); R('hhAdd.label="half typed";'); R("hadjAllOpts()"); p = page("mom");
  ok("Mom's page: the full card opens for Mom, Area 🧼 Health", /＋ Add a chore/.test(card(p)) && R("hhAdd.who==='mom'&&hhAdd.area==='health'") === true);
  R("hcClose()"); p = page("mom");
  ok("✕ on the card: closed, nothing written", !/ce-sheet open/.test(p) && writesOf(w, mk3).length === 0, writesOf(w, mk3));
  ok("…the draft forgets 🧼 Health", R("hadjFull===false&&hhAdd.area===''") === true);
  R('mpSubView="house"; hcAdd()');
  ok("Household's own ＋ Add afterwards: no Health area on the draft", R("hcId==='__add'&&hhAdd.area===''") === true);
  R("hcClose()");

  // ── 4. who can, and the copied draft ──
  console.log("4. a kid's device · a copied every-N draft");
  const mk4 = w.mark();
  B.run("hadjAdd('kid_b')"); B.run("hadjId='__add'"); B.run("hadjAllOpts()");
  ok("a kid's device: the tap does nothing (no card of the page's, nothing written)", B.run("hadjFull===false") === true && !/hadjAllOpts/.test(draw(B, "kid_b")) && writesOf(w, mk4).length === 0);
  B.run("hadjId=''");
  R("hadjAdd('kid_a')"); R('hadjCad="every:3"'); p = page("kid_a");
  ok("a copied \"every N days\" draft: no ⚙ All chore options (Save here keeps its N), and the tap does nothing", /＋ Add health item/.test(card(p)) && !/hadjAllOpts/.test(card(p)) && (R("hadjAllOpts()"), R("hadjFull===false&&hadjId==='__add'")) === true);
  R("hadjClose()");

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
