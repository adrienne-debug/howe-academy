/*
 * ❤️ HEALTHPAGE — Health ▸ 📋 Today and a page per person (slice 1 of PLAN_health_category_2026-11-17.md; her "start those other 9"
 * 2026-12-05). Her ask 2026-11-17: the health things "need to move to the health tab"; her answer: "they can stay stored where they
 * are currently". index.html HEALTHDOOR (the sub-row, the route, the loader) + marked /*HPG*\/ insertions; health.js HEALTHPAGE (lazy).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js via house_world.js) on a made-up family (kid_a … kid_d, Mom,
 * Dad) with a household table, Take over on and the plan on. Made-up health rows are added: a kid's Mon/Wed/Fri item, a retired one,
 * Dad's daily stretch, Mom's Sunday item. Mon 11/16 … Thu 11/19 some health items are ticked, by the kids on their own lists and by
 * Mom and Dad on theirs. "The app before" = this tree with HEALTHDOOR taken out (test_fixtures/health_page_out.js).
 *   0. the marks: one door block, every insertion marked, typeof-guarded; health.js read only; taken out = the tree it grew from.
 *   1. the same world on the app before and on this one: every kid's four lists, Mom's and Dad's lists and every check mark identical.
 *   2. the door: the ❤️ Health tab opens 📋 Today; the sub-row is 📋 Today · each kid · Mom · Dad · ⚖️ Weigh-In; Weigh-In unchanged.
 *   3. the lazy load: health.js is fetched only when Health opens; a loading line, then the page; a failed load says so.
 *   4. 📋 Today: each person's health items due today, by time of day, done or not; nothing retired, nothing not due, no house chore.
 *   5. a person's page: every health item, today's mark, the 28 dots = hhHabit's (the 📈 Habits numbers).
 *   6. the mount points: medCardHTML(who) and the other slots draw where they should; a slot that throws leaves the page standing.
 *   7. a tap opens that item's chore card (hcGo); no tap where hcGo would refuse.
 *   8. NOTHING IS SAVED: opening every page and tapping writes nothing; every list and check mark is identical before and after.
 *   9. who can open it: Mom only; a kid's device or Dad's link gets "Mom only"; Health switched off = no page.
 * No real family's names.   run: node test_health_page.js     (HPG_INDEX / HPG_HEALTH: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HPO = require(path.join(__dirname, "test_fixtures", "health_page_out.js"));
const MEDSO = require(path.join(__dirname, "test_fixtures", "meds_out.js")).out;   // MEDS (💊 Medicines, slice 6, 2026-12-05): a newer slice, taken out
// first (test_medicines.js checks its 💊 chip on this row and its card in this page's first slot); this test checks slice 1 as built
const HPAO = require(path.join(__dirname, "test_fixtures", "health_parents_out.js"));   // HEALTHPARENTS (slice 5, Mom's and Dad's pages, 2026-12-05): also
// a newer slice, taken out the same way (test_health_parents.js checks its cards in the second slot and the ⚖️ chip leaving this row)
const HTO = require(path.join(__dirname, "test_fixtures", "health_todo_out.js")).out;   // HEALTHTODO (📝📅 slice 2b, 2026-12-07): a newer slice, taken out of both files too
// (test_health_todo.js checks its cards in the To do and Schedule slots and its one line in hhAddSave)
const HAO = require(path.join(__dirname, "test_fixtures", "health_adjust_out.js"));   // HEALTHADJ (❤️ Adjust on Health, slice 2, 2026-12-07): a newer slice, taken
// out of index.html and health.js (test_health_adjust.js checks it: a tap now opens the Health card); this test checks slice 1 as built
const INDEX0 = process.env.HPG_INDEX || path.join(__dirname, "index.html"), SRC = HAO.out(HTO(HPAO.out(MEDSO(fs.readFileSync(INDEX0, "utf8")))));
const INDEX = path.join(os.tmpdir(), "health_page_now_" + process.pid + ".html"); fs.writeFileSync(INDEX, SRC);   // MEDS: the tree minus MEDS
const HJS = HAO.outHealth(HTO(HPAO.outJs(fs.readFileSync(process.env.HPG_HEALTH || path.join(__dirname, "health.js"), "utf8"))));   // HEALTHADJ taken out (above)
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const BASE_PATH = path.join(os.tmpdir(), "health_page_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, HPO.out(SRC));
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } try { fs.unlinkSync(INDEX); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const DOOR = SRC.slice(SRC.indexOf("// HEALTHDOOR_START"), SRC.indexOf("// HEALTHDOOR_END"));
const PAGE = HJS.slice(HJS.indexOf("// HEALTHPAGE_START"), HJS.indexOf("// HEALTHPAGE_END"));
const code = s => s.replace(/\/\/[^\n]*/g, "");
ok("the door names health.js, its area and its not-a-Today-page in its own block (like ACTTIME): no list line was edited", /\nHA_LAZY_FILES\.health="health\.js";/.test(DOOR) && /\nAREA_VIEWS\.health=\["health"\];/.test(DOOR) && /\nSS_OTHER_VIEWS\.push\("health"\);/.test(DOOR) && /\|fullhouse\|health\|acttime\|numcheck\)\\\.js\$\//.test(fs.readFileSync(path.join(__dirname, "sw.js"), "utf8")));
ok("index.html: one HEALTHDOOR block, right after MPGROUPS_END; health.js's marker inside it", count(SRC, "// HEALTHDOOR_START") === 1 && count(SRC, "// HEALTHDOOR_END") === 1 && SRC.indexOf("// MPGROUPS_END\n// HEALTHDOOR_START") > 0 && DOOR.indexOf("\n// ⇢ health.js: HEALTHPAGE\n") > 0);
ok("index.html: 4 /*HPG*/ insertions, each closed", count(SRC, "/*HPG*/") === 4 && count(SRC, "/*HPG_*/") === 4, [count(SRC, "/*HPG*/"), count(SRC, "/*HPG_*/")]);
ok("health.js: one HEALTHPAGE block, ends with its ready flag", count(HJS, "// HEALTHPAGE_START") === 1 && count(HJS, "// HEALTHPAGE_END") === 1 && HJS.endsWith('if(typeof window!=="undefined") window._haLazy_health=true;\n'));
ok("her words and the date are in both blocks", [DOOR, PAGE].every(s => /2026-12-05/.test(s) && /2026-11-17/.test(s)) && /they can stay stored where they are currently/.test(PAGE.replace(/\n\/\/ /g, " ")) && /need\s*(\/\/ )?to move to the health tab/.test(DOOR.replace(/\n\/\/ /g, " ")));
const B = HPO.out(SRC);
ok("taken out, nothing of it is left", !/HPG|hpg[A-Z]|HEALTHDOOR|health\.js|renderMPHealth|healthPageRedraw/.test(B));
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  if (G && /HEALTHDOOR_START/.test(G.idx)) console.log("  (HEALTHDOOR is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus HEALTHDOOR)");
  else if (G && !process.env.HPG_INDEX) ok("index.html taken out = the tree it grew from (merge base " + G.mb.slice(0, 8) + ") byte for byte", B === G.idx);
  else console.log("  (no git here, or a copy under test: the byte-for-byte check is skipped)"); }
{ const lines = SRC.split("\n").filter(l => l.indexOf("/*HPG*/") >= 0);
  const names = ["renderMPHealth", "hpgRowHTML", "hpgRender"];
  ok("every insertion that calls into the new code is typeof-guarded on its line", lines.every(l => names.every(n => l.indexOf(n + "(") < 0 || l.indexOf('typeof ' + n + '==="function"') >= 0)), lines.map(l => l.trim().slice(0, 100))); }
