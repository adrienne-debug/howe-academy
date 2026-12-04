/*
 * Node tests for 🍽 CROWD — feeding a crowd on a Seasons plan with dates (another family's mom's picks 2026-12-03; approved by Mom
 * "do all 5" 2026-12-04): a menu for every day of the visit (breakfast / lunch / dinner, snack if she wants), a head count per day,
 * meals onto the Kitchen meal plan through the Kitchen's own writer (default yes, per day), a shopping list scaled to the people and
 * added up across the visit (once — a second tap adds only what changed), a cook-ahead list, who's bringing what, and a link to the
 * Big meal timeline on its day.
 *
 * HOUSE RULE: the control is THIS tree's seasons.js with the feature taken out — the CROWD_START…CROWD_END block removed and each
 * tagged line put back from a literal before/after pair, each found exactly once. The test never reads another branch.
 * The Kitchen's own ingredient reader (grIngParse, grKey, grMergeQty, …) is taken from THIS tree's index.html, so the scaling is
 * checked against the real parser.
 *
 *   run:  node test_crowd_menu.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const TODAY = "2026-12-20";

// ── the control: this tree, feature out ─────────────────────────────────────
const PAIRS = [   // [as it is in the feature, as it was before]
  ["\n  crTab(s,V);   // CROWD: a plan with a start and an end date gets 🍽 Menu\n  return '<div class=\"sn-views\">'", "\n  return '<div class=\"sn-views\">'"],
  ['(snView==="todo"?todoViewHTML(s):snView==="crowd"?crowdViewHTML(s)/* CROWD */:', '(snView==="todo"?todoViewHTML(s):'],
  ['crowdSheetOf(snEdit.type)?crowdSheet()/* CROWD */:snEdit.type==="menu"?menuSheet():', 'snEdit.type==="menu"?menuSheet():'],
  ['"ideas";if(v==="crowd")snView="crowd";/* CROWD */snAsk=null;draw();}', '"ideas";snAsk=null;draw();}'],
];
const count = (s, x) => s.split(x).length - 1;
const A0 = SRC.indexOf("// CROWD_START"), A1 = SRC.indexOf("// CROWD_END");
const BLOCK = A0 >= 0 && A1 > A0 ? SRC.slice(A0, A1 + "// CROWD_END\n".length) : "";
let CONTROL = BLOCK ? SRC.replace(BLOCK, "") : SRC;
PAIRS.forEach(([now, was]) => { CONTROL = CONTROL.split(now).join(was); });

console.log("\n# the control really lacks the feature");
{
  ok("the block is there exactly once", count(SRC, "// CROWD_START") === 1 && count(SRC, "// CROWD_END") === 1 && BLOCK.length > 5000);
  PAIRS.forEach(([now], i) => ok("tagged line " + (i + 1) + " is in the feature exactly once", count(SRC, now) === 1));
  ok("every tagged line is marked CROWD", PAIRS.every(([now]) => /CROWD/.test(now)));
  ok("outside the block, CROWD appears only on the tagged lines", count(SRC.replace(BLOCK, ""), "CROWD") === PAIRS.length);
  ok("the control has no CROWD, no crowd view, no snCrowd handler, no menu tab", !/CROWD|crowd|snCrowd|crTab|cr-style/.test(CONTROL));
  let okSyntax = true; try { new vm.Script(CONTROL); new vm.Script(SRC); } catch (e) { okSyntax = false; }
  ok("both the feature and the control parse", okSyntax);
}

// ── the Kitchen's own ingredient reader, from this tree's index.html ─────────
function fnSrc(n) { const i = HTML.indexOf("\nfunction " + n + "("); if (i < 0) return ""; const r = /\n(?![ \t}])/g; r.lastIndex = i + 1; const m = r.exec(HTML); return HTML.slice(i + 1, m.index); }
function lineSrc(start) { const i = HTML.indexOf("\n" + start); if (i < 0) return ""; return HTML.slice(i + 1, HTML.indexOf("\n", i + 1)); }
const KIT_READERS = [lineSrc("const GR_ING_UNITS="), lineSrc("const GR_ING_DROP="), lineSrc("const GR_BASICS="), lineSrc("const KIT_FRAC_GLYPH="),
  fnSrc("kitQtyParse"), fnSrc("grKey"), fnSrc("grIngParse"), fnSrc("grIsBasic"), fnSrc("grMergeQty"), fnSrc("grQtyTxt")].join("\n");

