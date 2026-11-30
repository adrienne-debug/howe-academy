/*
 * 🧹 HHDEADENDS — the dead ends an EMPTY household ran into (WALK_household_empty_2026-11-30.md), fixed for a household only —
 * her "Yes, fix them" 2026-11-30, to "Should I have the 13 dead ends fixed for Wendy's copy, household only?".
 * Rows in this branch: D2, D3, D4, D5, D8, D9, D11, D12, D13, D1, PHONE
 *
 * Runs the WHOLE app (test_fixtures/demo_week_sandbox.js) on the made-up demo family and on a made-up household, and checks:
 *   0. every place the change touched, and "this tree minus the change" (each new text put back to the old one, exactly once)
 *   1. EVERY OTHER FAMILY IS UNCHANGED: the demo family (with and without household rows, gifts and a season) draws every My Day
 *      page, every Household chip, every Gifts view and Seasons byte for byte as before, with the same database writes
 *   2. per row: the household shows the fix
 *
 *   run:  node test_household_dead_ends.js
 */
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const SB = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + (typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) + ")" : "")); }
}
const clone = v => JSON.parse(JSON.stringify(v));
const FILES = ["index.html", "house.js", "gifts.js", "seasons.js"];
const SRC = {}; FILES.forEach(f => { SRC[f] = fs.readFileSync(path.join(__dirname, f), "utf8"); });

