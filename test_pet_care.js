/*
 * PETCARE: a pet's grooming is easy to set up for any family (Adrienne 2026-12-28: "we need a routine for her to make sure that our hair is
 * done"; "if there's any issues, that would make it easier for another family or whatever, then let's use this as an opportunity to make the
 * app better as well"). index.html PETCARE, house.js PETCARE_UI, one line in sitter.js.
 *
 * The WHOLE app runs in the vm sandbox on a made-up family (kid_a … kid_d, Mom, Dad; kid_d has no chore minutes) with three pets: Biscuit the
 * dog, Pepper the cat, Finley the fish; the household table of test_fixtures/house_world.js, its weeks moved to January 2027.
 *   0. taken out (test_fixtures/pet_care_out.js) = the tree before, byte for byte (before the merge).
 *   a. ✨ Set it up for me ▸ the coat ▸ Save: brush, bath and haircut with their days, turns and how-to, in ONE update; today's lists do not change.
 *   b. lived for 26 weeks: the brushing goes round the children, the bath goes round all five people in order (not two), a bath nobody did waits for the same person.
 *   c. nobody's plan goes over their own minutes on any of those days.
 *   d. a grown-up's turn is on Mom's list and on Dad's. "How?" is on every list, and does not tick the row.
 *   e. a pet job that was one child's takes turns from tomorrow; today's lists stay; its minutes count from then.
 *   f. the pet's page shows every chore with its tag, a cleaning one too, and does not offer it again; a daily pet job starts fresh each day.
 *   g. ＋ Chore from a pet's page has no Room, Area or Level, and can take turns.
 *   h. brushing after the haircut: it waits, and starts the day after the haircut is done.
 *   i. a kid's device sees no set-up and writes nothing. A fish has no grooming. Cats get brush and nails.
 *   j. a family with none of this: 21 stored days, the lists and the Household tabs the same as before.
 * No real family's or pet's names.   run: node test_pet_care.js      (PC_INDEX / PC_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const PCO = require(path.join(__dirname, "test_fixtures", "pet_care_out.js"));
// LASTDONE (the same day, built on this) is taken out of every copy here; test_pet_last_done.js checks it.
const LD_OUT = path.join(__dirname, "test_fixtures", "pet_last_done_out.js"), noLast = fs.existsSync(LD_OUT) ? require(LD_OUT).out : s => s;
const SRC = noLast(fs.readFileSync(process.env.PC_INDEX || path.join(__dirname, "index.html"), "utf8")), HJS = noLast(fs.readFileSync(process.env.PC_HOUSE || path.join(__dirname, "house.js"), "utf8"));
const INDEX = path.join(os.tmpdir(), "pet_care_now_" + process.pid + ".html"); fs.writeFileSync(INDEX, SRC);
const rd = f => noLast(fs.readFileSync(path.join(__dirname, f), "utf8"));
const B_SRC = PCO.out(rd("index.html")), B_HJS = PCO.out(rd("house.js"));
const BASE_PATH = path.join(os.tmpdir(), "pet_care_base_" + process.pid + ".html"); fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); fs.unlinkSync(INDEX); } catch (e) { } });
const FX = HW.FX, J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 700) + ")" : "")); } }
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2027-01-11";   // a Monday

console.log("0. the marks");
{ const code = s => s.replace(/\/\/[^\n]*/g, ""), blk = SRC.slice(SRC.indexOf("// PETCARE_START"), SRC.indexOf("// PETCARE_END")), ui = HJS.slice(HJS.indexOf("// PETCARE_UI_START"), HJS.indexOf("// PETCARE_UI_END"));
  ok("one block in each file", count(SRC, "// PETCARE_START") === 1 && count(HJS, "// PETCARE_UI_START") === 1);
  ok("her words and the date are in both", [blk, ui].every(s => /2026-12-28/.test(s) && /for another family/.test(s)));
  ok("every write is behind _hhWrite()", (code(blk).match(/db\.ref/g) || []).length === 1 && /if\(!_hhWrite\(\)\) return 0;/.test(blk) && (code(ui).match(/db\.ref/g) || []).length === (code(ui).match(/if\(_hhWrite\(\)\) db\.ref/g) || []).length);
  const words = (code(blk + "\n" + ui).match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(" "); ok("no em dash and no 🔀 in the new words", !/—/.test(words) && SRC.indexOf("\u{1F500}") < 0);
  let G = null; try { const cp = require("child_process"), o = { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }, mb = cp.execSync("git merge-base HEAD origin/main", o).toString().trim(); const g = f => cp.execSync("git show " + mb + ":" + f, o).toString(); if (!/PETCARE_START/.test(g("index.html"))) G = g; } catch (e) { G = null; }
  if (G && !process.env.PC_INDEX && !process.env.PC_HOUSE) { const SO = require(path.join(__dirname, "test_fixtures", "chore_starts_out.js")).out, f = s => /CHORESTART/.test(G("index.html")) ? s : SO(s); ok("taken out (with CHORESTART under it) = the merge base, byte for byte", f(B_SRC) === G("index.html") && f(B_HJS) === G("house.js") && PCO.out(rd("sitter.js")) === G("sitter.js")); }
  else console.log("  (already on main, no git, or a copy under test: the byte check is skipped)"); }

