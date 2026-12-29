/*
 * 🏡 HHWORDS — a household reads as a home, not a school: the leftover words of DESIGN_household_edition_2026-11-24.md §10
 * (her "any task left lets get them going" 2026-11-30). One commit per row; this file grows with each.
 *
 * Runs the WHOLE app (test_fixtures/demo_week_sandbox.js) on the made-up demo family and on a made-up household, and checks:
 *   0. the block, and restoring every changed place (PAIRS) gives back the app before — byte for byte origin/main's files
 *   1. EVERY OTHER FAMILY IS UNCHANGED: every Mom's Day page (Week and Month), the door, the header switch, HQ's links and
 *      What's New are byte for byte the same as the app before, and so are its database writes
 *   2. a household, row by row: the new words, none of the old
 *
 *   run:  node test_household_words.js
 */
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const SB = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const FILES = ["index.html", "gifts.js"];
const SRC = {}; FILES.forEach(f => { SRC[f] = fs.readFileSync(path.join(__dirname, f), "utf8"); });
const src = SRC["index.html"];

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + (typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) + ")" : "")); }
}
const clone = v => JSON.parse(JSON.stringify(v));

// ── 0. every changed place, as [row, file, what, the text now, the text before] (written by the edit script) ──────────────────
// PAIRS_BEGIN
const PAIRS = [
  [1, "index.html", "block", "// HHNAMES_END\n// HHWORDS_START — 🏡 a household reads as a home, not a school: the leftover words of DESIGN_household_edition_2026-11-24.md §10\n// (her \"any task left lets get them going\" 2026-11-30). On a household's own devices only (its family file says kind household; never a\n// kiosk link). Every call site is marked 🏡 HHWORDS and keeps its old words for every other family. Only what is SHOWN changes —\n// nothing is read or written, and the code check behind the lock is untouched.\nfunction hhWords(){ return (typeof HA_HOUSEHOLD!==\"undefined\")&&!!HA_HOUSEHOLD&&!(_kiosk()||_kioskR()||_kioskD()||_kioskK()); }\n// HHWORDS_END\n// AREAS_START", "// HHNAMES_END\n// AREAS_START"],
  [1, "index.html", "switch label", "if(l) l.textContent=(typeof hhWords===\"function\"&&hhWords())?(on?\"\\u{1F513} Unlocked\":\"\\u{1F512} Locked\"):(on?\"Mom on\":\"Mom\");   // 🏡 HHWORDS: a household's switch is the lock", "if(l) l.textContent=on?\"Mom on\":\"Mom\";"],
  [1, "index.html", "door sentence", "Enter the code once \\u2014 '+((typeof hhWords===\"function\"&&hhWords())?'the lock at the top stays open until you lock it.':'the Mom switch at the top stays on until you turn it off.')+'</div>'   // 🏡 HHWORDS", "Enter the code once \\u2014 the Mom switch at the top stays on until you turn it off.</div>'"],
  [2, "index.html", "ready to move up", "  if((typeof areaOn!==\"function\")||areaOn(\"chores\")) try{ const _lr=hhLevelReadyNowHTML(); nowN+=_lr.n; h+=_lr.html; }catch(e){}   // 🪜 LEVELREADY: a person's meter says move up · 🏡 HHWORDS: only with Chores & Stars on", "  try{ const _lr=hhLevelReadyNowHTML(); nowN+=_lr.n; h+=_lr.html; }catch(e){}   // 🪜 LEVELREADY: a person's meter says move up"],
  [2, "index.html", "claims + cashed", "  if((typeof areaOn!==\"function\")||areaOn(\"chores\")) h+=_boardClaimsHTML();   // 🏡 HHWORDS: kids' claims + cashed today — only with Chores & Stars on\n  h+='</div></div>';\n  // 🙋 HELPERGIVE", "  h+=_boardClaimsHTML();\n  h+='</div></div>';\n  // 🙋 HELPERGIVE"],
  [3, "index.html", "hq title", "  h+='<div class=\"rules-hdr\">🏡 '+((typeof hhWords===\"function\"&&hhWords())?'':'Mom ')+'HQ</div>';   // 🏡 HHWORDS", "  h+='<div class=\"rules-hdr\">🏡 Mom HQ</div>';"],
  [3, "index.html", "screens & links", "    const _need={\"kiosk=play\":\"play\",\"kiosk=corner\":\"kids\"}[s[2]]; if(_need&&!pageOn(_need)) return;\n    if(s[2]&&(typeof hhWords===\"function\"&&hhWords())) return;   // 🏡 HHWORDS: no kid or Dad devices in a household (Dad's row printed his code) — only The whole app\n", "    const _need={\"kiosk=play\":\"play\",\"kiosk=corner\":\"kids\"}[s[2]]; if(_need&&!pageOn(_need)) return;\n"],
  [3, "index.html", "what's new", "function wnRowHTML(){\n  if((typeof hhWords===\"function\"&&hhWords())) return \"\";   // 🏡 HHWORDS: What's New is written for homeschool families\n  const w=wnCurrent();", "function wnRowHTML(){\n  const w=wnCurrent();"],
  [4, "index.html", "kids who can ask", "  // 🙋 which kids get the ask box on their day — Mom's call\n  if(!(typeof hhWords===\"function\"&&hhWords()))   // 🏡 HHWORDS: no kids asking in a household\n  h+='<div", "  // 🙋 which kids get the ask box on their day — Mom's call\n  h+='<div"],
  [5, "gifts.js", "gifts start", "'<div class=\"gf-sub\">'+((typeof hhWords===\"function\"&&hhWords())?'Add the people you buy for':'Every kid is already on the list. Add anyone else')/* 🏡 HHWORDS */+', give each person", "'<div class=\"gf-sub\">Every kid is already on the list. Add anyone else, give each person"],
  [6, "index.html", "layer chips", "    CAL_LAYERS.forEach(function(c){ if((c[0]===\"coops\"||c[0]===\"school\")&&(typeof hhWords===\"function\"&&hhWords())) return;   /* 🏡 HHWORDS */ h+='<button class=\"cal-chip'", "    CAL_LAYERS.forEach(function(c){ h+='<button class=\"cal-chip'"],
  [6, "index.html", "weekday tint", "    else if(!(typeof hhWords===\"function\"&&hhWords())) cls+=\" school\";   // 🏡 HHWORDS: a household's weekdays are not school days\n", "    else cls+=\" school\";\n"],
  [6, "index.html", "per-kid overrides", "+calCleaningSectionHTML()+((typeof hhWords===\"function\"&&hhWords())?'':calOverridesSectionHTML(kidWho))+'</div>';   // 🏡 HHWORDS", "+calCleaningSectionHTML()+calOverridesSectionHTML(kidWho)+'</div>';"],
  [8, "index.html", "dad link obeys switch", "  if(typeof _kioskD===\"function\"&&_kioskD()&&typeof areaOn===\"function\"&&!areaOn(\"dad\")){ el.innerHTML='<div style=\"padding:48px 20px;text-align:center;color:var(--muted);font-size:14px\"><div style=\"font-size:38px\">👨</div><div style=\"font-weight:800;font-size:17px;color:var(--text);margin:6px 0\">Dad’s Day is off in this app</div>This link has nothing to show — use the app’s own link.</div>'; return; }   // 🏡 HHWORDS (walk D6): Dad's own link obeys the Dad's Day switch\n  if(!momGateOpen()){ el.innerHTML=momGateHTML();", "  if(!momGateOpen()){ el.innerHTML=momGateHTML();"],
  [9, "index.html", "NFCODE card wording", "  const dad=kind===\"dad\", hw=!dad&&typeof hhWords===\"function\"&&hhWords();   // NFCODE: a home with no kids reads 🔒 Locked / 🔓 Unlocked (#572) — its card says \"code\" and \"unlocked\", not \"Mom PIN\" / \"Mom mode\" (her \"Yes, add both\" 2026-11-30) · 🏡 HHWORDS\n", "  const dad=kind===\"dad\", hw=false;\n"],   // 🔐 NFCODE (her "Yes, add both" 2026-11-30): the own-code card says "code" / "unlocked" in a household; before = the Mom wording (hw off)
  [9, "index.html", "NFCODE toast", "  nfAskClose(); if(typeof gwShowToast===\"function\") gwShowToast(dad?\"✅ Your Dad code is saved.\":(typeof hhWords===\"function\"&&hhWords())?\"✅ Your code is saved.\":\"✅ Your Mom PIN is saved.\");   // NFCODE · 🏡 HHWORDS: a household's toast says \"code\"\n", "  nfAskClose(); if(typeof gwShowToast===\"function\") gwShowToast(dad?\"✅ Your Dad code is saved.\":\"✅ Your Mom PIN is saved.\");\n"],
];
// PAIRS_END
const ROWS = new Set(PAIRS.map(p => p[0]));
function restore(srcs) {
  const out = Object.assign({}, srcs);
  PAIRS.slice().reverse().forEach(([row, f, what, now, before]) => {
    const n = out[f].split(now).length - 1;
    if (n !== 1) throw new Error("restore: row " + row + " \"" + what + "\" matched " + n + " times");
    out[f] = out[f].replace(now, () => before);
  });
  return out;
}
console.log("0. the block, and the app before it");
const BLOCK = src.slice(src.indexOf("// HHWORDS_START"), src.indexOf("// HHWORDS_END"));
ok("HHWORDS_START / _END once each, between the HHNAMES and AREAS blocks", src.split("// HHWORDS_START").length === 2 && src.split("// HHWORDS_END").length === 2 && src.indexOf("// HHNAMES_END\n// HHWORDS_START") > 0 && src.indexOf("// HHWORDS_END\n// AREAS_START") > 0);
ok("the block cites her words, the date and the design", /any task left lets get them going/.test(BLOCK) && /2026-11-30/.test(BLOCK) && /DESIGN_household_edition_2026-11-24\.md/.test(BLOCK));
ok("the block reads and writes nothing (no db, no storage, no dialog)", !/db\.ref|HA_LS|localStorage|\.set\(|\.update\(|alert\(|confirm\(|prompt\(/.test(BLOCK.replace(/^\s*\/\/.*$/gm, "")));
ok("every call of hhWords is typeof-guarded (tests slice functions out)", (() => { let n = 0, g = 0; FILES.forEach(f => { n += (SRC[f].match(/(?<!function )hhWords\(\)/g) || []).length; g += (SRC[f].match(/typeof hhWords==="function"&&hhWords\(\)/g) || []).length; }); return n === g && n > 0; })());
ok("every changed place is tagged 🏡 HHWORDS", PAIRS.every(p => p[2] === "block" || p[3].indexOf("HHWORDS") >= 0), PAIRS.filter(p => p[2] !== "block" && p[3].indexOf("HHWORDS") < 0).map(p => p[2]));
let BEFORE = null;
try { BEFORE = restore(Object.assign({}, SRC, { "index.html": require("./test_fixtures/cookbook_out.js").out(SRC["index.html"]) }));   // COOKBOOK is newer: out first
  } catch (e) { ok("restore runs (" + PAIRS.length + " places)", false, String(e)); }
ok("restored: no trace of HHWORDS left", !!BEFORE && FILES.every(f => !/HHWORDS|hhWords/.test(BEFORE[f])));
{ // byte for byte origin/main — while this branch is not in main yet (once main has HHWORDS, main is no longer "the app before")
  let main = null; try { main = {}; FILES.forEach(f => { main[f] = cp.execFileSync("git", ["show", "origin/main:" + f], { cwd: __dirname, maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8"); }); } catch (e) { main = null; }
  if (!main) console.log("  skip- no git / origin/main here: the byte-for-byte check needs it");
  else if (/HHWORDS_START/.test(main["index.html"])) console.log("  skip- origin/main already has HHWORDS: the byte-for-byte check is for the branch");
  else ok("restored == origin/main byte for byte (" + FILES.join(", ") + ")", !!BEFORE && FILES.every(f => BEFORE[f] === main[f]), BEFORE && FILES.filter(f => BEFORE[f] !== main[f]));
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "hhwords-"));
FILES.forEach(f => fs.writeFileSync(path.join(TMP, f), (BEFORE || SRC)[f]));
["house.js", "seasons.js", "bigmeal.js"].forEach(f => fs.copyFileSync(path.join(__dirname, f), path.join(TMP, f)));

// ── worlds ─────────────────────────────────────────────────────────────────────────────────────────────────────
const AT = new Date("2026-11-24T14:00:00").getTime();   // a Tuesday afternoon
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const HH = { familyId: "hh_check", familyName: "Check Family", appName: "Check Household", kind: "household", roster: [], adults: { mom: "Pat", dad: "Sam" }, firebase: FB };
const LAZY = ["house.js", "seasons.js", "gifts.js", "bigmeal.js"];
const VIEWS = ["plan", "hq", "gen", "cal", "house", "chores", "meals", "grocery", "prep", "budget", "gifts", "esa", "seasons", "weigh", "curr", "sset", "hist", "wins", "scor", "mhq", "dad", "dadcal", "dadall"];
const HOME = ["plan", "hq", "cal", "house", "meals", "grocery", "prep", "budget", "gifts", "seasons", "weigh", "sset"];   // every page a household can open
async function world(family, tree, o) {
  o = o || {}; const dir = o.dir || __dirname;
  const clock = SB.makeClock(o.at || AT); clock.boot = clock.now; const sched = SB.makeScheduler(clock);
  const db = SB.makeDb(clone(tree || {}), clock, sched);
  const d = SB.bootDevice({ name: "A", dev: "devA", db, clock, sched, family, indexPath: path.join(dir, "index.html"), globals: o.globals });
  d.momOn(); await sched.run(clock.now + 30000);
  LAZY.forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), d.ctx, { filename: f }));
  d.db = db; d.clock = clock; d.sched = sched; d.run(require("./test_fixtures/cookbook_out.js").UNDER);   // COOKBOOK redraws the kitchen on purpose
  d.page = (v, mode) => { d.run("__HARNESS_NO_RENDER=false; mpSubView=" + JSON.stringify(v) + "; if(typeof mpSchMode!=='undefined') mpSchMode=" + JSON.stringify(mode || "week") + "; tab='moms-plan'; __el={innerHTML:''}; try{ renderMomsPlan(__el); } finally { __HARNESS_NO_RENDER=true; }"); return String(d.get("__el.innerHTML") || ""); };
  d.errors = () => sched.errors.map(e => e.err).concat(d.logs.filter(l => /^error /.test(l)));
  VIEWS.forEach(v => { try { d.page(v); } catch (e) {} }); await sched.run(clock.now + 6000);   // warm every lazy page: it now draws the same every time
  return d;
}
const text = h => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "|");
const norm = s => String(s).replace(/-?\b[a-z0-9]{2,}_[a-z0-9]{6,}\b/gi, "<id>");   // random ids (made at draw time) read the same
const writes = d => JSON.stringify(d.db.log.map(w => (w.op + " " + w.path).replace(/^(\w+ connDiary\/[^/]+\/)[^/]+/, "$1*")));
const label = d => { d.run("momSwitchPaint();"); return String(d.run("document.getElementById('mom-switch-lbl').textContent")); };
// everything the rows touch, for one world, as one record
function snapshot(d) {
  const r = {};
  VIEWS.forEach(v => { r["week:" + v] = norm(d.page(v)); });
  ["cal", "seasons"].forEach(v => { r["month:" + v] = norm(d.page(v, "month")); });
  r.door = norm(d.run("momGateHTML()"));
  r.labelOn = label(d); d.run("haMomOff();"); r.labelOff = label(d); d.momOn();
  r.links = norm(d.run("hqLinksCard()"));
  r.wn = norm(d.run("wnRowHTML()"));
  return r;
}

(async () => {
  // ── 1. every other family is unchanged ─────────────────────────────────────────────────────────────────────
  console.log("1. every other family: this tree == the app before (every changed place restored)");
  const demo = await world(FX.family, FX.db), was = await world(FX.family, FX.db, { dir: TMP });
  ok("the demo family is not a household, so hhWords() is false", demo.run("hhWords()") === false && demo.run("HA_HOUSEHOLD") === false);
  const A = snapshot(demo), B = snapshot(was);
  { const diff = Object.keys(A).filter(k => A[k] !== B[k]); ok("all " + Object.keys(A).length + " drawings (" + VIEWS.length + " pages in Week, Month + Seasons, the door, the switch on and off, HQ links, What's New) are byte for byte the app before", diff.length === 0, diff); }
  ok("the same database writes (" + demo.db.log.length + ")", writes(demo) === writes(was));
  ok("no error on either", demo.errors().length === 0 && was.errors().length === 0, demo.errors().slice(0, 2).concat(was.errors().slice(0, 2)));
  ok("its switch still reads Mom / Mom on, and its door the Mom switch", A.labelOn === "Mom on" && A.labelOff === "Mom" && /the Mom switch at the top stays on until you turn it off\./.test(A.door));

  // ── 2. a household, row by row ─────────────────────────────────────────────────────────────────────────────
  const hh = await world(HH, {});
  ok("the household world: hhWords() is true, and false on a kiosk link", hh.run("hhWords()") === true && (() => { hh.run("__k=_kioskD; _kioskD=function(){ return true; };"); const v = hh.run("hhWords()"); hh.run("_kioskD=__k;"); return v === false; })());
  const H = snapshot(hh);

  if (ROWS.has(1)) {
    console.log("row 1. the header switch is the lock; the door says so");
    ok("switch on: 🔓 Unlocked", H.labelOn === "\u{1F513} Unlocked", H.labelOn);
    ok("switch off: 🔒 Locked", H.labelOff === "\u{1F512} Locked", H.labelOff);
    ok("the door: “the lock at the top”, not “the Mom switch”", /Enter the code once — the lock at the top stays open until you lock it\./.test(H.door) && !/Mom switch/.test(H.door), text(H.door));
    ok("the code check itself is the same function as before", (() => { const f = s => s.slice(s.indexOf("function momSwitchTap(){"), s.indexOf("// MOMSWITCH_END")); return !!BEFORE && f(src) === f(BEFORE["index.html"]); })());
  }

  if (ROWS.has(2)) {
    console.log("row 2. Home Base ▸ 🔴 Now: claims, cashed today and ready to move up follow the Chores & Stars switch");
    const OLD2 = /⏳ Claims waiting|💰 Cashed today|🪜 Ready to move up/;
    const hhWas = await world(HH, {}, { dir: TMP });
    ok("the app before showed them to a household (so this checks something)", OLD2.test(hhWas.page("plan")));
    ok("a household (Chores & Stars off from the start): none of the three on Home Base", !OLD2.test(H["week:plan"]), (text(H["week:plan"]).match(/[^|]{0,30}(Claims waiting|Cashed today|Ready to move up)[^|]{0,20}/) || [""])[0]);
    ok("the demo family (switch never set): all three still there, page unchanged", /⏳ Claims waiting/.test(A["week:plan"]) && /💰 Cashed today/.test(A["week:plan"]) && /🪜 Ready to move up/.test(A["week:plan"]) && A["week:plan"] === B["week:plan"]);
    const on = d => { d.run("PAGES.chores=true;"); const h = norm(d.page("plan")); d.run("delete PAGES.chores;"); return h; };
    ok("the demo family with the switch set ON: Home Base byte for byte the app before", on(demo) === on(was) && /⏳ Claims waiting/.test(on(demo)));
    const off = d => { d.run("PAGES.chores=false;"); const h = norm(d.page("plan")); d.run("delete PAGES.chores;"); return h; };
    ok("the demo family with the switch OFF: none of the three", !OLD2.test(off(demo)));
    ok("a household with Chores & Stars turned ON: they come back", (() => { hh.run("PAGES.chores=true;"); const h = hh.page("plan"); hh.run("delete PAGES.chores;"); return /⏳ Claims waiting/.test(h) && /💰 Cashed today/.test(h); })());
    ok("the Wins page's own claims board is untouched (it is not Home Base)", /h\+=_boardClaimsHTML\(\);\n  el\.innerHTML=h;/.test(src));
  }

  if (ROWS.has(3)) {
    console.log("row 3. HQ: 🏡 HQ, only The whole app under Screens & links, no What's New; ✉ Send to Adrienne stays");
    const hq = H["week:hq"];
    ok("the title reads 🏡 HQ, not 🏡 Mom HQ", />🏡 HQ<\/div>/.test(hq) && !/Mom HQ/.test(hq));
    ok("Screens & links: only The whole app — no School room tablet, General tablet, Dad's phone or Kids' Corner row", /Screens &amp; links|Screens & links/.test(hq) && /The whole app/.test(hq) && !/School room tablet|General tablet|General Console|Dad's phone|Kids' Corner|kiosk=/.test(H.links + hq), (text(H.links).match(/General tablet|Dad's phone|Kids' Corner|kiosk=\w+/g) || []));
    ok("the printed star code line is gone", !/Star code/.test(H.links + hq));
    ok("no ✨ What's New row (HQ, and Home Base's From Adrienne card)", H.wn === "" && !/wnTap\(\)/.test(hq) && !/wnTap\(\)/.test(H["week:plan"]));
    ok("✉ Send to Adrienne stays", /msgGate\(msgCompose\)/.test(hq), (text(hq).match(/[^|]{0,30}Adrienne[^|]{0,30}/) || [""])[0]);
    ok("the demo family still has 🏡 Mom HQ, every link row and the star code line, and What's New", /🏡 Mom HQ/.test(A["week:hq"]) && /General Console/.test(A.links) && /Dad's phone/.test(A.links) && /Star code/.test(A.links) && A.wn !== "");
  }

  if (ROWS.has(4)) {
    console.log("row 4. Kitchen ▸ Shopping List: no 🙋 Kids who can ask");
    const hhWas = await world(HH, {}, { dir: TMP });
    ok("the app before showed it to a household (so this checks something)", /🙋 Kids who can ask/.test(hhWas.page("grocery")));
    ok("a household's Shopping List: no 🙋 Kids who can ask, no “Need something from the store?” note", !/Kids who can ask|Need something from the store/.test(H["week:grocery"]) && H["week:grocery"].length > 1000);
    ok("the demo family still has it, with a chip per kid", /🙋 Kids who can ask/.test(A["week:grocery"]) && /grKidAllow\(/.test(A["week:grocery"]));
    ok("the Kid-friendly recipe tag is left alone", (src.match(/Kid-friendly/g) || []).length === (BEFORE["index.html"].match(/Kid-friendly/g) || []).length);
  }

  if (ROWS.has(5)) {
    console.log("row 5. Budget ▸ Gifts: “Add the people you buy for”");
    const g = H["week:gifts"];
    ok("a household's Gifts start card: “Add the people you buy for, give each person a budget…”", /Add the people you buy for, give each person a budget, and track every present/.test(g), (text(g).match(/[^|]{0,40}give each person[^|]{0,20}/) || [""])[0]);
    ok("…and not “Every kid is already on the list. Add anyone else”", !/Every kid is already on the list|Add anyone else/.test(g));
    { const ex = await world(FX.family, {}), exWas = await world(FX.family, {}, { dir: TMP });   // a family with no Christmas started yet
      ok("a family with no gift list yet still reads “Every kid is already on the list. Add anyone else, …” — byte for byte the app before", /Every kid is already on the list\. Add anyone else, give each person/.test(ex.page("gifts")) && norm(ex.page("gifts")) === norm(exWas.page("gifts"))); }
  }

  if (ROWS.has(6)) {
    console.log("row 6. Schedule ▸ Month: no Co-ops or School chips, no school-day tint, no Per-kid overrides");
    const c = H["month:cal"], cd = A["month:cal"];
    const chips = h => (h.match(/calLayerToggle\('(\w+)'\)/g) || []).map(x => x.slice(16, -2));
    ok("a household's layer chips: Breaks · Events · Meals · Dad · Habits — no 🏫 Co-ops, no 📚 School", JSON.stringify(chips(c)) === JSON.stringify(["breaks", "events", "meals", "dad", "habits"]), chips(c));
    ok("the demo family keeps all seven", JSON.stringify(chips(cd)) === JSON.stringify(["breaks", "coops", "events", "meals", "dad", "school", "habits"]), chips(cd));
    const tinted = h => (h.match(/class="gcal-month-day lay[^"]*\bschool\b/g) || []).length;
    ok("a household's weekdays are not tinted as school days", tinted(c) === 0 && /class="gcal-month-day lay/.test(c));
    ok("the demo family's weekdays still are", tinted(cd) >= 15, tinted(cd));
    ok("no 😷 Per-kid overrides list for a household; the demo family keeps it", !/Per-kid overrides/.test(c) && /Per-kid overrides/.test(cd));
    ok("the household keeps its own lists (Events, Holidays, Vacations)", /onecal|Holidays/.test(c) && /Vacations/.test(c));
  }

  if (ROWS.has(8)) {
    console.log("walk D6. Dad's own link (?kiosk=dad) obeys the Dad's Day switch");
    const kd = (d, fn) => { d.run("__kd=_kioskD; _kioskD=function(){ return true; };"); try { return fn(); } finally { d.run("_kioskD=__kd;"); } };
    const dadPages = d => ["dad", "dadcal", "dadall"].map(v => norm(d.page(v)));
    const OFF = /Dad’s Day is off in this app/;
    ok("the demo family's Dad link (switch never set): Dad's Day, Calendar and All are byte for byte the app before", (() => { const a = kd(demo, () => dadPages(demo)), b = kd(was, () => dadPages(was)); return JSON.stringify(a) === JSON.stringify(b) && /👨 Dad's Day/.test(a[0]) && !OFF.test(a.join("")); })());
    ok("…and with the switch set ON, the same", (() => { demo.run("PAGES.dad=true;"); was.run("PAGES.dad=true;"); const a = kd(demo, () => dadPages(demo)), b = kd(was, () => dadPages(was)); demo.run("delete PAGES.dad;"); was.run("delete PAGES.dad;"); return JSON.stringify(a) === JSON.stringify(b) && /👨 Dad's Day/.test(a[0]); })());
    { demo.run("PAGES.dad=false;"); const a = kd(demo, () => dadPages(demo)); const v = kd(demo, () => demo.get("mpSubView")); demo.run("delete PAGES.dad;");
      ok("switch OFF: every Dad page on his link is one short card — no kids, no check-offs, no school cards", a.every(h => OFF.test(h) && h.length < 600 && !/Kids|Check-offs|school cards|mdCard|dcToggle/.test(h)), a.map(h => h.slice(0, 120))); }
    { const before = hhWas => kd(hhWas, () => hhWas.page("dad"));
      const hhWas = await world(HH, {}, { dir: TMP });
      ok("a household (Dad's Day off from the start): the app before showed his whole day on the link", /👨 Dad's Day/.test(before(hhWas)) && !OFF.test(before(hhWas)));
      ok("a household now: the link shows only “Dad’s Day is off in this app”", kd(hh, () => OFF.test(hh.page("dad")) && !/👨 Dad's Day</.test(hh.page("dad")))); }
    ok("Mom's own device is not touched (his pages already fall back to Home Base there)", hh.run("mpSubView='dad'; renderMomsPlan({innerHTML:''}); mpSubView") === "plan");
  }

  if (ROWS.has(3)) {
    console.log("walk D7 + D10: General tablet row gone; the whole 🙋 Kids who can ask card gone");
    ok("D7: HQ ▸ Screens & links has no General tablet row (no kiosk=general link) for a household; the demo family keeps it", !/General tablet|kiosk=general/.test(H.links) && /kiosk=general/.test(A.links));
  }
  if (ROWS.has(4)) {
    const card = h => /grKidAllow\(|Need something from the store\?|Kids who can ask/.test(h);
    ok("D10: with an empty roster the whole card is gone — heading, chips and the note", !card(H["week:grocery"]) && card(A["week:grocery"]));
  }

  ok("a household: no error from any of it, and nothing written but the start-up diary and its code-version note", hh.errors().length === 0 && hh.db.log.every(w => /^(connDiary|settings\/codeVersion|_debug)/.test(w.path)), [hh.errors().slice(0, 2), [...new Set(hh.db.log.map(w => w.path.split("/").slice(0, 2).join("/")))]]);

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("test crashed:", e && e.stack || e); process.exit(1); });