// ── a Mom's device, with a fake Kitchen that keeps what its writers were asked ─
function world(src) {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], timers: [], toasts: [], dry: false, mom: true, LS: {}, root, listens: [], css: "", kit: [], gr: [] };
  const document = { getElementById(id) { return nodes[id] || null; }, createElement(t) { return el(t); }, head: { appendChild(e) { if (e && e.id) nodes[e.id] = e; } } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on(ev, fn) { o.listens.push(P); }, once(ev, fn) { o.listens.push("once:" + P); } }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => TODAY, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto() {}, skJobsN: () => 0,
    momdayData: {}, setTimeout: fn => { o.timers.push(fn); return o.timers.length; } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};"
    + "var kitMeals={}, kitPlan={}, grData={items:{}}, _have={};\n" + KIT_READERS + "\n"
    + "function grHaveIt(name){return _have[grKey(name)]||'';}\n"
    + "function grFindDup(name){const k=grKey(name);const id=Object.keys(grData.items).find(i=>grKey((grData.items[i]||{}).name)===k);return id?{kind:'item',id,it:grData.items[id]}:null;}\n"
    + "let _gn=0;function grCreate(p,src,stores){const id='g'+(++_gn);const it={name:p.name,src:[src],by:src.k,ts:1};if(p.qty>0)it.qty=p.qty;if(p.unit)it.unit=p.unit;if(p.ref)it.ref=p.ref;_gr.push({op:'create',id,it:JSON.parse(JSON.stringify(it))});grData.items[id]=it;return id;}\n"
    + "function grPut(id,it){_gr.push({op:'put',id,it:JSON.parse(JSON.stringify(it))});grData.items[id]=it;}\n"
    + "function kitRotDaySet(iso,slot,val){_kit.push([iso,slot,val?JSON.parse(JSON.stringify(val)):null]);if(_kitNo)return;const cur=Object.assign({},kitPlan[iso]||{});"
    + "if(slot==='d'){delete cur.mid;delete cur.txt;delete cur.sides;delete cur.sideList;if(val)Object.assign(cur,val);}else{if(val)cur[slot]=val;else delete cur[slot];}"
    + "if(Object.keys(cur).length)kitPlan[iso]=cur;else delete kitPlan[iso];}", ctx);
  ctx._kit = o.kit; ctx._gr = o.gr; ctx._kitNo = false;
  vm.runInContext(src, ctx);
  o.W = ctx; o.T = ctx._snTest; o.X = ctx._snCrowdTest; o.cal = () => vm.runInContext("calendarData", ctx);
  o.kitPlan = () => vm.runInContext("kitPlan", ctx); o.items = () => vm.runInContext("grData.items", ctx);
  o.set = (d, ev, kit) => { const c = x => JSON.parse(JSON.stringify(x || {}));
    o.T.setData(c(d), {}); o.T.reset(); o.cal().events = c(ev);
    vm.runInContext("kitMeals=" + JSON.stringify((kit && kit.meals) || MEALS()) + ";kitPlan=" + JSON.stringify((kit && kit.plan) || {}) + ";grData={items:" + JSON.stringify((kit && kit.items) || {}) + "};_have=" + JSON.stringify((kit && kit.have) || {}) + ";", ctx);
    o.T.setRoot(root, ""); o.T.ddFresh(true); o.reset(); };
  o.reset = () => { o.writes.length = 0; o.toasts.length = 0; o.kit.length = 0; o.gr.length = 0; };
  o.open = (sid, view) => { o.W.snPick(sid); if (view) o.W.snViewSet(view); return root.innerHTML; };
  o.paths = () => o.writes.reduce((a, w) => a.concat(w.val && typeof w.val === "object" && w.op === "update" ? Object.keys(w.val) : [w.op + ":" + w.path]), []);
  o.up = () => o.writes.reduce((a, w) => Object.assign(a, w.val), {});
  o.html = () => root.innerHTML;
  o.data = () => o.T.data();
  o.crowd = sid => (((o.data().extra || {})[sid] || {}).crowd) || {};
  return o;
}
const CB = "seasons/extra/visit/crowd/";
const MEALS = () => ({
  chili: { name: "Chili", yield: "Serves 6", ing: "2 lb ground beef\n1 can kidney beans\n3 eggs\n1/2 cup sour cream\nsalt" },
  pancakes: { name: "Pancakes", yield: "8 servings", ing: "2 cups flour\n2 eggs + 1 1/2 cups milk" },
  punch: { name: "Holiday punch", yield: "1 gallon", ing: "2 bottles ginger ale\n1 can pineapple juice" },
  toast: { name: "Toast", yield: "4", ing: "" } });
const VISIT = () => ({ name: "Christmas visit", emoji: "🎄", kind: "holiday", start: "2026-12-22", end: "2026-12-27", ts: 1 });
const SOMEDAY = () => ({ name: "Someday", emoji: "💭", kind: "someday", ts: 2 });
const DATA = (crowd, ideas, extraList) => ({ list: Object.assign({ visit: VISIT(), some: SOMEDAY() }, extraList || {}), ideas: ideas || {},
  extra: crowd === null ? undefined : { visit: { crowd: crowd || {} } } });
const F = world(SRC), C = world(CONTROL);

