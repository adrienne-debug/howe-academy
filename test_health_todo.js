/*
 * 📝📅 HEALTHTODO — To do and Schedule on a person's Health page (slice 2b of PLAN_health_category_2026-11-17.md §4b; her rule
 * 2026-11-17 "Yes, every area"; her "start those other 9" 2026-12-05). health.js HEALTHTODO (lazy) draws slice 1's two slots,
 * healthTodoHTML(who) and healthScheduleHTML(who); index.html holds its marker line and one /*HTD*\/ line in hhAddSave (a health
 * to-do is filed to its person, hfor); health.js HEALTHPAGE holds one /*HTD*\/ piece (Daily health leaves a to-do to 📝 To do).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad) with a household
 * table, Take over on and the plan on preview. Made-up health rows are added and ticked Mon–Thu 11/16–19; the tests run Fri 11/20.
 * "The app before" = this tree with HEALTHTODO taken out (test_fixtures/health_todo_out.js), on both index.html and health.js.
 *   0. the marks: one block, its marker, the /*HTD*\/ pieces; taken out = the tree it grew from; the block writes only through
 *      the room card's own saves.
 *   1. the app before vs this one: every kid's four lists, Mom's and Dad's lists and every check mark identical; the cards are new.
 *   2. house.js is fetched for the cards when it is not in yet; a loading line, then the cards; a failed load says so.
 *   3. 📅 Schedule: the rooms' week card's own days (hwWeekData), this person's ❤️ Health items only; ‹ ›, day taps; writes nothing.
 *   4. 📝 To do ▸ ＋ To-do saves EXACTLY like a room's ＋ To-do (the same one save, hhAddSave; one set of household/jobs/<id>), with
 *      ❤️ Health and this person in place of the room; the Add form's draft is put back; nothing changes on any list.
 *   5. the row is the room card's row: Send to… (hhOnceSend), ⏸ Back to the pile (hhOnceHold), ✓ (rtdTick) and their own writes.
 *   6. who: Mom only; not Mom = no buttons and no save; ?dryrun=1 writes nothing; the next day a waiting one says "from Fri".
 * No real family's names.   run: node test_health_todo.js     (HTD_INDEX / HTD_HEALTH: another copy, for a planted-fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HTO = require(path.join(__dirname, "test_fixtures", "health_todo_out.js"));
const MEDSO = require(path.join(__dirname, "test_fixtures", "meds_out.js")).out;   // 💊 MEDS (slice 6) taken out on both sides: its card is not this slice's
const RAW = fs.readFileSync(process.env.HTD_INDEX || path.join(__dirname, "index.html"), "utf8");
const HJS = fs.readFileSync(process.env.HTD_HEALTH || path.join(__dirname, "health.js"), "utf8");
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const SRC = MEDSO(RAW), HJS0 = HTO.out(HJS);
const NOW_PATH = path.join(os.tmpdir(), "health_todo_now_" + process.pid + ".html"), BASE_PATH = path.join(os.tmpdir(), "health_todo_base_" + process.pid + ".html");
fs.writeFileSync(NOW_PATH, SRC); fs.writeFileSync(BASE_PATH, HTO.out(SRC));
process.on("exit", () => { for (const p of [NOW_PATH, BASE_PATH]) { try { fs.unlinkSync(p); } catch (e) { } } });
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const code = s => s.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");

// ── 0. the marks ──
console.log("0. the marks");
const BLOCK = HJS.slice(HJS.indexOf("// HEALTHTODO_START"), HJS.indexOf("// HEALTHTODO_END"));
ok("health.js: one HEALTHTODO block, after HEALTHPAGE or another Health block, before the ready flag", count(HJS, "// HEALTHTODO_START") === 1 && count(HJS, "// HEALTHTODO_END") === 1 && /\n\/\/ HEALTH[A-Z]+_END\n\/\/ HEALTHTODO_START/.test(HJS) && HJS.endsWith('if(typeof window!=="undefined") window._haLazy_health=true;\n'));
ok("index.html: its marker line inside HEALTHDOOR, right after HEALTHPAGE's or another Health block's", count(RAW, "\n// ⇢ health.js: HEALTHTODO\n") === 1 && /\/\/ ⇢ health\.js: HEALTH[A-Z]+\n\/\/ ⇢ health\.js: HEALTHTODO\n\/\/ HEALTHDOOR_END/.test(RAW));
ok("one /*HTD*/ piece in index.html (in hhAddSave) and one in health.js (in hpgItems), each closed", count(RAW, "/*HTD*/") === 1 && count(RAW, "/*HTD_*/") === 1 && count(HJS, "/*HTD*/") === 1 && count(HJS, "/*HTD_*/") === 1
  && /function hhAddSave\(\)\{[\s\S]*?\/\*HTD\*\/[\s\S]*?\nfunction hhAddHTML/.test(RAW) && /function hpgItems\([\s\S]*?\/\*HTD\*\/&&!j\.hfor\/\*HTD_\*\//.test(HJS));
ok("her words and the dates are in the block", /Yes, every area/.test(BLOCK) && /2026-11-17/.test(BLOCK) && /2026-12-05/.test(BLOCK) && /they can stay stored where they are currently/.test(BLOCK.replace(/\n\/\/ /g, " ")));
{ let mb = null; try { mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch (e) { mb = null; }
  const show = f => cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString();
  if (!mb || process.env.HTD_INDEX || process.env.HTD_HEALTH) console.log("  (no git here, or a copy under test: the byte-for-byte check is skipped)");
  else if (/HEALTHTODO_START/.test(show("health.js"))) console.log("  (HEALTHTODO is already on main: the byte check is skipped; the baseline is this tree minus HEALTHTODO)");
  else ok("taken out, index.html and health.js are the tree they grew from (merge base " + mb.slice(0, 8) + ") byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(RAW) === show("index.html") && require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).outHealth(HJS) === show("health.js")   /* the Health wave bundle (2026-12-08) */); }
ok("taken out, nothing of it is left", !/HTD|htt[A-Z]|hts[A-Z]|hfor|HEALTHTODO/.test(HTO.out(RAW) + HTO.out(HJS)));
ok("the block writes nothing itself (no db, no set / update / remove / transaction, no HA_LS, no timers): only the room card's saves",
  !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval|_hhWrite/.test(code(BLOCK)) && /hhAddSave\(\)/.test(BLOCK) && /rtdRowHTML\(/.test(BLOCK));
ok("the hhAddSave line only copies hfor on a one-time job, for a person of the family", /\/\*HTD\*\/if\(kind==="once"&&hhAdd\.hfor&&typeof hpgPeople==="function"&&hpgPeople\(\)\.indexOf\(hhAdd\.hfor\)>=0\) job\.hfor=hhAdd\.hfor;/.test(RAW));
ok("no 🔀 in index.html", RAW.indexOf("\u{1F500}") < 0);

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "health", verdict: "", note: "", level: 1 }, o);
function household() {
  const h = HW.household("preview"), jb = h.jobs;
  jb.h_a_floss = K({ label: "Floss", emoji: "🧵", who: "kid_a", slot: "evening", cad: "wk:0,2,4", order: 1 });   // Mon, Wed, Fri
  jb.h_c_water = K({ label: "Drink a water", emoji: "🥤", who: "kid_c", slot: "afternoon", cad: "daily", order: 3 });
  jb.d_stretch = K({ label: "Stretch", who: "dad", slot: "morning", cad: "daily", src: { kind: "dadChore", id: "stretch" }, order: 2 });
  return h;
}
const TICKS = [["2026-11-16", "kid_a", "h_a_teeth"], ["2026-11-17", "kid_a", "h_a_teeth"], ["2026-11-19", "kid_a", "h_a_teeth"], ["2026-11-16", "kid_a", "h_a_floss"],
  ["2026-11-17", "kid_b", "h_b_vit"], ["2026-11-18", "mom", "m_tea"], ["2026-11-19", "dad", "d_stretch"], ["2026-11-19", "kid_a", "an_a_fish"], ["2026-11-20", "kid_a", "h_a_teeth"]];
async function tick(w, A, who, id) {
  const r = A.run.bind(A);
  if (who === "mom" || who === "dad") { r("haMomOn()"); const key = r('(function(){ var j=hhJobs()["' + id + '"]; return (j.src&&j.src.id)||"' + id + '"; })()'); r((who === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await w.flush(1000); return; }
  r('haMomOff(); tab="kids"; day=_todayDay;');
  const pos = JSON.parse(r('JSON.stringify((function(){ var out=null; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + who + '",true)||[]).forEach(function(st,i){ if(st&&st._hh==="' + id + '") out=[s,i]; }); }); return out; })())'));
  if (!pos) throw new Error("not on a list: " + id);
  r(pos[0] === "morning" ? 'toggleMorningStep("' + who + '",' + pos[1] + ')' : 'toggleRtStep("' + pos[0] + '","' + who + '",' + pos[1] + ')'); await w.flush(1000); r("haMomOn()");
}
async function build(index, hjs) {
  const w = await HW.world({ household: household(), index });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000);
  for (const d of ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]); }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(HOUSE, A.ctx, { filename: "house.js" }); vm.runInContext(hjs, A.ctx, { filename: "health.js" });
  return { w, A, R: e => A.run(e) };
}
const lists = W => J(HW.lists(W.A, { days: ["friday", "thursday", "monday"] }));
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, who) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="health"; hpgWho="' + who + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const cardOf = (h, id) => { const i = h.indexOf('<div id="' + id + '"'); if (i < 0) return ""; let d = 0, k = i; const re = /<div\b|<\/div>/g; re.lastIndex = i; let m; while ((m = re.exec(h))) { d += m[0] === "</div>" ? -1 : 1; if (!d) { k = m.index + 6; break; } } return h.slice(i, k); };
const writes = (W, m) => W.w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on" && x.op !== "off");
const PEOPLE = ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad"];

(async function () {
  const T0 = Date.now();
  const W = await build(NOW_PATH, HJS), W0 = await build(BASE_PATH, HJS0);

  // ── 1. the app before vs this one ──
  console.log("1. the app before and this one");
  const L0 = lists(W0), L1 = lists(W);
  ok("every kid's four lists (raw and Mon / Thu / Fri), each check mark, Mom's and Dad's lists: identical to the app before", L1 === L0);
  ok("…and household/jobs, the Click-off Log, Mom's and Dad's days", ["household/jobs", "routineLog", "momday", "dadday"].every(p => J(W.w.get(p)) === J(W0.w.get(p))));
  const m1 = W.w.mark(), pages = {}, pages0 = {};
  for (const who of PEOPLE) { pages[who] = draw(W, who); pages0[who] = draw(W0, who); }
  ok("each person's page: 📝 To do then 📅 Schedule in slice 1's cards slot, for that person", PEOPLE.every(w => { const s = cardOf(pages[w], "hpg-cards"); return s.indexOf('data-who="' + w + '"') > 0 && s.indexOf('id="htt-card"') > 0 && s.indexOf('id="htt-card"') < s.indexOf('id="hts-card"'); }));
  ok("the app before has neither card", PEOPLE.every(w => !/htt-card|hts-card/.test(pages0[w])));
  ok("…and the rest of each page is the page before, byte for byte", PEOPLE.every(w => pages[w].replace(cardOf(pages[w], "htt-card"), "").replace(cardOf(pages[w], "hts-card"), "") === pages0[w]), PEOPLE.filter(w => pages[w].replace(cardOf(pages[w], "htt-card"), "").replace(cardOf(pages[w], "hts-card"), "") !== pages0[w]));
  ok("📋 Today is unchanged (the cards are a person's)", draw(W, "today") === draw(W0, "today"));
  ok("drawing every page wrote nothing, and every list is still the app before's", writes(W, m1).length === 0 && lists(W) === L0, writes(W, m1).slice(0, 3));
  ok("an empty To do says so; a person not in the family gets no card", /Nothing waiting here\./.test(cardOf(pages.kid_a, "htt-card")) && W.R('healthTodoHTML("nobody")+healthScheduleHTML("nobody")') === "");

  // ── 2. house.js for the cards ──
  console.log("2. house.js for the cards");
  { const C = W.w.boot("C", "devC", { mom: true }); await W.w.flush(60000); vm.runInContext(HJS, C.ctx, { filename: "health.js" });
    const cc = C.ctx.document.getElementById("content"), d = () => { C.run(SETV + 'mpSubView="health"; hpgWho="kid_a"; renderMomsPlan(document.getElementById("content"))'); return String(cc.innerHTML); };
    C.run('var _hapc=document.head.appendChild; document.head.appendChild=function(s){ return /house\\.js/.test(String(s&&s.src))?s:_hapc.call(document.head,s); };');
    for (let i = 0; i < 4 && !C.run('typeof rlHistReady!=="function"||rlHistReady()'); i++) { d(); await W.w.flush(60000); }   // the 28 dots wait for the chore history (slice 1)
    C.run('delete _haLazyP.house;');
    const tags = []; C.ctx.__tags = tags; C.run('document.head.appendChild=function(s){ __tags.push(s); return s; };');
    let h = d();
    ok("without house.js: Daily health draws, both cards say ⏳ Loading…, ONE <script> for house.js", /✅ Daily health/.test(h) && count(h, "⏳ Loading…") === 2 && tags.length === 1 && /house\.js/.test(tags[0].src), [tags.map(t => t.src), strip(h).slice(-300)]);
    tags[0].onerror(); await W.w.flush(0); h = String(cc.innerHTML);
    ok("a failed load says so in plain words", count(h, "Couldn’t load this card. Check the internet and tap ❤️ Health again.") === 2, strip(h).slice(-300));
    d(); vm.runInContext(HOUSE, C.ctx, { filename: "house.js" }); tags[tags.length - 1].onload(); await W.w.flush(0); h = String(cc.innerHTML);
    ok("it lands: the page draws again with both cards", /id="htt-card"/.test(h) && /id="hts-card"/.test(h) && !/Loading…|Couldn’t load/.test(h)); }

  // ── 3. 📅 Schedule ──
  console.log("3. 📅 Schedule");
  const sA = cardOf(draw(W, "kid_a"), "hts-card");
  ok("the header: 📅 Schedule, kid_a's health items, ‹ Nov 16 – 22 ›", /📅 Schedule/.test(sA) && /’s health items/.test(sA) && /Nov 16 – 22/.test(sA) && /onclick="htsWeek\(-1\)"/.test(sA) && /onclick="htsWeek\(1\)"/.test(sA));
  ok("seven days, today (Fri) outlined and called Today", count(sA, "onclick=\"htsDayTap('") === 7 && /htsDayTap\('2026-11-20'\)" style="border:1.5px solid #2B7A78[\s\S]*?>Today</.test(sA));
  ok("only kid_a's ❤️ Health items: no animal, no house chore, nobody else's", !/Feed the fish|Make your bed|Unload|Vacuum|Scoop|Pickup|Fold|vitamin|Morning tea|Stretch/.test(sA) && /Floss/.test(sA));
  const cells = JSON.parse(W.R('JSON.stringify(htsData("kid_a").map(function(d){ return d.cells&&Object.keys(d.cells).sort(); }))'));
  const want = JSON.parse(W.R('JSON.stringify(((typeof hlvWithAll==="function")?hlvWithAll:function(f){ return f(); })(function(){ return hwWeekData({k:"who",id:"kid_a"},0); }).map(function(d){ return d.cells&&Object.keys(d.cells).filter(function(id){ return hhJobs()[id].area==="health"; }).sort(); }))'));
  ok("each day = the week card's own day for kid_a (hwWeekData), its health items", J(cells) === J(want) && cells[0].indexOf("h_a_teeth") >= 0 && cells[0].indexOf("h_a_floss") >= 0, [cells, want]);
  const days = JSON.parse(W.R('JSON.stringify(htsData("kid_a").map(function(d){ return d.cells&&Object.keys(d.cells).sort().map(function(k){ return k+":"+!!d.cells[k].done; }); }))'));
  const wantDone = JSON.parse(W.R('JSON.stringify(((typeof hlvWithAll==="function")?hlvWithAll:function(f){ return f(); })(function(){ return hwWeekData({k:"who",id:"kid_a"},0); }).map(function(d){ return d.cells&&Object.keys(d.cells).filter(function(id){ return hhJobs()[id].area==="health"; }).sort().map(function(k){ return k+":"+!!d.cells[k].done; }); }))'));
  ok("the marks are the week card's: Brush teeth ✓ Mon Tue Thu Fri, not Wed; Floss on Mon Wed Fri; Sat and Sun from the plan", J(days) === J(wantDone) && J(days.map(d => d && d.indexOf("h_a_teeth:true") >= 0)) === J([true, true, false, true, true, false, false]) && J(days.map(d => d && d.some(x => /^h_a_floss/.test(x)))) === J([true, false, true, false, true, false, false]), [days, wantDone]);
  ok("days ahead are the plan preview, said so", /🔭 plan preview \(dashed\)/.test(sA));
  ok("the dailies fold into one line (\"1 daily\"), Floss on its own line, as on the week card", /1 daily ✓/.test(sA) && /title="Floss"/.test(sA));
  ok("Mom's: Morning tea only; Dad's: Stretch only", (function () { const a = cardOf(draw(W, "mom"), "hts-card"), b = cardOf(draw(W, "dad"), "hts-card"); return /daily/.test(a) && !/Wipe the fridge|Stretch|Brush/.test(a) && /daily/.test(b) && !/Trash|Morning tea/.test(b); })());
  const m6 = W.w.mark();
  draw(W, "kid_a"); W.R("htsDayTap('2026-11-18')"); let sD = cardOf(draw(W, "kid_a"), "hts-card");
  ok("a tap on Wed opens it: every health item that day, ☐ Floss and ☐ Brush teeth", /Wed 11\/18 · [^<]+’s health items/.test(sD) && /☐[\s\S]*Brush teeth/.test(sD) && /☐[\s\S]*Floss/.test(sD) && !/Feed the fish/.test(sD), strip(sD).slice(-400));
  ok("…its items open the chore card from Health (hpgTap)", /onclick="event\.stopPropagation\(\);hpgTap\('h_a_floss'\)"/.test(sD) && sD.indexOf("hcOpen(") < 0);
  W.R("htsDayTap('2026-11-18')"); ok("…tap it again: closed", !/’s health items<\/div>/.test(cardOf(draw(W, "kid_a"), "hts-card").replace(/📅 Schedule <span[^>]*>[^<]*<\/span>/, "")));
  W.R("htsWeek(-1)"); sD = cardOf(draw(W, "kid_a"), "hts-card");
  ok("‹ goes back a week (Nov 9 – 15)", /Nov 9 – 15/.test(sD));
  for (let i = 0; i < 12; i++) W.R("htsWeek(-1)");
  ok("…no further back than 8 weeks", W.R("htsWk") === -8 && /disabled/.test(cardOf(draw(W, "kid_a"), "hts-card").slice(0, 900)));
  W.R("htsWeek(1)"); cardOf(draw(W, "kid_b"), "hts-card");
  ok("another person's page opens on this week, no day open", W.R("htsWk") === 0 && W.R("htsDay") === "" && W.R("htsWho") === "kid_b");
  ok("the Household page's own week card setting is left alone", W.R("hwWk") === W0.R("hwWk") && W.R("JSON.stringify(hwF)") === W0.R("JSON.stringify(hwF)"));
  ok("every Schedule draw and tap wrote nothing; every list unchanged", writes(W, m6).length === 0 && lists(W) === lists(W0), writes(W, m6).slice(0, 3));

  // ── 4. ＋ To-do ──
  console.log("4. ＋ To-do saves like a room's");
  let h = draw(W, "kid_a");
  ok("Mom sees ＋ To-do on the card", /onclick="httToggle\('kid_a'\)"[^>]*>＋ To-do</.test(cardOf(h, "htt-card")));
  W.R("httToggle('kid_a')"); h = draw(W, "kid_a");
  ok("＋ To-do opens the room card's little form: an emoji box, \"What needs doing?\", Save", /id="htt-emoji"/.test(h) && /id="htt-label" placeholder="What needs doing\?"/.test(h) && /onclick="httSave\('kid_a'\)"/.test(h) && /onclick="httToggle\('kid_a'\)"[^>]*>Cancel</.test(h));
  const lb = lists(W), jobs0 = J(W.w.get("household/jobs"));
  W.R('hhAdd.label="half a chore"; hhAdd.who="kid_b"; hhAdd.slot="chores"; hhAdd.kind="chore"; hhAdd.cad="daily"; hhAdd.can={kid_c:true}; hhAdd.room=""; hhAdd.area=""; hhAdd.level=0; hhAdd.pts="5"; hhAdd.emoji="";');
  const draft0 = W.R("JSON.stringify(hhAdd)"), open0 = W.R("hhAddOpen");
  let m;
  ok("an empty to-do saves nothing", W.R("httSave('kid_a','  ','')") === null);
  ok("with the chore card's Add form open somewhere, it refuses (hhAddSave would read that form), as a room's does", (m = W.w.mark(), W.R("httSave('kid_a','New toothbrush','')")) === null && writes(W, m).length === 0);
  W.R('var _gid0=document.getElementById; document.getElementById=function(i){ return /^hh-add-/.test(i)?null:_gid0.call(document,i); };');   // the sandbox makes any element asked for: here the chore card (its hh-add-* fields) is shut
  m = W.w.mark();
  W.R('document.getElementById("htt-label").value="New toothbrush"; document.getElementById("htt-emoji").value="🪥";');
  const id = W.R("httSave('kid_a')"); await W.w.flush(0);
  const wr = writes(W, m), rec = J(W.w.get("household/jobs/" + id) || null) === "null" ? null : W.w.get("household/jobs/" + id);
  ok("Save (the form's own fields) writes ONE set of household/jobs/<new id>, nothing else", typeof id === "string" && wr.length === 1 && wr[0].op === "set" && String(wr[0].path).replace(/^\//, "") === "household/jobs/" + id, wr);
  ok("the record: a one-time job, waiting in the pile, Mom's, anyone can do it, no stars, ❤️ Health, filed to kid_a", !!rec && rec.label === "New toothbrush" && rec.emoji === "🪥" && rec.cad === "once" && rec.hold === true && rec.who === "mom" && rec.pts === 0 && rec.area === "health" && rec.hfor === "kid_a" && rec.status === "active" && rec.from === "2026-11-20" && J(rec.can) === J(["mom", "kid_a", "kid_b", "kid_c", "kid_d", "dad"]), rec);
  ok("the Add form's draft is put back as it was", W.R("JSON.stringify(hhAdd)") === draft0 && W.R("hhAddOpen") === open0);
  ok("nothing changed on any list: every kid's four, Mom's, Dad's, every check mark", lists(W) === lb);
  // the same words through a room's ＋ To-do, in the same world
  const rid = W.R("hhRoomList()[0][0]"); m = W.w.mark();
  W.R('hhAdd.label="half a chore";'); const rid2 = W.R("rtdSave('" + rid + "','New toothbrush','🪥')"); await W.w.flush(0);
  const wr2 = writes(W, m), rrec = W.w.get("household/jobs/" + rid2);
  ok("a room's ＋ To-do with the same words: also ONE set of household/jobs/<new id>", wr2.length === 1 && wr2[0].op === "set" && String(wr2[0].path).replace(/^\//, "") === "household/jobs/" + rid2, wr2);
  { const norm = (r, iid) => { const o = JSON.parse(J(r)); ["room", "area", "floor", "hfor", "ts", "order"].forEach(k => delete o[k]); if (o.src && o.src.id === iid) o.src.id = "<id>"; return J(Object.keys(o).sort().map(k => [k, o[k]])); };
    ok("…and the two records are the same, field for field, apart from the room and its area (❤️ Health, hfor = the person, no room)", norm(rec, id) === norm(rrec, rid2) && Object.keys(rec).sort().join() === Object.keys(rrec).concat(["hfor"]).sort().join(), [norm(rec, id), norm(rrec, rid2)]);
    ok("…where the room's has its room, the health one has none (\"any\") and no floor", rrec.room === rid && rec.room === "any" && rec.floor === ""); }
  h = draw(W, "kid_a");
  const card = cardOf(h, "htt-card");
  ok("the form closed; the row: ✓ box, 🪥 New toothbrush, Send to each person", !/id="htt-label"/.test(h) && /onclick="rtdTick\('[^']+'\)"/.test(card) && /New toothbrush/.test(card) && PEOPLE.every(w => card.indexOf("hhOnceSend('" + id + "','" + w + "')") > 0), strip(card));
  ok("…its words open the chore card from Health (hpgTap), never the Household page's hcOpen", card.indexOf("hpgTap('" + id + "')") > 0 && card.indexOf("hcOpen(") < 0);
  ok("…the room card's own row, drawn by rtdRowHTML", card.indexOf(W.R("rtdRowHTML('" + id + "',hhJobs()['" + id + "'],true,'2026-11-20')").replace(/onclick="hcOpen\(/g, 'onclick="hpgTap(')) > 0);
  ok("it is on kid_a's To do only, not on Daily health, not on 📋 Today", PEOPLE.filter(w => w !== "kid_a").every(w => cardOf(draw(W, w), "htt-card").indexOf("New toothbrush") < 0) && cardOf(draw(W, "mom"), "hpg-cards") !== "" && draw(W, "mom").replace(cardOf(draw(W, "mom"), "hpg-cards"), "").indexOf("New toothbrush") < 0 && draw(W, "today").indexOf("New toothbrush") < 0);
  ok("…and Mom's Daily health is what it was (a to-do is not a daily health item)", W.R('JSON.stringify(hpgItems("mom").map(function(x){ return x.id; }))') === J(["m_tea"]));

  // ── 5. the row's taps ──
  console.log("5. Send to…, ⏸ Back to the pile, ✓");
  const L4a = HW.lists(W.A, { days: ["friday"] }); m = W.w.mark();
  W.R("hhOnceSend('" + id + "','kid_b')"); await W.w.flush(0);
  const L4 = HW.lists(W.A, { days: ["friday"] }), w4 = writes(W, m), onB = (L4["chores/kid_b/raw"] || []).filter(s => s && s.label === "New toothbrush");
  const pathsOf = x => x.op === "update" ? x.keys.map(k => (String(x.path).replace(/^\/|\/$/g, "") ? String(x.path).replace(/^\/|\/$/g, "") + "/" : "") + k) : [String(x.path).replace(/^\//, "")];
  ok("Send to Kid B: it is on Kid B's Chores list today (the room card's hhOnceSend, its own writes to that job only)", onB.length === 1 && (L4["chores/kid_b/friday"] || []).some(s => s && s.label === "New toothbrush") && w4.length >= 1 && w4.every(x => pathsOf(x).every(q => q.indexOf("household/jobs/" + id + "/") === 0)), [w4.map(pathsOf), L4["chores/kid_b/raw"]]);
  ok("…every other list unchanged, Mom's and Dad's too", Object.keys(L4).filter(k => !/^chores\/kid_b\//.test(k)).every(k => J(L4[k]) === J(L4a[k])) && Object.keys(L4a).every(k => k in L4), Object.keys(L4).filter(k => !/^chores\/kid_b\//.test(k) && J(L4[k]) !== J(L4a[k])));
  h = cardOf(draw(W, "kid_a"), "htt-card");
  ok("…it stays on kid_a's To do, quietly: \"on Kid B's list\" and ⏸ Back to the pile", /New toothbrush · on [^<]+’s list/.test(h) && h.indexOf("hhOnceHold('" + id + "')") > 0 && h.indexOf("rtdTick(") < 0, strip(h));
  W.R("hhOnceHold('" + id + "')"); await W.w.flush(0);
  ok("⏸ Back to the pile: off Kid B's list again (every list as before), waiting on kid_a's card", J(HW.lists(W.A, { days: ["friday"] })) === J(L4a) && /onclick="rtdTick\('/.test(cardOf(draw(W, "kid_a"), "htt-card")));
  const recBefore = J(W.w.get("household/jobs/" + id)), lb5 = lists(W); m = W.w.mark();
  W.R("rtdTick('" + id + "')"); await W.w.flush(0);
  const tw = writes(W, m);
  ok("✓ I did it myself: one update of status, done, doneSelf on that job (rtdTick), no stars", tw.length === 1 && tw[0].op === "update" && J(pathsOf(tw[0]).sort()) === J(["household/jobs/" + id + "/done", "household/jobs/" + id + "/doneSelf", "household/jobs/" + id + "/status"]), tw);
  h = cardOf(draw(W, "kid_a"), "htt-card");
  ok("…the row stays, ticked, \"done today\"; every list unchanged", /New toothbrush[\s\S]*done today/.test(h) && lists(W) === lb5);
  W.R("rtdTick('" + id + "')"); await W.w.flush(0);
  ok("…tap again: the record is back exactly", J(W.w.get("household/jobs/" + id)) === recBefore);

  // ── 6. who ──
  console.log("6. who can add one");
  W.R("haMomOff()");
  ok("not Mom: no ＋ To-do, no ✓, no Send to on the card; a save does nothing", (function () { const c = W.R('healthTodoHTML("kid_a")'); return /New toothbrush/.test(c) && !/＋ To-do|rtdTick|hhOnceSend|httSave/.test(c); })() && (m = W.w.mark(), W.R("httSave('kid_a','Sneak one','')")) === null && writes(W, m).length === 0);
  W.R("haMomOn()");
  W.R('HA_LS.setItem("ha_dryrun","1")'); m = W.w.mark(); const did = W.R("httSave('kid_c','Book the dentist','🦷')"); await W.w.flush(0);
  ok("?dryrun=1: the to-do is drawn on this device, nothing is written", typeof did === "string" && writes(W, m).length === 0 && /Book the dentist/.test(cardOf(draw(W, "kid_c"), "htt-card")));
  W.R('HA_LS.removeItem("ha_dryrun"); delete householdData.jobs["' + did + '"];');
  ok("a person not in the family: nothing saved", (m = W.w.mark(), W.R("httSave('nobody','x','')")) === null && writes(W, m).length === 0);

  await W.w.at(2026, 11, 21, 18, 0);
  ok("the next day a waiting to-do says \"from Fri\"", /New toothbrush[\s\S]*from Fri/.test(cardOf(draw(W, "kid_a"), "htt-card")), strip(cardOf(draw(W, "kid_a"), "htt-card")));

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
