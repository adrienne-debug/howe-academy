/*
 * 💬 QUICKFB — two-tap feedback on new features, one "Send feedback" spot, and Adrienne's list (her asks 2026-12-28: "an opportunity to send quick
 * feedback so we can get fixes faster"; "this can be something we do across the app"). Pretend families only; no network.
 *   1. when it asks, and when it doesn't   2. what a tap saves, and what never goes along   3. who can see it   4. fixed, and back again
 *   5. off line   6. her list opens messages and nothing else   7. one line per feature
 *   run:  node test_quick_feedback.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = fs.readFileSync(process.env.HA_INDEX || path.join(__dirname, "index.html"), "utf8"), QF = rd("quickfb.js"), FB = fs.existsSync(path.join(__dirname, "fblist.js")) ? rd("fblist.js") : null;
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } };
const cut = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i); if (i < 0 || j < 0) throw new Error("block " + a); return SRC.slice(i, j); };
const ESC = SRC.match(/function esc\(s\)\{[^\n]*\n/)[0], WS = cut("// ── WORKSHEETS_START", "// ── WORKSHEETS_END"), QB = cut("// QUICKFB_START", "// QUICKFB_END");
const DAY = 864e5, SAT = new Date("2027-01-09T10:30:00").getTime();

function world(o) {
  o = Object.assign({ mom: true, tab: "moms-plan", sub: "meals", day: "saturday", min: 630, fam: { familyId: "walker", quickFeedback: true }, state: null, msgs: null, ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)" }, o);
  const els = {}, writes = [], obs = [], timers = [], listeners = {}, cbs = {}; let clock = o.now || SAT, loaded = [];
  const mk = tag => ({ tagName: String(tag).toUpperCase(), style: {}, dataset: {}, innerHTML: "", textContent: "", children: [], setAttribute() {}, remove() { delete els[this.id]; }, appendChild(c) { if (c.id) els[c.id] = c; }, insertBefore(c) { if (c.id) els[c.id] = c; }, focus() {} });
  const add = c => { if (c.id) els[c.id] = c; if (c.src) loaded.push(c); };
  els.content = Object.assign(mk("div"), { parentNode: { insertBefore: add }, nextSibling: null }); els["fb-lbl"] = Object.assign(mk("span"), { textContent: o.off ? "Offline" : "Live" });
  const document = { hidden: false, head: { appendChild: add }, body: { children: [], appendChild: add }, activeElement: null, createElement: mk, querySelector: () => (o.button === false ? null : {}),
    getElementById: id => els[id] || (id === "msg-panel-in" && els["msg-panel"] ? (els["msg-panel-in"] = mk("div")) : null), addEventListener: (t, f) => { listeners[t] = f; } };
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } }
  const ref = name => p => ({ set: v => { writes.push([name + p, v]); return Promise.resolve(); }, update: v => { writes.push([name + p, JSON.parse(JSON.stringify(v))]); return Promise.resolve(); }, on: (t, f) => { cbs[name + p] = f; }, off() {}, once: () => { writes.push(["READ " + name + p]); return new Promise(() => {}); }, push: () => ({ key: "k", set: v => writes.push([name + p + "/k", v]) }) });
  const c = { console, Date: D, JSON, Math, Object, String, Array, Promise, RegExp, Number, document, navigator: { userAgent: o.ua, maxTouchPoints: o.touch || 0, onLine: true }, location: { hostname: "x" }, innerWidth: 390, innerHeight: 800, getComputedStyle: () => ({ position: "static" }),
    setTimeout: (f, ms) => { timers.push({ f, at: clock + (ms || 0) }); return timers.length; }, clearTimeout: i => { if (timers[i - 1]) timers[i - 1].f = null; }, db: { ref: ref("") }, _dryRun: () => !!o.dry, momHere: () => o.mom, tab: o.tab, mpSubView: o.sub, DAYS: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"], _todayDay: o.day,
    scheduleBreakToday: () => o.brk || null, rulesData: { schoolDay: { defaultStart: "9:00 AM" } }, toMin: () => 540, coNowMin: () => o.min, coSchoolEnd: () => 900, areaOn: () => true, _kiosk: () => o.kiosk === "k", _kioskR: () => o.kiosk === "r", _kioskD: () => o.kiosk === "d", _kioskK: () => o.kiosk === "c", kidsDevice: () => !!o.kid, HA_IS_HOWE: o.fam.familyId === "howe", HA_BUILD: "2026-12-28T13:00:00Z",
    HA_LS: { getItem: () => null, setItem() {}, removeItem() {} }, renderAll() {}, renderAllSoon() {}, mwToast() {}, keepScroll: (s, f) => f(), kitPinGate() {}, kitCapShrink: async () => "data:image/jpeg;base64,x", confirm: () => true, obSet: (p, v, was) => { obs.push([p, JSON.parse(JSON.stringify(v)), was === undefined ? null : was]); writes.push([p, v]); } };
  c.window = c; c.HA_FAMILY = o.fam; vm.createContext(c); vm.runInContext(ESC + WS + "\n" + (o.QB || QB) + "\n;this.__msg=v=>{ if(v!==undefined) msgOnValue(v); return msgData; };", c); if (o.msgs) c.__msg(o.msgs);
  const w = { c, els, writes, obs, loaded, cbs, set: k => Object.assign(o, k), at: t => { clock = t; }, run: ms => { const end = clock + ms; for (;;) { const n = timers.filter(t => t.f && t.at <= end).sort((a, b) => a.at - b.at)[0]; if (!n) break; clock = Math.max(clock, n.at); const f = n.f; n.f = null; f(); } clock = end; },
    tap: on => { listeners.click({ target: { getAttribute: k => k === "onclick" ? on : null, parentNode: null } }); }, bar: () => (els["qf-bar"] || {}).innerHTML || "", paint: () => c.qfPaint() };
  w.start = () => { w.paint(); if (loaded.length) { vm.runInContext(QF, c); w.paint(); cbs["settings/quickFeedback"]({ val: () => o.state }); } return w; };
  return w;
}

console.log("1. when it asks");
{ const w = world().start(); w.run(5000); ok("opening Mom's Day asks nothing", !w.bar()); ok("the button carries New", /mplGo\("\]::after\{content:"New"/.test(w.els["qf-css"].textContent));
  w.tap("mplGo()"); w.run(5000); ok("opening the feature asks nothing", !w.bar()); w.tap("mplDo('ex','no chicken')"); w.run(5000); ok("using it halfway asks nothing", !w.bar());
  w.c.document.body.children.push({ id: "mpl", getBoundingClientRect: () => ({}) }); w.tap("mplDo('save')"); w.run(5000); ok("saved, planner still open: not over it", !w.bar());
  w.c.document.body.children.pop(); w.tap("mplClose()"); w.run(2000); ok("planner closed: it asks, two buttons and a way out", /How did the meal planner go\?/.test(w.bar()) && /Working great/.test(w.bar()) && /Something’s off/.test(w.bar()) && /qfX\(\)/.test(w.bar()));
  ok("it says what goes along", /feature, the page, your app’s version and the kind of device\. Nothing about your children/.test(w.bar())); }
{ const w = world({ day: "tuesday", min: 630 }).start(); w.tap("mplDo('save')"); w.run(5000); ok("school hours: it waits", !w.bar()); w.set({ min: 905 }); w.c._todayDay = "tuesday"; w.paint(); w.run(3000); ok("after school it asks", /How did/.test(w.bar())); }
{ const w = world({ day: "tuesday", brk: { name: "Break" } }).start(); w.tap("mplDo('save')"); w.run(3000); ok("a break day isn't school hours", /How did/.test(w.bar())); }
{ const w = world().start(), P = w.c.qfTest.pick, F = [{ id: "a", name: "A" }, { id: "b", name: "B" }], n = SAT, used = x => Object.assign({ s: n - DAY, u: 1, w: n - 1000 }, x);
  ok("one ask a day for the whole app", !P(F, { a: { at: n - 3600e3 }, b: used() }, n) && P(F, { a: { at: n - DAY }, b: used() }, n).f.id === "b");
  ok("the one used last is asked about", P(F, { a: used({ w: n - 9000 }), b: used() }, n).f.id === "b"); ok("answered: never again", !P(F, { a: used({ a: "good" }) }, n)); ok("closed: not for a week, then once more, then never", !P(F, { a: used({ x: 1, at: n - 3 * DAY }) }, n) && !!P(F, { a: used({ x: 1, at: n - 8 * DAY }) }, n) && !P(F, { a: used({ x: 2, at: n - 30 * DAY }) }, n));
  ok("shown three times without an answer: never again", !P(F, { a: used({ n: 3, at: n - 9 * DAY }) }, n)); ok("too long ago to remember: not asked", !P(F, { a: used({ w: n - 4 * DAY }) }, n)); ok("two months after she first saw it: not new any more", !P(F, { a: used({ s: n - 61 * DAY }) }, n));
  const g = P(F, { a: { s: n - 5 * DAY, o: 2 } }, n); ok("opened on two days and never finished: asked, in other words", g && g.gave); ok("opened on one day only: left alone", !P(F, { a: { s: n - DAY, o: 1 } }, n));
  const T = w.c.qfTest.tagOn; ok("New goes away: answered, opened on three days, or a month", T({}, {}, n) && !T({}, { a: "off" }, n) && !T({}, { o: 3 }, n) && !T({}, { s: n - 31 * DAY }, n)); }

console.log("2. what a tap saves");
const asked = o => { const w = world(o).start(); w.tap("mplDo('save')"); w.run(2000); return w; };
{ const w = asked(); w.writes.length = 0; w.c.qfTap("good"); const m = w.obs[0]; ok("Working great: sent with ONE tap, in her own family's messages", w.obs.length === 1 && /^messages\/m\w+$/.test(m[0]) && m[1].text === "Meal planner: working great" && m[1].status === "new", m);
  ok("only these go along: feature, name, answer, page, version, device", JSON.stringify(Object.keys(m[1]).sort()) === '["createdAt","fb","photoCount","status","text"]' && JSON.stringify(m[1].fb) === '{"f":"mealplan","n":"Meal planner","a":"good","p":"Kitchen","v":"2026-12-28T13:00:00Z","d":"iPhone"}', m[1]);
  ok("the rest is the ask's own memory", w.writes.every(x => /^messages\/m\w+$|^settings\/quickFeedback\/mealplan$/.test(x[0])), w.writes); w.run(9000); ok("the thank-you leaves by itself", !w.bar()); ok("New is gone", !/"New"/.test(w.els["qf-css"].textContent)); w.tap("mplDo('save')"); w.run(5 * DAY); ok("and it never asks again", !w.bar()); }
{ const w = asked(); w.c.qfTap("off"); ok("Something's off is saved at the first tap, before any words", w.obs.length === 1 && w.obs[0][1].text === "Meal planner: something’s off"); w.c.qfWhy(2); w.c.qfTxt("I <b>couldn’t</b> find it"); w.c.qfDone();
  ok("words land on their own leaves, so a mark already there stays", w.obs.slice(1).every(x => /^messages\/m\w+\/(text|fb\/w)$/.test(x[0])) && w.obs[1][1] === "Meal planner: something’s off (too many taps)\nI <b>couldn’t</b> find it" && w.obs[1][2] === "Meal planner: something’s off", w.obs.slice(1)); }
{ const w = asked(); w.c.qfTap("off"); w.c.qfTxt("half a thought"); w.c.qfX(); ok("closing after typing still sends what she typed", /half a thought/.test(w.obs[1][1])); }
{ const w = asked(); w.obs.length = 0; w.c.qfX(); ok("✕ sends nothing", !w.obs.length && !w.bar()); }
{ const w = asked({ dry: true }); w.writes.length = 0; w.c.qfTap("good"); ok("practice mode: the ask's memory isn't saved", !w.writes.some(x => /^settings/.test(x[0]))); }
ok("devices by kind only", [["x (iPad; CPU OS 17)", 0, "iPad"], ["Macintosh", 5, "iPad"], ["Macintosh", 0, "Computer"], ["Linux; Android 14; Mobile", 5, "Android phone"], ["Linux; Android 14; SM-X200", 5, "Android tablet"]].every(x => world({ ua: x[0], touch: x[1] }).start().c.qfTest.device() === x[2]));
{ const w = world().start(), P = w.c.qfTest.PAGES; ok("a health page is only called Health", ["weigh", "meds", "health"].every(k => P[k] === "Health")); ok("page names are fixed words, never a child's name", !/KID_NAME|ROSTER|hrKidName|kcKid|getActiveTasks/.test(QF)); }

console.log("3. who sees it");
for (const [n, o] of [["Mom mode off", { mom: false }], ["a kid's page", { tab: "kids" }], ["a device the kids use", { kid: true }], ["the wall console", { kiosk: "r" }], ["Dad's link", { kiosk: "d" }], ["the school room", { kiosk: "k" }], ["a kid's own tablet", { kiosk: "c" }], ["a family without the switch", { fam: { familyId: "walker" } }]]) { const w = world(o); w.paint(); ok(n + ": nothing is even fetched", !w.loaded.length && !w.els["qf-foot"]); }
{ const w = asked(); ok("the Send feedback spot is there", /Send feedback/.test(w.els["qf-foot"].innerHTML) && !/See all/.test(w.els["qf-foot"].innerHTML)); w.c.tab = "kids"; w.paint(); ok("going to a kid's page takes the ask and the spot away", !w.bar() && w.els["qf-foot"].style.display === "none"); }
{ const w = world({ sub: "dadcal" }).start(); w.tap("mplDo('save')"); w.run(3000); ok("not on Dad's pages", !w.bar() && !w.els["qf-foot"]); }

console.log("4. fixed, and back again");
const NOTE = x => ({ m1: Object.assign({ text: "Meal planner: something’s off\nCan’t find <it>", photoCount: 0, createdAt: SAT - DAY, status: "new", fb: { f: "mealplan", n: "Meal planner", a: "off" } }, x) });
{ const st = x => world({ msgs: NOTE(x) }).start(); let w = st({}); ok("open: no row", w.c.qfFixedHTML() === "");
  w = st({ status: "done", doneAt: SAT }); const h = w.c.wsTaskHTML(); ok("✓ Done on the dashboard is enough: the mom sees Fixed, with her own words", /✓ Fixed: Meal planner/.test(h) && /Can’t find &lt;it&gt;/.test(h) && /Working now/.test(h) && /Still off/.test(h));
  w.writes.length = 0; w.c.qfFix("m1", 1); ok("Working now: one leaf, and the row goes", w.writes.length === 1 && Object.keys(w.writes[0][1]).join() === "fixedSeenAt" && w.c.qfFixedHTML() === "", w.writes);
  w = st({ status: "done", doneAt: SAT, mark: "fixed" }); w.writes.length = 0; w.c.qfFix("m1", 0); ok("Still off: open again, and a box to say more", w.writes[0][1].status === "new" && w.writes[0][1].mark === "again" && /Write back/.test(w.els["msg-panel-in"].innerHTML));
  const lab = x => w.c.msgStateHTML(NOTE(x).m1).replace(/<[^>]*>/g, ""); ok("Sent says where each note stands", lab({}) === "Sent" && lab({ mark: "seen" }) === "✓ Seen" && lab({ mark: "later" }) === "Not now, she has it" && lab({ status: "done" }) === "✓ Fixed"); ok("praise is seen, not fixed", w.c.msgStateHTML({ status: "done", fb: { a: "good" } }).includes("✓ Seen") && world({ msgs: NOTE({ status: "done", fb: { a: "good" } }) }).start().c.qfFixedHTML() === "");
  ok("a note from before this never pops up as fixed", world({ msgs: { m1: { text: "x", createdAt: SAT, status: "done" } } }).start().c.qfFixedHTML() === ""); }

(async () => {
console.log("5. off line");
{ const w = world({ off: true }).start(); w.c.msgCompose(); vm.runInContext('msgDraft.text="Slow list"', w.c); w.writes.length = 0; await w.c.msgSend(); ok("a note written off line goes through the outbox and says so", w.obs.length === 1 && w.obs[0][1].text === "Slow list" && /when you’re back online/.test(w.els["msg-panel-in"].innerHTML), w.obs);
  vm.runInContext('msgDraft={text:"x",photos:["data:a"]}', w.c); w.obs.length = 0; await w.c.msgSend(); ok("photos off line: nothing is lost, it asks her to keep it open", !w.obs.length && vm.runInContext("msgDraft.photos.length+(msgBusy?9:0)", w.c) === 1 && /photos need the internet/.test(w.els["msg-panel-in"].innerHTML)); }
{ const w = world().start(); w.c.msgCompose(); ok("Send feedback says what goes along", /the page you’re on, your app’s version and the kind of device/.test(w.els["msg-panel-in"].innerHTML)); vm.runInContext('msgDraft.text="Hi"', w.c); await w.c.msgSend(); const m = w.writes.find(x => /^messages\//.test(x[0])); ok("on line it sends as before, with page, version and device", m && m[1].fb.p === "Kitchen" && !m[1].fb.f, m); }
{ const w = world({ fam: { familyId: "walker" } }); w.paint(); w.c.msgCompose(); vm.runInContext('msgDraft.text="Hi"', w.c); await w.c.msgSend(); const m = w.writes.find(x => /^messages\//.test(x[0])); ok("a family without the switch sends exactly what it always sent", JSON.stringify(Object.keys(m[1])) === '["text","photoCount","createdAt","status"]', m); }

console.log("6. her list");
if (FB) {
  const fam = { familyId: "howe", feedbackFrom: [{ id: "oak", name: "Nora", firebase: {} }] }, mkList = o => { const w = world(Object.assign({ fam }, o)).start(), apps = {}; let user = null; const seen = [];
    w.c.firebase = { apps: [], initializeApp: (c, n) => (apps[n] = { name: n, database: () => ({ ref: p => { seen.push(p); return { on: (t, f) => { w.cbs[n + p] = f; }, off() {}, update: v => w.writes.push([n + ":" + p, v]), once: () => new Promise(() => {}), push: () => ({ key: "k", set: v => w.writes.push([n + ":" + p + "/k", v]) }) }; } }), auth: () => ({ onAuthStateChanged: f => { apps[n].cb = f; }, signInWithEmailAndPassword: () => { user = {}; apps[n].cb(user); return Promise.resolve(); }, signOut: () => apps[n].cb(null) }) }) }; vm.runInContext(FB, w.c); return Object.assign(w, { apps, seen }); };
  const w = mkList(); ok("no other family is contacted before she signs in", !Object.keys(w.apps).length); w.c.fbListOpen(); ok("it asks for one sign-in, on her own device", /Sign in once on this device/.test(w.els.fbl.innerHTML)); w.els["fb-e"] = { value: "a@b.c" }; w.els["fb-p"] = { value: "pw" }; w.c.fbSignIn(); await new Promise(r => setTimeout(r, 5));
  ok("signed in, it opens messages and nothing else", w.seen.join() === "messages", w.seen); w.cbs["fb-oakmessages"]({ val: () => NOTE({ text: "Meal planner: something’s off\n<img src=x onerror=1>" }) }); const h = w.els.fbl.innerHTML; ok("the note shows, with who and what, and her words can't run as code", /Nora/.test(h) && /&lt;img/.test(h) && !/<img src=x/.test(h));
  ok("one row on Mom's Day", w.c.fbNowHTML().n === 1 && /1 new note from moms: Meal planner/.test(w.c.fbNowHTML().html)); w.writes.length = 0; w.c.fbMark("oak", "m1", "fixed"); ok("✓ Fixed writes the same thing the dashboard's Done does", w.writes[0][0] === "fb-oak:messages/m1" && w.writes[0][1].status === "done" && !!w.writes[0][1].doneAt, w.writes); ok("and the row goes", w.c.fbNowHTML().n === 0);
  let bad = 0; for (const p of ["settings", "kids", "", "messages/m1/../../settings", "messagePhotos", "messages/m1/text/x", "week1/tasks", "/"]) { try { w.c.fbTest.P("oak", p); bad++; } catch (e) {} } ok("the way in refuses every other place in a family's data", bad === 0, bad); ok("there is only that one way in", (FB.match(/\.ref\(/g) || []).length === 2 && !/\.database\(\)\.ref/.test(FB));
  ok("the password is never kept", !/setItem\([^)]*(p|pw|pass)\b/.test(FB)); { const d = mkList({ dry: true }); d.c.fbListOpen(); d.els["fb-e"] = { value: "a" }; d.els["fb-p"] = { value: "b" }; d.c.fbSignIn(); ok("practice mode never opens another family", !Object.keys(d.apps).length); }
  { const x = world({ fam: { familyId: "walker", quickFeedback: true, feedbackFrom: fam.feedbackFrom } }).start(); ok("another family's app never fetches her list", !x.loaded.some(s => /fblist/.test(s.src))); vm.runInContext(FB, x.c); x.c.fbListOpen(); ok("and couldn't open it", !x.els.fbl && x.c.fbNowHTML().n === 0); }
} else ok("this family's copy doesn't carry her list", !/fblist/.test(rd("family-config.js")));

console.log("7. one line per feature");
{ const q = QB.replace("const QF_NEW=[", 'const QF_NEW=[{id:"trip",name:"Packing list",tap:"tripGo(",done:"tripSave("},'), w = world({ QB: q }).start(); w.tap("tripSave(3)"); w.run(2000); ok("a second feature needs its line and nothing else", /How did the packing list go\?/.test(w.bar()) && /tripGo\("\]::after/.test(w.els["qf-css"].textContent)); }
ok("an older iPad can read all of it (no look-behind)", ![QF, FB || "", QB].some(s => /\(\?<[=!]/.test(s)));
if (fs.existsSync(path.join(__dirname, "test_fixtures/quick_feedback_out.js"))) { const o = require("./test_fixtures/quick_feedback_out.js"), t = o.out(SRC); ok("it can be taken out: nothing of it is left in index.html, and nothing else goes", !/QUICKFB|qfPaint|msgStateHTML/.test(t) && /msgCompose/.test(t) && o.out(t) === t); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
