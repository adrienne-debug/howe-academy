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
  [2, "index.html", "claims + cashed", "  if((typeof areaOn!==\"function\")||areaOn(\"chores\")) h+=_boardClaimsHTML();   // 🏡 HHWORDS: kids' claims + cashed today — only with Chores & Stars on\n  h+='</div></div>';\n  // 🙋 HELPERGIVE", "  h+=_boardClaimsHTML();\n  h+='</div></div>';\n  // 🙋 HELPERGIVE"]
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
try { BEFORE = restore(SRC); } catch (e) { ok("restore runs (" + PAIRS.length + " places)", false, String(e)); }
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
  d.db = db; d.clock = clock; d.sched = sched;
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

  ok("a household: no error from any of it, and nothing written but the start-up diary and its code-version note", hh.errors().length === 0 && hh.db.log.every(w => /^(connDiary|settings\/codeVersion|_debug)/.test(w.path)), [hh.errors().slice(0, 2), [...new Set(hh.db.log.map(w => w.path.split("/").slice(0, 2).join("/")))]]);

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("test crashed:", e && e.stack || e); process.exit(1); });
