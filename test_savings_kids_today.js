/*
 * Node tests — 🐷 SAVKIDSTODAY: a kid's savings beside their regular balance on 🧒 Kids today (Mom's Day + Dad's Day).
 * Her words 2026-12-03: "also in kids today could we have their savings balance besides their regular balance" and
 * "only have it show up if they have things in their savings account".
 *
 * THE APP BEFORE = this same index.html with the SAVKIDSTODAY block and its one tagged line taken out (each removal is
 * checked to match once). No git, no other commit, so it means the same on the branch and after the merge.
 *   run:  node test_savings_kids_today.js      (the phone-width part measures in Google Chrome, headless, when it is on
 *                                               this machine; CHROME_BIN points at another Chrome, NO_CHROME=1 skips it)
 */
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const count = (s, t) => s.split(t).length - 1;

// ── the control: this tree, the change taken out ──
const A = "// SAVKIDSTODAY_START", B = "// SAVKIDSTODAY_END\n";
const LINE = "      +(typeof savKidsTodayHTML===\"function\"?savKidsTodayHTML(kid):'')   // 🐷 SAVKIDSTODAY\n";
console.log("── the control is this tree with the change taken out ──");
ok("the block's start marker is in index.html once", count(src, A) === 1, count(src, A));
ok("…and its end marker once", count(src, B) === 1, count(src, B));
ok("the one tagged line is in index.html once", count(src, LINE) === 1, count(src, LINE));
const i0 = src.indexOf(A), i1 = src.indexOf(B, i0) + B.length, BLOCK = src.slice(i0, i1);
const control = (src.slice(0, i0) + src.slice(i1)).replace(LINE, "");
ok("the control has no trace of the change", control.indexOf("SAVKIDSTODAY") < 0 && control.indexOf("savKidsTodayHTML") < 0);
ok("…and is this tree minus exactly those bytes", control.length === src.length - BLOCK.length - LINE.length);
ok("nothing else in index.html names the new function", count(src, "savKidsTodayHTML") === 3, count(src, "savKidsTodayHTML"));

function sliceFn(s, name) { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } }
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return s.slice(i, j); };
function codeOf(s, withFeature) {
  return cut(s, "// SAVINGS_START", "// SAVINGS_END") + "\n" +
    ["_bankTsDate", "bankLedger", "bankBalance", "slKey", "getSlot", "activeWk", "slCellState", "mdCardKidsToday", "mdSlotCounts", "_boardTaskCounts", "esc"].map(n => sliceFn(s, n)).join("\n") +
    (withFeature ? "\n" + cut(s, A, "// SAVKIDSTODAY_END") : "");
}
const NOW = codeOf(src, true), WAS = codeOf(control, false);

// A made-up roster on purpose: the number must come from each kid's own records, never from a name in the code.
const ROSTER = ["ava", "ben", "cy", "dee", "eli"];
const COLS = { ava: "#e11d48", ben: "#2563eb", cy: "#16a34a", dee: "#9333ea", eli: "#ea580c" };
const FIXED = new Date(2026, 11, 3, 10, 0, 0).getTime();   // Thu Dec 3 2026, 10:00 AM
class FDate extends Date { constructor(...a) { if (a.length) super(...a); else super(FIXED); } static now() { return FIXED; } }
const iso = s => new Date(s).toISOString();
const dep = (amt, when) => ({ amount: amt, dir: "in", iso: iso(when), ts: "t", status: "done" });
const out = (amt, when, status) => Object.assign({ amount: amt, dir: "out", iso: iso(when), ts: "t", status }, status === "done" ? { doneIso: iso(when) } : {});
const cashed = n => ({ week30: { mon: { status: "cashed", earned: n, cashedTs: "x", claimedTs: "x" } } });
// ava  : 5,000 saved Sat Nov 28 → +50 on Sun Nov 29 → 5,050 in savings · spending 6,234 − 5,000 = 1,234
// ben  : ZERO — saved 300, took all 300 out again · spending 50
// cy   : MISSING — never saved, no bank record at all · spending 0
// dee  : savings switched OFF for her, with 800 still in it · spending 200
// eli  : 1,000 saved Tue Dec 1, an old ask for 400 still waiting for Mom → 600 in savings · spending 0
const DATA = () => ({
  claims: { ava: cashed(6234), ben: cashed(50), dee: cashed(1000), eli: cashed(1000) },
  bank: { ava: { savings: { a: dep(5000, "2026-11-28T10:00:00-05:00") } },
    ben: { savings: { a: dep(300, "2026-11-30T10:00:00-05:00"), b: out(300, "2026-12-02T10:00:00-05:00", "done") } },
    dee: { savings: { a: dep(800, "2026-12-01T10:00:00-05:00") } },
    eli: { savings: { a: dep(1000, "2026-12-01T10:00:00-05:00"), p: out(400, "2026-12-02T10:00:00-05:00", "pending") } } },
  cfg: { off: { dee: true } } });