const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  const fx = JSON.parse(J(FX.db)); Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  fx.household.animals = { pup: { name: "Biscuit", emoji: "🐕", order: 1, ts: 1 }, kit: { name: "Pepper", emoji: "🐈", order: 2, ts: 2 }, fin: { name: "Finley", emoji: "🐟", order: 3, ts: 3 } };
  jb.an_c_dog.animal = "pup"; jb.an_c_dog.minutes = 5; jb.an_a_cat.animal = "kit"; jb.an_a_cat.minutes = 5;
  if (o.jobs) Object.keys(o.jobs).forEach(id => { jb[id] = Object.assign({}, jb[id], o.jobs[id]); });
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 60, weekend: w === "kid_d" ? 0 : 60 }; });
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {}; if (o.off) fx.household.meta.engine.mode = "off";
  return fx;
}
async function world(o) {
  o = o || {}; const clock = S.makeClock(new Date(2027, 0, 10, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270112; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, R: e => A.run(e), JR: e => JSON.parse(A.run("JSON.stringify(" + e + ")") || "null") };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); A.run("typeof hdTick==='function'&&hdTick()"); await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  W.job = id => JSON.parse(J(db.get("household/jobs/" + id) || null));
  W.plan = iso => (db.get("houseDay/" + iso) || {}).plan || {};
  // on a kid's lists today (the names the child reads)
  W.kid = k => W.JR('(function(){ var o=[]; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + k + '",false,_todayDay)||[]).forEach(function(st,i){ if(st&&st.label&&(s==="morning"?morningDueIdx("' + k + '",_todayDay).indexOf(i)>=0:rtDueOrLate(s,"' + k + '",_todayDay,i,st))) o.push(st.label); }); }); return o; })()');
  W.tick = async (k, label) => { A.run('haMomOff(); tab="kids"; day=_todayDay;'); const at = W.JR('(function(){ var r=null; ["afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + k + '")||[]).forEach(function(st,i){ if(st&&st.label===' + J(label) + '&&(!r||(st.house&&!r[2]))) r=[s,i,st.house||""]; }); }); return r; })()');
    if (at) A.run('_rtMomTick=true; toggleRtStep("' + at[0] + '","' + k + '",' + at[1] + '); _rtMomTick=false;'); await sched.run(clock.now + 3000); A.run("haMomOn()"); return !!at; };
  W.grown = w => W.JR('(function(){ var L=' + (w === "mom" ? "mcAll()" : "dcAll()") + '; return ' + (w === "mom" ? "mcDueToday(_todayDay)" : "ddDueToday(_todayDay)") + '.map(function(k){ k=typeof k==="string"?k:(k&&k.id); return L[k]?L[k].label:String(k); }); })()');
  W.tapG = async (w, key) => { A.run("haMomOn()"); A.run((w === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await sched.run(clock.now + 3000); };
  // Mom adds a chore on the card: {label, who, cad, n, start, day, after, animal}
  W.add = async a => { A.run('tab="moms-plan"; momDayIn=true; mpSubView="house"; hhView="rooms";'); A.run("hcAdd('chore')");
    A.ctx.document.getElementById("hh-add-label").value = a.label; A.ctx.document.getElementById("hh-add-emoji").value = "🐕"; A.ctx.document.getElementById("hh-add-pts").value = "2";
    A.run("hhAdd.label=" + J(a.label) + "; hhAdd.emoji='🐕'; hhAdd.who=" + J(a.who) + "; hhAdd.minutes=5; hhAdd.pts=2; hhAdd.cad=" + J(a.cad) + ";" + (a.n ? "hcAddN=" + a.n + ";" : ""));
    if (a.start) A.run("csStartSet(" + J(a.start) + ")"); if (a.day) A.run("csStartField('startDay'," + J(a.day) + ")"); if (a.after) A.run("csStartField('startAfter'," + J(a.after) + ")");
    const html = A.run("hcCardHTML()"), before = Object.keys(db.get("household/jobs")); A.run("window.__t=[]; window.__mw=window.__mw||mwToast; mwToast=function(s){ __t.push(String(s)); };");
    A.run("hcAddSave()"); await sched.run(clock.now + 3000); const toast = W.JR("__t").join(" | "); A.run("mwToast=window.__mw;");
    const id = Object.keys(db.get("household/jobs")).find(x => before.indexOf(x) < 0) || null; A.run("hcId='';"); return { id, html, toast }; };
  return W;
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
const draw = (W, v) => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + ' hhView="' + v + '";'); W.R('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
const card = (W, id) => W.R('(function(){ hcId=' + J(id) + '; var h=hcCardHTML(); hcId=""; return h; })()');

const tick = async (W, w, label) => { if (KIDS.indexOf(w) >= 0) return W.tick(w, label); const k = W.JR('(function(){ var L=' + (w === "mom" ? "mcAll()" : "dcAll()") + '; return Object.keys(L).find(function(k){ return L[k]&&L[k].label===' + J(label) + '; })||null; })()'); if (k) await W.tapG(w, k); return !!k; };
const page = (W, aid) => W.R('(function(){ var c=document.getElementById("content"); anWho=' + J(aid) + '; tab="moms-plan"; momDayIn=true; mpSubView="animals"; anRender(c,""); return String(c.innerHTML); })()');
// minutes the plan gave each person (a room pickup uses none: PICKFREE)
const used = (W, iso) => { const P = W.plan(iso), u = {}; Object.keys(P).forEach(id => { const p = P[id]; if (!p.own && !p.link && !/^p_/.test(id)) u[p.who] = (u[p.who] || 0) + (p.mins || 0); }); return u; };

(async function () {
  console.log("a. ready-made grooming");
  const W = await world(); await W.at(FROM, 9, 0); let ID;
  { const p0 = page(W, "pup"), before = J([KIDS.map(W.kid), W.grown("mom"), W.grown("dad")]);
    ok("the dog's page offers it", /Set it up for me/.test(p0) && /No grooming set up yet for Biscuit/.test(p0));
    W.R("pcOpen('pup')"); const p1 = page(W, "pup"); ok("first the coat, three choices, nothing else asked", ["Short and smooth", "Thick, sheds a lot", "Long or curly, mats easily"].every(x => p1.indexOf(x) >= 0) && p1.indexOf('"pcSave()"') < 0);
    W.R("pcCoat('long')"); const p2 = page(W, "pup"); ok("then brush every day, bath and haircut every 6 weeks, filled in", /Brush Biscuit/.test(p2) && /Give Biscuit a bath/.test(p2) && /Cut Biscuit’s hair/.test(p2) && /value="daily" selected/.test(p2) && count(p2, 'value="6" selected') === 2, W.JR("pcG.rows"));
    ok("each child's own minutes are beside their name, and health goes to the vet", /\d+ of 60 min/.test(p2) && /ask your vet or groomer/.test(p2));
    ok("a child with no chore minutes is not picked", W.JR("pcG.rows.map(function(r){ return r.P; })").every(P => P.indexOf("kid_d") < 0));
    ok("the dates and whose turn show before saving", /Sat 1\/16 [^·<]+ · Sat 2\/27/.test(p2), p2.match(/Sat 1\/16[^<]*/));
    const n = W.db.log.length; const r = W.JR("pcSave()"); await W.sched.run(W.clock.now + 5000); const w = W.db.log.slice(n).filter(e => /household|houseDay/.test(J(e)));
    ok("ONE update: three chores, their turns, the coat", w.length === 1 && w[0].op === "update" && Object.keys(r.upd).filter(k => /^household\/jobs\//.test(k)).length === 3 && r.upd["household/animals/pup/coat"] === "long", w);
    ID = r.ids; ok("today's lists did not change", J([KIDS.map(W.kid), W.grown("mom"), W.grown("dad")]) === before); ok("…and Mom is not asked to lay today again", W.R("hdAsking(_todayStr())") === false); }

  console.log("b–d. lived for 26 weeks");
  { const who = { brush: [], bath: [], hair: [] }, over = [], lists = {}; let skipped = 0, momHow = "", dadHow = "", dadRow = 0;
    for (const d of days("2027-01-12", "2027-07-11")) { await W.at(d, 7, 0); const P = W.plan(d), u = used(W, d); Object.keys(u).forEach(w => { if (u[w] > 60) over.push([d, w, u[w]]); });
      for (const k of ["brush", "bath", "hair"]) { const x = P[ID[k]]; if (!x) continue; const label = W.job(ID[k]).label;
        const seen = KIDS.indexOf(x.who) >= 0 ? W.kid(x.who) : W.grown(x.who); if (seen.indexOf(label) < 0) (lists[k] = lists[k] || []).push([d, x.who]); if (x.who === "dad") dadRow++;
        if (k === "bath" && who.bath.length === 1 && skipped < 3) { skipped++; who.waiting = (who.waiting || []).concat([[d, x.who]]); continue; }   // the second bath is put off three days
        const L = '(function(){ var w=' + J(x.who) + ',D=w==="dad",L=D?dcAll():mcAll(),k=Object.keys(L).find(function(y){ return L[y]&&L[y].label===' + J(label) + '; }); return k?_mcRow(k,L[k],_todayStr(),D?mdMine("dad"):undefined):""; })()';
        if (x.who === "mom" && !momHow) momHow = W.R(L); if (x.who === "dad" && !dadHow) dadHow = W.R(L);
        await W.at(d, 17, 0); const okd = await tick(W, x.who, label); if (okd) who[k].push([d, x.who]); } }
    const names = who.bath.map(x => x[1]);
    ok("the bath went to every person in the turn before anyone twice", new Set(names.slice(0, names.length)).size === names.length && names.length === 5, who.bath);
    ok("a bath nobody did stayed with the same person, and only then moved on", who.waiting.length === 3 && new Set(who.waiting.map(x => x[1])).size === 1 && who.bath[1][1] === who.waiting[0][1], [who.waiting, who.bath]);
    ok("the brushing goes round the children, a day each", who.brush.length > 150 && who.brush.slice(0, 30).every((x, i, a) => i < 3 || a[i - 3][1] === x[1]) && new Set(who.brush.map(x => x[1])).size === 3, who.brush.slice(0, 9));
    ok("the haircut is Mom's, every 6 weeks on Saturday", who.hair.length >= 4 && who.hair.every((x, i, a) => x[1] === "mom" && (!i || (Date.parse(x[0]) - Date.parse(a[i - 1][0])) / 864e5 > 41.5)), who.hair);
    ok("c. nobody's plan was over their own 60 minutes on any day", over.length === 0, over.slice(0, 5));
    ok("d. every turn was on that person's own list, Dad's too", J(lists) === "{}" && dadRow > 0, lists);
    ok("Mom's row and Dad's row have How?", /<summary[^>]*>How\?/.test(momHow) && /<summary[^>]*>How\?/.test(dadHow) && /event\.stopPropagation/.test(momHow), [momHow.slice(0, 200), dadHow.slice(0, 200)]); }
  { await W.at("2027-07-13", 17, 0); const w = W.plan("2027-07-13")[ID.brush].who; W.R("haMomOff(); tab='kids'; day=_todayDay;");
    const h = W.R('pcHowOf(rtStepsFor("chores",' + J(w) + ').find(function(s){ return s&&s.house===' + J(ID.brush) + '; }))'); W.R("haMomOn()"); ok("the child's row has How? with the steps", /How\?/.test(h) && /Never cut it with scissors/.test(h), h);
    ok("…in the list the child opens, morning and later", /pcHowOf\(st\)/.test(SRC.slice(SRC.indexOf("function rtSlotHTML"), SRC.indexOf("function rtSlotHTML") + 9000)) && count(SRC, "pcHowOf(st)") >= 2); }

  console.log("e. a pet job that was one child's takes turns");
  { const X = await world({ jobs: { an_c_dog: { can: ["kid_c", "kid_a"] } } }); await X.at(FROM, 9, 0); const b4 = X.kid("kid_c");
    ok("before: Kid C's own job, uncounted, shown beside the limit", X.R('pcMinsTxt("kid_c",0,60)').indexOf("+ 5 min pets") >= 0 && !X.plan(FROM).an_c_dog, X.R('pcMinsTxt("kid_c",0,60)'));
    ok("the card offers Takes turns", /Takes turns/.test(card(X, "an_c_dog"))); X.R('htOn("an_c_dog")'); await X.sched.run(X.clock.now + 4000);
    ok("today stays as it is", J(X.kid("kid_c")) === J(b4) && X.job("an_c_dog").area === "animals" && X.job("an_c_dog").shareOn === "2027-01-12", X.job("an_c_dog"));
    const got = []; for (const d of days("2027-01-12", "2027-01-17")) { await X.at(d, 8, 0); const p = X.plan(d).an_c_dog; got.push(p && p.who); ok(d + ": on that child's list once, on nobody else's", p && KIDS.every(k => X.kid(k).filter(l => l === "Fill the dog's water").length === (k === p.who ? 1 : 0)), KIDS.map(X.kid)); await X.at(d, 17, 0); X.R('_rtMomTick=true; toggleMorningStep(' + J(p.who) + ',(rtStepsFor("morning",' + J(p.who) + ')||[]).findIndex(function(s){ return s&&s.house==="an_c_dog"; })); _rtMomTick=false;'); await X.sched.run(X.clock.now + 3000); }
    ok("from tomorrow they take turns, a day each", J(got) === J(["kid_c", "kid_a", "kid_c", "kid_a", "kid_c", "kid_a"]) || J(got) === J(["kid_a", "kid_c", "kid_a", "kid_c", "kid_a", "kid_c"]), got);
    ok("its minutes count now", X.plan("2027-01-17").an_c_dog.mins === 5 && !X.plan("2027-01-17").an_c_dog.own); ok("it is still on the dog's page", /Fill the dog/.test(page(X, "pup"))); }

  console.log("f. the pet's page");
  { const jobs = { c_bath: K({ label: "Wash the dog", emoji: "🛁", who: "kid_a", slot: "chores", cad: "wk:5", minutes: 20, pts: 10, animal: "pup", order: 9 }), c_walk: K({ label: "Walk Biscuit", emoji: "🐕", who: "kid_a", slot: "evening", cad: "daily", area: "animals", animal: "pup", from: "2026-12-01", minutes: 10, order: 8 }) };
    const N = await world({ jobs }), O = await world({ jobs, base: 1 }); await N.at("2027-01-16", 9, 0); await O.at("2027-01-16", 9, 0); const a = page(N, "pup"), b = page(O, "pup");
    ok("a cleaning chore with the dog's tag is on its page (it was missing)", /Wash the dog/.test(a) && !/Wash the dog/.test(b));
    ok("a daily pet job nobody ticked starts fresh each day (it said days late)", !/day[s]? late|>late</.test(a.slice(0, a.indexOf("📅 Schedule"))) && /days late|>late</.test(b), (b.match(/>[^<]*late</) || [])[0]);
    N.R("pcOpen('pup')"); N.R("pcCoat('short')"); const s = page(N, "pup"); ok("the bath it has is not offered again", /Already set up: “Wash the dog”/.test(s)); const r = N.JR("pcSave()"); ok("…and Save adds only the brushing", r && J(Object.keys(r.ids)) === J(["brush"]), r && r.ids); }

  console.log("g. ＋ Chore from a pet's page");
  { const V = await world(); await V.at(FROM, 9, 0); V.R("anWho='pup'; anChoreAdd('pup')"); let h = V.R("hcCardHTML()");
    ok("no Room, Area or Level; it says whose it is", !/>Room<|this decides the gate|>Level</.test(h) && /For 🐕 Biscuit/.test(h) && /How to do it/.test(h)); V.R("hcFold('pet|more')"); ok("one tap brings them", />Room</.test(V.R("hcCardHTML()"))); V.R("hcFold('pet|more')");
    V.R("hhAddSet('who','kid_a'); hhAddCan('kid_b')"); h = V.R("hcCardHTML()"); ok("with two people it asks: only when needed, or turns", /They take turns/.test(h)); V.R("pcAddTurnsSet(1)");
    V.A.ctx.document.getElementById("hh-add-label").value = "Walk the pup"; V.A.ctx.document.getElementById("hh-add-how").value = "Lead on first."; const id = V.R("hcAddSave()"); await V.sched.run(V.clock.now + 4000);
    ok("saved: turns from tomorrow, the dog's tag, how to do it", V.job(id).animal === "pup" && V.job(id).how === "Lead on first." && J(V.db.get("household/rotations/t_" + id + "/v/2027-01-12")) === J({ people: ["kid_a", "kid_b"], period: "done", chores: { [id]: 0 } }), [V.job(id), V.db.get("household/rotations/t_" + id)]);
    await V.at("2027-01-12", 8, 0); ok("on the first child's list tomorrow", V.kid("kid_a").indexOf("Walk the pup") >= 0 && V.kid("kid_b").indexOf("Walk the pup") < 0, KIDS.map(V.kid)); }

  console.log("h. brushing after the haircut");
  { const Y = await world(); await Y.at(FROM, 9, 0); Y.R("pcOpen('pup'); pcCoat('long'); pcSet('brush','start','after'); pcSet('hair','first','2027-01-14')"); ok("it says so", /Starts the day after the haircut is done/.test(page(Y, "pup"))); const r = Y.JR("pcSave()"); await Y.sched.run(Y.clock.now + 4000);
    for (const d of days("2027-01-12", "2027-01-15")) await Y.at(d, 8, 0); ok("the haircut is not done yet: no brushing on any list", !Y.plan("2027-01-15")[r.ids.brush] && Y.job(r.ids.brush).hold === true);
    await tick(Y, "mom", "Cut Biscuit’s hair"); await Y.at("2027-01-16", 8, 0); ok("the day after it is done: brushing starts, with its turns", (Y.plan("2027-01-16")[r.ids.brush] || {}).who === "kid_a" && Y.kid("kid_a").indexOf("Brush Biscuit") >= 0, [Y.plan("2027-01-16")[r.ids.brush], Y.job(r.ids.brush)]); }

  console.log("i. who sees it");
  { const Z = await world(); await Z.at(FROM, 9, 0); ok("a fish has no grooming", !/✨ Grooming/.test(page(Z, "fin"))); Z.R("pcOpen('kit'); pcCoat('long')"); ok("a cat gets brushing and nails, no bath", J(Z.JR("pcG.rows.map(function(r){ return r.k; })")) === J(["brush", "nails"])); Z.R("pcClose()");
    const n = Z.db.log.length; Z.R("haMomOff()"); ok("a kid's device: no card, no save", !/✨ Grooming/.test(page(Z, "pup")) && Z.R("pcOpen('pup')") === undefined && Z.R("pcSave()") === null && Z.R("pcHowSet('an_c_dog','x')") === null && Z.db.log.length === n); Z.R("haMomOn()"); }

  console.log("j. a family with none of this");
  { const bare = async base => { const w = await world({ base }), o = []; for (const d of days(FROM, add(FROM, 20))) { await w.at(d, 8, 0); const r = JSON.parse(J(w.db.get("houseDay/" + d) || {})); o.push(J([r.plan, r.over, r.miss, r.wait, KIDS.map(w.kid), w.grown("mom"), w.grown("dad")])); }
      const T = {}; ["rooms", "review", "week", "area", "once", "today"].forEach(v => { T[v] = draw(w, v); }); return { o, T }; };
    const a = await bare(0), b = await bare(1); ok("21 stored days and everyone's lists the same", J(a.o) === J(b.o), a.o.findIndex((x, i) => x !== b.o[i])); Object.keys(a.T).forEach(v => ok("Household ▸ " + v + " draws the same", a.T[v] === b.T[v])); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
