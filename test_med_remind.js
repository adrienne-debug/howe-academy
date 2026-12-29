/*
 * 💊 MEDREMIND — Health slice 7 of PLAN_health_category_2026-11-17.md: reminders, "after another medicine", a course that ends
 * itself (her "start those other 9", 2026-12-05). The slice row: you see "The 🔴 Now row, the ding, the line on the list page";
 * it saves "nothing new". Her answers 2026-11-18: "every N hours" counts from when the last one was really taken; a kid taps
 * Taken only where she switched that on for that medicine.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up family (kid_a … kid_d), with eight
 * devices on ONE in-memory database: Mom's (the Mom switch on), a kid's own tablet (kcKid, no Mom switch), Dad's link
 * (?kiosk=dad), the LG TV (light mode, Mom switch on), a General tablet (kiosk, Mom switch on), a Mom device in a family
 * with ❤️ Health switched off, and a plain device (no Mom switch, no kid picked). The sandbox has no <script>
 * loader, so each device's haLazyLoad("meds") is answered by running meds.js a moment later, as the browser would, and every
 * ask is recorded: that is how the test sees which devices ever fetch the medicine record. Every medicine is a made-up
 * placeholder ("Placeholder A") with made-up hours; no real medicine, amount or family name appears.
 * Then the same checks run again against planted faults (meds.js or index.html changed one way each); every fault must be caught.
 *   run: node test_med_remind.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const P = require(path.join(__dirname, "perf_budget_measure.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const MEDS = fs.readFileSync(path.join(__dirname, "meds.js"), "utf8");
const SELF = fs.readFileSync(__filename, "utf8");
const J = JSON.stringify;
const count = (s, x) => s.split(x).length - 1;
const hm = (iso, h, m, s) => { const d = new Date(iso + "T12:00:00"); d.setHours(h, m, s || 0, 0); return d.getTime(); };
const D1 = "2026-11-10", D2 = "2026-11-11", D3 = "2026-11-12";

function checker(quiet) {
  const r = { pass: 0, fail: 0, failed: [] };
  r.ok = (n, c, x) => { if (c) { r.pass++; if (!quiet) console.log("  ok  - " + n); } else { r.fail++; r.failed.push(n); if (!quiet) console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 600) + ")" : "")); } };
  return r;
}
const codeOnly = s => P.scanJs(s).cm;   // comments blanked
const blockOf = s => { const a = s.indexOf("// MEDREMIND_START"), b = s.indexOf("// MEDREMIND_END\n"); return (a >= 0 && b > a) ? s.slice(a, b + 16) : ""; };
const hookLines = s => s.split("\n").filter(l => l.indexOf("// 💊 MEDREMIND") >= 0);
// everything this slice wrote: both blocks, the three hook lines in index.html, and meds.js's lines tagged /*MEDREMIND*/
const sliceCode = (mjs, idx) => blockOf(idx) + "\n" + hookLines(idx).join("\n") + "\n" + blockOf(mjs) + "\n" + mjs.split("\n").filter(l => /\/\*MEDREMIND/.test(l)).join("\n");
// MEDREMIND taken out of index.html (the block and its three whole lines): the tree before this slice
const outIdx = s => s.replace(/^\/\/ MEDREMIND_START[\s\S]*?^\/\/ MEDREMIND_END\n/m, "").replace(/^[^\n]*\/\/ 💊 MEDREMIND[^\n]*\n/gm, "");

// ── the merge base (the tree this branch grew from); the byte-for-byte check runs only while it lacks this slice ──
let BASE_IDX = "";
try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  BASE_IDX = cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { BASE_IDX = ""; }

// The words this slice may put on screen (string literals in its code, tags and styles taken off). A reviewed list: anything
// else, a medicine's name above all, fails. Her own words for a medicine come from the database, never from the code.
const WORDS = ("add after all another anyway count day days done due earlier end every finished first function gap hb health hour hours how is " +
  "kids medkid undefined value wellness kidtap last list long med medicine meds mom needed not note now on only other pick record schedule see set starts taken than ticked the this " +
  "time times type until waits what when yet you").split(" ");
