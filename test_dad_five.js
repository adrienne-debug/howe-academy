/*
 * test_dad_five.js — five things on Dad's page (her "Start all five", 2026-12-28): MEDDAD (a dose due: the kids' and his own, never Mom's),
 * DAYLIVECAL (a calendar change from another device shows on an open Home Base or Dad's page), DADFOOD (put away, use soon), DADWORDS
 * ("Dad's controls") and DADPAID (an overdue bill, paid in one tap). The medicine part runs the whole app on two pretend devices with one
 * pretend database, as test_med_remind.js does; every medicine is a made-up placeholder.                         run: node test_dad_five.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require("./test_fixtures/demo_week_sandbox.js"), F = require("./test_fixtures/dad_five_out.js");
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), IDX = path.join(__dirname, "index.html"), src = rd("index.html"), MEDS = rd("meds.js"), J = JSON.stringify;
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 500) + ")" : "")); } };
const block = n => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END", a); if (a < 0 || b < 0 || src.indexOf("// " + n + "_START", a + 1) >= 0) throw new Error("one " + n + " block"); return src.slice(a, b); };
const code = s => s.replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");
const text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const hm = (iso, h, m) => { const d = new Date(iso + "T12:00:00"); d.setHours(h, m, 0, 0); return d.getTime(); };
const D1 = "2026-11-10";

async function medicine() {
  console.log("1. Medicine due (MEDDAD)");
  const clock = S.makeClock(hm(D1, 9, 0)); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), tree = JSON.parse(J(FX.db)), T = (who, what, x) => Object.assign({ who, what, how: "times", times: ["08:00"], long: "open", start: "2026-11-01", by: "mom", ts: 1 }, x);
  tree.wellness = Object.assign({}, tree.wellness, { meds: { mK: T("kid_a", "Placeholder Kid"), mD: T("dad", "Placeholder Dad"), mM: T("mom", "Placeholder Mom"), mS: T("kid_b", "Placeholder Stopped", { stopped: 5 }), mL: T("kid_b", "Placeholder Later", { times: ["11:00"] }) } });
  const db = S.makeDb(tree, clock, sched);
  const dev = (name, id) => { const X = S.bootDevice({ name, dev: id, db, clock, sched, family: FX.family, indexPath: IDX }); X.set("__MEDSRC", MEDS);
    X.run('__HARNESS_NO_RENDER=true; var __asked=[], __soon=0; confirm=function(){ return true; }; renderAllSoon=function(){ __soon++; };' +
      'haLazyLoad=(function(orig){ return function(n){ __asked.push(n); if(n!=="meds") return orig(n); return new Promise(function(res){ setTimeout(function(){ if(!haLazyReady("meds")) (0,eval)(__MEDSRC); res(true); },50); }); }; })(haLazyLoad);'); return X; };
  const go = async ms => { await sched.run(clock.now + (ms || 1500)); };
  const D = dev("dad", "dev_dad"); D.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad"); tab="moms-plan"; mpSubView="dad"');
  const seen = () => db.listeners.filter(l => l.dev === "dev_dad" && /^wellness\/med/.test(l.path)).map(l => l.path).sort(), html = X => X.run("mrDadHTML().html");
  await go(3000); html(D); await go();
  ok("before a device with the record has been open: nothing shows, and only the short list is read", html(D) === "" && J(seen()) === J(["wellness/medDad"]), seen());
  const A = dev("mom", "dev_mom"); A.momOn(); await go(3000); A.run("mrNowHTML()"); await go(3000);
  ok("Mom's device makes the short list: the kids' and Dad's, not Mom's, not a stopped one; just true, no name", J(db.get("wellness/medDad")) === J({ mK: true, mD: true, mL: true }), db.get("wellness/medDad"));
  const w0 = db.log.filter(l => /medDad/.test(l.path)); ok("…in one update of those leaves", w0.length === 1 && w0[0].op === "update" && w0[0].path === "wellness/medDad", w0);
  html(D); await go(); const h = html(D), t = text(h);
  ok("his page lists the kid's and his own dose due, each with ✓ Taken", /Placeholder Kid due 8:00 AM ✓ Taken/.test(t) && /Placeholder Dad due 8:00 AM ✓ Taken/.test(t) && D.run("mrDadHTML().n") === 2, t);
  ok("never Mom's, a stopped one, or one not due yet", !/Mom|Stopped|Later/.test(t.replace("Medicine", "")), t);
  ok("Mom's medicine is never downloaded to his link: each allowed one by its own path, never the whole list", J(seen()) === J(["wellness/medDad"].concat(["mD", "mK", "mL"].map(i => "wellness/medLog/" + i), ["mD", "mK", "mL"].map(i => "wellness/meds/" + i))) && !/Placeholder Mom/.test(D.run("JSON.stringify(medData)")), seen());
  const at = db.log.length, s0 = D.run("__soon"); D.run('medTake("mK","08:00")'); await go();
  const w = db.log.slice(at).filter(l => /^wellness/.test(l.path)), id = Object.keys(db.get("wellness/medLog/mK") || {})[0];
  ok("✓ Taken saves one tick, by Dad, and his page draws again without it", w.length === 1 && /^wellness\/medLog\/mK\/t/.test(w[0].path) && db.get("wellness/medLog/mK/" + id).by === "dad" && D.run("__soon") > s0 && !/Placeholder Kid/.test(html(D)), w);
  ok("…and it is gone from Mom's Now too, where her own still shows", !/Placeholder Kid/.test(A.run("mrNowHTML().html")) && /Placeholder Mom/.test(A.run("mrNowHTML().html")));
  A.run('tab="moms-plan"; mpSubView="dad"');
  ok("Dad's page opened on Mom's device leaves hers out as well", /Placeholder Dad/.test(html(A)) && !/Placeholder Mom/.test(html(A)));
  const s1 = D.run("__soon"); await sched.run(hm(D1, 11, 1)); ok("a dose coming due draws his open page by itself", D.run("__soon") > s1 && /Placeholder Later/.test(html(D)));
  A.run('medStop("mD")'); await go(3000); ok("one Mom stops leaves his list and his page", !(db.get("wellness/medDad") || {}).mD && !/Placeholder Dad/.test(html(D)) && seen().indexOf("wellness/meds/mD") < 0, seen());
  const K = dev("kid", "dev_kid"); K.run('haMomOff(); kcKid="kid_a"'); await go(3000); const nk = K.run("mrDadHTML()"); await go();
  ok("a kid's tablet: no list, no medicine, nothing read", nk.n === 0 && !db.listeners.some(l => l.dev === "dev_kid" && /medDad/.test(l.path)));
  const O = dev("off", "dev_off"); O.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad")'); await go(3000); O.run('PAGES=Object.assign({},PAGES,{health:false})'); O.run("mrDadHTML()"); await go();
  ok("a family with ❤️ Health switched off: his link reads nothing", !db.listeners.some(l => l.dev === "dev_off" && /^wellness\/med/.test(l.path)));
  ok("the door in index.html saves nothing", !/\.set\(|\.update\(|\.remove\(|HA_LS/.test(code(block("MEDDAD"))));
}

function calendar() {
  console.log("2. A calendar change shows on an open page (DAYLIVECAL)");
  const i = src.indexOf('    db.ref("calendar").on("value",s=>{'), listener = src.slice(i, src.indexOf("\n    });", i) + 8);
  const ev = t => ({ events: { a: { title: t, date: "2026-12-28" } } });
  const world = o => { const timers = [], c = Object.assign({ console, JSON, Object, tab: "moms-plan", mpSubView: "dad", momSchedView: false, currData: null, _ssD: null, _mdw: null, calendarData: { events: {}, holidays: {}, vacations: {}, kidOverrides: {} }, draws: 0, fields: [],
    HA_LS: { setItem() {} }, setTimeout: f => { timers.push(f); return timers.length; }, renderAllSoon() { c.draws++; } }, o || {});
    c.document = { activeElement: c.focus || { tagName: "BODY" }, getElementById: () => ({ querySelectorAll: () => c.fields }) };
    let cb; c.db = { ref: () => ({ on: (k, f) => { cb = f; } }) }; vm.createContext(c); vm.runInContext(block("KCLIVECAL") + "\n" + block("DAYLIVECAL") + "\n" + listener, c);
    c.arrive = v => cb({ val: () => JSON.parse(J(v)) }); c.tick = () => { timers.splice(0).forEach(f => f()); }; c.waiting = () => timers.length; return c; };
  [["Dad's page", "dad"], ["his Calendar", "dadcal"], ["his All page", "dadall"], ["Mom's Home Base", null], ["Home Base by its name", "plan"]].forEach(([n, v]) => { const w = world({ mpSubView: v }); w.arrive(ev("Swim")); ok(n + ": the new event draws with no tap, once", w.draws === 1 && !w.waiting(), w.draws); w.arrive(ev("Swim")); ok("…the same calendar again draws nothing", w.draws === 1); });
  [["another Mom's Day page", { mpSubView: "budget" }], ["Mastery", { tab: "mastery" }]].forEach(([n, o]) => { const w = world(o); w.arrive(ev("Swim")); ok(n + ": left alone", w.draws === 0 && !w.waiting()); });
  const I = o => Object.assign({ tagName: "INPUT", type: "text", id: "", value: "", defaultValue: "" }, o);
  [["typing", { focus: I() }], ["a half-filled form", { fields: [I({ value: "x" })] }], ["a changed number", { fields: [I({ id: "n", type: "number", value: "7", defaultValue: "5" })] }], ["a changed pick-list", { fields: [{ tagName: "SELECT", options: [{ defaultSelected: true }, {}], selectedIndex: 1 }] }],
    ["a ticked box", { fields: [I({ type: "checkbox", checked: true, defaultChecked: false })] }], ["dragging a section", { _ssD: {} }], ["dragging a widget", { _mdw: {} }]].forEach(([n, o]) => {
    const w = world(o); w.arrive(ev("Swim")); w.arrive(ev("Swim 2")); const held = w.draws === 0 && w.waiting() === 1; w.tick(); const still = w.draws === 0 && w.waiting() === 1;
    w.document.activeElement = { tagName: "BODY" }; w.fields = []; w._ssD = w._mdw = null; w.tick(); ok(n + ": it waits, then draws once when they are done, and the timer ends", held && still && w.draws === 1 && !w.waiting(), [held, still, w.draws]); });
  { const w = world({ fields: [I({ id: "dad-say", value: "towels" }), I({ type: "checkbox", checked: true, defaultChecked: true }), { tagName: "SELECT", options: [{}, {}], selectedIndex: 0 }] }); w.arrive(ev("Swim")); ok("words left in a box the redraw keeps, and untouched fields, don't hold it up", w.draws === 1); }
  { const w = world({ focus: I() }); w.arrive(ev("Swim")); w.tab = "schedule"; w.tick(); ok("they go to another page while it waits: nothing is drawn, the timer ends", w.draws === 0 && !w.waiting()); }
  ok("display only: no write, no listener, no repeating timer", !/\.set\(|\.update\(|\.remove\(|\.on\(|setInterval/.test(code(block("DAYLIVECAL"))));
}

function glance() {
  console.log("3. Food (DADFOOD) and bills (DADPAID) on Today at a glance");
  const world = o => { o = Object.assign({ bills: {} }, o); const log = []; let now = 1e6;
    const c = { console, Object, String, Math, JSON, RegExp, Array, Date: class extends Date { static now() { return now; } }, esc: s => String(s).replace(/</g, "&lt;"), cap: s => s, SL_KIDS: [], checked: {}, daddayData: {}, billsData: o.bills, _todayDay: "monday",
      areaOn: a => a !== o.off, momHere: () => !!o.mom, dadAwardOk: () => !!o.code, dcAll: () => ({ c: { label: "x" } }), ddDueToday: () => [], dcDoneOn: () => true, tdRunning: () => [], getActiveTasks: () => [], laundryNudgeList: () => [], kitDuePrepHTML: () => ({ n: 0 }), calEventsOn: () => [], calUpcoming: () => [],
      gwParseDate: s => new Date(s + "T12:00:00"), billState: b => ({ days: b.d, state: b.d < 0 ? "overdue" : b.d <= 5 ? "soon" : "later" }), billDueLabel: () => "due soon", billMarkPaid: id => log.push(id), _todayStr: () => "2026-12-28", kitPlanFor: () => null, momdayGet: () => "",
      grData: { putaway: o.put || {} }, kitPantry: o.pantry || {}, kitIsoPlus: (i, n) => new Date(Date.parse(i + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), grPlaceOf: it => it.zone || "fridge", grIsFrozenZone: z => z === "freezer" };
    vm.createContext(c); const fn = n => { const a = src.indexOf("function " + n + "("); let d = 0; for (let k = src.indexOf("{", a); ; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && --d === 0) return src.slice(a, k + 1); } };
    vm.runInContext(["grPutIds", "grUseSoonIds", "grUseByLabel", "grUseSoonHTML", "grPutAlertHTML"].map(fn).join("\n") + "\n" + block("DADGLANCE"), c); c.log = log; c.pass = ms => { now += ms; }; c.html = () => vm.runInContext("dadGlanceHTML('2026-12-28','monday')", c); return c; };
  const pantry = { p1: { name: "Milk <2%>", useBy: "2026-12-29" }, p2: { name: "Rice", useBy: "2027-03-01" }, p3: { name: "Eggs" } }, put = { p3: true };
  const w = world({ pantry, put, code: true }), h = w.html(), t = text(h);
  ok("his page has Mom's own two lines: 1 thing to put away, and milk to use by tomorrow; nothing far off", h.indexOf(vm.runInContext("grPutAlertHTML().html", w)) > 0 && h.indexOf(vm.runInContext("grUseSoonHTML().html", w)) > 0 && /1 thing to put away/.test(t) && /use or freeze by tomorrow/.test(t) && !/Rice/.test(t), t);
  ok("with his code in: Froze it and Using it, no code line", /Froze it/.test(t) && /Using it/.test(t) && !/Put your code/.test(t));
  const l = text(world({ pantry, put }).html()); ok("locked: the same food, no buttons that would ask for a code, and one line saying where his code goes", /Milk/.test(l) && !/Froze it|Using it/.test(l) && (l.match(/Put your code in under Dad's controls/g) || []).length === 1 && /to put away/.test(l), l);
  ok("food waiting is not \"all caught up\"; none waiting is, with no Food heading", !/caught up/.test(t) && /caught up/.test(text(world({}).html())) && !/Food/.test(text(world({}).html())));
  ok("Kitchen switched off: no food", !/Milk|put away/.test(text(world({ pantry, put, off: "kitchen" }).html())));
  const b = world({ bills: { b1: { name: "Water", amt: "$40", d: -2 }, b2: { name: "Gas", d: -1 }, b3: { name: "Rent", d: 3 } } }), bh = b.html();
  ok("each overdue bill has ✓ Paid on its own row; one only due soon does not", (bh.match(/dadGlPaid\('b\d'\)/g) || []).join() === "dadGlPaid('b1'),dadGlPaid('b2')" && /Water \(\$40\): 2 days late/.test(text(bh)), text(bh));
  ok("the row itself still opens Bills, and no button sits inside another", (bh.match(/ssJumpTo\('bills'\)/g) || []).length === 3 && !/<button[^>]*>(?:(?!<\/button>)[\s\S])*<button/.test(bh));
  const pay = id => vm.runInContext("dadGlPaid('" + id + "')", b); pay("b1"); b.pass(300); pay("b2"); const one = b.log.join(); b.pass(1200); pay("b2");
  ok("one tap pays through the app's own billMarkPaid; a double tap can't pay the next bill that moved up", one === "b1" && b.log.join() === "b1,b2", b.log);
}

(async function () {
  await medicine(); calendar(); glance();
  console.log("4. \"Dad's controls\" (DADWORDS)");
  const lines = f => rd(f).split("\n").filter(l => !/^\s*(\/\/|\*)/.test(l)).join("\n");
  ok("no screen says Star controls any more", ["index.html", "house.js", "gifts.js", "meds.js", "health.js"].every(f => lines(f).indexOf("Star controls") < 0));
  const a = src.indexOf("function renderDadsDay("), dd = src.slice(a, src.indexOf("\nfunction ", a + 10));
  ok("his page: locked, off, on, and opened for one visit all say Dad's controls", ["🔒 Dad\\'s controls</span>", "🔒 Dad\\'s controls are off.", "🔓 Dad\\'s controls: ON", "🔓 Dad\\'s controls unlocked"].every(x => dd.indexOf(x) > 0));
  ok("the hints on the locked cards say where to go, by the same name", (src.match(/under Dad\\'s controls to/g) || []).length >= 8 && /under Dad\\'s controls to give stars back/.test(rd("house.js")));
  const o = F.out(src); ok("taken out, nothing of it is left", !/MEDDAD|DAYLIVECAL|DADFOOD|DADPAID|DADWORDS|dadGlPaid|mrDad/.test(o) && /Star controls unlocked/.test(o));
  ok("no 🔀", src.indexOf("🔀") < 0);
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