ok("the door and the page write nothing (no db, no set / update / remove / push / transaction, no HA_LS, no timers)", [code(DOOR).replace('SS_OTHER_VIEWS.push("health");', ""), code(PAGE)].every(s => !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval|_hhWrite/.test(s)));
ok("health.js calls the later slices only behind typeof", ["medCardHTML", "healthPersonCardsHTML", "healthTodoHTML", "healthScheduleHTML", "healthAnimalsHTML"].every(n => { const uses = code(PAGE).split(n + "(").length - 1; return uses === 0 && PAGE.indexOf('typeof ' + n + '==="function"?' + n + ':null') > 0 && !new RegExp("^function " + n + "\\(", "m").test(HJS); }));
{ const words = code(DOOR + "\n" + PAGE).match(/'[^'\n]*'|"[^"\n]*"/g).join(" ");
  ok("no em dash in the new on-screen words; no 🔀 in index.html", !/—/.test(words) && SRC.indexOf("\u{1F500}") < 0); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "health", verdict: "", note: "", level: 1 }, o);
function household() {
  const h = HW.household("on"), jb = h.jobs;
  jb.h_a_floss = K({ label: "Floss", emoji: "🧵", who: "kid_a", slot: "evening", cad: "wk:0,2,4", order: 1 });   // Mon, Wed, Fri
  jb.h_c_old = K({ label: "Old eye drops", emoji: "💧", who: "kid_c", slot: "morning", cad: "daily", status: "retired", order: 5 });
  jb.h_c_water = K({ label: "Drink a water", emoji: "🥤", who: "kid_c", slot: "afternoon", cad: "daily", order: 3 });
  jb.d_stretch = K({ label: "Stretch", who: "dad", slot: "morning", cad: "daily", src: { kind: "dadChore", id: "stretch" }, order: 2 });
  jb.m_sun = K({ label: "Fill the pill box", who: "mom", slot: "night", cad: "wk:6", src: { kind: "momChore", id: "pillbox" }, order: 3 });
  return h;
}
const LIVE = { kid_a: ["h_a_teeth", "h_a_floss"], kid_b: ["h_b_vit"], kid_c: ["h_c_water"], kid_d: [], mom: ["m_tea", "m_sun"], dad: ["d_stretch"] };
// the ticks: [iso, who, job id]
const TICKS = [["2026-11-16", "kid_a", "h_a_teeth"], ["2026-11-17", "kid_a", "h_a_teeth"], ["2026-11-19", "kid_a", "h_a_teeth"], ["2026-11-16", "kid_a", "h_a_floss"],
  ["2026-11-17", "kid_b", "h_b_vit"], ["2026-11-18", "kid_b", "h_b_vit"], ["2026-11-19", "kid_b", "h_b_vit"], ["2026-11-18", "kid_c", "h_c_water"],
  ["2026-11-16", "mom", "m_tea"], ["2026-11-19", "mom", "m_tea"], ["2026-11-18", "dad", "d_stretch"], ["2026-11-19", "dad", "d_stretch"],
  ["2026-11-20", "kid_a", "h_a_teeth"], ["2026-11-20", "mom", "m_tea"], ["2026-11-19", "kid_a", "an_a_fish"], ["2026-11-20", "kid_a", "c_a_morn"]];