// ── 0. the change, and the app before it ──────────────────────────────────────────────────────────────────
// [row, file, what, the text now, the text before]. Put back in reverse order; each "now" must match exactly once.
const CHANGE = [
  [
  "D2",
  "index.html",
  "D2 spot check: no row with no kids",
  "function spMomRow(){\n  if(typeof ROSTER!==\"undefined\"&&Array.isArray(ROSTER)&&!ROSTER.length) return null;   // 🧹 HHDEADENDS D2 (her \"Yes, fix them\" 2026-11-30): no kids = nothing to spot-check — no row, so 🌤 Afternoon can read all done\n  if(!_spMomOk()||",
  "function spMomRow(){\n  if(!_spMomOk()||"
  ],
  [
  "D3",
  "house.js",
  "D3 By person: no Chores & Stars pointer when that area is off",
  "  if(typeof areaOn!==\"function\"||areaOn(\"chores\")) h+='<div style=\"padding:6px 12px 9px;font-size:10.5px;color:var(--muted);border-top:1px solid #f3f4f6\">To change the order of '+esc(hhWhoName(who))+'’s rows, use ⭐ Chores &amp; Stars ▸ Lists for now.</div>';   // 🧹 HHDEADENDS D3 (\"Yes, fix them\" 2026-11-30): Chores & Stars off — no pointer to a page she doesn't have",
  "  h+='<div style=\"padding:6px 12px 9px;font-size:10.5px;color:var(--muted);border-top:1px solid #f3f4f6\">To change the order of '+esc(hhWhoName(who))+'’s rows, use ⭐ Chores &amp; Stars ▸ Lists for now.</div>';"
  ],
  [
  "D3",
  "index.html",
  "D3 Take over card: no Chores & Stars / Dad's editors when Chores & Stars is off",
  "?(/* 🧹 HHDEADENDS D3 */((typeof areaOn!==\"function\")||areaOn(\"chores\"))?'Every editor still works (Chores &amp; Stars, your ✎ Edit, Dad’s) and saves here.':'✎ Edit on My day saves here too.')+' Retire",
  "?'Every editor still works (Chores &amp; Stars, your ✎ Edit, Dad’s) and saves here. Retire"
  ],
  [
  "D4",
  "index.html",
  "D4 the block",
  "// HHDEADENDS_START — 🧹 the dead ends an empty household ran into (WALK_household_empty_2026-11-30.md; her \"Yes, fix them\" 2026-11-30\n// to \"Should I have the 13 dead ends fixed for Wendy's copy, household only?\"). Every fix is a gate that is true only for a household\n// (HA_HOUSEHOLD; on the page, the household body class), for an area that is off (areaOn) or for an empty roster — Howe, DeWalt and Burris (kids, nothing off)\n// see nothing new. Call sites are marked 🧹 HHDEADENDS D<n>. Nothing here reads or writes the database.\n// D4: where the ✨ AI key lives. A household has no Admin; its Settings is 🏡 Home Base ▸ ⚙️ Settings (AREAS, #541).\nfunction hhKeyWhere(){ return ((typeof HA_HOUSEHOLD!==\"undefined\")&&HA_HOUSEHOLD)?\"🏡 Home Base ▸ ⚙️ Settings ▸ ✨ AI key\":\"Admin ▸ Settings ▸ ✨ AI key\"; }\n// HHDEADENDS_END\n// HOUSEHOLD_TAKEOVER_START — the table becomes the lists",
  "// HOUSEHOLD_TAKEOVER_START — the table becomes the lists"
  ],
  [
  "D4",
  "index.html",
  "D4 New meal: where the AI key is",
  "Needs a Claude key — '+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+'. Typing a recipe in by hand always works.</div>';   // 🧹 HHDEADENDS D4",
  "Needs a Claude key — Admin ▸ Settings ▸ ✨ AI key. Typing a recipe in by hand always works.</div>';"
  ],
  [
  "D4",
  "index.html",
  "D4 New meal fill-in error: where the AI key is",
  "if(!key) throw new Error(\"No Claude key — \"+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+\".\");   // 🧹 HHDEADENDS D4",
  "if(!key) throw new Error(\"No Claude key — Admin ▸ Settings ▸ ✨ AI key.\");"
  ],
  [
  "D4",
  "index.html",
  "D4 Recipe import: where the AI key is",
  "Needs a Claude key — '+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+'.</div>';   // 🧹 HHDEADENDS D4",
  "Needs a Claude key — Admin ▸ Settings ▸ ✨ AI key.</div>';"
  ],
  [
  "D4",
  "index.html",
  "D4 Settings ▸ Cleaning Day: a household has no day banner and no Admin",
  "  let h='<div class=\"rules-section-lbl\">'+(((typeof HA_HOUSEHOLD!==\"undefined\")&&HA_HOUSEHOLD)?'A cleaning day (🧽 on 🏡 Home Base, or a day on 🗓 Schedule)':'A cleaning day (the 🧽 button on the day banner, or Admin ▸ Calendar)')+'</div>';   // 🧹 HHDEADENDS D4",
  "  let h='<div class=\"rules-section-lbl\">A cleaning day (the 🧽 button on the day banner, or Admin ▸ Calendar)</div>';"
  ],
  [
  "D4",
  "gifts.js",
  "D4 Gifts receipt reading: where the AI key is",
  "f.msg=\"Reading needs the family Claude key (\"+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+\"). You can still type it in below.\";/* 🧹 HHDEADENDS D4 */",
  "f.msg=\"Reading needs the family Claude key (Admin ▸ Settings ▸ ✨ AI key). You can still type it in below.\";"
  ],
  [
  "D5",
  "index.html",
  "D5 CSS block: no ⚙ Admin button in a household",
  "/* MDSMOOTH_CSS_END */\n/* HHDEADENDS_CSS_START — 🧹 household only (body.hh-home = haHome(); her \"Yes, fix them\" 2026-11-30): D5 no round ⚙ Admin button —\n   its panel is school tools (Print by kid, Upload Curriculum). */\nbody.hh-home #admin-btn{display:none!important}\n/* HHDEADENDS_CSS_END */\n",
  "/* MDSMOOTH_CSS_END */\n"
  ],
  [
  "D8",
  "index.html",
  "D8 day sheet: no Co-op date with School off",
  "      +(((typeof areaOn!==\"function\")||areaOn(\"school\"))?btn('\\u{1F3EB} Co-op date',\"onecalAdd('coop','\"+iso+\"')\"):'')   // 🧹 HHDEADENDS D8 (\"Yes, fix them\" 2026-11-30): co-ops are school days\n",
  "      +btn('\\u{1F3EB} Co-op date',\"onecalAdd('coop','\"+iso+\"')\")\n"
  ],
  [
  "D8",
  "index.html",
  "D8 day sheet: no Kid off / school on with no kids",
  "      +(ROSTER.length?btn('\\u{1F637} Kid off / school on',\"onecalAdd('override','\"+iso+\"','\"+kid+\"')\",kid?(KID_COLOR[kid]||''):''):'');   // 🧹 HHDEADENDS D8: no kids — \"Which kid?\" had nobody to pick",
  "      +btn('\\u{1F637} Kid off / school on',\"onecalAdd('override','\"+iso+\"','\"+kid+\"')\",kid?(KID_COLOR[kid]||''):'');"
  ],
  [
  "D9",
  "index.html",
  "D9 Household: no Rotations chip in a household",
  "(typeof hhRotationsHTML===\"function\"&&!((typeof HA_HOUSEHOLD!==\"undefined\")&&HA_HOUSEHOLD)/* 🧹 HHDEADENDS D9: rotations are kid-only */?chip('rot','🔁 Rotations'):'')",
  "(typeof hhRotationsHTML===\"function\"?chip('rot','🔁 Rotations'):'')"
  ],
  [
  "D11",
  "gifts.js",
  "D11 Gifts: no ⚖️ Even tab with no kids",
  "'<div class=\"gf-views\">'+GF_VIEWS.filter(v=>v[0]!==\"even\"||roster().length/* 🧹 HHDEADENDS D11: Even compares the kids */).map(",
  "'<div class=\"gf-views\">'+GF_VIEWS.map("
  ],
  [
  "D11",
  "gifts.js",
  "D11 Gifts: the People view opens on a group she has, not the empty Kids one",
  "function curGrp(){return gfGrp!==\"kids\"&&grpTabs().some(g=>g.id===gfGrp)?gfGrp:((!roster().length&&grpTabs()[0])?grpTabs()[0].id:\"kids\");}   // 🧹 HHDEADENDS D11: no kids — the first group with people",
  "function curGrp(){return gfGrp!==\"kids\"&&grpTabs().some(g=>g.id===gfGrp)?gfGrp:\"kids\";}"
  ],
  [
  "D11",
  "gifts.js",
  "D11 Gifts: no 👧 Kids group button with no kids",
  "return '<div class=\"gf-grps\">'+(roster().length?b(\"kids\",K):'')/* 🧹 HHDEADENDS D11 */+",
  "return '<div class=\"gf-grps\">'+b(\"kids\",K)+"
  ],
  [
  "D11",
  "gifts.js",
  "D11 Gifts Eve: the intro without per-kid counts",
  "Then the jobs, \"+(kids().length?\"the counts per kid, \":\"\")+\"and your own list.\");   // 🧹 HHDEADENDS D11",
  "Then the jobs, the counts per kid, and your own list.\");"
  ],
  [
  "D11",
  "gifts.js",
  "D11 Gifts Eve: no per-kid Count check with no kids",
  "  if(kids().length)/* 🧹 HHDEADENDS D11: a count per kid */h+='<div class=\"gf-card\" style=\"overflow-x:auto\"><div class=\"gf-ghd\"><span>🧮 Count check</span>",
  "  h+='<div class=\"gf-card\" style=\"overflow-x:auto\"><div class=\"gf-ghd\"><span>🧮 Count check</span>"
  ],
  [
  "D12",
  "seasons.js",
  "D12 Seasons: no Open it to the kids with no kids",
  "  if(!s.closed&&kidPageOk()&&roster().length/* 🧹 HHDEADENDS D12 (\"Yes, fix them\" 2026-11-30): no kids to open it to */)h+='<div class=\"sn-kids'",
  "  if(!s.closed&&kidPageOk())h+='<div class=\"sn-kids'"
  ],
  [
  "D13",
  "index.html",
  "D13 Home Base: no Curriculum heads-up with School off",
  "function rmWeekHTML(iso){\n  if(typeof areaOn===\"function\"&&!areaOn(\"school\")) return \"\";   // 🧹 HHDEADENDS D13 (\"Yes, fix them\" 2026-11-30): lesson lists and books — School is off; no card, no 📅 Heads-up chip\n  const kids=",
  "function rmWeekHTML(iso){\n  const kids="
  ],
  [
  "D1",
  "index.html",
  "D1 block: hhAutoTake + hhFirstNote",
  "// D1: a household starts with 🏡 Take over ON, worked out in memory the way areaOn() works out a switch — nothing is saved at boot or\n// on first open. It has no old lists to bring in, so the household table IS her list from her first ＋ Add a chore (saved by that tap,\n// one multi-path update under household/, as always). The plan engine (household/meta/engine, houseDay) is untouched and stays off.\nfunction hhAutoTake(){ return (typeof HA_HOUSEHOLD!==\"undefined\")&&!!HA_HOUSEHOLD; }\nfunction hhFirstNote(def){ return hhAutoTake()?\"Nothing here yet — tap ＋ Add a chore above to start your list.\":def; }\n// HHDEADENDS_END\n",
  "// HHDEADENDS_END\n"
  ],
  [
  "D1",
  "index.html",
  "D1 Take over is on for a household",
  "function hhTakeoverOn(){ return !!(householdData&&householdData.meta&&householdData.meta.takeover)||(typeof hhAutoTake===\"function\"&&hhAutoTake()); }   // 🧹 HHDEADENDS D1: a household starts on (memory only)",
  "function hhTakeoverOn(){ return !!(householdData&&householdData.meta&&householdData.meta.takeover); }"
  ],
  [
  "D1",
  "index.html",
  "D1 no Take over card for a household that never saved one",
  "function hhTakeoverCardHTML(missing){\n  if((typeof hhAutoTake===\"function\"&&hhAutoTake())&&!(householdData&&householdData.meta&&householdData.meta.takeover)) return '';   // 🧹 HHDEADENDS D1: nothing to take over — the table already is her list\n",
  "function hhTakeoverCardHTML(missing){\n"
  ],
  [
  "D1",
  "index.html",
  "D1 Review: no old lists to compare in a household",
  "  const live=(typeof hhAutoTake===\"function\"&&hhAutoTake())?[]:hhLiveRows(), missing=   /* 🧹 HHDEADENDS D1 */ ",
  "  const live=hhLiveRows(), missing="
  ],
  [
  "D1",
  "index.html",
  "D1 Review empty: start with ＋ Add a chore, not Bring in",
  "  if(!ids.length&&(typeof hhAutoTake===\"function\"&&hhAutoTake())){ h+='<div style=\"font-size:13px;font-weight:700;margin-bottom:4px\">Nothing here yet.</div><div style=\"font-size:12px;color:var(--muted)\">Tap ＋ Add a chore above — it goes on your list right away.</div>'; }   // 🧹 HHDEADENDS D1\n  else if(!ids.length){\n    h+='<div style=\"font-size:13px;font-weight:700;margin-bottom:4px\">Nothing here yet.</div><div style=\"font-size:12px;color:var(--muted);margin-bottom:8px\">Bring in every chore that exists today",
  "  if(!ids.length){\n    h+='<div style=\"font-size:13px;font-weight:700;margin-bottom:4px\">Nothing here yet.</div><div style=\"font-size:12px;color:var(--muted);margin-bottom:8px\">Bring in every chore that exists today"
  ],
  [
  "D1",
  "index.html",
  "D1 Review: no 'until Take over' line in a household",
  "late = after its day).'+((typeof hhAutoTake===\"function\"&&hhAutoTake())?'':' Keep / Change / Retire are notes for the re-plan — no list changes until Take over.')/* 🧹 HHDEADENDS D1 */+'</div>'",
  "late = after its day). Keep / Change / Retire are notes for the re-plan — no list changes until Take over.</div>'"
  ],
  [
  "D1",
  "index.html",
  "D1 empty state Habits",
  "color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first — Habits reads the same table.'):'Bring in every chore on 📋 Review first — Habits reads the same table.')+'</div>';   // 🧹 HHDEADENDS D1",
  "color:var(--muted)\">Bring in every chore on 📋 Review first — Habits reads the same table.</div>';"
  ],
  [
  "D1",
  "index.html",
  "D1 empty state Week",
  "color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first — the week reads the same table.'):'Bring in every chore on 📋 Review first — the week reads the same table.')+'</div>';   // 🧹 HHDEADENDS D1",
  "color:var(--muted)\">Bring in every chore on 📋 Review first — the week reads the same table.</div>';"
  ],
  [
  "D1",
  "index.html",
  "D1 empty state hhAreaHTML",
  "function hhAreaHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first.'):'Bring in every chore on 📋 Review first.')+'</div>';   // 🧹 HHDEADENDS D1",
  "function hhAreaHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">Bring in every chore on 📋 Review first.</div>';"
  ],
  [
  "D1",
  "index.html",
  "D1 empty state hhRoomHTML",
  "function hhRoomHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first.'):'Bring in every chore on 📋 Review first.')+'</div>';   // 🧹 HHDEADENDS D1",
  "function hhRoomHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">Bring in every chore on 📋 Review first.</div>';"
  ],
  [
  "D1",
  "index.html",
  "D1 empty state hhLevelsHTML",
  "function hhLevelsHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first.'):'Bring in every chore on 📋 Review first.')+'</div>';   // 🧹 HHDEADENDS D1",
  "function hhLevelsHTML(){\n  const jobs=hhJobs(), ids=Object.keys(jobs); if(!ids.length) return '<div style=\"background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);padding:10px 12px;font-size:12px;color:var(--muted)\">Bring in every chore on 📋 Review first.</div>';"
  ],
  [
  "D1",
  "house.js",
  "D1 empty state Rooms",
  "color:var(--muted)\">'+(typeof hhFirstNote===\"function\"?hhFirstNote('Bring in every chore on 📋 Review first.'):'Bring in every chore on 📋 Review first.')+'</div>';   // 🧹 HHDEADENDS D1",
  "color:var(--muted)\">Bring in every chore on 📋 Review first.</div>';"
  ],
  [
  "PHONE",
  "index.html",
  "PHONE menu row wraps in a household",
  "body.hh-home #admin-btn{display:none!important}\n@media (max-width:480px){   /* phone: My Day's six tabs wrap onto two lines — the sideways strip hid ❤️ Health off-screen */\n  body.hh-home #mp-subnav .mp-row{flex-wrap:wrap!important;overflow-x:visible}\n}\n/* HHDEADENDS_CSS_END */\n",
  "body.hh-home #admin-btn{display:none!important}\n/* HHDEADENDS_CSS_END */\n"
  ]
  ];