function screenWords(code) {
  const lits = []; codeOnly(code).replace(/'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"/g, (m, a, b) => { lits.push(a != null ? a : b); });
  const t = lits.join(" ").replace(/style="[^"]*"?/g, " ").replace(/<[^<>]*>/g, " ").replace(/[a-z-]+:[^;'" ]*;?/gi, " ");
  const w = {}; t.replace(/[A-Za-z][A-Za-z']*/g, x => { w[x.toLowerCase()] = 1; });
  return { words: Object.keys(w).sort(), digits: t.match(/\S*\d\S*/g) || [] };
}

// ══ static checks on the source text ══
function staticChecks(T, mjs, idx) {
  const B = blockOf(idx), MB = blockOf(mjs), H = hookLines(idx), ALL = sliceCode(mjs, idx);
  T.ok("the MEDREMIND block is in index.html once, citing her words, the plan and 2026-12-05",
    B.length > 600 && count(idx, "// MEDREMIND_START") === 1 && count(idx, "// MEDREMIND_END") === 1 && /2026-12-05/.test(B) && B.indexOf("PLAN_health_category_2026-11-17") > 0 && B.indexOf("A row\n//   in 🔴 Now on Home Base") > 0);
  T.ok("meds.js carries its own MEDREMIND block citing her answers (2026-11-18) and the slice row (saves \"nothing new\")",
    MB.length > 3000 && count(mjs, "// MEDREMIND_START") === 1 && /2026-11-18/.test(MB) && MB.indexOf('saves "nothing new"') > 0);
  T.ok("four hook lines in index.html (Home Base alerts, the 🔴 Now card, a kid's list page, Kids' Corner), each typeof-guarded and writing nothing",
    H.length === 4 && H.every(l => /typeof mr(Alerts|NowHTML|LineHTML|CornerHTML)==="function"/.test(l)) && H.every(l => !/\bdb\b|HA_LS|\.set\(|\.update\(|\.remove\(/.test(l)), H.length);
  T.ok("the index.html block writes nothing and keeps nothing on the device; its one read is a kid's own short list, wellness/medKid/<kid> (MEDKID 2026-12-24)",
    count(codeOnly(B), "db.ref(") === 1 && B.indexOf('db.ref("wellness/medKid/"+k)') > 0 && count(codeOnly(B), ".on(") === 1 && !/\.once\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(codeOnly(B)) && /haLazyLoad\("meds"\)/.test(B));
  T.ok("the record loads only where Mom mode is really on: not a kiosk or Dad's link (hbNotMomDevice), not the LG TV, and only with ❤️ Health on",
    /function mrHere\(\)\{ try\{ return !hbNotMomDevice\(\)&&momHereReal\(\)&&!\(typeof lgLite==="function"&&lgLite\(\)\)&&areaOn\("health"\); \}catch\(e\)\{ return false; \} \}/.test(B));
  const code = codeOnly(mjs);
  const sites = code.match(/db\.ref\([^;]*?\)\.(set|update|remove|transaction|push)\(/g) || [];
  T.ok("reminders save nothing: meds.js saves at slice 6's 7 places, MEDKID's one (wellness/medKid) and MEDDAD's one (wellness/medDad), and its MEDREMIND block has no db at all",
    sites.length === 9 && ["medKid", "medDad"].every(n => sites.filter(x => x === 'db.ref("wellness/' + n + '").update(').length === 1) && !/\bdb\b/.test(codeOnly(MB)), sites);
  T.ok("five listeners in meds.js: a parent's four (meds, medLog, medKid, medDad) and MEDKID's one, per marked medicine", (code.match(/\.on\(/g) || []).length === 5);
  T.ok("one timer, no repeating interval (perf budget)", !/setInterval/.test(codeOnly(ALL)) && count(codeOnly(MB), "setTimeout(") === 1);
  // no medicine name or number anywhere in the code
  const sw = screenWords(ALL), extra = sw.words.filter(w => WORDS.indexOf(w) < 0);
  T.ok("no medicine name in the code: every word it can put on screen is on the reviewed list", extra.length === 0, extra);
  T.ok("no number in any on-screen words of this slice (no dose, no hours, no gap)", sw.digits.length === 0, sw.digits);
  const DOSE = /\d\s*(mg|mcg|ml|tablets?|pills?|capsules?|drops?|puffs?|units?|tsp|tbsp|teaspoons?|cc)\b/i;
  T.ok("no amount anywhere (a number with a dose word) in meds.js, the block or this test", !DOSE.test(mjs) && !DOSE.test(B) && !DOSE.test(SELF.replace(/const DOSE = [^\n]*\n/, "")));
  T.ok("every box starts empty, the new two included (medBlank: gap \"\" and after \"\")",
    /function medBlank\(who\)\{ return \{id:null,who:who,what:"",how:"",every:"",gap:"",after:"",times:\[""\],long:"",days:"",end:"",note:"",kidTap:false,err:""\}; \}/.test(mjs));
  T.ok("no pick-list (<select>/<option>), no placeholder text: the other medicine is picked from the person's own list",
    !/<select|<option|datalist|placeholder/i.test(codeOnly(mjs)));
  T.ok("no em dash, no ?. / ?? in this slice's code", !/—|\\u2014|&mdash;/.test(codeOnly(ALL)) && !/\?\.[A-Za-z_$(\[]|\?\?/.test(codeOnly(ALL)));
  const grow = Buffer.byteLength(idx) - Buffer.byteLength(outIdx(idx));
  T.ok("index.html grows under 5 KB (" + grow + " bytes; the plan's estimate was 3 to 5 KB): the rest is in meds.js", grow > 0 && grow < 5120, grow);
  if (BASE_IDX && BASE_IDX.indexOf("// MEDREMIND_START") < 0)
    T.ok("taken out, index.html is the merge base's byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(idx) === BASE_IDX   /* the Health wave bundle (2026-12-08) */);
  return grow;
}

// ══ the sandbox world ══
const tmpFiles = [];
function tmpIndex(text, tag) { const p = path.join(os.tmpdir(), "medrem_" + tag + "_" + process.pid + "_" + tmpFiles.length + ".html"); fs.writeFileSync(p, text); tmpFiles.push(p); return p; }
async function world(idxPath, mjs) {
  const clock = S.makeClock(hm(D1, 7, 0)); clock.boot = clock.now;
  const sched = S.makeScheduler(clock);
  const db = S.makeDb(JSON.parse(J(FX.db)), clock, sched);
  const dev = (name, id) => { const X = S.bootDevice({ name, dev: id, db, clock, sched, family: FX.family, indexPath: idxPath });
    X.set("__MEDSRC", mjs);
    X.run('__HARNESS_NO_RENDER=true; tab="kids"; var __toasts=[], __conf=[], __confAns=true, __asked=[], __ding=0;' +
      'gwShowToast=function(s){ __toasts.push(String(s)); }; confirm=function(s){ __conf.push(String(s)); return __confAns; }; hbDing=function(){ __ding++; };' +
      'haLazyLoad=(function(orig){ return function(n){ __asked.push(n); if(n!=="meds") return orig(n); return new Promise(function(res){ setTimeout(function(){ if(!haLazyReady("meds")) (0,eval)(__MEDSRC); res(true); },50); }); }; })(haLazyLoad);');
    return X; };
  return { db, clock, sched, dev, flush: async ms => { await sched.run(clock.now + (ms == null ? 1500 : ms)); }, at: async (iso, h, m, s) => { await sched.run(hm(iso, h, m, s)); },
    mark: () => db.log.length, since: m => db.log.slice(m).map(l => ({ op: l.op, path: l.path, dev: l.dev, keys: l.keys })) };
}
const medsOf = W => W.db.get("wellness/meds") || {};
const idOf = (W, what) => Object.keys(medsOf(W)).find(id => medsOf(W)[id].what === what);
const TARGET = /^wellness\/(meds\/m[a-z0-9]+(\/stopped)?|medLog\/m[a-z0-9]+\/t[a-z0-9]+|medKid(\/kid_b(\/m[a-z0-9]+)?)?|medDad)$/;
// what a device paints: Home Base's alert list (after every repaint), the 🔴 Now card, a kid's list page line
const kidReads = W => W.db.listeners.filter(l => l.dev === "dev_kid" && /^wellness(\/med|$)|^$/.test(l.path)).map(l => l.path).sort();
const PAINT = 'hbAlertItems(); mrNowHTML(); mrLineHTML("kid_b"); mrLineHTML("kid_a")';

async function scenario(T, mjs, idxPath) {
  const W = await world(idxPath, mjs);
  const A = W.dev("mom", "dev_mom"), K = W.dev("kid", "dev_kid"), Dd = W.dev("dad", "dev_dad"), TV = W.dev("tv", "dev_tv"), G = W.dev("gen", "dev_gen");
  A.momOn(); K.run('haMomOff(); kcKid="kid_b"'); Dd.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad")');
  TV.momOn(); TV.run('_lgLiteOn=true'); G.momOn(); G.run('HA_LS.setItem("ha_kiosk","general")');
  const HO = W.dev("mom-noh", "dev_mom_noh"); HO.momOn();   // a family with ❤️ Health switched off
  const PL = W.dev("plain", "dev_plain"); PL.run('haMomOff()');   // a plain device: no Mom switch, no kiosk, no kid picked
  const OTHERS = [["a kid's tablet", K], ["Dad's link", Dd], ["the LG TV (Mom switch on)", TV], ["a General tablet (Mom switch on)", G], ["a Mom device with ❤️ Health switched off", HO], ["a plain device (no Mom switch, no kid)", PL]];
  await W.flush(3000);
  HO.run('PAGES=Object.assign({},PAGES,{health:false})');
  T.ok("(set-up) Mom's device is in Mom mode; the kid's is not; Dad's link, the TV and the General tablet are what they say",
    A.run("momHereReal()&&!hbNotMomDevice()") && K.run("!momHereReal()&&kcKid==='kid_b'") && Dd.run("_kioskD()") && TV.run("lgLite()&&momHereReal()") && G.run("_kioskR()&&momHereReal()") && HO.run('momHereReal()&&!areaOn("health")'));

  // ── 1 · where the medicine record loads ──
  [A, K, Dd, TV, G, HO, PL].forEach(X => X.run(PAINT)); await W.flush(500); [A, K, Dd, TV, G, HO, PL].forEach(X => X.run(PAINT)); await W.flush(500);
  T.ok("Mom's device: the first paint asks for meds.js once, and it lands (medDueList is there)", J(A.run("__asked")) === J(["meds"]) && A.run('typeof medDueList') === "function");
  OTHERS.forEach(([n, X]) => T.ok(n + ": never asks for meds.js, has no medicine code, and answers nothing", J(X.run("__asked")) === "[]" && X.run('typeof medDueList') === "undefined" && X.run('mrLineHTML("kid_b")') === "" && X.run("mrNowHTML().n") === 0 && X.run('mrAlerts().length') === 0, X.run("__asked")));
  T.ok("…and no device but Mom's reads wellness/meds or wellness/medLog", W.db.listeners.filter(l => /^wellness\/med/.test(l.path)).every(l => l.dev === "dev_mom" || (l.dev === "dev_kid" && l.path === "wellness/medKid/kid_b")) && W.db.listeners.filter(l => l.dev === "dev_mom" && /^wellness\/med/.test(l.path)).length === 4);

  // ── 2 · entering: the "after another" choice; every box empty ──
  A.run('medAdd("kid_b")');
  T.ok("the form starts empty, the hours-after box and the other-medicine pick too", A.run("medF.gap") === "" && A.run("medF.after") === "" && !/ checked/.test(A.run("medFormHTML()")) && A.run("medFormHTML()").indexOf("hours after another medicine on this list") > 0 && A.run("medFormHTML()").indexOf("Add the other medicine first.") > 0);
  A.run('medFCancel()');
  const add = (who, f) => A.run('medAdd(' + J(who) + '); ' + Object.keys(f).map(k => 'medFSet(' + J(k) + ',' + J(f[k]) + ');').join(" ") + (f.times ? '' : '') + ' medSave()');
  add("kid_b", { what: "Placeholder A", how: "every", every: "4", long: "open" });
  A.run('medAdd("kid_a"); medFSet("what","Placeholder B"); medFSet("how","times"); medFTime(0,"09:00"); medFTimeAdd(); medFTime(1,"15:00"); medFSet("long","days"); medFSet("days","2"); medSave()');
  await W.flush(500);
  const IA = idOf(W, "Placeholder A"), IB = idOf(W, "Placeholder B");
  A.run('medAdd("kid_b")');
  T.ok("the other medicine is picked from that person's own list only (Kid B's, not Kid A's)", J(A.run("medAfterChoices(medF)")) === J([IA]) && A.run("medFormHTML()").indexOf('value="' + IA + '"') > 0 && A.run("medFormHTML()").indexOf("Placeholder B") < 0);
  const errs = A.run('(function(){ var o=[]; medFSet("what","Placeholder C"); medFSet("how","after"); medFSet("long","open"); medSave(); o.push(medF.err); medFSet("gap","2"); medSave(); o.push(medF.err); return o; })()');
  T.ok("saving asks for the hours, then for the other medicine (nothing is filled in for her)", J(errs) === J(["Type the hours.", "Pick the other medicine."]), errs);
  A.run('medFSet("after",' + J(IA) + '); medSave()');
  add("kid_b", { what: "Placeholder D", how: "every", every: "3", long: "open", kidTap: true });
  await W.flush(500);
  const IC = idOf(W, "Placeholder C"), ID = idOf(W, "Placeholder D");
  T.ok("saved as her words: {how:\"after\", after:<the other's id>, gap:2} on the medicine itself, nothing else new", !!IC && medsOf(W)[IC].how === "after" && medsOf(W)[IC].after === IA && medsOf(W)[IC].gap === 2 && medsOf(W)[IC].every == null);
  A.run('medEdit(' + J(IA) + ')');
  T.ok("two medicines can never wait for each other: editing A, C (which waits for A) is not offered", A.run("medAfterChoices(medF)").indexOf(IC) < 0 && A.run("medAfterChoices(medF)").indexOf(ID) >= 0);
  A.run('medFCancel()');
  T.ok("before A is taken, C waits: no due time, and the card says so in her words", A.run('medNextDue(' + J(IC) + ')') === null && A.run('medCardHTML("kid_b")').indexOf("Waits until Placeholder A is taken.") > 0 && A.run('medCardHTML("kid_b")').indexOf("2 hours after Placeholder A") > 0);
  T.ok("nothing is due before any dose: no 🔴 Now row, no line, no alert", A.run("medDueList().length") === 0 && A.run("mrNowHTML().n") === 0 && A.run('mrLineHTML("kid_b")') === "" && A.run("mrAlerts().length") === 0);

  // ── 3 · every N hours, from when it was really taken; after another; set times ──
  await W.at(D1, 8, 0);
  A.run('medTake(' + J(IA) + '); medTake(' + J(ID) + ')'); await W.flush(500);
  T.ok("A taken at 8:00 → next due 12:00 (every 4 hours)", A.run('medNextDue(' + J(IA) + ')') === hm(D1, 12, 0));
  T.ok("…and C gets its time from it: due 10:00 (2 hours after A was taken)", A.run('medNextDue(' + J(IC) + ')') === hm(D1, 10, 0));
  await W.at(D1, 8, 59);
  T.ok("8:59: B's 9:00 dose is not due yet", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IB) < 0);
  const d0 = A.run("__ding");
  await W.at(D1, 9, 0, 2); await W.flush(1000);
  T.ok("9:00: B's set time is due, with its own slot", J(A.run("medDueList()").filter(d => d.id === IB).map(d => d.slot)) === J(["09:00"]));
  T.ok("…the ding plays on Mom's device at that moment, once (her own timer, no tap needed)", A.run("__ding") === d0 + 1, [d0, A.run("__ding")]);
  { const now = A.run("mrNowHTML()");
    T.ok("…the 🔴 Now row on Home Base: who, her words, due 9:00 AM, ✓ Taken", now.n === 1 && now.html.indexOf("💊 Medicine time") > 0 && now.html.indexOf("Kid A · Placeholder B") > 0 && now.html.indexOf("due 9:00 AM") > 0 && now.html.indexOf('data-med-take="' + IB + '|09:00"') > 0, now.html.slice(0, 300)); }
  T.ok("…the alert list carries it (kind med, one key per dose) and the red-number list has a 💊 Medicine time group",
    A.run('hbAlertItems().filter(function(x){ return x.kind==="med"; }).map(function(x){ return x.key; })').join() === "med:" + IB + "@" + hm(D1, 9, 0) && A.run('HB_LIST_GROUPS.map(function(g){ return g[1]; })').indexOf("💊 Medicine time") >= 0);
  for (let i = 0; i < 3; i++) { A.run("hbAlertsTick()"); }
  T.ok("…a dose dings once: more paints do not ding it again", A.run("__ding") === d0 + 1);
  OTHERS.forEach(([n, X]) => { X.run(PAINT); X.run("hbAlertsTick()"); });
  await W.flush(300); K.run(PAINT); K.run("hbAlertsTick()");
  T.ok("MEDKID: D is marked for Kid B, so Kid B's tablet fetched meds.js and reads D and D's ticks, one path each: not the list, not A, B or C", K.run("__asked").length > 0 && K.run("__asked").every(x => x === "meds") && J(kidReads(W)) === J(["wellness/medKid/kid_b", "wellness/medLog/" + ID, "wellness/meds/" + ID]) && J(K.run("Object.keys(medData.meds)")) === J([ID]), kidReads(W));
  T.ok("…and nothing on the kid's tablet, Dad's link, the TV or the General tablet: no ding, no row, no line", OTHERS.every(([n, X]) => X.run("__ding") === 0 && X.run('mrLineHTML("kid_a")') === "" && X.run("mrNowHTML().n") === 0));
  // the fix: when it was really taken
  const e8 = Object.keys(W.db.get("wellness/medLog/" + IA) || {})[0];
  A.run('medFixTime(' + J(IA) + ',' + J(e8) + ',"07:30")'); await W.flush(500);
  T.ok("Mom fixes A's 8:00 to 7:30 → A is now due 11:30, counted from the real time", A.run('medNextDue(' + J(IA) + ')') === hm(D1, 11, 30));
  T.ok("…and C (2 hours after A) moves to 9:30 with it", A.run('medNextDue(' + J(IC) + ')') === hm(D1, 9, 30) && A.run("medDueList().map(function(d){ return d.id; })").indexOf(IC) < 0);
  A.run('medTake(' + J(IB) + ',"09:00")'); await W.flush(500);
  T.ok("B ticked for 9:00 → B is not due; its next is 3:00 PM", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IB) < 0 && A.run('medNextDue(' + J(IB) + ')') === hm(D1, 15, 0));
  await W.at(D1, 9, 30, 2); await W.flush(1000);
  T.ok("9:30: C is due, and its ding plays (B at 9:00, C at 9:30: two doses, two dings)", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IC) >= 0 && A.run("__ding") === d0 + 2, A.run("__ding"));
  { const line = A.run('mrLineHTML("kid_b")');
    T.ok("Kid B's list page, on a parent's device: the line names C with ✓ Taken (a parent may tap it)", line.indexOf('data-med-line="kid_b"') > 0 && line.indexOf("Placeholder C") > 0 && line.indexOf('data-med-take="' + IC + '"') > 0, line.slice(0, 300)); }
  await W.at(D1, 9, 40);
  A.run('medTake(' + J(IC) + ')'); await W.flush(500);
  T.ok("C taken at 9:40 → C waits again until A's next dose (no due time; the card says it waits)", A.run('medNextDue(' + J(IC) + ')') === null && A.run('medCardHTML("kid_b")').indexOf("Waits until Placeholder A is taken.") > 0);
  await W.at(D1, 9, 45);
  A.run('__conf=[]; __confAns=false'); const r1 = A.run('medTake(' + J(IC) + ')'); A.run('__confAns=true');
  T.ok("a tap on C while it waits asks her own question first (\"Earlier than the time you set\")", r1 === false && J(A.run("__conf")) === J(["Earlier than the time you set. Record anyway?"]));
  await W.at(D1, 11, 30, 2); await W.flush(1000);
  T.ok("11:30: A is due (from the fixed 7:30), and its ding plays (D came due at 11:00 with its own: four doses, four dings)", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IA) >= 0 && A.run("__ding") === d0 + 4, A.run("__ding"));
  await W.at(D1, 12, 30);
  A.run('medTake(' + J(IA) + ')'); await W.flush(500);
  T.ok("A taken late, at 12:30 → its next is 4:30 PM (a late dose moves the next one later)", A.run('medNextDue(' + J(IA) + ')') === hm(D1, 16, 30));
  T.ok("…and C now waits 2 hours from that: due 2:30 PM", A.run('medNextDue(' + J(IC) + ')') === hm(D1, 14, 30));

  // ── 4 · Home Base and a kid's list page, drawn by the app itself ──
  await W.at(D1, 14, 31); await W.flush(1000);
  { const hb = A.run('(function(){ __HARNESS_NO_RENDER=false; tab="moms-plan"; mpSubView="plan"; momSchedView=false; var el=document.getElementById("content"); try{ renderMomsPlan(el); }catch(e){ return "THREW "+e.message; } finally { __HARNESS_NO_RENDER=true; } return el.innerHTML; })()');
    T.ok("Home Base draws the 💊 row inside 🔴 Now (C due 2:30 PM, ✓ Taken)", hb.indexOf("Now — needs you") > 0 && hb.indexOf('data-med-due="' + IC + '"') > hb.indexOf("Now — needs you") && hb.indexOf("due 2:30 PM") > 0, hb.slice(0, 200)); }
  { const pg = A.run('(function(){ __HARNESS_NO_RENDER=false; tab="schedule"; kid="kid_b"; day=_todayDay; var el=document.getElementById("content"); try{ renderSchedule(el); }catch(e){ return "THREW "+e.message; } finally { __HARNESS_NO_RENDER=true; tab="kids"; } return el.innerHTML; })()');
    T.ok("Kid B's list page draws the medicine line (not a checklist row)", pg.indexOf('data-med-line="kid_b"') > 0 && pg.indexOf("Placeholder C") > 0, pg.slice(0, 200)); }

  // ── 5 · a course ends itself ──
  await W.at(D2, 9, 0, 2); await W.flush(1000);
  T.ok("day 2 of B's 2 days: its 9:00 is due again", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IB) >= 0);
  A.run('medTake(' + J(IB) + ',"09:00")'); await W.flush(500);
  const mEnd = W.mark();
  await W.at(D3, 9, 0, 2); await W.flush(1000); A.run(PAINT);
  { const card = A.run('medCardHTML("kid_a")');
    T.ok("day 3: B has ended itself: not due, not on the list, under ▸ Finished (1)", A.run("medDueList().map(function(d){ return d.id; })").indexOf(IB) < 0 && card.indexOf('data-med="' + IB + '"') < 0 && card.indexOf("Finished (1)") > 0 && A.run('medCountOf("kid_a")') === 0, card.slice(0, 300));
    A.run('medFoldT("done_kid_a"); medFoldT("rec_kid_a")'); const open = A.run('medCardHTML("kid_a")');
    T.ok("…Finished shows it with its last day; its record stays (its 2 doses)", open.indexOf('data-med-done="' + IB + '"') > 0 && open.indexOf("last day Wed, Nov 11") > 0 && open.indexOf("📜 Record (2)") > 0, open.slice(open.indexOf("Finished"), open.indexOf("Finished") + 400)); }
  T.ok("…and ending wrote nothing: no device saved anything as the course ran out", W.since(mEnd).filter(l => /^wellness/.test(l.path)).length === 0, W.since(mEnd));
  T.ok("…no 🔴 Now row and no Kid A line for it", A.run("mrNowHTML().html").indexOf(IB) < 0 && A.run('mrLineHTML("kid_a")') === "");

  // ── 6 · a kid's device cannot save a dose ──
  { const m = W.mark();
    T.ok("the kid cannot add, change or stop one", K.run('medAdd("kid_b")') === false && K.run('medEdit(' + J(ID) + ')') === false && K.run('medStop(' + J(ID) + ')') === false && K.run('medSave()') === false);
    await W.at(D3, 16, 31); await W.flush(500);
    const tA = K.run('medTake(' + J(IA) + ')');
    T.ok("…cannot tap Taken for a medicine Mom did not switch on (A): it is not on the tablet at all", tA === false && K.run('medOf(' + J(IA) + ')') === null && K.run('mrLineHTML("kid_b")').indexOf("Placeholder A") < 0);
    T.ok("…even an unmarked medicine forced onto the tablet cannot be tapped, and its line has no name", K.run('(function(){ medData.meds.mforced={who:"kid_b",what:"Placeholder F",how:"times",times:["00:01"],long:"open",start:"'+D3+'"}; var r=[medTake("mforced","00:01"),medLineHTML("kid_b")]; delete medData.meds.mforced; return r[0]===false&&r[1].indexOf("See Mom.")>0&&r[1].indexOf("Placeholder F")<0; })()') === true);
    { const pg = K.run('(function(){ __HARNESS_NO_RENDER=false; tab="kids"; var el={innerHTML:""}; try{ renderKidsCorner(el); }catch(e){ return "THREW "+e.message; } finally { __HARNESS_NO_RENDER=true; } return el.innerHTML; })()');
      T.ok("…Kids' Corner draws the line for D once, with ✓ Taken", count(pg, 'data-med-line="kid_b"') === 1 && pg.indexOf("Placeholder D") > 0 && pg.indexOf('data-med-take="' + ID + '"') > 0, pg.slice(0, 200)); }
    T.ok("…the kid's tablet has no red number and no ding for it (those are Mom's)", K.run("mrAlerts().length") === 0 && K.run("__ding") === 0);
    T.ok("…cannot tap for another kid", K.run('medActor(medOf(' + J(IB) + '))') === null);
    T.ok("…nothing was saved by the kid's device", W.since(m).filter(l => l.dev === "dev_kid" && /^wellness/.test(l.path)).length === 0, W.since(m));
    T.ok("(set-up) D is due on the kid's page, and Mom switched D on for Kid B", K.run('medDueList().map(function(d){ return d.id; })').indexOf(ID) >= 0 && medsOf(W)[ID].kidTap === true);
    const tD = K.run('medTake(' + J(ID) + ')'); await W.flush(500);
    T.ok("…only D, which Mom switched on, can be tapped by Kid B: one entry, by the kid", tD === true && W.since(m).filter(l => l.dev === "dev_kid").length === 1 && Object.values(W.db.get("wellness/medLog/" + ID)).some(e => e.by === "kid_b")); }

  // ── 7 · Dad's link, once he opens 💊 Medicines (as slice 6 allows): never a ding ──
  Dd.run('haLazyLoad("meds")'); await W.flush(1000); Dd.run('medCardHTML("dad")'); await W.flush(1000);   // MEDDAD: the file alone reads no list on his link; the page asks
  await W.at(D3, 19, 31); await W.flush(1000); Dd.run(PAINT); Dd.run("hbAlertsTick()");
  T.ok("Dad's link with the medicines open: a dose is due there too, but it never dings", Dd.run("medDueList().length") > 0 && Dd.run("__ding") === 0);

  // ── the hub's ask (2026-12-07): medicine data stays on parents' devices. After the whole run, the kid's tablet (until meds.js was
  //    forced onto it in 6), the TV, the General tablet, the Health-off Mom device and the plain device never read wellness/meds or medLog
  [K, TV, G, HO, PL].forEach(X => X.run(PAINT));
  T.ok("after the whole run: the TV, the General tablet, the Health-off Mom device and the plain device never read wellness/meds or wellness/medLog, nor asked for meds.js",
    ["dev_tv", "dev_gen", "dev_mom_noh", "dev_plain"].every(d => !W.db.listeners.some(l => l.dev === d && /^wellness(\/med|$)|^$/.test(l.path))) && [TV, G, HO, PL].every(X => J(X.run("__asked")) === "[]"));
T.ok("…and the kid's tablet still reads only its own short list, D and D's ticks", J(kidReads(W)) === J(["wellness/medKid/kid_b", "wellness/medLog/" + ID, "wellness/meds/" + ID]), kidReads(W));
  // ── 7b · MEDKID: "after another", another kid picked, the switch off ──
  { A.run('medEdit(' + J(IC) + '); medFSet("kidTap",true); medSave()'); await W.flush(1000);
    T.ok("C (after A) marked too: the tablet reads C and WHEN A was taken, never what A is", J(K.run("Object.keys(medData.meds).sort()")) === J([IC, ID].sort()) && kidReads(W).indexOf("wellness/medLog/" + IA) >= 0 && kidReads(W).indexOf("wellness/meds/" + IA) < 0, kidReads(W));
    T.ok("…and C is due there at the same time as on Mom's device", K.run('medNextDue(' + J(IC) + ')') === A.run('medNextDue(' + J(IC) + ')'));
    K.run('kcKid="kid_a"; mrLineHTML("kid_a")'); await W.flush(500);
    T.ok("another kid picked on that tablet: Kid B's medicines are dropped, and nothing of theirs is read", J(K.run("Object.keys(medData.meds).concat(Object.keys(medData.log))")) === "[]" && J(kidReads(W)) === J(["wellness/medKid/kid_a"]) && K.run('mrLineHTML("kid_b")') === "", kidReads(W));
    K.run('kcKid="kid_b"; mrLineHTML("kid_b")'); await W.flush(500);
    A.run('medStop(' + J(IC) + '); medEdit(' + J(ID) + '); medFSet("kidTap",false); medSave()'); await W.flush(1000);
    T.ok("Mom stops C and switches D off: both leave the short list and the tablet", !(W.db.get("wellness/medKid") || {}).kid_b && J(K.run("Object.keys(medData.meds)")) === "[]" && J(kidReads(W)) === J(["wellness/medKid/kid_b"]), kidReads(W));
    // the switch set before this change: no short list yet; Mom's device makes it by itself
    A.run('medEdit(' + J(ID) + '); medFSet("kidTap",true); medSave()'); await W.flush(500); A.run('db.ref("wellness/medKid/kid_b").remove()'); const m0 = W.mark(); await W.flush(1000);
    T.ok("a medicine already switched on with no short list: Mom's device writes that one leaf", J(W.db.get("wellness/medKid/kid_b")) === J({ [ID]: true }), W.since(m0));
    A.run('db.ref("wellness/medKid/kid_b/'+IA+'").set(true)'); K.run('medKidFeed("kid_b",['+J(IA)+','+J(ID)+'])'); await W.flush(0);
    T.ok("a wrong entry on the short list never shows an unmarked medicine", K.run('medOf('+J(IA)+')') === null);
    await W.flush(1000);
    K.run('haMomOn(); mrOn()'); await W.flush(1000);
    T.ok("Mom's code on that tablet: it reads the whole list from then on, once", K.run("medOn") === true && K.run("Object.keys(medData.meds).length") === Object.keys(medsOf(W)).length && J(kidReads(W).filter(p => !/^wellness\/medKid\//.test(p))) === J(["wellness/medDad", "wellness/medKid", "wellness/medLog", "wellness/meds"]), kidReads(W)); }

  // ── 8 · what was saved ──
  const all = W.db.log.filter(l => /^wellness\/med/.test(l.path)), bad = all.filter(l => !TARGET.test(l.path) || l.whole);
  T.ok("every save in this run (" + all.length + ") was one of slice 6's targeted paths, or MEDKID's or MEDDAD's short list", all.length >= 10 && bad.length === 0, bad);
  const keys = {}; Object.values(medsOf(W)).forEach(m => Object.keys(m).forEach(k => { keys[k] = 1; }));
  T.ok("a medicine's fields are slice 6's plus only after and gap", Object.keys(keys).every(k => ["who", "what", "how", "every", "times", "long", "days", "start", "end", "note", "kidTap", "by", "ts", "edited", "stopped", "after", "gap"].indexOf(k) >= 0), Object.keys(keys));
}

async function runAll(T, mjs, idx) {
  const grow = staticChecks(T, mjs, idx);
  const p = tmpIndex(idx, "run");
  try { await scenario(T, mjs, p); } catch (e) { T.ok("the scenario ran to the end", false, String(e && e.stack || e).slice(0, 600)); }
  return grow;
}

// ══ planted faults: each changes one thing; the checks above must catch every one ══
const FAULTS0 = [
  ["every N hours counts from the tap, not from when it was really taken", "m", "return (h>0&&last)?last.at+h*3600000:null;", "return (h>0&&last)?last.ts+h*3600000:null;"],
  ["an \"after\" medicine forgets it was already taken", "m", "  if(mine&&mine.at>=o.at) return null;", "  if(false) return null;"],
  ["an \"after\" medicine counts from its own last dose", "m", "  return o.at+g*3600000;", "  return (mine?mine.at:o.at)+g*3600000;"],
  ["a set time is due an hour early", "m", "if(d!=null&&d<=now) out.push(", "if(d!=null&&d<=now+3600000) out.push("],
  ["the record loads on any device", "i", "function mrHere(){ try{ return !hbNotMomDevice()&&momHereReal()&&", "function mrHere(){ try{ return true||"],
  ["the record loads on the LG TV", "i", "&&!(typeof lgLite===\"function\"&&lgLite())&&areaOn", "&&areaOn"],
  ["the record loads with ❤️ Health switched off", "i", "lgLite())&&areaOn(\"health\"); }catch(e){ return false; } }", "lgLite()); }catch(e){ return false; } }"],
  ["a course never ends itself", "m", "function medDone(m){ return !!(m&&!m.stopped&&m.end&&medToday()>m.end); }", "function medDone(m){ return false; }"],
  ["a dose never dings", "i", "HB_DING_KINDS.med=1;", ""],
  ["no timer: a dose waits for some other repaint", "m", "  if(next==null) return;\n  try{ medRemT=", "  return;\n  try{ medRemT="],
  ["a medicine's name in the code", "m", ">💊 Medicine time</div>'", ">💊 Zorbexil time</div>'"],
  ["a number filled in for her (the hours-after box)", "m", 'every:"",gap:"",after:""', 'every:"",gap:"2",after:""'],
  ["a kid can tap a medicine Mom did not switch on", "m", "if(m.kidTap===true&&medIsKid(m.who)", "if(medIsKid(m.who)"],
  ["Home Base has no 💊 row", "i", "  try{ if(typeof mrNowHTML===\"function\"){ const _md=mrNowHTML(); nowN+=_md.n; h+=_md.html; } }catch(e){}   // 💊 MEDREMIND: a dose due now, with ✓ Taken\n", ""],
  ["no line on a kid's list page", "i", "if(day===_todayDay&&kid!==\"all\"&&kid!==\"mom\"&&tab!==\"kids\"&&typeof mrLineHTML===\"function\"){ try{ h+=mrLineHTML(kid); }catch(e){} }", ""],
  ["a kid's tablet reads the whole list", "m", "  if(!((typeof momHereReal===\"function\"&&momHereReal())||medParent())) return;", "  "],
  ["a stale short list shows a medicine that is not marked", "m", "if(at===\"meds\"&&!(medKidWho===\"dad\"?medForDad(v):(v&&v.kidTap===true&&v.who===medKidWho))) v=null;", ""],
  ["no line on Kids' Corner", "i", "if(typeof mrCornerHTML===\"function\") h+=mrCornerHTML(k);", ""],
  ["a medicine may wait for one that waits for it", "m", "    if(F.id&&medAfterHits(id,F.id)) return false;\n", ""],
];
const FAULTS = process.env.NOFAULTS ? [] : FAULTS0;   // NOFAULTS=1: the main run only (while writing)

(async () => {
  console.log("the change is where it should be, and the made-up family's eight devices");
  const T = checker(false);
  const grow = await runAll(T, MEDS, SRC);
  console.log("\nplanted faults (" + FAULTS.length + "), each must be caught");
  const F = checker(false); let caught = 0;
  for (const [name, where, find, put] of FAULTS) {
    const src = where === "m" ? MEDS : SRC;
    if (count(src, find) !== 1) { F.ok("fault \"" + name + "\" can be planted (its text is there once)", false, count(src, find)); continue; }
    const fm = where === "m" ? src.replace(find, put) : MEDS, fi = where === "i" ? src.replace(find, put) : SRC;
    const Q = checker(true); await runAll(Q, fm, fi);
    if (Q.fail > 0) caught++;
    F.ok("caught: " + name + (Q.fail ? "  ← " + Q.failed[0] : ""), Q.fail > 0);
  }
  F.ok("all " + FAULTS.length + " planted faults caught (at least 2 asked)", caught === FAULTS.length && caught >= 2, caught);
  tmpFiles.forEach(p => { try { fs.unlinkSync(p); } catch (e) {} });
  console.log("\nindex.html + " + grow + " bytes for MEDREMIND");
  const pass = T.pass + F.pass, fail = T.fail + F.fail;
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
