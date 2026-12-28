/*
 * test_console_stays_home.js — 🧳 KKSIT: "Does this screen stay home?" on the General Console's own All screen (her words 2026-12-28: "So the
 * consoles all use the console address. Can we put that button on that view? … it's a slow device"). index.html: one block after
 * SITTERSCREEN; sitter.js (lazy): the number pad. The WHOLE app script runs on a MADE-UP family, on wall consoles (?kiosk=general).
 * Checks: when the button shows · one tap and four digits mark it · a wrong code · Mom mode is never left on · the other consoles stop
 * asking · undo · the first morning · a practice day · no Mom PIN · every other device never has it · nothing private on a console.
 * No real family's names or data. run: node test_console_stays_home.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8"), RAW = read("index.html"), SJS = read("sitter.js"), FX = JSON.parse(read("test_fixtures/living_demo_family.json"));
const HEAD = (RAW.match(/<script>\/\*SITTERSCREEN\*\/([^\n]*)<\/script>\n/) || ["", ""])[1], BLK = RAW.slice(RAW.indexOf("// KKSIT_START"), RAW.indexOf("// KKSIT_END"));
const KEY = "ha_sitter/demo/", GEN = "?kiosk=general";

const FAM = JSON.parse(JSON.stringify(FX.family)); FAM.familyName = "Quillfeather Family";
function tree(edit) { const t = JSON.parse(JSON.stringify(FX.db)); t.household = Object.assign({}, t.household, { animals: { rex: { name: "Rex", emoji: "🐕", order: 1 } }, jobs: { j_am: { label: "Feed Rex", cad: "daily", slot: "morning", area: "animals", animal: "rex", who: "kid_a", mins: 3, order: 1, from: "2026-11-01" } } });
  t.calendar = Object.assign({}, t.calendar, { vacations: { trip1: { name: "Lake trip", start: "2027-03-08", end: "2027-03-14", home: "2027-03-14", easy: 2, pause: "trip" } } }); t.settings = Object.assign({}, t.settings, { pin: "4321" }); if (edit) edit(t); return t; }
const mkStore = () => { const m = new Map(); return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; } }; };
function dom2() { const dom = S.makeDom(), g = dom.getElementById, kids = []; dom.body.childList = kids; dom.getElementById = id => kids.find(x => x.id === id) || (/^(kksit|sithm)/.test(id) ? null : g.call(dom, id));   // the sandbox's page answers any id: not for these, whose absence is the point
  dom.body.appendChild = ch => { if (ch && kids.indexOf(ch) < 0) { ch.parentNode = dom.body; ch.remove = () => { const i = kids.indexOf(ch); if (i >= 0) kids.splice(i, 1); }; kids.push(ch); } return ch; }; return dom; }
function headOn(store, now) { const w = {}, RD = Date, D = class extends RD { constructor(...a) { if (a.length) super(...a); else super(now); } }, c = { location: { pathname: "/demo/index.html" }, localStorage: store, window: w, Date: D, document: { write() {} } }; vm.createContext(c); vm.runInContext(HEAD, c); return !!w.HA_SITTER; }
function world(y, m, d, h, edit) { const clock = S.makeClock(new Date(y, m - 1, d, h, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree(edit), clock, sched);
  return { clock, sched, db, boot(dev, b) { b = b || {}; const store = b.store || mkStore(), reloads = [];
      const loc = { search: b.search || "", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/", origin: "https://demo.local", hash: "", reload() { reloads.push(clock.now); }, assign() {}, replace() {} };
      const dom = dom2(), D = S.bootDevice({ name: dev, dev, db, clock, sched, family: FAM, indexPath: path.join(__dirname, "index.html"), globals: { document: dom, localStorage: store, location: loc, confirm: () => true, alert() {} } });
      D.dom = dom; D.store = store; D.reloads = reloads; if (b.mom) D.momOn(); D.run("APP_PIN='4321'; ADMIN_PIN=''; DAD_PIN='5555'; 1");
      D.btn = () => dom.body.childList.find(x => x.id === "kksit-btn") || null; D.pad = () => { const o = dom.body.childList.find(x => x.id === "sithm"); return o ? String(o.innerHTML) : ""; };
      // the tap: sitter.js comes in as haLazyLoad would bring it
      D.tap = () => { D.run("window.__go=''; sitterGo=function(f){ window.__go=f; }; 1"); D.btn().onclick(); const f = D.run("window.__go"); if (!D.run("typeof sitHomeOpen==='function'")) vm.runInContext(SJS, D.ctx, { filename: "sitter.js" }); D.run(f + "()"); return f; };
      D.keys = s => s.split("").forEach(n => D.run("sitHomeKey('" + n + "')")); return D; },
    // the sandbox never fires intervals: these two of the app's do run here, on time
    async to(until) { while (clock.now < until) { const t0 = clock.now; await sched.run(Math.min(until, t0 + 3e4)); for (const v of [...sched.intervals.values()]) if (/^(sitterTick|kkSitDraw)$/.test(v.fn.name) && Math.floor(clock.now / v.ms) > Math.floor(t0 / v.ms)) { v.fn(); await sched.drain(); } } },
    flush(ms) { return this.to(clock.now + ms); }, jump(y2, m2, d2, h2) { return this.to(new Date(y2, m2 - 1, d2, h2, 0, 30).getTime()); }, writes(dev) { return db.log.filter(l => l.dev === dev).map(l => l.op + " " + l.path); } }; }

(async () => {
  console.log("\n── the block ──");
  ok("one marked block, right after SITTERSCREEN; no database call, no listener, no redraw of its own", BLK.length > 500 && RAW.split("// KKSIT_START").length === 2 && RAW.indexOf("// SITTERSCREEN_END\n// KKSIT_START") > 0 && !/\bdb\b|\.on\(|renderAll|HA_LS/.test(BLK.replace(/\/\/[^\n]*/g, "")));
  ok("the pad never turns Mom mode on", !/haMomOn|kitPinGate/.test(SJS.slice(SJS.indexOf("let sitHm="), SJS.indexOf("// ── Mom's sheet"))));

  console.log("\n── when it shows ──");
  { const W = world(2027, 2, 28, 9), K = W.boot("devK", { search: GEN }); await W.flush(70000); ok("eight days before the trip: no button", !K.btn());
    await W.jump(2027, 3, 1, 0); await W.flush(120000); ok("seven days before, with nobody touching it, the button is there", !!K.btn() && /Does this screen stay home\?/.test(K.btn().textContent), K.btn() && K.btn().textContent);
    ok("…with no reload and nothing written", K.reloads.length === 0 && !W.writes("devK").some(w => /sitter/.test(w)));
    ok("…never over a person's list or Kids' Corner (its style), and still there on a day with every list off", /body\.kioskr #kksit-btn\{display:block/.test(BLK) && /#kkl-top:not\(:empty\)~#kksit-btn,body\.kioskr\.kk-kc #kksit-btn\{display:none\}/.test(BLK) && /<div id="kkl-top"><\/div>/.test(RAW)); }
  { const W = world(2027, 3, 5, 9), L = [["a phone in Mom mode", {}, true], ["Kids' Corner's link", { search: "?kiosk=corner" }], ["Dad's link", { search: "?kiosk=dad" }], ["the school room tablet", { search: "?kiosk=play" }], ["the whole app", {}]];
    for (const [n, o, mom] of L) { const D = W.boot("d" + n.length, Object.assign({ mom }, o)); await W.flush(70000); ok("never on " + n, !D.btn()); } }
  { const W = world(2027, 3, 5, 9, t => { t.household.animals = {}; t.household.jobs = {}; }), K = W.boot("devK", { search: GEN }); await W.flush(70000); ok("never in a family with no animals", !K.btn()); }
  { const W = world(2027, 3, 5, 9, t => { t.household.sitter = { off: { trip1: true } }; }), K = W.boot("devK", { search: GEN }); await W.flush(70000); ok("not for a trip whose sitter's screen Mom turned off", !K.btn()); }

  console.log("\n── one tap and the code ──");
  const W = world(2027, 3, 5, 9), H = W.boot("devH", { search: GEN }), T = W.boot("devT", { search: GEN }), M = W.boot("devM", { mom: true }); await W.flush(70000);
  ok("both consoles ask", !!H.btn() && !!T.btn());
  ok("a tap opens the pad: the trip's name and dates, ten digits, no keyboard", H.tap() === "sitHomeOpen" && /For Lake trip, Mon, Mar 8 to Sun, Mar 14/.test(H.pad()) && (H.pad().match(/sitHomeKey\('\d'\)/g) || []).length === 10 && !/<input/.test(H.pad()), H.pad().replace(/<[^>]+>/g, " ").slice(0, 300));
  H.keys("1111"); ok("a wrong code says so and marks nothing", /That code isn’t right/.test(H.pad()) && H.store.getItem(KEY) === null);
  H.keys("5555"); ok("Dad's code doesn't mark it", H.store.getItem(KEY) === null);
  H.keys("43"); H.run("sitHomeKey('')"); H.keys("321"); await W.flush(1000);
  ok("Mom's code marks this screen, and says so", H.store.getItem(KEY) === "1|||" && /✅ This screen stays home/.test(H.pad()) && /It works as usual until Mon, Mar 8/.test(H.pad()), H.pad().replace(/<[^>]+>/g, " ").slice(0, 300));
  ok("…one write, that one is set", JSON.stringify(W.writes("devH").filter(w => /sitter/.test(w))) === '["set household/sitter/home"]' && W.db.get("household/sitter/home/dev") === H.run("HA_DEV_ID"));
  ok("…Mom mode is not left on", H.run("!momHereReal()") && !/1/.test(String(H.run("HA_LS.getItem('ha_mom_on')||''"))));
  await W.flush(130000); ok("the button now says it stays home; the console is still the family's", /Stays home ✓/.test(H.btn().textContent) && H.reloads.length === 0 && H.pad() === "");
  ok("the other console stops asking", !T.btn() && T.store.getItem(KEY) === null);
  vm.runInContext(SJS, M.ctx, { filename: "sitter.js" }); M.run("tab='moms-plan'; renderAll(); 1"); ok("Mom's own sheet, on her phone, says one is set", /Another screen is set to stay home/.test(M.run("sitSheetIn()")));
  await W.jump(2027, 3, 7, 12); ok("the first morning it is the sitter's by itself (the head check), and the travelling one never", headOn(H.store, new Date(2027, 2, 8, 0, 5).getTime()) && !headOn(T.store, new Date(2027, 2, 8, 0, 5).getTime()));
  await W.jump(2027, 3, 8, 1); ok("…left on overnight, it turns over once", H.reloads.length >= 1 && T.reloads.length === 0);

  console.log("\n── undo ──");
  { const W2 = world(2027, 3, 5, 9), A = W2.boot("devA", { search: GEN }), B = W2.boot("devB", { search: GEN }); await W2.flush(70000); A.tap(); A.keys("4321"); await W2.flush(130000); ok("marked by mistake: the other one is quiet", !B.btn());
    A.tap(); ok("the same button asks for the code to undo", /To undo, enter Mom’s code/.test(A.pad())); A.keys("9999"); ok("…a child's guess changes nothing", A.store.getItem(KEY) !== null); A.keys("4321"); await W2.flush(1000);
    ok("…the code undoes it", A.store.getItem(KEY) === null && /Undone/.test(A.pad()) && W2.db.get("household/sitter/home") === null); await W2.flush(70000); ok("…and both ask again", /Does this screen/.test(A.btn().textContent) && !!B.btn());
    B.tap(); B.run("sitHomeClose()"); ok("Cancel changes nothing", B.pad() === "" && B.store.getItem(KEY) === null);
    B.tap(); await W2.flush(65000); ok("left open, the pad shuts by itself", B.pad() === ""); }
  { const W2 = world(2027, 3, 5, 9, t => { t.household.sitter = { home: { dev: "gone", ts: 1 } }; }), A = W2.boot("devA", { search: GEN }), P = W2.boot("devP", { mom: true }); await W2.flush(70000); ok("that console was replaced: this one is quiet…", !A.btn());
    vm.runInContext(SJS, P.ctx, { filename: "sitter.js" }); P.run("tab='moms-plan'; renderAll(); sitHomeAgain()"); await W2.flush(130000); ok("…until Mom taps Ask again on her phone", !!A.btn()); }

  console.log("\n── a practice day, the trip's first day, no PIN ──");
  { const W3 = world(2027, 2, 20, 9), A = W3.boot("devA", { search: GEN }); await W3.flush(70000); ok("weeks before: nothing", !A.btn()); const P = W3.boot("devP", { mom: true }); await W3.flush(5000); vm.runInContext(SJS, P.ctx, { filename: "sitter.js" }); P.run("tab='moms-plan'; renderAll(); sitPractice(true)"); await W3.flush(130000);
    ok("Practice today, from her phone, brings the button up on the console", !!A.btn()); A.tap(); ok("…it says so", /Today is a practice day/.test(A.pad())); A.keys("4321"); await W3.flush(6000); ok("…and the code turns it to the sitter's screen at once", A.reloads.length >= 1 && headOn(A.store, W3.clock.now)); }
  { const W4 = world(2027, 3, 8, 7), A = W4.boot("devA", { search: GEN }); await W4.flush(70000); ok("forgotten until the day itself: it still asks", !!A.btn()); A.tap(); A.keys("4321"); await W4.flush(6000); ok("…and turns over at once", A.reloads.length >= 1 && headOn(A.store, W4.clock.now)); }
  { const W5 = world(2027, 3, 5, 9), A = W5.boot("devA", { search: GEN }); await W5.flush(70000); A.run("APP_PIN=''; ADMIN_PIN=''"); A.tap(); ok("no Mom PIN: it asks for one first and marks nothing", /Set a Mom PIN first/.test(A.pad()) && A.store.getItem(KEY) === null); }

  console.log("\n── nothing private on a console ──");
  for (const mom of [false, true]) { const W6 = world(2027, 3, 5, 14, t => { t.gifts = { people: { p1: { name: "ZQGIFT" } }, ideas: { g1: { name: "ZQGIFT", price: 55 } } }; t.budget = { x: { name: "ZQMONEY", amt: 900 } }; t.esa = { a: { name: "ZQMONEY", cost: 300 } }; t.wellness = { symptoms: { a: { note: "ZQHEALTH" } }, periods: { a: { note: "ZQHEALTH" } } }; }), K = W6.boot("devK", { search: GEN }); if (mom) K.momOn(); await W6.flush(30000);
    const seen = new Set(), g = K.dom.getElementById; K.dom.getElementById = id => { const e = g(id); if (e) seen.add(e); return e; }; K.run("__HARNESS_NO_RENDER=false; 1"); let all = ""; const snap = () => { K.run("renderAll()"); all += [...seen].map(e => String(e.innerHTML || "")).join("\n"); };
    K.run("kkSel('all')"); snap(); for (const k of ["kid_a", "kid_b", "mom", "dad"]) { K.run("kkSel('" + k + "')"); await W6.flush(1000); snap(); } K.run("showTab('moms-plan')");
    ok("no gifts, money or health on any of its pages, Mom mode " + (mom ? "on" : "off") + ", and Mom's Day can't open there", all.length > 5000 && !/ZQ(GIFT|MONEY|HEALTH)/.test(all) && K.run("tab") !== "moms-plan", (all.match(/ZQ[A-Z]+/g) || []).slice(0, 5)); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