function strip() {
  const out = Object.assign({}, SRC);
  CHANGE.slice().reverse().forEach(([row, f, what, now, before]) => {
    const n = out[f].split(now).length - 1;
    if (n !== 1) throw new Error("strip: " + row + " \"" + what + "\" matched " + n + " times in " + f);
    out[f] = out[f].replace(now, () => before);
  });
  return out;
}
console.log("0. the change, and the app before it");
let BEFORE = null;
try { BEFORE = strip(); ok("every one of the " + CHANGE.length + " places puts back exactly once", true); } catch (e) { ok("strip runs", false, String(e)); }
ok("stripped: no trace of HHDEADENDS / hhKeyWhere / hhAutoTake / hhFirstNote left", !!BEFORE && FILES.every(f => !/HHDEADENDS|hhKeyWhere|hhAutoTake|hhFirstNote/.test(BEFORE[f])));
ok("every call site is marked 🧹 HHDEADENDS", CHANGE.every(c => /HHDEADENDS/.test(c[3]) || /^D\d+ the block$|block|CSS block|menu row/.test(c[2])));
ok("no 🔀 anywhere", FILES.every(f => SRC[f].indexOf("\u{1F500}") < 0));
const BLK = SRC["index.html"].indexOf("// HHDEADENDS_START") >= 0 ? SRC["index.html"].slice(SRC["index.html"].indexOf("// HHDEADENDS_START"), SRC["index.html"].indexOf("// HHDEADENDS_END")) : "";
if (BLK) {
  ok("HHDEADENDS_START / _END once each, her words and the date", SRC["index.html"].split("// HHDEADENDS_START").length === 2 && SRC["index.html"].split("// HHDEADENDS_END").length === 2 && /Yes, fix them/.test(BLK) && /2026-11-30/.test(BLK));
  ok("the block reads and writes nothing (no db, no storage, no dialog)", !/db\.ref|HA_LS|\.set\(|\.update\(|alert\(|confirm\(|prompt\(/.test(BLK.replace(/^\s*\/\/.*$/gm, "")));
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "hhdead-"));
FILES.forEach(f => fs.writeFileSync(path.join(TMP, f), (BEFORE || SRC)[f]));
["bigmeal.js", "seasonkid.js"].forEach(f => { try { fs.copyFileSync(path.join(__dirname, f), path.join(TMP, f)); } catch (e) {} });

// ── worlds ─────────────────────────────────────────────────────────────────────────────────────────────
const AT = new Date("2026-11-30T14:00:00").getTime();   // a Monday afternoon
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const HH = { familyId: "hh_check", familyName: "Check Family", appName: "Howe Household", kind: "household", roster: [], adults: { mom: "Wendy", dad: "David" }, firebase: FB };
const LAZY = ["house.js", "seasons.js", "gifts.js", "bigmeal.js", "seasonkid.js"];
const VIEWS = ["plan", "hq", "gen", "cal", "house", "chores", "meals", "grocery", "prep", "budget", "gifts", "esa", "seasons", "weigh", "curr", "sset", "hist", "wins", "scor", "mhq", "dad", "dadcal", "dadall"];
const CHIPS = ["rooms", "person", "review", "habits", "week", "area", "room", "levels", "rot", "laundry", "kitchen", "once", "proj", "today"];
const GFV = ["people", "even", "wrap", "where", "coming", "shop", "closet", "going", "eve", "receipts"];
function seeded() { let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; return M; }
async function world(family, tree, o) {
  o = o || {}; const dir = o.dir || __dirname;
  const clock = SB.makeClock(o.at || AT); clock.boot = clock.now; const sched = SB.makeScheduler(clock);
  const db = SB.makeDb(clone(tree || {}), clock, sched);
  const d = SB.bootDevice({ name: "A", dev: "devA", db, clock, sched, family, indexPath: path.join(dir, "index.html"), globals: { Math: seeded() } });
  d.momOn(); await sched.run(clock.now + 30000);
  LAZY.forEach(f => { const p = path.join(dir, f); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), d.ctx, { filename: f }); });
  d.db = db; d.clock = clock; d.sched = sched;
  d.page = (v, mode) => { d.run("__HARNESS_NO_RENDER=false; mpSubView=" + JSON.stringify(v) + "; if(typeof mpSchMode!=='undefined') mpSchMode=" + JSON.stringify(mode || "week") + "; tab='moms-plan'; __el={innerHTML:''}; try{ renderMomsPlan(__el); } finally { __HARNESS_NO_RENDER=true; }"); return String(d.get("__el.innerHTML") || ""); };
  d.chip = c => { d.run("hhView=" + JSON.stringify(c)); return d.page("house"); };
  d.gview = v => { d.run("try{ gfGo(" + JSON.stringify(v) + "); }catch(e){}"); return d.page("gifts"); };
  d.errors = () => sched.errors.map(e => e.err).concat(d.logs.filter(l => /^error /.test(l)));
  d.writes = () => db.log.map(w => (w.op + " " + w.path).replace(/^(\w+ connDiary\/[^/]+\/)[^/]+/, "$1*"));
  VIEWS.forEach(v => { try { d.page(v); } catch (e) {} }); await sched.run(clock.now + 6000);   // lazy pages have their data
  return d;
}
async function grow(d) {   // her first steps, the same in both trees: a Christmas occasion, a season with an idea
  d.run("try{ gfStartOcc('christmas'); }catch(e){}"); await d.sched.run(d.clock.now + 3000);
  d.run("try{ mpSubView='seasons'; snNewSeason('holiday'); snSave(); }catch(e){}"); await d.sched.run(d.clock.now + 3000);
}
function everything(d) {
  const o = {};
  VIEWS.forEach(v => { o["page " + v] = d.page(v); });
  ["cal", "seasons"].forEach(v => { o["month " + v] = d.page(v, "month"); });
  CHIPS.forEach(c => { o["chip " + c] = d.chip(c); });
  GFV.forEach(v => { o["gifts " + v] = d.gview(v); });
  o["day sheet"] = d.run("onecalPick={kind:'menu',iso:'2026-12-02'}; onecalSheetPickHTML('2026-12-02','')");
  o["cleaning settings"] = d.run("hhCleanSettingsHTML()");
  o["spot row"] = JSON.stringify(d.run("spMomRow()"));
  o["takeover"] = String(d.run("hhTakeoverOn()"));
  return o;
}
const JOB = { label: "Water plants", who: "mom", cad: "daily", slot: "", area: "cleaning", floor: "ask", status: "active", verdict: "", note: "", order: 0, level: 1, pts: 0, src: { kind: "new" }, source: "Household tab", ts: 1796000000000 };
const text = h => String(h).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "|");

(async () => {
  // ── 1. every other family is unchanged ─────────────────────────────────────────────────────────────────
  console.log("1. every other family: this tree == the tree with the change taken out");
  const trees = [["the demo family", FX.db], ["the demo family with a household table", Object.assign(clone(FX.db), { household: { jobs: { hh1: Object.assign({}, JOB, { who: "kid_a" }), mc_w: JOB } } })]];
  for (const [name, tree] of trees) {
    const a = await world(FX.family, tree), b = await world(FX.family, tree, { dir: TMP });
    await grow(a); await grow(b);
    const A = everything(a), B = everything(b), diff = Object.keys(A).filter(k => A[k] !== B[k]);
    ok(name + ": " + Object.keys(A).length + " pages, chips, Gifts views and sheets byte for byte the same", diff.length === 0, diff);
    ok(name + ": the same database writes (" + a.db.log.length + ")", JSON.stringify(a.writes()) === JSON.stringify(b.writes()));
    ok(name + ": no error on either", a.errors().length === 0 && b.errors().length === 0, a.errors().concat(b.errors()).slice(0, 2));
  }

  // ── 2. the household ──────────────────────────────────────────────────────────────────────────────────
  console.log("2. a household");
  const hh = await world(HH, {}), was = await world(HH, {}, { dir: TMP });
  ok("it is a household home", hh.run("haHome()") === true && hh.run("ROSTER.length") === 0);
  console.log(" D2 — Spot check");
  ok("D2 no spot-check row with no kids (was a row)", hh.run("spMomRow()") === null && was.run("spMomRow()") !== null, [was.run("JSON.stringify(spMomRow())")]);
  { const p = hh.page("plan"), q = was.page("plan");
    ok("D2 🌤 Afternoon reads 0/0 (was 0/1) and there is no 🔎 Spot check row", /🌤 Afternoon<div[^>]*>0\/0</.test(p) && /🌤 Afternoon<div[^>]*>0\/1</.test(q) && !/spMomRowTap\(\)/.test(p) && /spMomRowTap\(\)/.test(q)); }
  console.log(" D3 — Chores & Stars pointers");
  { const p = text(hh.chip("person")), q = text(was.chip("person"));
    ok("D3 By person: no “use ⭐ Chores & Stars ▸ Lists” line (it was there)", !/Chores &amp; Stars ▸ Lists|Chores & Stars ▸ Lists/.test(p) && /Chores (&amp;|&) Stars ▸ Lists/.test(q)); }
  { hh.run("householdData.meta=Object.assign({},householdData.meta,{takeover:1796000000000}); householdData.jobs={w1:" + JSON.stringify(JOB) + "};");
    const card = hh.run("hhTakeoverCardHTML(0)"); hh.run("delete householdData.meta.takeover; householdData.jobs={};");
    ok("D3 the Take over card (if ever on) names only ✎ Edit, not Chores & Stars or Dad's", /✎ Edit on My day saves here too\./.test(card) && !/Chores &amp; Stars/.test(card), card.slice(0, 300)); }
  console.log(" D4 — where Settings is");
  ok("D4 the AI key is at 🏡 Home Base ▸ ⚙️ Settings ▸ ✨ AI key", hh.run("hhKeyWhere()") === "🏡 Home Base ▸ ⚙️ Settings ▸ ✨ AI key");
  { hh.run("try{ kitEditMeal(); }catch(e){}"); const m = hh.page("meals"); hh.run("try{ kitImpToggle(); }catch(e){}"); const i = hh.page("meals");
    ok("D4 ＋ New meal and 📥 Import say Home Base ▸ Settings, never Admin", /Needs a Claude key — 🏡 Home Base ▸ ⚙️ Settings ▸ ✨ AI key/.test(m) && /Needs a Claude key — 🏡 Home Base ▸ ⚙️ Settings ▸ ✨ AI key\./.test(i) && !/Admin ▸ Settings ▸ ✨ AI key/.test(m + i)); }
  ok("D4 Settings ▸ 🧽 Cleaning Day: no day banner, no Admin ▸ Calendar", /A cleaning day \(🧽 on 🏡 Home Base, or a day on 🗓 Schedule\)/.test(hh.run("hhCleanSettingsHTML()")) && !/Admin ▸ Calendar/.test(hh.run("hhCleanSettingsHTML()")));
  ok("D4 gifts.js asks the same helper for the receipt-reading note", /Reading needs the family Claude key \("\+\(typeof hhKeyWhere==="function"\?hhKeyWhere\(\):"Admin ▸ Settings ▸ ✨ AI key"\)\+"\)/.test(SRC["gifts.js"]));
  console.log(" D5 — the round ⚙ button");
  ok("D5 a household page (body.hh-home) hides #admin-btn", /body\.hh-home #admin-btn\{display:none!important\}/.test(SRC["index.html"]) && /HHDEADENDS_CSS_START[\s\S]*body\.hh-home #admin-btn[\s\S]*HHDEADENDS_CSS_END/.test(SRC["index.html"]));
  ok("D5 the rule is the only new one aimed at #admin-btn, and only under body.hh-home", (SRC["index.html"].match(/[^\n]*#admin-btn\{display:none[^\n]*/g) || []).filter(l => /HHDEADENDS|hh-home/.test(l)).every(l => /body\.hh-home #admin-btn/.test(l)));
  console.log(" D8 — Schedule ▸ day ▸ ＋ Add to this day");
  { const s = hh.run("onecalPick={kind:'menu',iso:'2026-12-02'}; onecalSheetPickHTML('2026-12-02','')"), w = was.run("onecalPick={kind:'menu',iso:'2026-12-02'}; onecalSheetPickHTML('2026-12-02','')");
    ok("D8 no 😷 Kid off / school on and no 🏫 Co-op date (both were there)", !/Kid off \/ school on|Co-op date/.test(s) && /Kid off \/ school on/.test(w) && /Co-op date/.test(w));
    ok("D8 Family event, Holiday, Vacation and Cleaning day are still offered", /Family event/.test(s) && /Holiday/.test(s) && /Vacation/.test(s) && /Cleaning day/.test(s)); }
  console.log(" D9 — Rotations");
  ok("D9 no 🔁 Rotations chip in a household (it was there)", !/hhGo\('rot'\)/.test(hh.page("house")) && /hhGo\('rot'\)/.test(was.page("house")));
  console.log(" D11 — Gifts");
  await grow(hh); await grow(was);
  { const p = hh.gview("people"), q = was.gview("people");
    ok("D11 no ⚖️ Even tab and no 👧 Kids group button (both were there)", !/gfGo\('even'\)/.test(p) && !/gfGroup\('kids'\)/.test(p) && /gfGo\('even'\)/.test(q) && /gfGroup\('kids'\)/.test(q));
    ok("D11 the other tabs and ＋ Group are still there", /gfGo\('eve'\)/.test(p) && /gfGo\('wrap'\)/.test(p) && /gfNewGroup\(\)/.test(p)); }
  { const e = text(hh.gview("eve")), f = text(was.gview("eve"));
    ok("D11 🌙 Eve: no per-kid Count check and no “counts per kid” (both were there)", !/Count check|counts per kid|each kid/.test(e) && /Count check/.test(f) && /counts per kid/.test(f) && /Then the jobs, and your own list\./.test(e)); }
  console.log(" D12 — Seasons");
  { const p = text(hh.page("seasons", "month")), q = text(was.page("seasons", "month"));
    ok("D12 no “Open it to the kids” on a season (it was there)", !/Open it to the kids|Only you see this list/.test(p) && /Open it to the kids/.test(q)); }
  console.log(" D13 — Curriculum heads-up");
  { const p = hh.page("plan"), q = was.page("plan");
    ok("D13 no 📅 Curriculum heads-up card and no 📅 Heads-up jump chip (both were there)", !/Curriculum heads-up/.test(p) && !/rm-week-card/.test(p) && /Curriculum heads-up/.test(q));
    ok("D13 rmWeekHTML is empty when School is off, whatever the roster", hh.run("rmWeekHTML(_todayStr())") === ""); }
  console.log(" D1 — Household's first chore");
  { const a = await world(HH, {}), b = await world(HH, {}, { dir: TMP });
    ok("D1 Take over is on from the first open — in memory, nothing saved", a.run("hhTakeoverOn()") === true && b.run("hhTakeoverOn()") === false && a.db.log.every(w => /^(connDiary|settings\/codeVersion|_debug)/.test(w.path)), a.writes());
    ok("D1 … and the plan engine stays off", a.run("hhEngineMode()") === "off" && a.run("hdOn()") === false); }
  { const a = await world(HH, { household: { jobs: { hhw: JOB } } }), b = await world(HH, { household: { jobs: { hhw: JOB } } }, { dir: TMP });
    ok("D1 a chore in the table is on My day under 🧹 Ongoing (it was not)", /Water plants/.test(a.page("plan")) && !/Water plants/.test(b.page("plan")));
    ok("D1 … and on Household ▸ 📅 Today (it was not)", /Water plants/.test(text(a.chip("today"))) && !/Water plants/.test(text(b.chip("today"))));
    const r = text(a.chip("review"));
    ok("D1 📋 Review: no Take over card, no “Bring in the 1 new”, no “until Take over”", !/Take over|Bring in|old places|re-plan/.test(r), r.slice(0, 300));
    ok("D1 nothing was written by opening any of it", a.db.log.every(w => /^(connDiary|settings\/codeVersion|_debug)/.test(w.path)), a.writes()); }
  { const a = await world(HH, {});
    CHIPS.filter(c => ["habits", "week", "area", "room", "levels", "rooms"].indexOf(c) >= 0).forEach(c => {
      const t = text(a.chip(c)); ok("D1 empty " + c + ": “tap ＋ Add a chore”, not “Bring in every chore on 📋 Review first”", /Nothing here yet — tap ＋ Add a chore above to start your list\./.test(t) && !/Review first/.test(t)); });
    const r = text(a.chip("review"));
    ok("D1 empty 📋 Review: ＋ Add a chore, no 📥 Bring in, no “the kids’ four lists”", /Tap ＋ Add a chore above/.test(r) && !/Bring in|four lists/.test(r));
    a.run("_mcDb('mom','dust1',null,{label:'Dust',cad:'daily',slot:''})"); await a.sched.run(a.clock.now + 2000);
    const w = a.db.log.filter(x => !/^(connDiary|settings\/codeVersion|_debug)/.test(x.path));
    ok("D1 My day's ＋ saves ONE update into the table (household/jobs/mc_dust1), only on her tap", w.length === 1 && /household\/jobs\/mc_dust1/.test(JSON.stringify(w[0])) && /Dust/.test(a.page("plan")), w.map(x => x.op + " " + x.path + " " + JSON.stringify(x.val || x.data || "").slice(0, 120))); }
  console.log(" phone — the menu row");
  ok("PHONE at phone width a household's menu row wraps (no sideways strip), under body.hh-home only", /@media \(max-width:480px\)\{[^\n]*\n  body\.hh-home #mp-subnav \.mp-row\{flex-wrap:wrap!important;overflow-x:visible\}/.test(SRC["index.html"]));
  ok("the household: no error anywhere", hh.errors().length === 0, hh.errors().slice(0, 3));

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("test crashed:", e && e.stack || e); process.exit(1); });