async function tick(w, A, who, id) {
  const r = A.run.bind(A);
  if (who === "mom" || who === "dad") { r("haMomOn()"); const key = r('(function(){ var j=hhJobs()["' + id + '"]; return (j.src&&j.src.id)||"' + id + '"; })()'); r((who === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await w.flush(1000); return; }
  r('haMomOff(); tab="kids"; day=_todayDay;');
  const pos = JSON.parse(r('JSON.stringify((function(){ var out=null; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + who + '",true)||[]).forEach(function(st,i){ if(st&&st._hh==="' + id + '") out=[s,i]; }); }); return out; })())'));
  if (!pos) throw new Error("not on a list: " + id);
  r(pos[0] === "morning" ? 'toggleMorningStep("' + who + '",' + pos[1] + ')' : 'toggleRtStep("' + pos[0] + '","' + who + '",' + pos[1] + ')'); await w.flush(1000); r("haMomOn()");
}
const DUE_ON_LIST = '(function(){ var o={}; ROSTER.forEach(function(k){ var a=[]; ["morning","afternoon","chores","evening"].forEach(function(s){ var raw=rtStepsFor(s,k,true)||[], d=rtStepsFor(s,k,false,_todayDay)||[]; raw.forEach(function(rw,i){ var j=rw&&rw._hh&&hhJobs()[rw._hh]; if(!j||j.area!=="health"||!d[i]) return; var due=s==="morning"?morningDueIdx(k,_todayDay).indexOf(i)>=0:rtDueOrLate(s,k,_todayDay,i,d[i]); if(due) a.push(rw._hh+":"+(s==="morning"?mStepDoneOn(k,_todayDay,i):rtDoneOn(s,k,_todayDay,i))); }); }); o[k]=a.sort(); }); return JSON.stringify(o); })()';
const HPG_DUE = '(function(){ var o={}; ROSTER.forEach(function(k){ o[k]=hpgItems(k).filter(function(x){ return x.due; }).map(function(x){ return x.id+":"+x.done; }).sort(); }); return JSON.stringify(o); })()';
async function build(index, seen) {
  const w = await HW.world({ household: household(), index });
  const A = w.boot("A", "devA", { mom: true });
  const Bd = w.boot("B", "devB", { mom: true });   // a second Mom device (in both worlds); with health.js in, what 📋 Today said each evening
  if (seen) vm.runInContext(HJS, Bd.ctx, { filename: "health.js" });
  await w.flush(60000);
  const days = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"];
  for (const d of days) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]);
    await w.at(p[0], p[1], p[2], 19, 0); if (seen) { Bd.run("haMomOn()"); seen[d] = { list: Bd.run(DUE_ON_LIST), page: Bd.run(HPG_DUE) }; } }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(HOUSE, A.ctx, { filename: "house.js" });
  return { w, A, R: e => A.run(e) };
}
const lists = W => J(HW.lists(W.A, { days: ["friday", "thursday", "monday"] }));
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, who, view) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="' + (view || "health") + '"; ' + (who ? 'hpgWho="' + who + '";' : "") + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");

