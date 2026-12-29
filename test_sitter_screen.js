/*
 * test_sitter_screen.js — 🐾 SITTERSCREEN: a console that stays home shows a house sitter the animals' lists while a family is on a trip
 * (her words 2026-12-25: "all the animal chores would send to the sitter"). index.html: the <head> check, the SITTERSCREEN block, one boot line; house.js: the 🧳 button;
 * tripface.js: the card on Mom's trip screen; sitter.js (lazy): everything else. The WHOLE app script runs on a MADE-UP family.
 * Checks: before, during and after a trip on the marked console · the other console never changes · what the sitter's console reads ·
 * no family words on it · which jobs show and when · ticks (online, offline + reload) · leaving · off / on again · the practice day ·
 * Mom's sheet · what Mom sees from away · every other device is the app before.
 * No real family's names or data. run: node test_sitter_screen.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8"), count = (s, x) => s.split(x).length - 1;
const RAW = read("index.html"), SJS = read("sitter.js"), HJS = read("house.js"), TJS = read("tripface.js"), SW = read("sw.js");
const FX = JSON.parse(read("test_fixtures/living_demo_family.json"));

// ── the control: THIS tree with SITTERSCREEN taken out ──
const HEAD = (RAW.match(/<script>\/\*SITTERSCREEN\*\/[^\n]*<\/script>\n/) || [""])[0], a0 = RAW.indexOf("// SITTERSCREEN_START"), BLOCK = RAW.slice(a0, RAW.indexOf("// SITTERSCREEN_END", a0));
let CONTROL = "", once = true; try { CONTROL = require(path.join(__dirname, "test_fixtures", "sitter_screen_out.js")).out(require(path.join(__dirname, "test_fixtures", "console_stays_home_out.js")).out(require(path.join(__dirname, "test_fixtures", "home_first_out.js")).out(RAW))); } catch (e) { once = false; CONTROL = RAW; console.log(e.message); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "sitter_ctl_")), CTL = path.join(TMP, "index.html"), THIS = path.join(__dirname, "index.html"); fs.writeFileSync(CTL, CONTROL);

console.log("\n── the pieces ──");
ok("each piece is in index.html once, and taking them out leaves nothing of it", once && !/SITTERSCREEN|HA_SITTER|ha_sitter(?!_name)|sitterGo|sitterTick|sitterCard|_haFbLive/.test(CONTROL));
ok("sitter.js parses, is a lazy file, has an offline copy, sets its ready flag last", (() => { try { new vm.Script(SJS); } catch (e) { return false; } const m = /const lazyM = req\.method === 'GET' && (\/[^\n]*?\/)\.exec\(/.exec(SW); return /HA_LAZY_FILES\.sitter="sitter\.js";/.test(BLOCK) && !!m && eval(m[1]).test("/x/sitter.js") && /window\._haLazy_sitter=true;[^\n]*\n$/.test(SJS); })());
{ const names = s => [...s.matchAll(/^(?:async\s+)?function\s+([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm)].map(m => m[1] || m[2]); const all = new Set(); fs.readdirSync(__dirname).filter(f => /\.js$/.test(f) && !/^(test_|sitter\.js)/.test(f)).forEach(f => names(read(f)).forEach(n => all.add(n))); names(RAW).forEach(n => all.add(n));
  const mine = names(SJS); ok("sitter.js declares no top-level name another file has", mine.length > 30 && mine.every(n => !all.has(n)), mine.filter(n => all.has(n))); }
{ const cfg = read("family-config.js"), N = [...cfg.matchAll(/(?:name|sitterName|familyName):\s*"([^"]+)"/g)].map(m => m[1]); ok("no name from this site's family-config.js in sitter.js or the block", N.length > 2 && N.every(n => SJS.indexOf(n) < 0 && BLOCK.indexOf(n) < 0)); }
ok("every database write in sitter.js is one targeted path behind db && !_dryRun()", (SJS.match(/\.set\(/g) || []).length === 1 && /if\(db&&!_dryRun\(\)\) return db\.ref\(path\)\.set\(val\)/.test(SJS) && (SJS.match(/if\(db&&!_dryRun\(\)\)\{ if\((?:was|off)\) ob/g) || []).length === 2 && !/\.update\(|\.remove\(\);? *}? *obs/.test(SJS));

// ── a made-up family ──
const FAM = JSON.parse(JSON.stringify(FX.family)); FAM.familyName = "Quillfeather Family"; FAM.sitterName = "Persephone"; FAM.roster[0].name = "Wilhelmina"; FAM.roster[1].name = "Bartholomew"; FAM.roster[2].name = "Cordelia";
const PROBE = ["Wilhelmina", "Bartholomew", "Cordelia", "Persephone", "Quillfeather", "Marzipan picnic", "kid_a", "kid_b", "Wash the car"];
function tree(edit) { const t = JSON.parse(JSON.stringify(FX.db));
  t.bank = { kid_a: { b1: { pts: 40, note: "Marzipan picnic", ts: 1 } } }; t.messages = { x1: { from: "kid_a", to: "mom", text: "Marzipan picnic", ts: 1 } };
  const J = (label, cad, slot, animal, more) => Object.assign({ label, cad, slot, area: "animals", animal, who: "kid_a", mins: 3, order: 1, from: "2026-11-01" }, more || {});
  t.household = Object.assign({}, t.household, { animals: { rex: { name: "Rex", emoji: "🐕", order: 1, info: { food: "One cup of kibble", vet: "Elm Street Vet", vetph: "555-0100" } }, hop: { name: "Hop", emoji: "🐇", order: 2 }, liz: { name: "Liz", emoji: "🦎", order: 3 } },
    jobs: { j_am: J("Feed Rex", "daily", "morning", "rex"), j_pm: J("Feed Rex", "daily", "evening", "rex", { who: "dad" }), j_hop: J("Hay and water", "daily", "morning", "hop"),
      j_dup: J("Reptile light off", "daily", "evening", "liz"), j_dup2: J("Reptile light off", "daily", "evening", "liz", { who: "kid_b" }),
      j_tue: J("Crickets", "wk:1", "afternoon", "liz"), j_cage: J("Scrub the cage", "sat", "chores", "hop", { sit: "before" }), j_bath: J("Bath", "2w", "chores", "rex", { sit: "skip" }),
      j_wat: J("Top up water", "asneeded", "chores", "liz"), j_old: J("Old job", "daily", "morning", "rex", { status: "retired" }), j_once: J("Buy a leash", "once", "chores", "rex"),
      j_car: { label: "Wash the car", cad: "daily", slot: "chores", area: "outside", who: "kid_a", mins: 5 }, j_trash: { label: "Trash to the curb", cad: "wk:2", slot: "chores", area: "outside", who: "kid_b", mins: 5, sit: "yes" } },
    duties: { du1: { label: "Bowls washed", animals: { rex: true } } }, sitter: { notes: "Trash goes out Wednesday" } });
  t.calendar = Object.assign({}, t.calendar, { vacations: { trip1: { name: "Lake trip", start: "2027-03-08", end: "2027-03-14", home: "2027-03-14", easy: 2, pause: "trip" } } });   // Mon Mar 8 … Sun Mar 14
  if (edit) edit(t); return t; }
const KEY = "ha_sitter/demo/";
function recDom() { const dom = S.makeDom(), g = dom.getElementById, seen = new Set(); dom.getElementById = id => { const e = dom.body.childList.find(x => x.id === id) || g.call(dom, id); seen.add(e); return e; };
  dom.body.childList = []; dom.body.appendChild = ch => { if (ch) { ch.parentNode = dom.body; dom.body.childList.push(ch); } return ch; }; dom.body.removeChild = ch => { dom.body.childList = dom.body.childList.filter(x => x !== ch); return ch; };
  Object.defineProperty(dom.body, "firstChild", { get: () => dom.body.childList[0] || null }); dom._seen = seen; return dom; }
function headRun(store, now) { const w = [], RD = Date, D = class extends RD { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }, c = { location: { pathname: "/demo/index.html", search: "" }, localStorage: store, window: {}, Date: D, document: { write: h => w.push(h) } }; vm.createContext(c); vm.runInContext(HEAD.replace(/^<script>|<\/script>\n$/g, ""), c); return { k: c.window.HA_SITTER || null, w }; }
function world(y, m, d, h, o) { o = o || {}; const clock = S.makeClock(new Date(y, m - 1, d, h, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree(o.edit), clock, sched);
  return { clock, sched, db,
    boot(dev, b) { b = b || {}; const store = b.store || S.makeStorageX(), reloads = []; clock.boot = clock.now;
      const loc = { search: b.search || "", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/", origin: "https://demo.local", hash: "", reload() { reloads.push(clock.now); }, assign() {}, replace() {} };
      let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const dom = recDom(), g = { Math: M, document: dom, localStorage: store, location: loc, __HARNESS_NO_RENDER: false, confirm: () => true, alert() {} }; const hk = b.index === CTL ? null : headRun(store, clock.now).k; if (hk) g.HA_SITTER = hk;
      const D = S.bootDevice({ name: dev, dev, db, clock, sched, family: FAM, indexPath: b.index || THIS, globals: g }); D.dom = dom; D.store = store; D.reloads = reloads; D.sitter = !!hk; if (b.mom) D.momOn();
      D.load = () => { if (b.mom) D.run("tab='moms-plan'; renderAll(); 1"); return vm.runInContext(SJS, D.ctx, { filename: "sitter.js" }); }; if (hk) { D.load(); D.run("sitterStart()"); } return D; },
    // the sandbox never fires intervals: this feature's own two do run here, on time
    async to(until) { while (clock.now < until) { const t0 = clock.now; await sched.run(Math.min(until, t0 + 3e4)); for (const v of [...sched.intervals.values()]) if (/^(sitterTick|sitCheck)$/.test(v.fn.name) && Math.floor(clock.now / v.ms) > Math.floor(t0 / v.ms)) { v.fn(); await sched.drain(); } } },
    flush(ms) { return this.to(clock.now + (ms || 5000)); }, jump(y2, m2, d2, h2) { return this.to(new Date(y2, m2 - 1, d2, h2, 0, 30).getTime()); },
    writes(dev) { return db.log.filter(l => l.dev === dev).map(l => l.op + " " + l.path); }, listens(dev) { return db.listeners.filter(l => l.dev === dev).map(l => l.path).sort(); } }; }
S.makeStorageX = () => { const m = new Map(); return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; }, _map: m }; };
const marked = v => { const s = S.makeStorageX(); s.setItem(KEY, v || "1|||"); return s; };
const text = d => d.dom.body.childList.map(e => String(e.innerHTML || "")).join("\n").replace(/<style>[^]*?<\/style>/g, "") + " " + d.dom.title, scr = d => d.run("document.getElementById('ha-sitter').innerHTML").replace(/<style>[^]*?<\/style>/g, "");
const labels = d => JSON.parse(d.run("JSON.stringify(sitRows(sitS.day,sitterWin()?sitterWin().s:'').map(function(r){ return r.part+':'+r.j.label+(r.from?' <'+r.from:'')+(r.done?' ✓':''); }))"));

(async () => {
  console.log("\n── before the trip ──");
  { const W = world(2027, 3, 5, 9), st = marked(), H = W.boot("devH", { store: st }); await W.flush(20000);
    ok("the marked console is the ordinary family app before the trip", !H.sitter && W.listens("devH").length > 50 && H.reloads.length === 0);
    await W.flush(70000);
    ok("…it wrote the trip's own dates into its mark by itself (once online)", st.getItem(KEY) === "1|2027-03-08|2027-03-14|", st.getItem(KEY));
    ok("…and fetched the sitter's file, so its offline copy is there", JSON.parse(H.run("JSON.stringify(Object.keys(_haLazyP))")).indexOf("sitter") >= 0);
    ok("…so on the first morning the <head> check starts the sitter's screen, even with no internet", headRun(st, new Date(2027, 2, 8, 0, 5).getTime()).k === KEY && headRun(st, new Date(2027, 2, 7, 23, 50).getTime()).k === null);
    ok("…through the last day, and not the day after", headRun(st, new Date(2027, 2, 14, 23, 0).getTime()).k === KEY && headRun(st, new Date(2027, 2, 15, 0, 5).getTime()).k === null);
    ok("a device nobody marked is never the sitter's", headRun(S.makeStorageX(), new Date(2027, 2, 10).getTime()).k === null); }
  { const W = world(2027, 3, 7, 23), st = marked("1|2027-03-08|2027-03-14|"), T = S.makeStorageX(), H = W.boot("devH", { store: st }), K = W.boot("devT", { store: T }); await W.jump(2027, 3, 8, 0); await W.flush(120000);
    ok("left on overnight, it turns over by itself just after midnight", H.reloads.length >= 1); ok("…the travelling console does not (nothing stored, no reload from this)", K.reloads.length === 0 && T.getItem(KEY) === null); }

  console.log("\n── on the trip ──");
  const W = world(2027, 3, 8, 8), st = marked("1|2027-03-08|2027-03-14|"), H = W.boot("devH", { store: st }); await W.flush(10000);
  ok("the sitter's console asks the database for four things only", H.sitter && JSON.stringify(W.listens("devH")) === JSON.stringify([".info/connected", "calendar/holidays", "calendar/vacations", "household"]), W.listens("devH"));
  ok("…and writes nothing by being on", W.writes("devH").length === 0, W.writes("devH"));
  ok("Monday's list: morning, afternoon, evening, if it needs it", JSON.stringify(labels(H)) === JSON.stringify(["0:Feed Rex", "0:Hay and water", "1:Bowls washed", "2:Feed Rex", "2:Reptile light off", "3:Top up water"]), labels(H));
  ok("…the same job on two people's lists shows once; 'before', 'skip', retired, one-time and house jobs are not on it", (scr(H).match(/Reptile light off/g) || []).length === 1 && !/Scrub|Bath|Old job|leash|Wash the car/.test(scr(H)));
  ok("…what each animal eats is under its feeding", /One cup of kibble/.test(scr(H)));
  ok("not one of the family's words on it", PROBE.every(p => text(H).indexOf(p) < 0), PROBE.filter(p => text(H).indexOf(p) >= 0));
  ok("no stars, late marks, school, messages or budget either", !/⭐|\blate\b|overdue|Schedule|Budget|Messages|Mastery|Gifts?/i.test(text(H)));
  { const on = [...text(H).matchAll(/onclick="([^"(]+)\(/g)].map(m => m[1]); ok("every tap on it stays on it", on.length > 5 && on.every(f => /^sit(Tab|Tick|Leave)$/.test(f)), on); }
  H.run("sitTab('animals')"); ok("The animals: each card, and the vet's phone is a tap", /Elm Street Vet/.test(scr(H)) && /href="tel:5550100"/.test(scr(H)) && /Hop[^]*Nothing written down yet/.test(scr(H)));
  H.run("sitTab('house')"); ok("The house: Mom's notes", /Trash goes out Wednesday/.test(scr(H)) && PROBE.every(p => text(H).indexOf(p) < 0)); H.run("sitTab('today')");
  H.run("sitTick('j_am')"); await W.flush(1000);
  ok("a check writes one path of its own", JSON.stringify(W.writes("devH")) === '["set household/sitter/done/2027-03-08/j_am"]' && !!W.db.get("household/sitter/done/2027-03-08/j_am/ts"), W.writes("devH"));
  ok("…and shows its time and the count", /Done at \d/.test(scr(H)) && /1 of 5 done/.test(scr(H)), scr(H).slice(0, 400));
  H.run("sitTick('j_am')"); await W.flush(1000); ok("a second tap takes it back", W.db.get("household/sitter/done/2027-03-08/j_am") === null && /0 of 5 done/.test(scr(H)));
  ok("the job rows and everyone's stars are untouched", JSON.stringify(W.db.get("household/jobs")) === JSON.stringify(tree().household.jobs) && JSON.stringify(W.db.get("bank")) === JSON.stringify(tree().bank));
  await W.jump(2027, 3, 9, 8); ok("next morning: it reloads itself for the new day", H.reloads.length >= 1 && H.run("sitS.day") === "2027-03-09");
  ok("Tuesday: the Tuesday job is there", labels(H).indexOf("1:Crickets") >= 0, labels(H));
  { const c = H.run("(function(){ const r=sitRows(sitS.day,'').filter(function(x){ return x.j.label==='Crickets'; })[0], I=anList().liz; I.info={food:'Chopped greens'}; const a=sitRowHTML(r); I.info={food:'Greens, and 5 crickets'}; const b=sitRowHTML(r); delete I.info; return a+'|'+b; })()").split("|"); ok("a cricket job shows the animal's food only when it speaks of crickets", c[0].indexOf("Chopped") < 0 && c[1].indexOf("5 crickets") > 0); }
  await W.jump(2027, 3, 10, 8); ok("Wednesday: Tuesday's missed job is still there, marked with its day; the added house job too", labels(H).indexOf("1:Crickets <Tuesday") >= 0 && labels(H).indexOf("1:Trash to the curb") >= 0 && /Still to do from Tuesday/.test(scr(H)), labels(H));
  H.run("sitTick('j_tue')"); await W.jump(2027, 3, 11, 8); ok("…done on Wednesday, it is gone on Thursday", !labels(H).some(x => /Crickets/.test(x)), labels(H));
  { const W2 = world(2027, 3, 12, 8), Q = W2.boot("q", { store: marked("1|2027-03-08|2027-03-14|") }); await W2.flush(8000); ok("never done, it stops after two days (no pile)", !labels(Q).some(x => /Crickets/.test(x)), labels(Q)); }

  console.log("\n── no internet at home ──");
  { const W3 = world(2027, 3, 8, 8), s3 = marked("1|2027-03-08|2027-03-14|"), A = W3.boot("devH", { store: s3 }); await W3.flush(8000);
    A.run("window.__ref=db.ref; db={ref:function(p){ return {set:function(){ return new Promise(function(){}); },remove:function(){ return new Promise(function(){}); }}; }}; sitS.on=false; sitTick('j_am'); 1");
    ok("offline a check still shows, and says it is kept here", /1 of 5 done/.test(scr(A)) && /no internet, your checks are kept here/.test(scr(A)) && W3.db.get("household/sitter/done") === null);
    W3.db.listeners.length = 0; await W3.flush(60000); const B = W3.boot("devH", { store: s3 }); ok("…turned off and on: the list opens from what it kept, check included", B.sitter && /1 of 5 done/.test(scr(B)), scr(B).slice(0, 300));
    await W3.flush(60000); ok("…back online the check reaches the family", !!W3.db.get("household/sitter/done/2027-03-08/j_am/ts")); }

  console.log("\n── leaving, off, on again ──");
  { const W4 = world(2027, 3, 8, 8), s4 = marked("1|2027-03-08|2027-03-14|"), A = W4.boot("devH", { store: s4 }); await W4.flush(8000);
    A.run("APP_PIN='4321'; ADMIN_PIN=''; DAD_PIN='5555'; sitLeave()"); ok("🔒 asks for the Mom PIN", /kit-pin-input/.test(A.run("document.getElementById('kit-pin-wrap').innerHTML")));
    A.run("kitPinCheck('1111')"); ok("a wrong code stays", A.reloads.length === 0 && W4.db.get("household/sitter/off") === null);
    A.run("kitPinCheck('4321')"); await W4.flush(2000); ok("the PIN turns it off for this trip and goes back to the family app", W4.db.get("household/sitter/off/trip1") === true && A.reloads.length === 1 && headRun(s4, W4.clock.now).k === null && A.run("!momHere()"));
    W4.db.listeners.length = 0; const B = W4.boot("devH2", { store: s4 }), M = W4.boot("devM", { mom: true }); await W4.flush(130000); ok("…and stays off", !B.sitter && B.reloads.length === 0);
    M.load(); M.run("sitterSheet()"); ok("Mom's sheet offers to turn it back on", /turned off for Lake trip/.test(M.run("sitSheetIn()")));
    M.run("sitTurn('trip1',false)"); await W4.flush(130000); ok("…from her phone, and the console at home follows", W4.db.get("household/sitter/off") === null && B.reloads.length >= 1 && headRun(s4, W4.clock.now).k === KEY); }
  { const W5 = world(2027, 3, 10, 8), s5 = marked("1|2027-03-08|2027-03-14|"), A = W5.boot("devH", { store: s5 }), M = W5.boot("devM", { mom: true }); await W5.flush(8000); M.load(); M.run("sitTurn('trip1',true)"); await W5.flush(3000);
    ok("home early: Mom turns it off from anywhere and the console goes back by itself", A.reloads.length === 1 && headRun(s5, W5.clock.now).k === null); }
  { const W6 = world(2027, 3, 8, 8), A = W6.boot("devH", { store: marked("1|2027-03-08|2027-03-14|") }); await W6.flush(8000); A.run("APP_PIN=''; ADMIN_PIN=''; sitLeave()"); ok("a family with no PIN is never locked in", A.reloads.length === 1); }

  console.log("\n── after the trip ──");
  { const W7 = world(2027, 3, 14, 23), s7 = marked("1|2027-03-08|2027-03-14|"), A = W7.boot("devH", { store: s7 }); await W7.flush(8000); await W7.jump(2027, 3, 15, 0); await W7.flush(60000);
    ok("after the last day it goes back to the family app by itself", A.reloads.length >= 1 && s7.getItem(KEY) === "1|||" && headRun(s7, W7.clock.now).k === null);
    const F = W7.boot("devF", { store: s7 }); await W7.flush(130000); ok("…and stays there, ready for the next trip", !F.sitter && F.reloads.length === 0 && s7.getItem(KEY) === "1|||"); }

  console.log("\n── the practice day ──");
  { const W8 = world(2027, 3, 1, 9), s8 = marked(), A = W8.boot("devH", { store: s8 }), M = W8.boot("devM", { mom: true }), T = W8.boot("devT"); await W8.flush(8000); M.load(); M.run("sitterSheet(); sitPractice(true)"); await W8.flush(70000);
    ok("Practice today: the console at home changes within a minute or so; the other one never", A.reloads.length >= 1 && T.reloads.length === 0 && headRun(s8, W8.clock.now).k === KEY);
    const P = W8.boot("devP", { store: s8 }); await W8.flush(5000); ok("…it says practice day and has the list", P.sitter && /practice day/.test(scr(P)) && /Feed Rex/.test(scr(P)));
    M.run("sitPractice(false)"); await W8.flush(3000); ok("Stop practicing: back to the family app; the trip's own dates still stand", P.reloads.length === 1 && W8.db.get("household/sitter/practice") === null && !W8.db.get("household/sitter/off")); }

  console.log("\n── Mom's sheet ──");
  { const W9 = world(2027, 3, 1, 9), M = W9.boot("devM", { mom: true }), K = W9.boot("devK"); await W9.flush(8000); M.load(); K.load(); const n0 = W9.writes("devM").length;
    ok("only Mom opens it", K.run("sitterSheet()") === false && M.run("sitterSheet()") === true); const h = M.run("sitSheetIn()");
    ok("it shows the trip it follows, every animal's jobs with Sitter · Before · Skip, and what is missing", /Lake trip/.test(h) && /Feed Rex/.test(h) && /Scrub the cage/.test(h) && /No food written down: Hop, Liz/.test(h) && !/Buy a leash/.test(h), h.length);
    ok("a house job is offered, not added", /<option value="j_car">Wash the car/.test(h));
    M.run("sitSit('j_hop','skip')"); M.run("sitSit('j_cage','yes')"); M.run("sitSit('j_trash','')"); M.run("sitSit('j_car','yes')"); await W9.flush(1000);
    ok("each choice writes only that job's own mark", JSON.stringify(W9.writes("devM").slice(n0)) === JSON.stringify(["set household/jobs/j_hop/sit", "set household/jobs/j_cage/sit", "set household/jobs/j_trash/sit", "set household/jobs/j_car/sit"]) && W9.db.get("household/jobs/j_hop/sit") === "skip" && W9.db.get("household/jobs/j_cage/sit") === null && W9.db.get("household/jobs/j_car/sit") === "yes", W9.writes("devM").slice(n0));
    M.run("sitMark(true)"); await W9.flush(300); ok("This screen stays home marks this device; the database only hears that one is set (KKSIT)", M.store.getItem(KEY) === "1|||" && JSON.stringify(W9.writes("devM").slice(n0 + 4)) === '["set household/sitter/home"]'); M.run("sitMark(false)"); await W9.flush(300); ok("…Undo clears both", M.store.getItem(KEY) === null && W9.db.get("household/sitter/home") === null);
    M.run("sitS.note='Heat at 68'; sitSit('j_hop','yes')"); await W9.flush(500); ok("house notes typed and not saved are kept by the next tap", W9.db.get("household/sitter/notes") === "Heat at 68" && W9.db.get("household/jobs/j_hop/sit") === null);
    K.run("sitMark(true); sitSit('j_am','skip'); sitPractice(true)"); ok("a kid's device can do none of it", K.store.getItem(KEY) === null && !W9.writes("devK").some(w => /sitter|\/sit$/.test(w)));
    ok("the button is on Mom's animals page only", /if\(mom&&ids\.length&&typeof sitterGo==="function"\)/.test(HJS) && count(HJS, "sitterGo('sitterSheet')") === 1); }

  console.log("\n── from away ──");
  { const Wa = world(2027, 3, 9, 9, { edit: t => { t.household.sitter.done = { "2027-03-09": { j_am: { ts: new Date(2027, 2, 9, 8, 12).getTime() } } }; } }), M = Wa.boot("devM", { mom: true }); await Wa.flush(8000); M.load(); const h = M.run("sitterAwayHTML()");
    ok("Mom's trip screen: how many are done today, when, and the list", /1 of 6<\/b> done today, the last at 8:12/.test(h) && /✅ Feed Rex/.test(h) && /☐ Crickets/.test(h), h.slice(0, 500));
    ok("…drawn by tripface.js, never in the preview", /if\(!o\.prev&&typeof sitterCard==="function"\)h\+=sitterCard\(\)/.test(TJS));
    const Wb = world(2027, 3, 1, 9), M2 = Wb.boot("m", { mom: true }); await Wb.flush(8000); M2.load(); ok("…nothing there before the trip", M2.run("sitterAwayHTML()") === ""); }

  console.log("\n── every other device: the app before ──");
  for (const when of [[2027, 3, 5, 9], [2027, 3, 10, 9]]) for (const kind of [["devK", {}], ["devM", { mom: true }], ["devC", { search: "?kiosk=corner" }]]) { const out = [];
    for (const index of [THIS, CTL]) { const w = world(...when), d = w.boot(kind[0], Object.assign({ index }, kind[1])); await w.flush(30000); const scrn = {}; for (const t of ["kids", "schedule", "moms-plan"]) { try { d.run("tab='" + t + "'; renderAll()"); scrn[t] = d.run("document.getElementById('content').innerHTML"); } catch (e) { scrn[t] = "ERR " + e.message; } } await w.flush(130000);
      out.push(JSON.stringify([w.writes(kind[0]), w.listens(kind[0]), scrn, d.run("JSON.stringify(Object.keys(_haLazyP))"), [...d.store._map.keys()].sort(), d.reloads.length])); }
    ok(kind[0] + (when[2] === 10 ? " on the trip" : " before it") + ": same writes, listeners, screens, files and storage", out[0] === out[1] && out[0].length > 2000, [out[0].length, out[1].length]); }

  fs.rmSync(TMP, { recursive: true, force: true }); console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) {} process.exit(1); });