console.log("\n# 1. a plan with dates gets 🍽 Menu; a plan without dates does not");
{
  const o = F; o.set(DATA(null));
  const h = o.open("visit");
  ok("a plan with a start and an end shows a 🍽 Menu tab", /onclick="snViewSet\('crowd'\)">🍽 Menu<\/button>/.test(h));
  const hs = o.open("some");
  ok("a plan with no dates has no 🍽 Menu tab", !/snViewSet\('crowd'\)/.test(hs));
  o.W.snViewSet("crowd"); o.open("some");
  ok("asking for 🍽 Menu on a plan with no dates shows its ideas", o.T.view() === "ideas" && !/cr-slot/.test(o.html()));
  o.set(DATA(null), {}, {}); const hm = o.open("visit", "crowd");
  ok("the menu shows one row per day from today on (Dec 22 … Dec 27) × breakfast / lunch / dinner", count(hm, 'class="sn-grp cr-day') === 6 && count(hm, "snCrowdOpen('2026-12-22','b')") === 1 && count(hm, "snCrowdOpen('2026-12-27','d')") === 1);
  ok("no snack row until she asks for one", !/snCrowdOpen\('2026-12-22','s'\)/.test(hm) && /＋ A snack row too/.test(hm));
  ok("opening the menu writes nothing and calls no Kitchen writer", o.writes.length === 0 && o.kit.length === 0 && o.gr.length === 0);
  o.W.snCrowdSnack();
  ok("＋ A snack row too writes ONE leaf: crowd/snack = true", JSON.stringify(o.paths()) === JSON.stringify([CB + "snack"]) && o.up()[CB + "snack"] === true && /snCrowdOpen\('2026-12-22','s'\)/.test(o.html()));
  const past = DATA({}); past.list.visit.start = "2026-12-18"; o.set(past); const hp = o.open("visit", "crowd");
  ok("days that went by are folded away behind “Show 2 earlier days”", /Show 2 earlier days/.test(hp) && !/snCrowdOpen\('2026-12-18'/.test(hp));
  o.W.snCrowdOld(); ok("…and shown on a tap, without the meal-plan button", /snCrowdOpen\('2026-12-18','b'\)/.test(o.html()) && !/snCrowdKit\('2026-12-18'\)/.test(o.html())); o.W.snCrowdOld();
}

console.log("\n# 2. menu slots save targeted leaves; the meal plan through the Kitchen's own writer");
{
  const o = F; o.set(DATA({})); o.open("visit", "crowd");
  o.W.snCrowdOpen("2026-12-24", "d"); o.W.snCrowdMid("chili");
  ok("the meal pop-up says it goes on the meal plan too", /It goes on the Kitchen meal plan too/.test(o.html()));
  o.W.snCrowdSave("put");
  const p = o.paths(), rec = o.up()[CB + "day/2026-12-24/d"];
  ok("Save writes ONE new record at crowd/day/<day>/d (nothing else)", p.length === 1 && p[0] === CB + "day/2026-12-24/d", p);
  ok("…{mid, txt (its name), ts, kit:true} — kit only after the meal plan really has it", rec && rec.mid === "chili" && rec.txt === "Chili" && rec.kit === true && rec.ts > 0 && !("ahead" in rec) && !("who" in rec));
  ok("the meal plan was written ONCE, by kitRotDaySet(day, 'd', {mid})", JSON.stringify(o.kit) === JSON.stringify([["2026-12-24", "d", { mid: "chili" }]]));
  ok("no path under kitchen/ was ever written by the planner itself", !o.paths().some(x => /kitchen\//.test(x)));
  ok("the row shows it: Chili · 📖 recipe · 📅 on the meal plan", /<b>Chili<\/b><small>📖 recipe · 📅 on the meal plan<\/small>/.test(o.html()));
  o.reset(); o.W.snCrowdOpen("2026-12-24", "d"); o.W.snCrowdGuest("Grandma"); o.W.snCrowdAhead(1); o.W.snCrowdSave("put");
  ok("changing who + make-ahead writes ONLY those two leaves; the Kitchen is not called again", JSON.stringify(o.paths().sort()) === JSON.stringify([CB + "day/2026-12-24/d/ahead", CB + "day/2026-12-24/d/whoTxt"]) && o.up()[CB + "day/2026-12-24/d/ahead"] === "2026-12-23" && o.up()[CB + "day/2026-12-24/d/whoTxt"] === "Grandma" && o.kit.length === 0);
  o.reset(); o.W.snCrowdOpen("2026-12-24", "d"); o.W.snCrowdWho("dad"); o.W.snCrowdSave("put");
  ok("a household person instead of a guest: who = dad, whoTxt removed (never both)", o.up()[CB + "day/2026-12-24/d/who"] === "dad" && o.up()[CB + "day/2026-12-24/d/whoTxt"] === null);
  o.reset(); o.W.snCrowdOpen("2026-12-25", "b"); o.W.snSet("txt", "  Cinnamon rolls  "); o.W.snCrowdSave("put");
  const b = o.up()[CB + "day/2026-12-25/b"];
  ok("a typed meal: {txt, kit} and the meal plan gets {txt}", b && b.txt === "Cinnamon rolls" && !b.mid && b.kit === true && JSON.stringify(o.kit) === JSON.stringify([["2026-12-25", "b", { txt: "Cinnamon rolls" }]]));
  o.reset(); o.W.snCrowdOpen("2026-12-25", "l"); o.W.snCrowdSave("put");
  ok("nothing picked and nothing typed → a plain message, nothing written", /Pick a recipe or type the meal\./.test(o.html()) && o.writes.length === 0);
  o.W.snSet("txt", "Leftovers"); o.W.snSet("ahead", "2026-12-26"); o.W.snCrowdSave("put");
  ok("a make-ahead day AFTER the meal's day is refused with a plain message", /on or before Fri Dec 25/.test(o.html()) && o.writes.length === 0); o.W.snCancel();
  o.reset(); o.W.snCrowdOpen("2026-12-24", "d"); o.W.snCrowdMid("pancakes"); o.W.snCrowdSave("put");
  ok("changing the recipe of a meal that is on the meal plan replaces ITS OWN entry there (no question): mid + txt leaves only", JSON.stringify(o.kit) === JSON.stringify([["2026-12-24", "d", { mid: "pancakes" }]]) && JSON.stringify(Object.keys(o.up()).sort()) === JSON.stringify([CB + "day/2026-12-24/d/mid", CB + "day/2026-12-24/d/txt"]));
}

console.log("\n# 3. the meal plan only when chosen — and never a quiet overwrite");
{
  const o = F; o.set(DATA({}), {}, { plan: { "2026-12-23": { mid: "toast" } } }); o.open("visit", "crowd");
  o.W.snCrowdKit("2026-12-22");
  ok("the day's 📅 button off writes ONE leaf: day/<day>/nokit = true", JSON.stringify(o.paths()) === JSON.stringify([CB + "day/2026-12-22/nokit"]) && o.up()[CB + "day/2026-12-22/nokit"] === true && /Stays off the meal plan/.test(o.html()));
  o.reset(); o.W.snCrowdOpen("2026-12-22", "d"); o.W.snCrowdMid("chili");
  ok("…its meals' pop-up says the day stays off the meal plan", /This day stays off the Kitchen meal plan/.test(o.html()));
  o.W.snCrowdSave("put");
  ok("…and saving calls NO Kitchen writer; the record has no kit", o.kit.length === 0 && !("kit" in o.up()[CB + "day/2026-12-22/d"]));
  o.reset(); o.W.snCrowdKit("2026-12-22");
  ok("turning the day back on puts its meals that fit on the meal plan (Kitchen writer) and marks kit", JSON.stringify(o.kit) === JSON.stringify([["2026-12-22", "d", { mid: "chili" }]]) && o.up()[CB + "day/2026-12-22/nokit"] === null && o.up()[CB + "day/2026-12-22/d/kit"] === true);
  o.reset(); o.W.snCrowdOpen("2026-12-23", "d"); o.W.snCrowdMid("chili");
  ok("a spot that already holds another meal: the pop-up ASKS (replace · leave)", /The meal plan already has Toast for this dinner/.test(o.html()) && /snCrowdSave\('replace'\)/.test(o.html()) && /snCrowdSave\('leave'\)/.test(o.html()) && !/snCrowdSave\('put'\)/.test(o.html()));
  o.W.snCrowdSave("put");
  ok("a plain Save on that spot is refused — nothing written, the Kitchen untouched", o.writes.length === 0 && o.kit.length === 0 && /Pick one of the choices/.test(o.html()));
  o.W.snCrowdSave("leave");
  ok("“Save, leave the meal plan” saves the menu only; the meal plan still has Toast", o.kit.length === 0 && !("kit" in o.up()[CB + "day/2026-12-23/d"]) && o.kitPlan()["2026-12-23"].mid === "toast");
  o.reset(); o.W.snCrowdOpen("2026-12-23", "d"); o.W.snCrowdSave("replace");
  ok("“Save, and replace it” calls the Kitchen writer once and marks kit", JSON.stringify(o.kit) === JSON.stringify([["2026-12-23", "d", { mid: "chili" }]]) && o.up()[CB + "day/2026-12-23/d/kit"] === true);
  o.set(DATA({}), {}, { plan: { "2026-12-26": { mid: "toast", sideList: [{ txt: "Salad" }] } } }); o.open("visit", "crowd");
  o.W.snCrowdOpen("2026-12-26", "d"); o.W.snSet("txt", "Ham");
  ok("a dinner with sides: the question says its sides come off too", /Toast \+ 1 side/.test(o.html()) && /its sides come off too/.test(o.html()));
  o.W.snCancel();
  o.set(DATA({}), {}, {}); ctxKitNo(o, true); o.open("visit", "crowd"); o.W.snCrowdOpen("2026-12-24", "l"); o.W.snSet("txt", "Soup"); o.W.snCrowdSave("put");
  ok("when the Kitchen doesn't take it (e.g. a PIN was asked), the menu saves without kit", o.kit.length === 1 && !("kit" in o.up()[CB + "day/2026-12-24/l"])); ctxKitNo(o, false);
  o.set(DATA({}), {}, {}); o.dry = true; o.open("visit", "crowd"); o.W.snCrowdOpen("2026-12-24", "l"); o.W.snSet("txt", "Soup"); o.W.snCrowdSave("put");
  ok("?dryrun=1: no Kitchen writer, no database write", o.kit.length === 0 && o.writes.length === 0); o.dry = false;
  o.set(DATA({ day: { "2026-12-24": { d: { mid: "chili", txt: "Chili", ts: 1, kit: true } } } }), {}, { plan: { "2026-12-24": { mid: "chili" } } }); o.open("visit", "crowd");
  o.W.snCrowdOpen("2026-12-24", "d");
  ok("a meal on the meal plan offers both clears", /Clear, and take it off the meal plan/.test(o.html()) && /Clear here only/.test(o.html()));
  o.W.snCrowdClear(0);
  ok("✕ Clear here only: ONE null at the slot; the meal plan untouched (and it says so)", JSON.stringify(o.paths()) === JSON.stringify([CB + "day/2026-12-24/d"]) && o.up()[CB + "day/2026-12-24/d"] === null && o.kit.length === 0 && o.toasts.some(t => /still on the meal plan/.test(t)));
  o.set(DATA({ day: { "2026-12-24": { d: { mid: "chili", txt: "Chili", ts: 1, kit: true } } } }), {}, { plan: { "2026-12-24": { mid: "chili" } } }); o.open("visit", "crowd");
  o.W.snCrowdOpen("2026-12-24", "d"); o.W.snCrowdClear(1);
  ok("✕ Clear, and take it off: the Kitchen writer clears that slot, then the slot is removed", JSON.stringify(o.kit) === JSON.stringify([["2026-12-24", "d", null]]) && o.up()[CB + "day/2026-12-24/d"] === null);
  const past = DATA({}); past.list.visit.start = "2026-12-18"; o.set(past); o.open("visit", "crowd"); o.W.snCrowdOld();
  o.W.snCrowdOpen("2026-12-18", "d"); o.W.snSet("txt", "Pizza");
  ok("a day that went by: the pop-up says the meal plan isn't changed", /This day went by/.test(o.html()));
  o.W.snCrowdSave("put"); ok("…and no Kitchen writer is called", o.kit.length === 0 && o.up()[CB + "day/2026-12-18/d"].txt === "Pizza");
  o.W.snCrowdKit("2026-12-18"); ok("…and its 📅 switch does nothing", o.writes.length === 1); o.W.snCrowdOld();
}
function ctxKitNo(o, v) { o.W._kitNo = v; }

console.log("\n# 4. head counts — typed, from GUESTS STAYING's hook, from an outing's who's coming, or asked");
{
  const o = F; o.set(DATA({})); o.open("visit", "crowd");
  ok("no count known → blank, the day's box says ?", o.X.crHeads(o.T.season("visit"), "2026-12-24") === null && /placeholder="\?" onchange="snCrowdN\('2026-12-24'/.test(o.html()));
  o.W.snCrowdN("2026-12-24", "15");
  ok("typing 15 writes ONE leaf: day/<day>/n = 15", JSON.stringify(o.paths()) === JSON.stringify([CB + "day/2026-12-24/n"]) && o.up()[CB + "day/2026-12-24/n"] === 15);
  o.reset(); o.W.snCrowdN("2026-12-24", "15"); ok("the same number again writes nothing", o.writes.length === 0);
  o.W.snCrowdN("2026-12-24", "lots"); ok("words → a plain toast, nothing written", o.writes.length === 0 && o.toasts.some(t => /Type how many people/.test(t)));
  o.W.snCrowdN("2026-12-24", ""); ok("emptying the box removes the leaf (null)", o.up()[CB + "day/2026-12-24/n"] === null);
  if (/\nfunction snGuestHeads\(sid,iso\)\{/.test(SRC)) {   // MERGED with GUESTSTAY (2026-12-04): its real snGuestHeads lives in the planner's closure, so a stand-in can't
    // replace it — use a real 🏡 Visit with a guest on the calendar instead: family (Ava, Ben, Mom, Dad = 4) + the guests there that day.
    const st = DATA({}); st.list.stay = { name: "Family visit", emoji: "🏡", kind: "visit", start: "2026-12-24", end: "2026-12-27", ts: 4 };
    st.extra = st.extra || {}; st.extra.stay = { visit: { who: { g1: { name: "Family Nine", ad: 2, kd: 3, ev: { a: "e1", l: "e2" }, ts: 1 } } } };
    o.set(st, { e1: { title: "Family Nine arrive", date: "2026-12-24", time: "", who: "family", emoji: "🚗" }, e2: { title: "Family Nine leave", date: "2026-12-26", time: "", who: "family", emoji: "👋" } });
    const h = o.X.crHeads(o.T.season("stay"), "2026-12-25");
    ok("GUESTS STAYING's snGuestHeads(sid, day) is used when she typed none (a visit with a guest: 4 + 5 = 9)", h && h.n === 9 && h.from === "guests", h);
    ok("…and the day's row says where it came from", /from who’s staying/.test(o.open("stay", "crowd")));
    ok("…a plan that is not a visit gets nothing from it", o.X.crHeads(o.T.season("visit"), "2026-12-25") === null);
    o.W.snCrowdN("2026-12-25", "14"); ok("…her typed number wins over it", o.X.crHeads(o.T.season("stay"), "2026-12-25").n === 14);
  } else {
  vm.runInContext("function snGuestHeads(sid,iso){return iso==='2026-12-25'?12:null;}", o.W);
  ok("GUESTS STAYING's snGuestHeads(sid, day) is used when she typed none", o.X.crHeads(o.T.season("visit"), "2026-12-25").n === 12 && o.X.crHeads(o.T.season("visit"), "2026-12-25").from === "guests");
  o.W.snCrowdN("2026-12-25", "14"); ok("…her typed number wins over it", o.X.crHeads(o.T.season("visit"), "2026-12-25").n === 14);
  vm.runInContext("snGuestHeads=null;", o.W);
  }
  const out = DATA({}, {}, { party: { name: "Cousins weekend", emoji: "🎈", kind: "outing", start: "2026-12-28", end: "2026-12-29", ts: 3 } });
  out.extra.party = { out: { who: { a: { name: "The Lanes", ad: 2, kd: 3, ts: 1 }, b: { name: "Uncle Max", ad: 1, ts: 2 } } } };
  o.set(out);
  ok("an outing with dates: its who's coming gives the count (2+3+1 = 6 adults and kids)", o.X.crHeads(o.T.season("party"), "2026-12-28").n === 6 && o.X.crHeads(o.T.season("party"), "2026-12-28").from === "who");
  ok("…and the day's row says where it came from", /from who’s coming/.test(o.open("party", "crowd")));
}

console.log("\n# 5. scaling: whole things, fractions, a recipe with no serving count");
{
  const o = F;
  const y = n => o.X.crYield({ yield: n });
  ok("serving counts read: “6” → 6 · “Serves 6-8” → 6 · “8 servings” → 8 · “Feeds 12” → 12 · “Makes 10 portions” → 10", y("6") === 6 && y("Serves 6-8") === 6 && y("8 servings") === 8 && y("Feeds 12") === 12 && y("Makes 10 portions") === 10);
  ok("…NOT read (asked instead): “1 gallon” · “36 balls” · “2 loaves” · “Makes 24 cookies” · empty", y("1 gallon") === 0 && y("36 balls") === 0 && y("2 loaves") === 0 && y("Makes 24 cookies") === 0 && y("") === 0 && y(null) === 0);
  ok("the number NEXT TO the serving word, never the first one: “1 9x13 pan (serves 12)” → 12 · “Makes 24 cookies (12 servings)” → 12", y("1 9x13 pan (serves 12)") === 12 && y("Makes 24 cookies (12 servings)") === 12);
  ok("…“Serves 6” → 6 · “Makes 4 servings” → 4 · “Servings: 6” → 6 · “6 to 8 servings” → 6 · “8 people” → 8", y("Serves 6") === 6 && y("Makes 4 servings") === 4 && y("Servings: 6") === 6 && y("6 to 8 servings") === 6 && y("8 people") === 8);
  ok("singular and plural units add up together: cup/cups, can/cans, box/boxes, loaf/loaves, lb/lbs — a short unit and “ss” are left alone",
    ["cup", "cups", "Cups"].every(u => o.X.crUnit(u) === "cup") && o.X.crUnit("cans") === "can" && o.X.crUnit("boxes") === "box" && o.X.crUnit("loaves") === "loaf" && o.X.crUnit("lbs") === "lb" && o.X.crUnit("oz") === "oz" && o.X.crUnit("t") === "t" && o.X.crUnit("glass") === "glass" && o.X.crUnit("") === "_");
  ok("rounding: a count or a can goes UP to a whole one; a measure UP to the next quarter", o.X.crRound(7.5, "_") === 8 && o.X.crRound(2.1, "can") === 3 && o.X.crRound(3, "cans") === 3 && o.X.crRound(1.25, "cup") === 1.25 && o.X.crRound(1.26, "cup") === 1.5 && o.X.crRound(8.3333, "lb") === 8.5);
  o.set(DATA({ day: { "2026-12-23": { n: 15, d: { mid: "chili", txt: "Chili", ts: 1 } }, "2026-12-26": { n: 10, d: { mid: "chili", txt: "Chili", ts: 2 } } } }));
  const N = o.X.crNeed(o.T.season("visit")), g = k => N.by[k];
  ok("Chili feeds 6: Wed 15 people → ×2.5, Sat 10 → ×1.67 (both listed)", N.used.length === 2 && N.used[0].f === 2.5 && Math.abs(N.used[1].f - 10 / 6) < 1e-9 && N.used[0].feeds === 6);
  ok("beef: 2 lb × (2.5 + 1.67) = 8.33 → 8.5 lb (added up first, then up to a quarter)", g("ground beef") && JSON.stringify(g("ground beef").q) === JSON.stringify({ lb: 8.5 }), g("ground beef"));
  ok("beans: 1 can × 4.17 → 5 cans (whole)", JSON.stringify(g("kidney bean").q) === JSON.stringify({ can: 5 }), g("kidney bean"));
  ok("eggs: 3 × 4.17 = 12.5 → 13 (a plain count is whole)", JSON.stringify(g("egg").q) === JSON.stringify({ _: 13 }), g("egg"));
  ok("a fraction: ½ cup sour cream × 4.17 = 2.08 → 2.25 cup", JSON.stringify(g("sour cream").q) === JSON.stringify({ cup: 2.25 }), g("sour cream"));
  o.set(DATA({ day: { "2026-12-24": { n: 4, d: { mid: "dip", txt: "Dip", ts: 1 } } } }), {}, { meals: Object.assign(MEALS(), { dip: { name: "Dip", yield: "Serves 4", ing: "1 cup sour cream\n2 cups sour cream" } }) });
  ok("“1 cup + 2 cups” of the same thing is ONE amount: 3 cup", JSON.stringify(o.X.crNeed(o.T.season("visit")).by["sour cream"].q) === JSON.stringify({ cup: 3 }));
  o.set(DATA({ day: { "2026-12-23": { n: 15, d: { mid: "chili", txt: "Chili", ts: 1 } }, "2026-12-26": { n: 10, d: { mid: "chili", txt: "Chili", ts: 2 } } } }));
  ok("salt (no amount) stays without one", g("salt") && JSON.stringify(g("salt").q) === "{}" && g("salt").none === true);
  ok("each line says which meals asked for it", JSON.stringify(g("ground beef").meals) === JSON.stringify(["Chili (Wed)", "Chili (Sat)"]));
  o.set(DATA({ day: { "2026-12-24": { n: 16, b: { mid: "pancakes", txt: "Pancakes", ts: 1 } } } }));
  const P = o.X.crNeed(o.T.season("visit"));
  ok("“2 eggs + 1 1/2 cups milk” is two lines (as the Kitchen splits them); 16 ÷ 8 = ×2 → 4 eggs, 3 cups milk, 4 cups flour", JSON.stringify(P.by["egg"].q) === JSON.stringify({ _: 4 }) && JSON.stringify(P.by["milk"].q) === JSON.stringify({ cup: 3 }) && JSON.stringify(P.by["flour"].q) === JSON.stringify({ cup: 4 }));
  o.set(DATA({ day: { "2026-12-24": { n: 12, d: { mid: "punch", txt: "Holiday punch", ts: 1 } }, "2026-12-25": { d: { mid: "chili", txt: "Chili", ts: 2 } }, "2026-12-26": { n: 9, d: { txt: "Takeout", ts: 3 }, l: { mid: "toast", txt: "Toast", ts: 4 } } } }));
  o.open("visit", "crowd"); o.W.snCrowdShop(); const h = o.html(), N2 = o.X.crNeed(o.T.season("visit"));
  ok("a recipe whose Makes line isn't people (“1 gallon”) is NOT guessed: the sheet asks “feeds how many?”", JSON.stringify(N2.askS) === JSON.stringify(["punch"]) && /One batch of <b>Holiday punch<\/b> feeds how many\? Its recipe says “1 gallon”/.test(h) && !N2.by["ginger ale"]);
  ok("a day with no head count is asked, and its meals are left out until answered", JSON.stringify(N2.askN) === JSON.stringify(["2026-12-25"]) && /How many are eating on Fri Dec 25\?/.test(h) && /left out until you answer/.test(h));
  ok("typed meals and recipes with no ingredients are named, not guessed", /Typed meals \(no recipe\): Takeout \(Sat\)/.test(h) && /Recipes with no ingredients yet: Toast \(Sat\)/.test(h));
  ok("the sheet says how serving counts are read", /comes from its “Makes” line \(like “6 servings” or “Serves 8”\); when it doesn’t say, you’re asked here/.test(h));
  o.W.snCrowdServes("punch", "24");
  ok("answering writes ONE leaf: crowd/serves/<recipe> = 24", JSON.stringify(o.paths()) === JSON.stringify([CB + "serves/punch"]) && o.up()[CB + "serves/punch"] === 24);
  const N3 = o.X.crNeed(o.T.season("visit"));
  ok("…then 12 ÷ 24 = ×0.5: 2 bottles → 1 bottle, 1 can → 1 can (never below a whole one)", JSON.stringify(N3.by["ginger ale"].q) === JSON.stringify({ bottle: 1 }) && JSON.stringify(N3.by["pineapple juice"].q) === JSON.stringify({ can: 1 }), N3.by);
  o.reset(); o.W.snCrowdServes("punch", "0"); ok("a bad answer writes nothing", o.writes.length === 0);
  o.W.snCrowdN("2026-12-25", "9"); ok("answering the day's count (the same leaf as the day row) brings Chili in", o.X.crNeed(o.T.season("visit")).askN.length === 0 && !!o.X.crNeed(o.T.season("visit")).by["ground beef"]);
  o.W.snCancel();
}

console.log("\n# 6. the Shopping List: once; a second tap adds only what changed");
{
  const o = F;
  const base = () => DATA({ day: { "2026-12-23": { n: 12, d: { mid: "chili", txt: "Chili", ts: 1 } } } });
  o.set(base(), {}, { items: { x1: { name: "Sour cream", qty: 1, unit: "cup", src: [{ k: "mom" }], by: "mom", ts: 1 } }, have: { "kidney bean": "🥫 in pantry" } });
  o.open("visit", "crowd"); o.W.snCrowdShop(); let h = o.html();
  ok("the sheet lists beef 4 lb (ticked) · beans 2 cans (in pantry → unticked) · eggs 6 · sour cream (on the list → unticked) · salt (basic → unticked)",
    /☑<\/button><span class="sn-lt">Ground beef <b class="cr-q">4 lb<\/b>/.test(h) && /☐<\/button><span class="sn-lt">Kidney beans <b class="cr-q">2 can<\/b> <span class="sn-chip">🥫 in pantry/.test(h)
    && /☑<\/button><span class="sn-lt">Eggs <b class="cr-q">6<\/b>/.test(h) && /☐<\/button><span class="sn-lt">Sour cream <b class="cr-q">1 cup<\/b> <span class="sn-chip">on the list \(1 cup\)/.test(h) && /☐<\/button><span class="sn-lt">Salt <span class="sn-chip">🧂 basic/.test(h), h.slice(h.indexOf("To add"), h.indexOf("To add") + 1500));
  ok("…and the button counts the ticked ones", /🛒 Add 2 to the Shopping List/.test(h));
  o.W.snCrowdTick("sour cream"); ok("ticking one changes the count", /🛒 Add 3 to the Shopping List/.test(o.html()));
  o.W.snCrowdShopGo();
  const cr = o.gr.filter(x => x.op === "create"), pu = o.gr.filter(x => x.op === "put");
  ok("two NEW rows through grCreate (beef 4 lb, eggs 6), each with the back-link ref.cr and the plan's label", cr.length === 2 && cr[0].it.name === "Ground beef" && cr[0].it.qty === 4 && cr[0].it.unit === "lb" && cr[0].it.ref.cr === "visit/ground-beef"
    && cr[1].it.name === "Eggs" && cr[1].it.qty === 6 && !cr[1].it.unit && cr[0].it.src[0].k === "season" && cr[0].it.src[0].lbl === "🎄 Christmas visit · menu");
  ok("the sour cream already on the list is merged into ITS row (grPut on x1: 1 cup + 1 cup = 2 cup), no new row", pu.length === 1 && pu[0].id === "x1" && pu[0].it.qty === 2 && pu[0].it.unit === "cup" && pu[0].it.src.length === 2);
  const S = o.up();
  ok("every offered row is remembered under crowd/sent/<key> — added ones with gid, left-off ones with off", S[CB + "sent/ground-beef"].gid === "g1" && JSON.stringify(S[CB + "sent/ground-beef"].q) === JSON.stringify({ lb: 4 }) && S[CB + "sent/sour-cream"].gid === "x1"
    && S[CB + "sent/kidney-bean"].off === true && S[CB + "sent/salt"].off === true && S[CB + "sent/salt"].none === true);
  ok("all writes are crowd/sent/<key> records (one update), nothing under kitchen/", o.writes.length === 1 && o.paths().every(p => p.indexOf(CB + "sent/") === 0));
  o.reset(); o.W.snCrowdShop(); h = o.html();
  ok("a second tap with nothing changed: nothing to add, it says so", /Nothing new to add\./.test(h) && /5 things from this menu are already on the list and haven’t changed/.test(h) && !/snCrowdShopGo/.test(h));
  o.W.snCrowdShopGo(); ok("…and Add (if called anyway) touches nothing on the list", o.gr.length === 0);
  o.W.snCancel(); o.reset(); o.W.snCrowdN("2026-12-23", "18"); o.reset();
  o.W.snCrowdShop(); h = o.html();
  ok("more people (12 → 18): only the EXTRA is offered — beef +2 lb, eggs +3, sour cream +0.5 cup; beans and salt that she left off stay off", /Ground beef <b class="cr-q">\+2 lb<\/b> <span class="sn-chip">more now/.test(h) && /Eggs <b class="cr-q">\+3<\/b>/.test(h) && /Sour cream <b class="cr-q">\+0.5 cup<\/b>/.test(h)
    && /☐<\/button><span class="sn-lt">Kidney beans <b class="cr-q">\+1 can<\/b>.*you left it off before/.test(h) && !/>Salt /.test(h));
  o.W.snCrowdShopGo();
  ok("…added to the SAME rows (grPut on g1 / g2 / x1), no new row", o.gr.every(x => x.op === "put") && o.gr.map(x => x.id).sort().join() === "g1,g2,x1" && o.items().g1.qty === 6 && o.items().g2.qty === 9 && o.items().x1.qty === 2.5);
  ok("…and sent/ now holds the new totals", JSON.stringify(o.up()[CB + "sent/ground-beef"].q) === JSON.stringify({ lb: 6 }) && JSON.stringify(o.up()[CB + "sent/egg"].q) === JSON.stringify({ _: 9 }));
  o.reset(); o.W.snCrowdN("2026-12-23", "6"); o.W.snCrowdShop(); h = o.html();
  ok("fewer people: “needs less now”, said plainly — the list isn't changed", /Ground beef <span class="sn-chip">needs less now<\/span><small>Sent 6 lb, now 2 lb\. The list isn’t changed/.test(h) && !/snCrowdShopGo/.test(h));
  o.W.snCrowdShopGo(); ok("…nothing on the list moves", o.gr.length === 0);
  o.W.snCancel(); o.reset(); o.W.snCrowdN("2026-12-23", "18"); delete o.items().g1; o.reset();
  o.W.snCrowdShop(); o.W.snCrowdShopGo();
  ok("a row taken off the list (bought): nothing more is needed than sent, so nothing new", o.gr.length === 0);
  o.W.snCancel(); o.W.snCrowdN("2026-12-23", "24"); o.reset(); o.W.snCrowdShop(); o.W.snCrowdShopGo();
  ok("…and when more IS needed, only the extra goes on as a new row (+2 lb, back-linked)", o.gr.some(x => x.op === "create" && x.it.name === "Ground beef" && x.it.qty === 2 && x.it.ref.cr === "visit/ground-beef"));
  o.set(base()); o.dry = true; o.open("visit", "crowd"); o.W.snCrowdShop(); o.W.snCrowdShopGo();
  ok("?dryrun=1: nothing reaches the list or the database", o.gr.length === 0 && o.writes.length === 0 && o.toasts.some(t => /Dry run/.test(t))); o.dry = false; o.W.snCancel();
}

console.log("\n# 7. cook ahead — in order, before and during the visit");
{
  const o = F;
  const ideas = { visit: { big: { t: "Christmas dinner", emoji: "🦃", by: "mom", ts: 1, ev: { e1: true }, meal: { eat: "16:00" },
    food: { f1: { name: "Pie", how: "ahead", days: 2, ts: 1 }, f2: { name: "Rolls", how: "bring", whoTxt: "grandma", ts: 2 }, f3: { name: "Salad", how: "bring", ts: 3 }, f4: { name: "Turkey", where: "oven", cook: 240, ts: 4 } } } } };
  o.set(DATA({ day: {
    "2026-12-22": { d: { txt: "Lasagna", ts: 1, ahead: "2026-12-19", whoTxt: "Grandma" } },
    "2026-12-24": { b: { txt: "Breakfast casserole", ts: 2, ahead: "2026-12-23" }, d: { txt: "Soup", ts: 3, ahead: "2026-12-23", who: "dad" } },
    "2026-12-26": { l: { txt: "Ham sandwiches", ts: 4, whoTxt: "Aunt Jo" } } } }, ideas), { e1: { title: "Christmas dinner", date: "2026-12-25", time: "4:00 PM", who: "family", emoji: "🦃" } });
  const A = o.X.crAhead(o.T.season("visit"));
  ok("make-day order, then the meal's day, then breakfast before dinner: Lasagna (Sat 19) · Casserole, Soup (Wed 23) · Pie (Wed 23, for Thu 25)",
    JSON.stringify(A.map(x => x.name + "@" + x.on)) === JSON.stringify(["Lasagna@2026-12-19", "Breakfast casserole@2026-12-23", "Soup@2026-12-23", "Pie@2026-12-23"]), A.map(x => x.name + "@" + x.on));
  ok("…a Big meal dish made 2 days ahead counts back from the big meal's day", A[3].d === "2026-12-25" && A[3].big && A[3].big.t === "Christmas dinner");
  o.open("visit", "crowd"); o.W.snCrowdView("ahead"); const h = o.html();
  ok("the 🥣 Cook ahead list says “Before the visit” for a day before it starts and “During the visit” after", /Before the visit — Sat Dec 19/.test(h) && /During the visit — Wed Dec 23/.test(h) && h.indexOf("Sat Dec 19") < h.indexOf("Wed Dec 23"));
  ok("…a make-day that went by is marked late", /sn-gh2 late">Before the visit — Sat Dec 19/.test(h) && !/sn-gh2 late">During/.test(h));
  ok("…the tab counts them", /🥣 Cook ahead 4/.test(h));
  ok("…the meal row says when to make it", (o.W.snCrowdView("menu"), /🥣 make Dec 19 · 🚗 Grandma/.test(o.html())));
}

console.log("\n# 8. who's bringing what — the menu and the Big meal's who / whoTxt together");
{
  const o = F; const W = o.X.crBring(o.T.season("visit"));
  ok("grouped by person, names A→Z, case-blind (“grandma” joins “Grandma”), nobody-yet last", JSON.stringify(W.map(g => g.name + ":" + g.items.map(x => x.name).join("+"))) === JSON.stringify(["Aunt Jo:Ham sandwiches", "Dad:Soup", "Grandma:Lasagna+Rolls", ":Salad"]), W.map(g => g.name + ":" + g.items.map(x => x.name).join("+")));
  o.W.snCrowdView("bring"); const h = o.html();
  ok("the 🚗 Who's bringing list shows each person and their dishes, with the day and meal", /sn-gh2">Grandma<\/div>/.test(h) && /Lasagna<small>Tue Dec 22, dinner<\/small>/.test(h) && /Rolls<small>Fri Dec 25 · Christmas dinner \(big meal\)<\/small>/.test(h) && /sn-gh2">Nobody yet</.test(h));
  o.W.snCrowdView("menu"); o.W.snCrowdOpen("2026-12-26", "d");
  ok("the meal pop-up offers the guest names already typed in this plan as chips", /snCrowdGuest\('Aunt Jo'\)/.test(o.html()) && /snCrowdGuest\('Grandma'\)/.test(o.html()) && /snCrowdGuest\('grandma'\)/.test(o.html()) === false);
  o.W.snCancel();
  ok("the big day links to the existing Big meal timeline (snMeal), not a new one", /onclick="snMeal\('big'\)">⏱ 🦃 Christmas dinner — the big meal’s timeline/.test(o.html()) && count(o.html(), "snMeal('big')") === 1);
}

console.log("\n# 9. other plans — and every page that never opens the menu — look exactly as before");
{
  const ideas = { visit: { i1: { t: "Lights drive", by: "mom", ts: 1, want: { ava: true }, ev: { e1: true }, sup: { s1: { name: "Cocoa", ts: 1 } }, todo: { t1: { t: "Buy cocoa", who: "mom", before: 1, ts: 1 } }, food: { f1: { name: "Cocoa", ts: 1 } } } },
    some: { j1: { t: "Learn to knit", by: "ava", ts: 2 } } };
  const ev = { e1: { title: "Lights drive", date: "2026-12-23", time: "6:00 PM", who: "family", emoji: "🎄" } };
  const tab = h => h.replace(/<button class="sn-v[^"]*" onclick="snViewSet\('crowd'\)">🍽 Menu(<small>[^<]*<\/small>)?<\/button>/g, "");
  [F, C].forEach(x => x.set(DATA(null, ideas), ev));
  const both = f => [F, C].map(x => { f(x); x.T.draw(); return x.html(); });
  let s = both(x => x.open("some"));
  ok("a plan with no dates: the page is identical to the control", s[0] === s[1]);
  ["ideas", "sup", "food", "todo"].forEach(v => { const r = both(x => { x.open("some"); x.W.snViewSet(v); }); ok("…its " + v + " view is identical", r[0] === r[1]); });
  ["ideas", "sup", "food", "todo"].forEach(v => { const r = both(x => { x.open("visit"); x.W.snViewSet(v); }); ok("a plan with dates: its " + v + " view is identical apart from the new tab", tab(r[0]) === r[1] && r[0] !== r[1]); });
  const r = both(x => { x.open("visit"); x.W.snOpenIdea("i1"); });
  ok("the idea pop-up is identical apart from the new tab", tab(r[0]) === r[1]); [F, C].forEach(x => x.W.snCancel());
  ok("none of it wrote anything", F.writes.length === 0 && C.writes.length === 0 && F.kit.length === 0 && F.gr.length === 0);
  const z = { list: { visit: VISIT() } }; [F, C].forEach(x => x.set(z)); const r2 = both(x => x.open("visit"));
  ok("a dated plan whose menu was never opened: no crowd data, same page apart from the tab", tab(r2[0]) === r2[1] && !F.data().extra);
}

console.log("\n# 10. the guard, Mom only, no new listener");
{
  const o = F;
  const good = ["day/2026-12-24/d", "day/2026-12-24/d/mid", "day/2026-12-24/b/txt", "day/2026-12-24/l/ahead", "day/2026-12-24/s/who", "day/2026-12-24/d/whoTxt", "day/2026-12-24/d/kit", "day/2026-12-24/n", "day/2026-12-24/nokit", "serves/chili", "sent/ground-beef", "snack"];
  const bad = ["day/2026-12-24", "day/2026-12-24/x", "day/2026-12-24/d/name", "day/24-12-2026/d", "sent", "serves", "other", "sent/a/b", "day/2026-12-24/d/mid/x"];
  ok("CR_OK admits exactly the crowd leaves", good.every(p => o.X.OK.test(CB + p)) && bad.every(p => !o.X.OK.test(CB + p)), good.filter(p => !o.X.OK.test(CB + p)).concat(bad.filter(p => o.X.OK.test(CB + p))));
  ok("…never kitchen/ or another plan's node", !o.X.OK.test("kitchen/plan/2026-12-24") && !o.X.OK.test("seasons/extra/visit/out/mode") && !o.X.OK.test("seasons/ideas/visit/i1"));
  ok("SN_OK is letter for letter the control's", F.T.OK.source === C.T.OK.source);
  o.set(DATA({})); o.open("visit", "crowd"); o.mom = false;
  o.W.snCrowdN("2026-12-24", "5"); o.W.snCrowdSnack(); o.W.snCrowdKit("2026-12-24"); o.W.snCrowdOpen("2026-12-24", "d");
  ok("not Mom: no handler writes, opens a pop-up or calls the Kitchen", o.writes.length === 0 && o.kit.length === 0 && o.T.edit() === null); o.mom = true;
  const lf = world(SRC), lc = world(CONTROL);
  [lf, lc].forEach(x => { const el = { innerHTML: "" }; x.W.renderSeasons(el, ""); });
  ok("no new start-up listener: the same database listens as the control", JSON.stringify(lf.listens) === JSON.stringify(lc.listens));
  const code = BLOCK.replace(/^\s*\/\/.*$/gm, "");
  ok("the block has no database call, no timer, no listener of its own", !/db\.ref|\.on\(|setTimeout|setInterval|addEventListener/.test(code));
  ok("…names no kitchen/ path; the Kitchen only through kitRotDaySet, grCreate, grMergeQty, grPut", !/kitchen\//.test(code) && count(code, "grCreate(") === 1 && count(code, "grPut(") === 2 && /kitRotDaySet\(d,t,v\)/.test(code));
  ok("…no regex lookbehind", !/\(\?<[=!]/.test(BLOCK));
  ok("…every onclick / onchange it draws has a handler on window", (() => { const n = new Set(); (code.match(/on(click|change)=\\?"([A-Za-z_$][\w$]*)\(/g) || []).forEach(m => n.add(m.replace(/.*"/, "").replace("(", "")));
    ["if", "snCancel", "snSet", "snMeal", "snViewSet"].forEach(x => n.delete(x)); return n.size >= 12 && [...n].every(x => typeof o.W[x] === "function"); })());
  const NAMES = new RegExp(["Lin" + "coln", "El" + "lis", "Lu" + "cy", "Jul" + "ian", "Ho" + "we", "Bur" + "ris", "De" + "[Ww]alt", "Mel" + "anie", "Sa" + "ra\\b", "Adri" + "enne", "And" + "rew"].join("|"));   // spelled apart so this line never matches itself
  ok("…no family's names in the block or this test", !NAMES.test(BLOCK) && !NAMES.test(fs.readFileSync(__filename, "utf8")));
  ok("index.html is untouched by this feature (no snCrowd, no CROWD)", !/snCrowd|CROWD_START|crowdViewHTML/.test(HTML));
  ok("seasonkid.js never reads seasons/extra (where the menu lives)", !/seasons\/extra|crowd/.test(fs.readFileSync(path.join(__dirname, "seasonkid.js"), "utf8")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);
