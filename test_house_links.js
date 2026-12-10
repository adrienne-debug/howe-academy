/*
 * 🔗 HLINKS: linked chores, step 1 of 3 (her words 2026-12-08: "some things should be coordinated for the cleaning grid, kind of like we
 * have with school, where we have things that are sticky … different people would do it"; "maybe there needs to be a section that shows
 * the linked up things, kind of like we have the turns things"; her "Yes, start PR 1" 2026-12-08). index.html HLINKS (links as data,
 * Mom's taps) + 3 marked pieces in HHTABS / renderHousehold; house.js HLINKS_UI (⋯ More ▸ 🔗 Linked, the chore card's line) + 1 marked
 * piece in hcCardHTML.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d, Mom, Dad) with the
 * household table of test_fixtures/house_world.js (Take over on, the plan ON) plus made-up rows: Mom's "Clean out the fridge" (Saturdays),
 * kid_a's "Haul the fridge things" (every 7 days, last done on a Wednesday, so not lined up), Mom's "Spot clean the couch" (every 14 days),
 * kid_b's "Swap the seat covers" (every 14 days), a one-time job, an Up for Grabs row and a retired row. "The app before" = this tree with
 * HLINKS taken out (test_fixtures/links_out.js); before the merge that is origin/main byte for byte.
 *   0. the marks.   a. a new link: one update, the record, what may not join.   b. add, kind, take out, unlink.   c. the gate: a viewer
 *   and ?dryrun=1 write nothing.   d. ⋯ More ▸ 🔗 Linked.   e. the chore card's line.   f. nothing else changes: the plan, the lists and
 *   every other Household page with links stored are the app before's.   g. an older page: this house.js with the app before's index.html.
 * No real family's names.   run: node test_house_links.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HL = require(path.join(__dirname, "test_fixtures", "links_out.js"));
// 🔗 HLGRID (step 2, 2026-12-09: the plan lines linked chores up) is a newer step, taken out of every copy here; test_house_links_grid.js checks it.
const HG = require(path.join(__dirname, "test_fixtures", "links_grid_out.js"));
const SRC = HG.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), HJS = HG.outHouse(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"));
const NOW_PATH = path.join(os.tmpdir(), "house_links_now_" + process.pid + ".html");
const B_SRC = HL.out(SRC), B_HJS = HL.outHouse(HJS);
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const BASE_PATH = path.join(os.tmpdir(), "house_links_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC); fs.writeFileSync(NOW_PATH, SRC);
process.on("exit", () => { [BASE_PATH, NOW_PATH].forEach(f => { try { fs.unlinkSync(f); } catch (e) { } }); });

// ── 0. the marks ──
console.log("0. the marks");
const nA = s => count(s, "/*HLINKS*/"), nZ = s => count(s, "/*HLINKS_*/");
ok("index.html: one HLINKS block, right after HOUSETURNS_END; 3 marked pieces, each closed", count(SRC, "// HLINKS_START") === 1 && count(SRC, "// HLINKS_END") === 1 && SRC.indexOf("// HOUSETURNS_END\n// HLINKS_START") >= 0 && nA(SRC) === 3 && nZ(SRC) === 3);
ok("house.js: one HLINKS_UI block, right after HOUSETURNS_UI_END; 1 marked piece", count(HJS, "// HLINKS_UI_START") === 1 && count(HJS, "// HLINKS_UI_END") === 1 && HJS.indexOf("// HOUSETURNS_UI_END\n// HLINKS_UI_START") >= 0 && nA(HJS) === 1 && nZ(HJS) === 1);
ok("her words and the date are in both blocks", /HLINKS_START[^\n]*2026-12-08/.test(SRC) && /HLINKS_UI_START[\s\S]{0,200}2026-12-08/.test(HJS) && SRC.indexOf("kind of like we have with school, where we have things that are sticky") >= 0);
ok("taken out, nothing of it is left", !/HLINKS|hlPageHTML|hlCardHTML|hlLive|hlNew\(/.test(B_SRC + B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  if (G && /HLINKS_START/.test(G.idx)) console.log("  (HLINKS is already on main: the before-the-merge byte check is skipped)");
  else if (G) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here: the byte-for-byte check against origin/main is skipped)"); }
{ const code = s => s.replace(/\/\/[^\n]*/g, ""), blk = code(SRC.slice(SRC.indexOf("// HLINKS_START"), SRC.indexOf("// HLINKS_END"))), ui = code(HJS.slice(HJS.indexOf("// HLINKS_UI_START"), HJS.indexOf("// HLINKS_UI_END")));
  ok("the block writes only through one multi-path update behind _hhWrite() (no set, no remove, no storage, no timers)", count(blk, "db.") === 1 && count(blk, "if(_hhWrite()) db.ref().update(upd)") === 1 && !/\.set\(|\.remove\(|HA_LS|localStorage|setTimeout|setInterval/.test(blk));
  ok("house.js's block never touches the database or storage", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval/.test(ui));
  ok("every write path is under household/links/", (blk.match(/"household\/[a-z]+\//g) || []).every(p => p === '"household/links/'));
  ok("every Mom tap is gated by hlOk() (momHere)", ["hlNew", "hlAdd", "hlKind", "hlDrop", "hlUnlink"].every(f => new RegExp("function " + f + "\\([^)]*\\)\\{[^\\n]*?if\\(!hlOk\\(\\)").test(blk)));
  const words = (blk + ui).match(/"[^"\n]*"|'[^'\n]*'/g).join(" ");
  ok("no 🔀 in index.html; no em dash in the new words", SRC.indexOf("\u{1F500}") < 0 && words.indexOf("—") < 0);
  ok("no overflow box of its own (nothing for keepScroll)", !/overflow:(auto|scroll)|overflow-y/.test(ui)); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  jb.m_fridgeout = K({ label: "Clean out the fridge", emoji: "🥬", who: "mom", slot: "", cad: "wk:5", minutes: 20, src: { kind: "momChore", id: "fridgeout" }, order: 5 });
  jb.c_a_haul = K({ label: "Haul the fridge things", emoji: "🚚", who: "kid_a", slot: "chores", cad: "7d", minutes: 10, pts: 10, lastDone: "2026-11-25", order: 9 });
  jb.m_couch = K({ label: "Spot clean the couch", emoji: "🛋", who: "mom", slot: "", cad: "14d", minutes: 15, lastDone: "2026-11-21", src: { kind: "momChore", id: "couch" }, order: 6 });
  jb.c_b_covers = K({ label: "Swap the seat covers", emoji: "🧺", who: "kid_b", slot: "chores", cad: "14d", minutes: 10, pts: 10, lastDone: "2026-11-24", order: 9 });
  jb.o_bulb = K({ label: "Change the porch bulb", who: "dad", slot: "", cad: "once", minutes: 5, src: { kind: "dadChore", id: "bulb" }, order: 7 });
  jb.g_rug = K({ label: "Shake the rug", who: "grab", slot: "chores", cad: "7d", minutes: 5, order: 9 });
  jb.r_old = K({ label: "Old chore", who: "kid_c", slot: "chores", cad: "7d", status: "retired", order: 9 });
  if (o.links) fx.household.links = JSON.parse(J(o.links));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2026, 11, 7, 7, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20261208; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : NOW_PATH, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base && !o.newHouse ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) { } await sched.run(clock.now + 5000);
  A.run("haMomOn()"); await sched.run(clock.now + 5000);
  return { A, db, clock, sched, R: e => A.run(e), links: () => JSON.parse(J(db.get("household/links") || null)), settle: () => sched.run(clock.now + 3000) };
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId=""; hhtMore=false;';
const draw = (W, v, pre) => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + (pre || "") + ' hhView="' + v + '";'); W.R('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
const card = (W, id) => W.R('(function(){ hcId=' + J(id) + '; var h=hcCardHTML(); hcId=""; return h; })()');
const VIEWS = ["rooms", "today", "week", "person", "laundry", "review", "proj", "rot", "levels"];
const noChip = h => h.replace(/<button[^>]*hhGo\('links'\)[^>]*>🔗 Linked<\/button>/g, "");
const tap = async (W, e) => { const m = W.db.log.length; const r = JSON.parse(W.R("JSON.stringify(" + e + ")") || "null"); await W.settle(); return { r, log: W.db.log.slice(m) }; };
const quiet = (W) => JSON.parse(W.R('JSON.stringify({plan:hpRun(),lists:ROSTER.map(function(k){ return ["morning","afternoon","chores","evening"].map(function(s){ return (rtStepsFor(s,k,false,_todayDay)||[]).map(function(st){ return st&&st.label; }); }); }),mom:Object.keys(mcAll()).sort(),dad:Object.keys(dcAll()).sort()})'));

(async function () {
  // ── a. a new link ──
  console.log("a. a new link");
  { const W = await world();
    ok("no links yet: hlLive() is empty and the database has no household/links", W.R("JSON.stringify(hlLive())") === "{}" && W.links() === null);
    let t = await tap(W, 'hlNew("m_fridgeout","c_a_haul","after")');
    ok("hlNew(lead, follower, After) → lk_m_fridgeout", t.r === "lk_m_fridgeout");
    ok("one write: ONE multi-path update of household/links/lk_m_fridgeout, from this device", t.log.length === 1 && t.log[0].op === "update" && J(t.log[0].keys) === J(["household/links/lk_m_fridgeout"]), t.log);
    const L = W.links();
    ok("the record: {lead, f:{follower:'after'}, made: today}", J(Object.keys(L)) === J(["lk_m_fridgeout"]) && (L.lk_m_fridgeout.lead === "m_fridgeout" && J(L.lk_m_fridgeout.f) === J({ c_a_haul: "after" }) && L.lk_m_fridgeout.made === "2026-12-07"), L);
    ok("hlOf: the lead and the follower", J(JSON.parse(W.R("JSON.stringify([hlOf('m_fridgeout'),hlOf('c_a_haul'),hlOf('m_couch')])"))) === J([{ lid: "lk_m_fridgeout", role: "lead" }, { lid: "lk_m_fridgeout", role: "after" }, null]));
    const refused = ['hlNew("m_couch","m_couch","same")', 'hlNew("m_couch","c_a_haul","same")', 'hlNew("c_a_haul","m_couch","same")', 'hlNew("m_couch","o_bulb","same")', 'hlNew("m_couch","g_rug","same")', 'hlNew("m_couch","r_old","same")', 'hlNew("m_couch","no_such","same")', 'hlNew("m_couch","c_b_covers","later")'];
    const m = W.db.log.length; const rs = refused.map(e => JSON.parse(W.R("JSON.stringify(" + e + ")")));
    ok("refused, nothing written: the same chore twice, a chore already in a link (as follower or as lead), a one-time job, Up for Grabs, retired, not in the table, a kind that is not Same day / After", rs.every(r => r === null) && W.db.log.length === m, rs);
    ok("no chore row changed (household/jobs is the world's own)", J(W.db.get("household/jobs")) === J(tree().household.jobs));
  }
  // ── b. add, kind, take out, unlink ──
  console.log("b. add, kind, take out, unlink");
  { const W = await world();
    await tap(W, 'hlNew("m_couch","c_b_covers","same")');
    let t = await tap(W, 'hlAdd("lk_m_couch","c_a_haul","after")');
    ok("＋ Add: one update of household/links/lk_m_couch/f/c_a_haul = after", t.r === true && t.log.length === 1 && J(t.log[0].keys) === J(["household/links/lk_m_couch/f/c_a_haul"]) && W.links().lk_m_couch.f.c_a_haul === "after", t.log);
    t = await tap(W, 'hlAdd("lk_m_couch","c_a_haul","same")'); ok("the same chore again: refused, nothing written", t.r === null && t.log.length === 0);
    t = await tap(W, 'hlKind("lk_m_couch","c_a_haul","same")');
    ok("Make it Same day: one update of that one path", t.r === true && t.log.length === 1 && J(t.log[0].keys) === J(["household/links/lk_m_couch/f/c_a_haul"]) && W.links().lk_m_couch.f.c_a_haul === "same");
    t = await tap(W, 'hlKind("lk_m_couch","c_a_haul","same")'); ok("the kind it already has: nothing written", t.r === null && t.log.length === 0);
    t = await tap(W, 'hlDrop("lk_m_couch","c_a_haul")');
    ok("✕ Take out (two followers): only that follower's path, set to nothing", t.r === true && t.log.length === 1 && J(t.log[0].keys) === J(["household/links/lk_m_couch/f/c_a_haul"]) && J(W.links().lk_m_couch.f) === J({ c_b_covers: "same" }));
    ok("…and the chore taken out can join again", W.R("hlCanJoin('c_a_haul')") === true);
    t = await tap(W, 'hlDrop("lk_m_couch","c_b_covers")');
    ok("✕ Take out the last follower: the whole link goes, in one update", t.r === true && t.log.length === 1 && J(t.log[0].keys) === J(["household/links/lk_m_couch"]) && W.links() === null);
    await tap(W, 'hlNew("m_fridgeout","c_a_haul","after")'); t = await tap(W, 'hlUnlink("lk_m_fridgeout")');
    ok("Unlink all: one update, the link gone", t.r === true && t.log.length === 1 && J(t.log[0].keys) === J(["household/links/lk_m_fridgeout"]) && W.links() === null);
    W.R('householdData.jobs=Object.assign({},householdData.jobs); householdData.links={lk_x:{lead:"m_couch",f:{gone_row:"same"}}};');
    ok("a link whose only follower left the table is not shown or counted", W.R("JSON.stringify(hlLive())") === "{}" && W.R("JSON.stringify(hlOf('m_couch'))") === "null");
  }
  // ── c. the gate ──
  console.log("c. the gate");
  { const W = await world({ links: { lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } } });
    W.R("haMomOff()"); const m = W.db.log.length;
    const rs = ['hlNew("m_fridgeout","c_a_haul","after")', 'hlAdd("lk_m_couch","c_a_haul","same")', 'hlKind("lk_m_couch","c_b_covers","after")', 'hlDrop("lk_m_couch","c_b_covers")', 'hlUnlink("lk_m_couch")'].map(e => JSON.parse(W.R("JSON.stringify(" + e + ")")));
    await W.settle(); ok("not Mom: every tap refused, nothing written", rs.every(r => r === null) && W.db.log.length === m && J(Object.keys(W.links())) === J(["lk_m_couch"]), rs);
    const v = W.R("hlPageHTML()");
    ok("not Mom: 🔗 Linked (its page body) shows the link, with no buttons and no ＋ New link", v.indexOf("Spot clean the couch") >= 0 && v.indexOf("Swap the seat covers") >= 0 && v.indexOf("hlTap(") < 0 && v.indexOf("＋ New link") < 0);
    W.R("haMomOn(); window.__dr=_dryRun; _dryRun=function(){ return true; };"); const m2 = W.db.log.length;
    const r = JSON.parse(W.R('JSON.stringify(hlNew("m_fridgeout","c_a_haul","after"))')); await W.settle();
    ok("?dryrun=1: the tap works on the page, nothing reaches the database", r === "lk_m_fridgeout" && W.db.log.length === m2 && !W.links().lk_m_fridgeout && W.R("!!hlLive().lk_m_fridgeout") === true);
    W.R("_dryRun=window.__dr;"); }
  // ── d. ⋯ More ▸ 🔗 Linked ──
  console.log("d. ⋯ More ▸ 🔗 Linked");
  { const W = await world({ links: { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "after" }, made: "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } } });
    let h = draw(W, "rooms", "hhtMore=true;"); const more = h.slice(h.indexOf("📋 All chores") - 400); const all = (more.match(/>([^<>]+)<\/button>/g) || []).map(s => s.slice(1, -9)), lbl = all.slice(all.indexOf("📋 All chores"), all.indexOf("📋 All chores") + 5);
    ok("⋯ More's line: 📋 All chores · 🧰 Projects · 🔁 Turns · 🔗 Linked · 🪜 Levels", J(lbl) === J(["📋 All chores", "🧰 Projects", "🔁 Turns", "🔗 Linked", "🪜 Levels"]), lbl);
    W.R("hhtGo('links')"); ok("tapping it opens the view; ⋯ More stays lit (a ⋯ More page)", W.R("hhView") === "links" && W.R("hhtMoreOn()") === true);
    h = draw(W, "links");
    ok("one card per link, the lead on top: 🔗 Clean out the fridge, 🔗 Spot clean the couch", count(h, 'font-size:13px;font-weight:800">🔗 ') === 2 && h.indexOf("🔗 🥬 Clean out the fridge") >= 0 && h.indexOf("🔗 🛋 Spot clean the couch") >= 0);
    const run = JSON.parse(W.R("JSON.stringify(hpRun().map(function(p){ return {iso:p.iso,ids:Object.keys(p.plan||{})}; }))"));
    const nx = id => { const p = run.find(x => x.ids.indexOf(id) >= 0); return p ? p.iso : null; };
    const day = iso => { const d = new Date(iso + "T12:00:00"); return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()] + " " + (d.getMonth() + 1) + "/" + d.getDate(); };
    ok("the plan gives every one of the four a date in the next 4 weeks", ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].every(nx), ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].map(nx));
    ok("each row shows its next date from the plan (" + ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].map(id => day(nx(id))).join(", ") + ")", ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].every(id => h.indexOf("next: " + day(nx(id))) >= 0));
    const offs = count(h, "not lined up yet"), want = (nx("c_a_haul") !== nx("m_fridgeout") ? 1 : 0) + (nx("c_b_covers") !== nx("m_couch") ? 1 : 0);
    ok("\"not lined up yet\" on each follower whose date is not its lead's (" + want + "), never on a lead", offs === want && want >= 1, [offs, want]);
    ok("each follower: its person, Same day / After, Make it…, ✕ Take out; each card: Unlink all and ＋ Add", h.indexOf("Same day") >= 0 && h.indexOf(">After<") >= 0 && count(h, "✕ Take out") === 2 && count(h, "Unlink all") === 2 && count(h, "＋ Add:") === 2 && h.indexOf("Make it Same day") >= 0 && h.indexOf("Make it After") >= 0);
    const sel = h.slice(h.indexOf("＋ New link")), opts = (sel.match(/<option value="([^"]*)"/g) || []).map(s => s.slice(15, -1)).filter(Boolean);
    ok("＋ New link offers only chores that can join (none already linked, no one-time job, Up for Grabs or retired row)", opts.length > 5 && !opts.some(id => ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers", "o_bulb", "g_rug", "r_old"].indexOf(id) >= 0), opts);
    ok("Save is not ready until a lead and a follower are picked", /<button onclick=""[^>]*>Save<\/button>/.test(sel));
    W.R("hlPick('f','c_c_toys'); hlPick('lead','c_c_toys')"); ok("picking as the lead the chore picked to go with it clears \"Goes with\"", W.R("hlForm.lead") === "c_c_toys" && W.R("hlForm.f") === "");
    ok("…and \"Goes with\" never offers the lead itself", W.R("hlChoices('c_c_toys').some(function(x){ return x[0]==='c_c_toys'; })") === false);
    W.R("hlPick('lead','m_fridge'); hlPick('f','c_c_beds'); hlPick('kind','after')"); h = draw(W, "links");
    ok("…with both picked, Save is ready", h.indexOf('onclick="hlSaveNew()"') >= 0);
    const t = await tap(W, "hlSaveNew()");
    ok("Save: the link is made (one update), the form is cleared", t.r === "lk_m_fridge" && t.log.length === 1 && W.links().lk_m_fridge.f.c_c_beds === "after" && W.R("hlForm.lead") === "");
    const W0 = await world(); h = draw(W0, "links"); ok("with none: \"No linked chores yet.\" and ＋ New link", h.indexOf("No linked chores yet.") >= 0 && h.indexOf("＋ New link") >= 0);
  }
  // ── e. the chore card ──
  console.log("e. the chore card's line");
  { const W = await world({ links: { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "after", c_b_covers: "same" }, made: "2026-12-01" } } });
    const c1 = card(W, "c_a_haul"), c2 = card(W, "m_fridgeout"), c3 = card(W, "c_c_toys"), c4 = card(W, "o_bulb");
    ok("a follower's card: 🔗 After Clean out the fridge (Mom, leads), and its other follower", c1.indexOf("🔗 After 🥬 Clean out the fridge (Mom, leads), 🧺 Swap the seat covers (") >= 0 && c1.indexOf("hhGo('links')") >= 0, c1.slice(c1.indexOf("🔗"), c1.indexOf("🔗") + 200));
    ok("the lead's card: 🔗 Leads … both followers", c2.indexOf("🔗 Leads 🚚 Haul the fridge things (") >= 0);
    ok("a chore not linked that can join: 🔗 Not linked · 🔗 Link it with…", c3.indexOf("🔗 Not linked") >= 0 && c3.indexOf("hlFromCard('c_c_toys')") >= 0);
    ok("a one-time job: no line at all", c4.indexOf("🔗") < 0);
    W.R("hcId='c_c_toys'; hlFromCard('c_c_toys')"); ok("Link it with… opens 🔗 Linked with that chore as the lead, the card shut", W.R("hhView") === "links" && W.R("hlForm.lead") === "c_c_toys" && W.R("hcId") === "");
  }
  // ── f. nothing else changes ──
  console.log("f. nothing else changes");
  { const LK = { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "after" }, made: "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } };
    const Wn = await world({ links: LK }), Wb = await world({ base: true, links: LK }), W0 = await world({ base: true });
    ok("with links stored, the plan's next 4 weeks, every kid's lists and Mom's and Dad's lists = the app before's", J(quiet(Wn)) === J(quiet(Wb)) && J(quiet(Wn)) === J(quiet(W0)));
    const bad = VIEWS.filter(v => noChip(draw(Wn, v)) !== draw(Wb, v));
    ok("every other Household page (" + VIEWS.length + ") = the app before's, but for the 🔗 Linked chip", bad.length === 0, bad);
    const cb = ["c_a_haul", "m_couch", "c_c_toys"].filter(id => card(Wn, id).replace(/<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:12px">🔗[\s\S]*?<\/button><\/div>/, "") !== card(Wb, id));
    ok("the chore card = the app before's, but for its 🔗 line", cb.length === 0, cb);
    ok("no error drawn on any page", VIEWS.concat(["links"]).every(v => draw(Wn, v).indexOf(" ERROR ") < 0 && draw(Wn, v).length > 500));
  }
  // ── g. an older page ──
  console.log("g. an older page");
  { const W = await world({ base: true, newHouse: true, links: { lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" } } } }), Wb = await world({ base: true });
    const bad = VIEWS.filter(v => draw(W, v) !== draw(Wb, v));
    ok("this house.js with the app before's index.html draws every page as before (no 🔗 Linked chip, no card line)", bad.length === 0 && card(W, "c_b_covers") === card(Wb, "c_b_covers"), bad); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