function world(code, o) {
  o = o || DATA();
  const log = { writes: [], ls: [] };
  const env = {
    SL_KIDS: ROSTER.slice(), SL_KCOL: COLS, WK: "week26", weekData: { week: "week26" }, slState: {},
    bank: o.bank || {}, pointClaims: o.claims || {},
    morningComplete: () => false, rtIsMulti: s => s !== "morning", rtComplete: () => false,
    activeSlots: () => ["morning", "afternoon", "chores", "evening"], getActiveTasks: () => [], effectiveDay: t => t.day, checked: {},
    earnedDayTotal: () => 12, cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1),
    mpDayNow: () => "thursday", DAYS_ALL: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    morningDueIdx: () => [0, 1], mStepDoneOn: () => false, rtStepsFor: () => [], cadDueOn: () => true, rtDoneOn: () => false,
    techLost: () => false, paceKidStatus: () => ({ subjects: 0 }),
    nowTs: () => "Thu 10:00 AM Dec 3", momHere: () => !!o.mom, storeEditCan: () => false, renderAll: () => {}, gwShowToast: () => {},
    obSet: (p, v) => log.writes.push(["obSet", p, v]), obRemove: p => log.writes.push(["obRemove", p]),
    db: { ref: p => ({ set: v => log.writes.push([p, v]), update: v => log.writes.push([p, v]), remove: () => log.writes.push([p, null]), push: v => log.writes.push([p, v]),
      on: () => log.writes.push(["LISTEN", p]), once: () => log.writes.push(["READ", p]) }) },
    HA_LS: { setItem: (k, v) => log.ls.push([k, v]), getItem: () => null },
    document: { getElementById: () => null },
    Date: FDate, Object, Array, String, Number, Math, JSON, parseInt, parseFloat, isFinite, isNaN,
  };
  const keys = Object.keys(env);
  const body = "let day='thursday', _todayDay='thursday';\n" + code + "\n" + (o.breakSav ? "savBalance=function(){ throw new Error('boom'); };\n" : "") +
    "savingsCfg=" + JSON.stringify(o.cfg || {}) + ";\n" +
    "return { card: (bank, dadCtl) => mdCardKidsToday('thursday', true, bank, dadCtl), savBalance, bankBalance, _savSectionHTML, " +
    "pig: (typeof savKidsTodayHTML==='function') ? savKidsTodayHTML : null };";
  const api = new Function(...keys, body)(...keys.map(k => env[k]));
  return { api, log, bankJSON: () => JSON.stringify(env.bank) };
}
const rows = html => html.split('<div style="padding:8px 0;border-bottom:1px solid #f3f4f6">').slice(1);
const PIG = /<span title="In savings" style="[^"]*">\u{1F437} ([\d,]+) <span style="[^"]*">saved<\/span><\/span>/gu;
const pigOf = row => { const m = new RegExp(PIG.source, "u").exec(row); return m ? m[1] : null; };

console.log("\n── above zero: the savings number sits right after the 🏦 balance ──");
{
  const W = world(NOW), rs = rows(W.api.card(true));
  ok("one row per kid", rs.length === 5);
  ok("Ava: 🏦 1,234 as before, then 🐷 5,050 saved", /🏦 1,234<\/span><span title="In savings"/.test(rs[0]) && pigOf(rs[0]) === "5,050", rs[0].slice(rs[0].indexOf("🏦") - 5, rs[0].indexOf("🏦") + 330));
  ok("…the exact words on screen: '🐷 5,050 saved'", rs[0].replace(/<[^>]+>/g, "").indexOf("🏦 1,234\u{1F437} 5,050 saved") >= 0, rs[0].replace(/<[^>]+>/g, ""));
  ok("…it is the Star Bank card's own savings number", W.api.savBalance("ava") === 5050 && W.api._savSectionHTML("ava", false).indexOf('<div class="sv-amt">5,050 ⭐</div>') >= 0);
  ok("…before the − [5] + box, after today's stars", rs[0].indexOf("⭐ +12") < rs[0].indexOf("🏦 1,234") && rs[0].indexOf("In savings") < rs[0].indexOf('id="mpbank-ava"'));
  ok("…once, and it is not a button", count(rs[0], "\u{1F437}") === 1 && !/onclick="[^"]*"[^>]*>\u{1F437}/u.test(rs[0]) && !/<span title="In savings"[^>]*onclick/.test(rs[0]));
  ok("Eli: 600 shows (1,000 saved, an old ask for 400 already left savings)", pigOf(rs[4]) === "600" && W.api.savBalance("eli") === 600, pigOf(rs[4]));
  ok("the regular balances did not move", W.api.bankBalance("ava") === 1234 && /🏦 50</.test(rs[1]) && /🏦 0</.test(rs[2]) && /🏦 200</.test(rs[3]) && /🏦 0</.test(rs[4]));
}

console.log("\n── zero, missing, switched off: the row is exactly as it was ──");
{
  const N = world(NOW), C = world(WAS), rn = rows(N.api.card(true)), rc = rows(C.api.card(true));
  ok("the app before showed no 🐷 on any row", rc.length === 5 && rc.every(r => r.indexOf("\u{1F437}") < 0 && r.indexOf("In savings") < 0));
  ok("ZERO (Ben saved 300 and took it all out): nothing extra", N.api.savBalance("ben") === 0 && pigOf(rn[1]) === null && rn[1].indexOf("\u{1F437}") < 0);
  ok("…his row is byte for byte the app before", rn[1] === rc[1]);
  ok("MISSING (Cy never saved, no record at all): nothing extra", N.api.savBalance("cy") === 0 && pigOf(rn[2]) === null && rn[2].indexOf("\u{1F437}") < 0);
  ok("…his row is byte for byte the app before", rn[2] === rc[2]);
  ok("SWITCHED OFF (Dee has 800 in savings, savings is off for her): nothing extra", N.api.savBalance("dee") === 800 && pigOf(rn[3]) === null);
  ok("…her row is byte for byte the app before", rn[3] === rc[3]);
  ok("ABOVE ZERO rows differ from before only by the one 🐷 piece", rn[0] !== rc[0] && rn[0].replace(PIG, "") === rc[0] && rn[4].replace(PIG, "") === rc[4]);
  ok("the whole card = the app before + two 🐷 pieces", N.api.card(true).replace(PIG, "") === C.api.card(true) && (N.api.card(true).match(PIG) || []).length === 2);
  const E = world(NOW, { claims: {}, bank: {}, cfg: {} });
  ok("a family where nobody has saved: the whole card is byte for byte the app before", E.api.card(true) === world(WAS, { claims: {}, bank: {}, cfg: {} }).api.card(true) && E.api.card(true).indexOf("\u{1F437}") < 0);
  const Z = world(NOW, { claims: {}, bank: { ava: { savings: { a: dep(0, "2026-11-28T10:00:00-05:00"), d: Object.assign(dep(500, "2026-11-28T10:00:00-05:00"), { status: "declined" }) } }, ben: {}, cy: { savings: {} } }, cfg: {} });
  ok("a 0 record, an empty savings list and a kid with no savings list: nothing extra", Z.api.card(true).indexOf("\u{1F437}") < 0);
}

console.log("\n── Dad's Day: the same card, the same rule ──");
{
  [[true, "controls on"], [false, "controls off (read-only rows)"]].forEach(([d, lab]) => {
    const n = world(NOW).api.card(true, d), c = world(WAS).api.card(true, d), rn = rows(n);
    ok("Dad's Day, " + lab + ": Ava 🐷 5,050, Eli 🐷 600, nobody else", pigOf(rn[0]) === "5,050" && pigOf(rn[4]) === "600" && [1, 2, 3].every(i => pigOf(rn[i]) === null));
    ok("…and everything else is the app before", n.replace(PIG, "") === c);
  });
  const n = world(NOW).api.card(false), c = world(WAS).api.card(false);
  ok("the plain rows (no 🏦 balance on them) get no 🐷 either", n === c && n.indexOf("\u{1F437}") < 0 && n.indexOf("🏦") < 0);
}

console.log("\n── display only ──");
{
  const W = world(NOW), before = W.bankJSON();
  W.api.card(true); W.api.card(true, true); W.api.card(true, false); ROSTER.forEach(k => W.api.pig(k));
  ok("drawing writes nothing, reads nothing new, starts no listener", W.log.writes.length === 0, W.log.writes);
  ok("nothing stored on the device", W.log.ls.length === 0, W.log.ls);
  ok("the bank records are untouched", W.bankJSON() === before);
  const X = world(NOW, Object.assign(DATA(), { breakSav: true }));
  let card = null; try { card = X.api.card(true); } catch (e) { card = null; }
  ok("if the savings maths ever threw, the card still draws, with no 🐷", !!card && rows(card).length === 5 && card.indexOf("\u{1F437}") < 0 && X.api.pig("ava") === "");
}

console.log("\n── the block itself ──");
{
  const codeLines = BLOCK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("it cites both of her lines and the date", BLOCK.indexOf("Her words 2026-12-03") >= 0 && BLOCK.replace(/\n\/\/ /g, " ").indexOf('"also in kids today could we have their savings balance besides their regular balance"') >= 0 &&
    BLOCK.replace(/\n\/\/ /g, " ").indexOf('"only have it show up if they have things in their savings account"') >= 0);
  ok("no database call, no listener, no storage, no write helper", !/\bdb\b|\.ref\(|\.on\(|\.once\(|obSet|obRemove|_savPut|localStorage|HA_LS|fetch\(/.test(codeLines), codeLines);
  ok("it reads the balance one way only: savBalance(kid), when savOn(kid)", count(codeLines, "savBalance(kid)") === 1 && count(codeLines, "savOn(kid)") === 1);
  ok("no kid or family names in it", !/lincoln|ellis|lucy|julian|howe|dewalt|burris|adrienne/i.test(BLOCK));
  ok("the tagged line sits right after the 🏦 balance in mdCardKidsToday", sliceFn(src, "mdCardKidsToday").indexOf("🏦 '+Number(bal).toLocaleString()+'</span>'\n" + LINE) >= 0);
  ok("mdCardKidsToday is otherwise the same code as before", sliceFn(src, "mdCardKidsToday").replace(LINE, "") === sliceFn(control, "mdCardKidsToday"));
  ok("the savings block is the same code as before", cut(src, "// SAVINGS_START", "// SAVINGS_END") === cut(control, "// SAVINGS_START", "// SAVINGS_END"));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  ok("this test never reads another commit", !/origin\/|execSync|git show/.test(fs.readFileSync(__filename, "utf8").replace(/ok\("this test never[^\n]*\n/, "")));
}

// ── phone width, measured in Chrome: the card inside a column as wide as a phone leaves it ──
function measure(done) {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  console.log("\n── phone width (measured in Chrome, headless) ──");
  if (process.env.NO_CHROME) { console.log("  SKIPPED (NO_CHROME is set)"); return done(); }
  if (!fs.existsSync(chrome)) { console.log("  SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return done(); }
  // big numbers on purpose: 98,765 to spend and 123,456 saved
  const big = { claims: { ava: cashed(222221) }, bank: { ava: { savings: { a: dep(123456, "2026-12-01T10:00:00-05:00") } } }, cfg: {} };
  const cols = [351, 296];   // a 375px phone and a 320px phone, less the page's 12px side margins
  const cards = [["Mom's Day", world(NOW, big).api.card(true)], ["Dad's Day", world(NOW, big).api.card(true, true)], ["before", world(WAS, big).api.card(true)]];
  let body = ""; cols.forEach(w => cards.forEach(([lab, html], ci) => { body += '<div class="col" data-w="' + w + '" data-lab="' + lab + '" style="width:' + w + 'px;margin:0 0 20px">' + html + '</div>'; }));
  const page = '<!doctype html><meta charset="utf-8"><style>:root{--border:#e2ddd6;--muted:#78716c}*{box-sizing:border-box;margin:0}body{font-family:"DM Sans",Arial,sans-serif;width:1200px}</style><body>' + body +
    '<pre id="out"></pre><script>var o=[];document.querySelectorAll(".col").forEach(function(c){var R=c.getBoundingClientRect(),worst=0;c.querySelectorAll("*").forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&r.right-R.right>worst)worst=r.right-R.right;});' +
    'var p=c.querySelector("span[title=\\"In savings\\"]"),b=null;c.querySelectorAll("span").forEach(function(s){if(!b&&s.textContent.indexOf("\\ud83c\\udfe6")===0)b=s;});' +
    'o.push({w:+c.dataset.w,lab:c.dataset.lab,over:Math.round(worst*10)/10,scroll:c.scrollWidth-c.clientWidth,h:Math.round(R.height),pig:p?{l:Math.round(p.getBoundingClientRect().left-R.left),r:Math.round(R.right-p.getBoundingClientRect().right),oneLine:p.getClientRects().length===1,sameLineAsBank:b?Math.abs(p.getBoundingClientRect().top-b.getBoundingClientRect().top)<6:null}:null});});' +
    'document.getElementById("out").textContent="MEASURE"+JSON.stringify(o)+"ERUSAEM";</script>';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "savkt-")), file = path.join(dir, "card.html");
  fs.writeFileSync(file, page);
  const p = cp.spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--window-size=1200,2400", "--dump-dom", "file://" + file], { stdio: ["ignore", "pipe", "ignore"] });
  let dom = "", ended = false; p.stdout.on("data", d => dom += d);
  const finish = why => { if (ended) return; ended = true; clearTimeout(t); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = /MEASURE(.*?)ERUSAEM/.exec(dom);
    if (!m) { console.log("  SKIPPED (" + why + " — Chrome gave no measurement)"); return done(); }
    const M = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
    cols.forEach(w => { ["Mom's Day", "Dad's Day"].forEach(lab => {
      const r = M.find(x => x.w === w && x.lab === lab), b = M.find(x => x.w === w && x.lab === "before");
      ok(lab + " in a " + w + "px column: nothing sticks out past the card (worst " + r.over + "px, before " + b.over + "px)", r.over <= Math.max(0.5, b.over) && r.scroll <= Math.max(0, b.scroll), r);
      ok("…the 🐷 number is whole, on one line, inside the card (" + r.pig.l + "px from the left, " + r.pig.r + "px from the right)", !!r.pig && r.pig.oneLine && r.pig.l >= 0 && r.pig.r >= 0, r.pig);
      console.log("       (card height " + b.h + "px before → " + r.h + "px; 🐷 on the same line as 🏦: " + r.pig.sameLineAsBank + ")");
    }); });
    done(); };
  const t = setTimeout(() => { try { p.kill("SIGKILL"); } catch (e) {} finish("timed out after 60 s"); }, 60000);
  p.on("exit", () => finish("Chrome exited")); p.on("error", () => finish("Chrome would not start"));
}
measure(() => { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); });