(async function () {
  const T0 = Date.now();
  const SEEN = {};
  const W = await build(INDEX, SEEN), W0 = await build(BASE_PATH);

  // ── 1. the app before vs this one ──
  console.log("1. the same world, the app before and this one");
  const L1 = lists(W), L0 = lists(W0);
  ok("every kid's four lists (raw and Mon / Thu / Fri), each check mark, Mom's and Dad's lists: identical to the app before", L1 === L0);
  ok("…and the stored check marks, the Click-off Log, Mom's and Dad's days: identical", J(W.w.get("slState") || W.w.get("routines")) === J(W0.w.get("slState") || W0.w.get("routines")) && J(W.w.get("routineLog")) === J(W0.w.get("routineLog")) && J(W.w.get("momday")) === J(W0.w.get("momday")) && J(W.w.get("dadday")) === J(W0.w.get("dadday")));
  ok("…and household/jobs is exactly what was put in", J(W.w.get("household/jobs")) === J(W0.w.get("household/jobs")) && J(W.w.get("household/jobs")) === J(household().jobs));

  // ── 3. the lazy load (before health.js is in) ──
  console.log("3. the lazy load");
  const tags = []; W.A.ctx.__hpgTags = tags; W.R('document.head.appendChild=function(s){ __hpgTags.push(s); return s; };');
  ok("before Health opens, health.js is not here and never asked for", W.R('typeof hpgRender') === "undefined" && W.R('typeof _haLazyP.health') === "undefined");
  let h = draw(W, "today");
  ok("❤️ Health opens: the sub-row and a loading line, and ONE <script> for health.js", /Loading the Health page/.test(h) && /id="mp-health-row"/.test(h) && tags.length === 1 && tags[0].src === "health.js", [tags.map(t => t.src), strip(h).slice(0, 300)]);
  draw(W, "today"); ok("…asked again while it loads: still one <script>", tags.length === 1);
  tags[0].onerror(); await W.w.flush(0);
  h = String(W.A.ctx.document.getElementById("content").innerHTML);
  ok("a failed load says so in plain words (and the next open tries again)", /Couldn’t load the Health page\. Check the internet and tap ❤️ Health again\./.test(h) && (draw(W, "today"), tags.length === 2));
  { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = "ELSEWHERE"; W.R('mpSubView="plan";');
    vm.runInContext(HJS, W.A.ctx, { filename: "health.js" }); tags[1].onload(); await W.w.flush(0);
    ok("it lands after she has gone to another page: that page is left alone", String(c.innerHTML) === "ELSEWHERE" && W.R("haLazyReady('health')") === true); }
  W.R('hpgRender=undefined; window._haLazy_health=false; delete _haLazyP.health;'); draw(W, "today");
  vm.runInContext(HJS, W.A.ctx, { filename: "health.js" }); tags[2].onload(); await W.w.flush(0);
  h = String(W.A.ctx.document.getElementById("content").innerHTML);
  ok("it lands while Health is showing: the page draws itself, ready flag set", tags.length === 3 && W.R("haLazyReady('health')") === true && /id="hpg-animals"/.test(h) && !/Loading the Health page/.test(h));
  { const c = W.A.ctx.document.getElementById("content"); W.R('hpgWho="today"; mpSubView="weigh";'); const t2 = W.A.ctx.__hpgTags.length; c.innerHTML = "SOMETHING ELSE"; W.R("healthPageRedraw()"); ok("healthPageRedraw() never draws over another page", String(c.innerHTML) === "SOMETHING ELSE" && W.A.ctx.__hpgTags.length === t2); }

  // ── 2. the door ──
  console.log("2. the door");
  const weighNow = draw(W, null, "weigh"), weighBefore = draw(W0, null, "weigh");
  const row = between(draw(W, "today"), '<div id="mp-health-row"', "</div>");
  const labels = (row.match(/>([^<>]+)<\/button>/g) || []).map(x => x.slice(1, -9));
  ok("the sub-row: 📋 Today · each kid · Mom · Dad · ⚖️ Weigh-In", J(labels) === J(["📋 Today", "Kid A", "Kid B", "Kid C", "Kid D", "Mom", "Dad", "⚖️ Weigh-In"]) || (labels.length === 8 && labels[0] === "📋 Today" && labels[5] === W.R('hhWhoName("mom")') && labels[6] === W.R('hhWhoName("dad")') && labels[7] === "⚖️ Weigh-In"), labels);
  ok("…each kid's chip says the kid's own name", ["kid_a", "kid_b", "kid_c", "kid_d"].every((k, i) => labels[i + 1] === W.R('hhWhoName("' + k + '")')), labels);
  ok("…its taps: hpgGo for Today and each person, mpGoto('weigh') for Weigh-In", /onclick="hpgGo\('today'\)"/.test(row) && ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad"].every(w => row.indexOf("hpgGo('" + w + "')") > 0) && /onclick="mpGoto\('weigh'\)"/.test(row));
  ok("the top ❤️ Health tab opens Health (lit on the Health page and on Weigh-In)", /onclick="mpGoto\('health'\)"[^>]*background:#2B7A78[^>]*>❤️ Health/.test(draw(W, "today")) && /onclick="mpGoto\('health'\)"[^>]*background:#2B7A78[^>]*>❤️ Health/.test(weighNow));
  ok("⚖️ Weigh-In: the page itself is the page before (only the sub-row grew), its chip lit there", strip(weighNow.replace(/<div id="mp-health-row"[\s\S]*?<\/div>/, "")) === strip(weighBefore.replace(/<div id="mp-health-row"[\s\S]*?<\/div>/, "")).replace("mpGoto('weigh')", "mpGoto('health')") || weighNow.replace(/<div id="mp-health-row"[\s\S]*?<\/div>/, "").replace("mpGoto('health')", "mpGoto('weigh')") === weighBefore.replace(/<div id="mp-health-row"[\s\S]*?<\/div>/, ""));
  ok("…on Weigh-In the ⚖️ chip is the lit one", /background:#DEF2F1[^>]*>⚖️ Weigh-In/.test(between(weighNow, '<div id="mp-health-row"', "</div>")));
  W.R(SETV + 'mpSubView="plan"; hpgWho="kid_b";'); W.R("hpgGo('kid_c')");
  ok("hpgGo picks the person and opens Health; a name not in the family falls back to 📋 Today", W.R("mpSubView") === "health" && W.R("hpgWho") === "kid_c" && (W.R("hpgGo('nobody')"), W.R("hpgWho")) === "today");
  ok("the Health page is not a Home Base page (no jump row)", (W.R('mpSubView="health"'), W.R("ssJumpOn()")) === false && DOOR.indexOf('\nSS_OTHER_VIEWS.push("health");') > 0);

  // ── 4. 📋 Today (Fri 11/20) ──
  console.log("4. 📋 Today");
  h = draw(W, "today");
  const card = (H0, name) => { const H = H0.slice(H0.indexOf("max-width:640px")), i = H.indexOf(">" + name); if (i < 0) return ""; const s = H.lastIndexOf('<div style="background:#fff;border-radius:12px', i); const e = H.indexOf('<div style="background:#fff;border-radius:12px', i); return H.slice(s, e < 0 ? H.length : e); };
  const nm = w => W.R('hhWhoName("' + w + '")');
  const cA = card(h, nm("kid_a")), cB = card(h, nm("kid_b")), cC = card(h, nm("kid_c")), cD = card(h, nm("kid_d")), cM = card(h, nm("mom")), cDad = card(h, nm("dad"));
  ok("a card per person, in the sub-row's order, each opening that person's page", [cA, cB, cC, cD, cM, cDad].every(Boolean) && ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad"].every(w => card(h, nm(w)).indexOf("onclick=\"hpgGo('" + w + "')\"") >= 0) && h.indexOf(nm("kid_a")) < h.indexOf(nm("dad")));
  ok("kid_a: Brush teeth ✅ (ticked today), Floss ☐ (Fri, not yet), under Morning and Evening; 1 of 2 done", /✅[\s\S]*Brush teeth/.test(cA) && /☐[\s\S]*Floss/.test(cA) && cA.indexOf(">Morning<") < cA.indexOf("Brush teeth") && cA.indexOf(">Evening<") < cA.indexOf("Floss") && /1 of 2 done/.test(cA), strip(cA));
  ok("…no animal or house chore of kid_a's (Feed the fish, Make your bed, Scoop the litter)", !/Feed the fish|Make your bed|Scoop the litter|Unload/.test(cA));
  ok("kid_b: Take your vitamin ☐ (yesterday's tick is yesterday's); kid_c: Drink a water ☐, never the retired eye drops", /☐[\s\S]*Take your vitamin/.test(cB) && /0 of 1 done/.test(cB) && /Drink a water/.test(cC) && !/Old eye drops/.test(h));
  ok("kid_d has none: \"No health items today.\"", /No health items today\./.test(cD) && !/done</.test(cD));
  ok("Mom: Morning tea ✅; her Sunday pill box is not on Friday; Dad: Stretch ☐", /✅[\s\S]*Morning tea/.test(cM) && !/Fill the pill box/.test(cM) && /☐[\s\S]*Stretch/.test(cDad) && !/Trash to the curb|Wipe the fridge/.test(cM + cDad));
  ok("📋 Today's marks are the lists' own marks (mStepDoneOn / rtDoneOn / mcDoneOn / dcDoneOn)", (function () { const r = JSON.parse(W.R('JSON.stringify(hpgPeople().map(function(w){ return hpgItems(w).filter(function(x){ return x.due; }).map(function(x){ return x.id+":"+x.done; }); }))')); return J(r) === J([["h_a_teeth:true", "h_a_floss:false"], ["h_b_vit:false"], ["h_c_water:false"], [], ["m_tea:true"], ["d_stretch:false"]]); })(), W.R('JSON.stringify(hpgPeople().map(function(w){ return hpgItems(w).map(function(x){ return x.id+":"+x.due+":"+x.done; }); }))'));
  ok("each evening Mon to Fri, every kid's 📋 Today items and marks = their own list's due-or-late health rows and marks", Object.keys(SEEN).length === 5 && Object.keys(SEEN).every(d => SEEN[d].list === SEEN[d].page), SEEN);
  ok("…including a late one: Wednesday's missed Floss on Thursday, as the list shows it", JSON.parse(SEEN["2026-11-19"].list).kid_a.indexOf("h_a_floss:false") >= 0 && JSON.parse(SEEN["2026-11-19"].page).kid_a.indexOf("h_a_floss:false") >= 0, SEEN["2026-11-19"]);
  ok("the 🐾 Animals slot is there, empty", /<div id="hpg-animals"><\/div>/.test(h));

  // ── 5. a person's page ──
  console.log("5. a person's page");
  const pA = draw(W, "kid_a"), pM = draw(W, "mom"), pD = draw(W, "dad"), pDd = draw(W, "kid_d");
  ok("kid_a's page: ✅ Daily health, both items by time of day, the Floss as \"Weekly · Mon Wed Fri\"", /✅ Daily health/.test(pA) && pA.indexOf("Brush teeth") < pA.indexOf("Floss") && /Weekly · Mon Wed Fri/.test(pA) && /1 of 2 done/.test(pA));
  const habit = id => JSON.parse(W.R('JSON.stringify(hhHabit(hhJobs()["' + id + '"]))'));
  const dotsIn = (H, label) => { const s = between(H, label, "border-bottom:1px solid #f3f4f6"); return (s.match(/background:#(16a34a|e5e7eb)/g) || []).map(x => x.endsWith("16a34a")); };
  const hT = habit("h_a_teeth");
  ok("Brush teeth: 28 dots = hhHabit's (Mon, Tue, Thu green; today not counted yet), 🔥 1 day, its 4-week rate", hT.dots.length === 28 && J(dotsIn(pA, "Brush teeth")) === J(hT.dots) && J(hT.dots.slice(-4)) === J([true, true, false, true]) && hT.cur === 1 && /🔥 1 day</.test(between(pA, "Brush teeth", "Floss")), [hT, dotsIn(pA, "Brush teeth")]);
  ok("…the same numbers Household's 📈 Habits shows for it", (function () { const hh = W.R('hhHabitRowHTML(hhJobs()["h_a_teeth"])'); return (hh.match(/background:#16a34a/g) || []).length === hT.dots.filter(Boolean).length && hh.indexOf("🔥 1 day") > 0; })());
  ok("a non-daily item has no dots, it says how often it comes", dotsIn(pA, "Floss").length === 0);
  const hM = habit("m_tea"), hD = habit("d_stretch");
  ok("Mom's page: Morning tea (dots: Mon, Thu) and Fill the pill box \"Not today\" (Sunday's)", J(dotsIn(pM, "Morning tea")) === J(hM.dots) && J(hM.dots.slice(-4)) === J([true, false, false, true]) && /Not today[\s\S]*Fill the pill box|Fill the pill box/.test(pM) && /Not today/.test(between(pM, "Morning tea", "</body>") ) && /Weekly · Sun/.test(pM));
  ok("Dad's page: Stretch (dots: Wed, Thu, 🔥 2 days)", J(dotsIn(pD, "Stretch")) === J(hD.dots) && J(hD.dots.slice(-4)) === J([false, false, true, true]) && /🔥 2 days/.test(pD));
  ok("kid_d's page: \"No health items yet.\"", /No health items yet\./.test(pDd));
  ok("kid_c's page: Drink a water, never the retired eye drops", /Drink a water/.test(draw(W, "kid_c")) && !/Old eye drops/.test(draw(W, "kid_c")));
  ok("the page never shows another person's items or a house / animal chore", !/Take your vitamin|Stretch|Morning tea|Feed the fish/.test(pA) && !/Brush teeth|Wipe the fridge/.test(pM) && !/Trash to the curb|Brush teeth/.test(pD));

  // ── 6. the mount points ──
  console.log("6. the mount points");
  ok("an empty cards slot on each person's page, named for the person", /<div id="hpg-cards" data-who="kid_a"><\/div>/.test(pA) && /<div id="hpg-cards" data-who="mom"><\/div>/.test(pM) && /<div id="hpg-cards" data-who="dad"><\/div>/.test(pD));
  W.R('function medCardHTML(w){ return "<i>MED:"+w+"</i>"; } function healthPersonCardsHTML(w){ return w==="mom"||w==="dad"?"<i>OWN:"+w+"</i>":""; } function healthTodoHTML(w){ return "<i>TODO:"+w+"</i>"; } function healthScheduleHTML(w){ return "<i>SCHED:"+w+"</i>"; } function healthAnimalsHTML(){ return "<i>ANIMALS</i>"; }');
  ok("with the later slices in: 💊 medicines, own cards, To do, Schedule, in that order, for that person", /<div id="hpg-cards" data-who="kid_b"><i>MED:kid_b<\/i><i>TODO:kid_b<\/i><i>SCHED:kid_b<\/i><\/div>/.test(draw(W, "kid_b")) && /<div id="hpg-cards" data-who="mom"><i>MED:mom<\/i><i>OWN:mom<\/i><i>TODO:mom<\/i><i>SCHED:mom<\/i><\/div>/.test(draw(W, "mom")));
  ok("…🐾 Animals on 📋 Today; the person slots are not on 📋 Today", /<div id="hpg-animals"><i>ANIMALS<\/i><\/div>/.test(draw(W, "today")) && !/MED:/.test(draw(W, "today")));
  W.R('function medCardHTML(w){ throw new Error("boom"); }');
  h = draw(W, "kid_b");
  ok("a slot that throws is left empty; the page and the other slots still draw", /✅ Daily health/.test(h) && /<div id="hpg-cards" data-who="kid_b"><i>TODO:kid_b<\/i><i>SCHED:kid_b<\/i><\/div>/.test(h));
  W.R('medCardHTML=undefined; healthPersonCardsHTML=undefined; healthTodoHTML=undefined; healthScheduleHTML=undefined; healthAnimalsHTML=undefined;');

  // ── 7. a tap ──
  console.log("7. a tap");
  pA.length;
  const pA2 = draw(W, "kid_a");
  ok("each health row taps to its chore card (✎), Mom with Take over on", /onclick="hpgTap\('h_a_teeth'\)"/.test(pA2) && /onclick="hpgTap\('h_a_floss'\)"/.test(pA2) && /onclick="hpgTap\('h_a_teeth'\)"/.test(draw(W, "today")));
  const mk0 = W.w.mark();
  W.R("hpgTap('h_a_teeth')"); await W.w.flush(0);
  ok("the tap opens that chore's card on the Household page (hcGo), as ✎ does everywhere else", W.R("mpSubView") === "house" && W.R("hcId") === "h_a_teeth" && W.R("hhView") === "rooms");
  W.R('hcId=""; hcGoId="";');
  W.R("hpgTap('m_tea')"); await W.w.flush(0);
  ok("…Mom's own item too", W.R("hcId") === "m_tea");
  W.R('hcId=""; hcGoId="";');
  W.R("hpgTap('nope\\' onx')"); W.R("hpgTap('c_x_missing')");
  ok("a made-up or unsafe id does nothing", W.R("hcId") === "" && W.R("hcGoId") === "");
  ok("the tap wrote nothing", W.w.since(mk0).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on").length === 0, W.w.since(mk0).slice(0, 5));
  W.R('householdData.meta.takeover=0;'); const off = draw(W, "kid_a");
  ok("Take over off: no row taps, and a plain line instead of lists built some other way", !/hpgTap/.test(off) && /Health items show here once your chores are set up in 🧹 Household\./.test(off));
  W.R('householdData.meta.takeover=1;');

  // ── 8. NOTHING IS SAVED ──
  console.log("8. nothing is saved");
  await W.w.flush(0);
  const before = lists(W), tree0 = J(W.w.get("")), m0 = W.w.mark();
  for (const who of ["today", "kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad", "today"]) { draw(W, who); await W.w.flush(0); }
  draw(W, null, "weigh"); W.R("hpgGo('kid_b')"); W.R("hpgGo('mom')"); W.R("hpgGo('today')"); await W.w.flush(0);
  for (const id of ["h_a_teeth", "h_b_vit", "m_tea", "d_stretch"]) { draw(W, "today"); W.R("hpgTap('" + id + "')"); await W.w.flush(0); W.R('hcId=""; hcGoId="";'); }
  const writes = W.w.since(m0);
  ok("opening every Health page and tapping every kind of row: not one write", writes.length === 0, writes.slice(0, 5));
  ok("…the database is byte for byte what it was", J(W.w.get("")) === tree0);
  ok("…and every kid's lists, Mom's, Dad's and every check mark are identical before and after", lists(W) === before);
  ok("…and still identical to the app before", lists(W) === lists(W0));

  // ── 9. who can open it ──
  console.log("9. who can open it");
  W.R("haMomOff()"); h = draw(W, "kid_a");
  ok("Mom switched off (a kid's tablet): \"Mom only\" and no item, no dots", /🔒 Mom only\./.test(h) && !/Brush teeth/.test(h) || /mg-pin/.test(h));
  W.R("haMomOn()");
  W.R('PAGES.health=false;'); h = draw(W, "kid_a");
  ok("Health switched off for the family: no Health page (Home Base instead), no Health tab", W.R("mpSubView") === "plan" && !/❤️ Health/.test(h) && !/hpg-cards/.test(h));
  W.R('delete PAGES.health;');
  const K2 = W.w.boot("K", "devK", {}); vm.runInContext(HJS, K2.ctx, { filename: "health.js" });
  const kc = K2.ctx.document.getElementById("content"); K2.run(SETV + 'mpSubView="health"; hpgWho="kid_a"; renderMomsPlan(document.getElementById("content"))');
  ok("a device that is not Mom's: the Mom door or \"Mom only\", never the items", !/Brush teeth|Take your vitamin/.test(String(kc.innerHTML)) && (/mg-pin/.test(String(kc.innerHTML)) || /Mom only/.test(String(kc.innerHTML))));

  { const D = W.w.boot("D", "devD", {}); vm.runInContext(HJS, D.ctx, { filename: "health.js" }); D.ctx.location.search = "?kiosk=dad";
    const dc = D.ctx.document.getElementById("content"); D.run(SETV + 'mpSubView="health"; hpgWho="mom"; renderMomsPlan(document.getElementById("content"))');
    ok("Dad's own link (it passes the Mom door): \"Mom only\", never anyone's items", D.run("_kioskD()") === true && /🔒 Mom only\./.test(String(dc.innerHTML)) && !/Morning tea|Brush teeth|hpg-cards/.test(String(dc.innerHTML)), String(dc.innerHTML).replace(/<[^>]*>/g, "|").slice(-300)); }
  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
