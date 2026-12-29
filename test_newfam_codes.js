/*
 * NFCODE — a new family picks its own Mom PIN and Dad code (her answer 2026-11-30: "A, built-in until set"; slice 5 of
 * DESIGN_new_family_walkthrough_2026-11-24.md). The whole app runs in the demo-week sandbox (a pretend database in memory,
 * nothing leaves the computer); the made-up families are Ridge (not Howe) and the code's own Howe.
 *
 * The built-in codes are read from the app and NEVER printed — every check names them "the built-in Mom PIN" / "Dad code".
 *
 *   A. the block and its hooks; the built-in values are the app before's
 *   B. what the database said: never set · a code of its own · Dad's turned off on purpose ("" = saved)
 *   C. a new family, the built-in Mom PIN: each door works as today; the card shows only after the built-in itself turned
 *      Mom mode on (Schedule Mom box, Admin, the Mom switch, Mastery, blockouts) — never the kitchen door, never a check-only
 *      door (and leaves no trace for a later haMomOn), never for the admin code, never before the database answered
 *   D. the card: 4 digits, typed twice, never the built-in; Save = ONE write to settings/pin; then the built-in opens none of
 *      the 17 doors (by list), on this device and on a second one; the new PIN opens them; Not now writes nothing and the
 *      card comes back; ?dryrun=1 saves nothing; no code value in any toast or log line
 *   E. the Dad code the same way, on Dad's link only, after 🔒 Star controls opened with the built-in
 *   F. the middle family (own Mom PIN, Dad code never set): never asked for the Mom PIN; asked only for the Dad code, only on
 *      Dad's link; every door it opens today still opens
 *   G. a family with its own codes, and one with Dad's turned off: never asked; screens = the app before's
 *   H. no built-in digits on Settings ▸ PIN Settings, the Dad box, Mom HQ; PIN Settings refuses the built-in as "her own"
 *   I. Howe: every door, every screen and every write = the app before's
 *   P. with the home step (NFHOME): the built-in at Household's Mom switch puts the code card ON TOP of "🏡 Set up your home"
 *      (or of the open home step); Not now / Save leave the home card where it was
 *
 *   run:  node test_newfam_codes.js
 *         NFCODE_BEFORE_SRC=<a clean index.html>  node test_newfam_codes.js   (take "the app before" from that file)
 *         NFCODE_INDEX=<a changed copy of index.html>  node test_newfam_codes.js   (a fault run)
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const S = require("./test_fixtures/demo_week_sandbox.js");

const INDEX = process.env.NFCODE_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + String(extra).slice(0, 300) + ")" : "")); }
}

// STARTERDB (2026-12-01): the starter Mom PIN is no longer in the code — each family's database holds it (settings/starterPin,
// saved from the dashboard, the same to every family). This test makes one up at run time (never printed), saves it in every
// pretend family's database (family() below), and "the app before" carries it as its literal — so before and after start alike.
// DSTARTDB (2026-12-02): the starter Dad code went the same way (settings/dadStarterPin). Made up here too, saved to every pretend
// family beside the Mom one, and written into "the app before" as its Dad literal.
// DSTARTDB: before — const no = ["4826", "3157", "5193", "6274", "9051", "1111", (src.match(/const DAD_PIN_BUILTIN="(\d{4})"/) || [])[1]];
const _madeUp = no => { for (;;) { const d = String(3000 + Math.floor(Math.random() * 7000)); if (new Set(d).size === 4 && no.indexOf(d) < 0) return d; } };   // 4 different digits, 3xxx–9xxx: never a year or a round number on a screen
const STARTER = _madeUp(["4826", "3157", "5193", "6274", "9051", "1111"]);
const DSTARTER = _madeUp(["4826", "3157", "5193", "6274", "9051", "1111", STARTER]);
// ── the app before: this tree with NFCODE (and STARTERDB) taken out (or a clean file) ─────────────────────────────────────────
function revert(t) {
  const da = t.indexOf("// DSTARTDB_START"), db_ = t.indexOf("// DSTARTDB_END\n");
  if (da >= 0 && db_ > da) t = t.slice(0, da) + 'let DAD_PIN=HA_LS.getItem("ha_dad_pin")||"' + DSTARTER + '";   // the app before: the Dad starter written in the code\n' + t.slice(db_ + "// DSTARTDB_END\n".length);
  const sa = t.indexOf("// STARTERDB_START"), sb = t.indexOf("// STARTERDB_END\n");
  if (sa >= 0 && sb > sa) t = t.slice(0, sa) + 'let APP_PIN=HA_LS.getItem("ha_app_pin")||"' + STARTER + '";   // the app before: the starter written in the code\n' + t.slice(sb + "// STARTERDB_END\n".length);
  const a = t.indexOf("// NFCODE_START"), b = t.indexOf("// NFCODE_END\n");
  if (a >= 0 && b > a) t = t.slice(0, a) + t.slice(b + "// NFCODE_END\n".length);
  const R = [
    [/const APP_PIN_BUILTIN="(\d{4})"; let APP_PIN=HA_LS\.getItem\("ha_app_pin"\)\|\|APP_PIN_BUILTIN;[^\n]*/, 'let APP_PIN=HA_LS.getItem("ha_app_pin")||"$1";'],
    [/const DAD_PIN_BUILTIN="(\d{4})"; let DAD_PIN=HA_LS\.getItem\("ha_dad_pin"\)\|\|DAD_PIN_BUILTIN;[^\n]*/, 'let DAD_PIN=HA_LS.getItem("ha_dad_pin")||"$1";'],
    [/function pinOk\(v\)\{ v=_pinStr\(v\); const r=[^\n]*/, "function pinOk(v){ v=_pinStr(v); return !!v&&(v===_pinStr(APP_PIN)||_adminPinOk(v)); }"],
    [/function dadPinOk\(v\)\{ v=_pinStr\(v\); const r=[^\n]*/, "function dadPinOk(v){ v=_pinStr(v); return !!v&&((!!DAD_PIN&&v===_pinStr(DAD_PIN))||_adminPinOk(v)); }"],
    [/ if\(typeof nfAfterOpen==="function"\) nfAfterOpen\("mom"\); \}   \/\/ NFCODE[^\n]*/, " }"],
    [/\n[^\n]*nfAfterOpen\("dad"\);   \/\/ NFCODE[^\n]*/, ""],
    [/\n[^\n]*try\{ (?:_stpPinRaw=s\.val\(\); )?_nfPinDb=[^\n]*\}catch\(e\)\{\}   \/\/ NFCODE[^\n]*/, ""],
    [/\n[^\n]*db\.ref\("settings\/starterPin"\)[^\n]*/, ""],
    [/\n[^\n]*db\.ref\("settings\/dadStarterPin"\)[^\n]*/, ""],   // DSTARTDB
    [/\n[^\n]*try\{ (?:_dspDadRaw=v; )?_nfDadDb=[^\n]*\}catch\(e\)\{\}   \/\/ NFCODE[^\n]*/, ""],   // DSTARTDB: before — try\{ _nfDadDb=
    [/\n  if\(typeof _nfOn==="function"&&_nfOn\(\)&&val===_pinStr\(APP_PIN_BUILTIN\)\)[^\n]*/, ""],
    [/\n  if\(typeof _nfOn==="function"&&_nfOn\(\)&&(?:!!val&&)?val===_pinStr\(DAD_PIN_BUILTIN\)\)[^\n]*/, ""],   // DSTARTDB: before — &&val===
    [/'\+\(\(typeof nfStarter==="function"&&nfStarter\("mom"\)\)\?'<span[^']*'\:(?:!APP_PIN\?'<span[^']*'\:)?PIN_SET_HTML\)\+'<\/div><\/div>';   \/\/ NFCODE[^\n]*/, "'+(!HA_IS_HOWE&&String(APP_PIN)===\"" + STARTER + "\"?APP_PIN:PIN_SET_HTML)+'</div></div>';"],   // PINHIDE 2026-12-26: her own PIN isn't printed either, so "the app before" prints only the starter
    [/\(\(typeof nfStarter==="function"&&nfStarter\("dad"\)\)\?"none":\(DAD_PIN\?"set":"off"\)\)([^\n]*?)   \/\/ NFCODE[^\n]*/, '(!HA_IS_HOWE&&String(DAD_PIN)==="' + DSTARTER + '"?DAD_PIN:DAD_PIN?"set":"off")$1'],   // DADHIDE 2026-12-26: Dad's own code isn't printed either, so "the app before" prints only the starter
    [/\(\(typeof nfStarter==="function"&&nfStarter\("dad"\)\)\?"not chosen yet — set it in PIN Settings":\(DAD_PIN\?"set, change it in PIN Settings":"off — set it in PIN Settings"\)\):s\[3\];   \/\/ NFCODE[^\n]*/, '(!HA_IS_HOWE&&String(DAD_PIN)==="' + DSTARTER + '"?esc(DAD_PIN):DAD_PIN?"set, change it in PIN Settings":"off — set it in PIN Settings"):s[3];'],   // DADHIDE
  ];
  R.forEach(([re, to]) => { t = t.replace(re, to); });
  return t;
}
let beforePath = process.env.NFCODE_BEFORE_SRC;
if (!beforePath) { beforePath = path.join(os.tmpdir(), "nfcode_before_" + process.pid + ".html"); fs.writeFileSync(beforePath, revert(require("./test_fixtures/home_first_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))); }   // HOMEFIRST is newer and reads settings/starterPin
// NFPIN1 (2026-11-30): the starter Mom PIN's digits changed in its own commit, apart from NFCODE. A clean copy of main from
// before that holds the old digits, so "the app before" takes the starter digits of the source under test (read, never
// printed). Only the digits are aligned. Every NFCODE line is still compared as it is.
let beforeTmp = !process.env.NFCODE_BEFORE_SRC;
{
  const cur = STARTER, b0 = fs.readFileSync(beforePath, "utf8");   // STARTERDB: the run-time starter (no digits in the code to read)
  // DSTARTDB: before — const b1 = cur ? b0.replace(/(let APP_PIN=…)\d{4}(")/, "$1" + cur + "$2") : b0;   (the Dad digits were left as the clean file's)
  const b1 = (cur ? b0.replace(/(let APP_PIN=HA_LS\.getItem\("ha_app_pin"\)\|\|")\d{4}(")/, "$1" + cur + "$2") : b0)
    .replace(/(let DAD_PIN=HA_LS\.getItem\("ha_dad_pin"\)\|\|")\d{4}(")/, "$1" + DSTARTER + "$2");
  if (b1 !== b0) { beforePath = path.join(os.tmpdir(), "nfcode_before_al_" + process.pid + ".html"); fs.writeFileSync(beforePath, b1); beforeTmp = true; }
}
const beforeSrc = fs.readFileSync(beforePath, "utf8");

// A. the block and its hooks
ok("A1 the NFCODE block is marked start and end", src.indexOf("// NFCODE_START") > 0 && src.indexOf("// NFCODE_END") > src.indexOf("// NFCODE_START"));
ok("A2 the app before has no NFCODE and no nf* helper", !/NFCODE|nfStarter|nfAfterOpen|_nfMark|APP_PIN_BUILTIN|DAD_PIN_BUILTIN|STARTERDB|starterPin|_stpPinRaw|DSTARTDB|dadStarterPin|_dspDadRaw|_dspOwn|dspApply/.test(beforeSrc));
const lit = (t, k) => { const m = t.match(new RegExp('(?:let ' + k + '=HA_LS\\.getItem\\("ha_' + (k === "APP_PIN" ? "app" : "dad") + '_pin"\\)\\|\\|"|const ' + k + '_BUILTIN=")(\\d{4})"')); return m ? m[1] : null; };
// A3 before STARTERDB: lit(src,"APP_PIN") === lit(beforeSrc,"APP_PIN") (the same digits written in both). Now the app has none:
// A3 before DSTARTDB (2026-12-02): … && !!lit(src, "DAD_PIN") && lit(src, "DAD_PIN") === lit(beforeSrc, "DAD_PIN") (the Dad digits written in both)
ok("A3 neither starter has digits in the app (STARTERDB / DSTARTDB: loaded from the database); the app before carries the run-time starters (compared, not printed)",
  lit(src, "APP_PIN") === null && /let APP_PIN_BUILTIN=\(function\(\)\{ try\{ return String\(HA_LS\.getItem\("ha_starter_pin"\)/.test(src) && lit(beforeSrc, "APP_PIN") === STARTER
  && lit(src, "DAD_PIN") === null && /let DAD_PIN_BUILTIN=\(function\(\)\{ try\{ return String\(HA_LS\.getItem\("ha_dad_starter"\)/.test(src) && lit(beforeSrc, "DAD_PIN") === DSTARTER);
const nfBlock = src.slice(src.indexOf("// NFCODE_START"), src.indexOf("// NFCODE_END"));
ok("A4 the block logs nothing (no console, no _debug write)", !/console\.|_debug|rlog|\.push\(/.test(nfBlock.replace(/\/\/[^\n]*/g, "")));
ok("A5 the block's only database writes are settings/pin and settings/dadPin, each a set()", (nfBlock.match(/db\.ref\(/g) || []).length === 2 && /db\.ref\("settings\/dadPin"\)\.set\(a\)/.test(nfBlock) && /db\.ref\("settings\/pin"\)\.set\(a\)/.test(nfBlock));

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }, { id: "teo", name: "Teo", color: "#c45e1a", badge: "#ffedd5", schoolAge: false }] };
const START = new Date(2026, 10, 24, 10, 0, 0).getTime();
const OWN_MOM = "4826", OWN_DAD = "3157", NEW_MOM = "5193", NEW_DAD = "6274", ADMIN = "9051", WRONG = "1111";   // made-up codes
const SIDE = { "play.js": ["plMomPinTry"], "library.js": ["lbPinTry"], "classes.js": ["cpdrPinOk"] };
function fnIn(t, name) { const a = t.indexOf("function " + name + "("); if (a < 0) throw new Error("missing " + name); let i = t.indexOf("{", a), d = 0, j = i; for (; j < t.length; j++) { if (t[j] === "{") d++; else if (t[j] === "}") { d--; if (!d) break; } } return t.slice(a, j + 1); }
async function family(indexPath, fam, tree) {
  tree = JSON.parse(JSON.stringify(tree || {})); tree.settings = tree.settings || {};   // STARTERDB: the dashboard saved the starter to this family
  if (!("starterPin" in tree.settings)) tree.settings.starterPin = STARTER;
  if (!("dadStarterPin" in tree.settings)) tree.settings.dadStarterPin = DSTARTER;   // DSTARTDB: …and the starter Dad code
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(tree || {}, clock, sched);
  const mk = async (dev) => {
    const A = S.bootDevice({ name: dev, dev, db, clock, sched, family: fam, indexPath });
    await sched.run(clock.now + 3000);
    // the three side files' doors, as they are (each asks the app's pinOk)
    Object.keys(SIDE).forEach(f => SIDE[f].forEach(n => vm.runInContext(fnIn(fs.readFileSync(path.join(__dirname, f), "utf8"), n), A.ctx, { filename: f })));
    A.run('if(typeof plCloseSheet!=="function") plCloseSheet=function(){}; if(typeof plSetMode!=="function") plSetMode=function(){}; var __toasts=[]; gwShowToast=function(m){ __toasts.push(String(m)); };');
    return A;
  };
  const A = await mk("dev_a");
  return { A, db, sched, clock, mk, flush: () => sched.run(clock.now + 500) };
}
const settle = () => new Promise(r => setImmediate(r));   // the microtask that ends "this tap"

// ── the doors, by list ───────────────────────────────────────────────────────────────────────────────────────────────────
// mode: "mom" = it turns Mom mode on (haMomOn) · "kitchen" = turns it on, but is not where she is asked · "check" = it opens
// one thing only. dad: it takes Dad's code (as well).
const DOORS = [
  { n: "Schedule ▸ Mom box (checkMomPin)", mode: "mom", run: 'checkMomPin(V)', open: 'momHere()' },
  { n: "Admin code box (checkAdminPin)", mode: "mom", run: 'checkAdminPin(V,"x-err")', open: 'momHere()' },
  { n: "the Mom switch (momGateTry)", mode: "mom", run: 'momGateTry({value:V,focus:function(){}},true)', open: 'momHere()' },
  { n: "Mastery ▸ Mom (mastAdminCheckPin)", mode: "mom", run: 'mastAdminCheckPin(V)', open: 'momHere()' },
  { n: "Blockouts' code box (openBoDialog)", mode: "mom", run: '(function(){ var t={value:V,style:{}}; if(t.value.length>=4){ if(pinOk(t.value)){ haMomOn(); } } })()', open: 'momHere()' },
  { n: "Kitchen door (kitPinGate → kitPinCheck)", mode: "kitchen", run: '__k=0; kitPinGate(function(){ __k=1; },"x"); kitPinCheck(V)', open: '__k===1' },
  { n: "Kitchen door with Dad's code (the check-up)", mode: "kitchen", dad: true, run: '__k=0; kitPinGate(function(){ __k=1; },"x",{dad:true}); kitPinCheck(V)', open: '__k===1' },
  { n: "Points (checkPtsPin)", mode: "check", run: 'ptsEditUnlocked=false; checkPtsPin(V)', open: 'ptsEditUnlocked===true' },
  { n: "Attendance (checkAttPin)", mode: "check", run: 'attEditUnlocked=false; document.getElementById("att-pin-input").value=V; checkAttPin()', open: 'attEditUnlocked===true' },
  { n: "Store (storePinCheck)", mode: "check", run: 'storeEditPinOk=false; storePinCheck(V)', open: 'storeEditPinOk===true' },
  { n: "Mastery list edit (mastListEditCheck)", mode: "check", run: 'mastListEditMode=false; mastListEditCheck(V)', open: 'mastListEditMode===true' },
  { n: "Kids' Corner drill log (kcLogCode)", mode: "check", dad: true, run: '__k=0; kcPlay={askLog:true,askAfter:function(){ __k=1; }}; kcLogCode(V)', open: '__k===1' },
  { n: "Game judge (gameJudgeCode)", mode: "check", dad: true, run: '__st={}; var __t={gj:{momAsk:true,mode:"mom"}}; _gjTurn=function(){ return __t; }; _gjCtx=function(){ return {st:__st}; }; _gjRe=function(){}; gameJudgeCode(V)', open: '__st.gjMomOk===true' },
  { n: "School Room (play.js plMomPinTry)", mode: "check", run: 'window._plMomOk=false; plMomPinTry(V)', open: 'window._plMomOk===true' },
  { n: "Library (library.js lbPinTry)", mode: "check", run: 'window._plMomOk=false; window._lbPinThen=null; lbPinTry(V)', open: 'window._plMomOk===true' },
  { n: "Envirothon class (classes.js cpdrPinOk)", mode: "check", run: '__k=cpdrPinOk(V)?1:0', open: '__k===1' },
  { n: "Her Weigh-In on Dad's link (wpLockTry)", mode: "check", run: '_wpOpen=false; wpLockTry({value:V,focus:function(){}},true)', open: '_wpOpen===true' },   // WELLPRIV (Health slice 9, 2026-12-05): her code only, this page load
  { n: "Kids use this device ▸ off (kidsDevCheck)", mode: "check", run: 'HA_LS.setItem("ha_kids_device","1"); kidsDevCheck(V)', open: '!kidsDevice()' },   // KIDSDEV 2026-12-26: Mom's code only, never Dad's
  { n: "Dad's 🔒 Star controls (dadPinTry)", mode: "dad", dad: true, dadOnly: true, run: 'dadUnlocked=false; document.getElementById("dad-pin-input").value=V; dadPinTry()', open: 'dadUnlocked===true' },
  { n: "Dad's gifts (giftDadTry)", mode: "check", dad: true, dadOnly: true, run: 'giftDadIn=false; HA_LS.removeItem("ha_gd_try"); document.getElementById("gd-pin").value=V; giftDadTry()', open: 'giftDadIn===true' },
];
ok("A6 the door list is every door in the app: each pinOk / dadPinOk caller in index.html, play.js, library.js and classes.js is on it",
  (() => {
    const callers = new Set();
    const scan = (t, file) => t.split("\n").forEach((l, i) => { if (/[^A-Za-z_]pinOk\(|dadPinOk\(/.test(l) && !/^function (pinOk|dadPinOk)\(/.test(l)) {
      let k = i; while (k >= 0 && !/^\s*function [A-Za-z_$0-9]+\(/.test(t.split("\n")[k])) k--;
      const m = k >= 0 ? t.split("\n")[k].match(/function ([A-Za-z_$0-9]+)\(/) : null; callers.add(m ? m[1] : file + ":" + i); } });
    scan(src, "index.html"); ["play.js", "library.js", "classes.js"].forEach(f => scan(fs.readFileSync(path.join(__dirname, f), "utf8"), f));
    ["_nfMark", "nfAfterOpen", "nfAskSave"].forEach(x => callers.delete(x));
    const listed = ["checkMomPin", "checkAdminPin", "momGateTry", "mastAdminCheckPin", "openBoDialog", "kitPinCheck", "checkPtsPin", "checkAttPin", "storePinCheck", "mastListEditCheck", "kcLogCode", "gameJudgeCode", "plMomPinTry", "lbPinTry", "cpdrPinOk", "dadPinTry", "giftDadTry", "wpLockTry", "kidsDevCheck"];   // WELLPRIV: wpLockTry
    const miss = [...callers].filter(c => listed.indexOf(c) < 0);
    if (miss.length) console.log("    (not on the list: " + miss.join(", ") + ")");
    return miss.length === 0 && listed.every(c => callers.has(c));
  })());
ok("A7 the blockout box still reads pinOk → haMomOn (the door replayed above)", /'oninput="if\(this\.value\.length>=4\)\{if\(pinOk\(this\.value\)\)\{haMomOn\(\);closeBoDialog\(\);/.test(src));

function tryDoor(A, d, v, o) {
  o = o || {};
  A.run('haMomOff(); dadUnlocked=false; window._kitPinThen=null; ' + (o.dadLink ? 'HA_LS.setItem("ha_kiosk","dad");' : 'HA_LS.removeItem("ha_kiosk");') + ' document.getElementById("nf-ask-wrap").innerHTML="";');
  A.ctx.__V = v; A.run('var V=__V;');
  const before = A.db ? 0 : 0;
  A.run(d.run);
  const opened = !!A.run(d.open);
  const card = String(A.run('document.getElementById("nf-ask-wrap").innerHTML'));
  return { opened, mom: /Choose your own Mom PIN/.test(card), dad: /Choose your own Dad code/.test(card), card };
}
const writesOf = (F, mark) => F.db.log.slice(mark).filter(w => w.op !== "tx" || w.committed).map(w => w.op + " " + w.path);

(async () => {
  const BUILT = (() => { const t = src; return { mom: STARTER, dad: DSTARTER }; })();   // STARTERDB: before — mom: lit(t, "APP_PIN") · DSTARTDB: before — dad: lit(t, "DAD_PIN")

  // B. what the database said
  {
    const N = await family(INDEX, RIDGE), O = await family(INDEX, RIDGE, { settings: { pin: OWN_MOM, dadPin: OWN_DAD } });
    const M = await family(INDEX, RIDGE, { settings: { pin: OWN_MOM } }), F = await family(INDEX, RIDGE, { settings: { pin: OWN_MOM, dadPin: "" } });
    ok("B1 a new family: the database answered \"never set\" for both", N.A.run("_nfPinDb===false&&_nfDadDb===false"));
    ok("B2 own Mom PIN and Dad code saved: \"its own\" for both", O.A.run("_nfPinDb===true&&_nfDadDb===true"));
    ok("B3 the middle family: Mom PIN its own, Dad code never set", M.A.run("_nfPinDb===true&&_nfDadDb===false"));
    ok("B4 a Dad code turned off on purpose (\"\") counts as saved, never as never set", F.A.run('_nfDadDb===true&&DAD_PIN===""'));
    ok("B5 the new family is still on both built-ins", N.A.run('nfStarter("mom")&&nfStarter("dad")') === true);
  }

  // C. a new family, the built-in Mom PIN at every door
  const N = await family(INDEX, RIDGE);
  {
    DOORS.filter(d => !d.dadOnly).forEach(d => {
      const r = tryDoor(N.A, d, BUILT.mom);
      ok("C " + d.n + ": the built-in Mom PIN opens it, as today", r.opened);
      if (d.mode === "mom") ok("C " + d.n + ": … and the card asks for her own Mom PIN", r.mom && !r.dad);
      else ok("C " + d.n + ": … and asks nothing (" + (d.mode === "kitchen" ? "the kitchen door" : "a check-only door") + ")", !r.mom && !r.dad, r.card.slice(0, 80));
    });
    // a check-only door leaves no trace: Mom mode turned on later by any other way asks nothing
    tryDoor(N.A, DOORS.find(d => d.n.indexOf("Store") === 0), BUILT.mom); await settle();
    N.A.run('document.getElementById("nf-ask-wrap").innerHTML=""; haMomOn();');
    ok("C-trace a check-only door's built-in entry, then Mom mode turned on another way (a tap later): no card", !/Choose your own/.test(N.A.run('document.getElementById("nf-ask-wrap").innerHTML')));
    // the admin code is not the built-in
    N.A.run('ADMIN_PIN="' + ADMIN + '"');
    let r = tryDoor(N.A, DOORS[0], ADMIN);
    ok("C-admin Adrienne's admin code opens Mom mode and asks nothing", r.opened && !r.mom);
    N.A.run('ADMIN_PIN=""');
    // before the database answered (a brand-new device)
    N.A.run("_nfPinDb=null");
    r = tryDoor(N.A, DOORS[0], BUILT.mom);
    ok("C-early before the database answered: the built-in opens Mom mode as today, and nothing is asked", r.opened && !r.mom);
    N.A.run("_nfPinDb=false");
    r = tryDoor(N.A, DOORS[0], WRONG);
    ok("C-wrong a wrong code opens nothing and asks nothing", !r.opened && !r.mom);
  }

  // D. the card
  {
    const D0 = DOORS[0];
    const card = () => String(N.A.run('document.getElementById("nf-ask-wrap").innerHTML'));
    const type = (a, b) => { N.A.ctx.document.getElementById("nf-ask-a").value = a; N.A.ctx.document.getElementById("nf-ask-b").value = b; N.A.run('nfAskSave("mom")'); return String(N.A.ctx.document.getElementById("nf-ask-err").textContent || ""); };
    let r = tryDoor(N.A, D0, BUILT.mom);
    ok("D1 the card says what it is and that the starter code keeps working until she picks", /Choose your own Mom PIN/.test(r.card) && /starter code keeps working/.test(r.card) && /Not now/.test(r.card));
    ok("D2 the card shows no digits of any code", BUILT.mom && r.card.indexOf(BUILT.mom) < 0 && r.card.indexOf(BUILT.dad) < 0);
    let m = N.db.log.length;
    ok("D3 three digits → \"exactly 4 digits\", nothing written", /exactly 4 digits/.test(type("519", "519")) && writesOf(N, m).length === 0);
    ok("D4 letters → refused, nothing written", /exactly 4 digits/.test(type("51a3", "51a3")) && writesOf(N, m).length === 0);
    ok("D5 the two don't match → \"don't match\", nothing written", /don't match/.test(type(NEW_MOM, "5194")) && writesOf(N, m).length === 0);
    ok("D6 the built-in itself → \"That's the starter code …\", nothing written", /starter code every family has/.test(type(BUILT.mom, BUILT.mom)) && writesOf(N, m).length === 0);
    ok("D7 … and the built-in still opens Mom mode after those refusals", tryDoor(N.A, D0, BUILT.mom).opened);
    // Not now
    m = N.db.log.length; N.A.run("nfAskClose()");
    ok("D8 Not now: the card closes and nothing is written", card() === "" && writesOf(N, m).length === 0);
    r = tryDoor(N.A, D0, BUILT.mom);
    ok("D9 … and the card comes back the next time the built-in opens Mom mode", r.mom);
    // dry run
    N.A.run("var __dr=_dryRun; _dryRun=function(){ return true; }");
    m = N.db.log.length; type(NEW_MOM, NEW_MOM);
    ok("D10 ?dryrun=1: Save writes nothing, keeps nothing on the device, and says so", writesOf(N, m).length === 0 && N.A.run('HA_LS.getItem("ha_app_pin")') === null && N.A.run('nfStarter("mom")') && /nothing was saved/.test(N.A.run("__toasts.join('|')")));
    N.A.run("_dryRun=__dr");
    // the real Save
    r = tryDoor(N.A, D0, BUILT.mom);
    m = N.db.log.length; type(NEW_MOM, NEW_MOM);
    const w = writesOf(N, m);
    ok("D11 Save: exactly one write, set settings/pin", w.length === 1 && w[0] === "set settings/pin", w.join(" | "));
    ok("D12 … holding the new PIN (the database and this device)", N.db.get("settings/pin") === NEW_MOM && N.A.run('HA_LS.getItem("ha_app_pin")') === NEW_MOM && card() === "");
    ok("D13 … no code value in any toast or log line", !N.A.run("__toasts.join('|')").includes(NEW_MOM) && !N.A.logs.some(l => l.includes(NEW_MOM) || l.includes(BUILT.mom)) && /Mom PIN is saved/.test(N.A.run("__toasts.join('|')")));
    await N.flush();
    DOORS.filter(d => !d.dadOnly).forEach(d => ok("D14 after Save the built-in Mom PIN no longer opens: " + d.n, !tryDoor(N.A, d, BUILT.mom).opened));
    DOORS.filter(d => !d.dadOnly).forEach(d => { const x = tryDoor(N.A, d, NEW_MOM); ok("D15 her new PIN opens: " + d.n + " — and asks nothing", x.opened && !x.mom); });
    // a second device of the same family
    const B = await N.mk("dev_b"); await N.flush();
    ok("D16 her other device heard it: the built-in opens nothing there, her PIN opens Mom mode, no card", !tryDoor(B, DOORS[0], BUILT.mom).opened && (() => { const x = tryDoor(B, DOORS[0], NEW_MOM); return x.opened && !x.mom; })());
    ok("D17 PIN Settings now says a PIN is set (never its digits), not \"starter code\"", (() => { N.A.run('haMomOn(); tab="schedule"; schedShowAdmin=true; adminSubTab="settings"; renderSchedule(document.getElementById("content"))'); const h = String(N.A.ctx.document.getElementById("content").innerHTML); return h.indexOf(NEW_MOM) < 0 && /set, and not shown here/.test(h) && !/starter code/.test(h); })());   // PINHIDE: before — h.indexOf(NEW_MOM) >= 0
  }

  // E. the Dad code, a new family
  {
    const E = await family(INDEX, RIDGE);
    const star = DOORS.find(d => d.mode === "dad"), gifts = DOORS.find(d => d.n.indexOf("Dad's gifts") === 0);
    let r = tryDoor(E.A, star, BUILT.dad, { dadLink: true });
    ok("E1 Dad's link: the built-in Dad code opens 🔒 Star controls, as today, and the card asks for his own", r.opened && r.dad && !r.mom);
    ok("E2 the card shows no digits", r.card.indexOf(BUILT.dad) < 0 && r.card.indexOf(BUILT.mom) < 0);
    r = tryDoor(E.A, star, BUILT.dad, { dadLink: false });
    ok("E3 the same unlock away from Dad's link: opens, asks nothing", r.opened && !r.dad);
    r = tryDoor(E.A, gifts, BUILT.dad, { dadLink: true });
    ok("E4 Dad's gifts lock on his link: opens, asks nothing (Star controls only)", r.opened && !r.dad);
    DOORS.filter(d => d.dad && !d.dadOnly).forEach(d => { const x = tryDoor(E.A, d, BUILT.dad, { dadLink: true }); ok("E5 " + d.n + " with the built-in Dad code: opens as today, asks nothing", x.opened && !x.dad && !x.mom); });
    r = tryDoor(E.A, star, BUILT.dad, { dadLink: true });
    const type = (a, b) => { E.A.ctx.document.getElementById("nf-ask-a").value = a; E.A.ctx.document.getElementById("nf-ask-b").value = b; E.A.run('nfAskSave("dad")'); return String(E.A.ctx.document.getElementById("nf-ask-err").textContent || ""); };
    let m = E.db.log.length;
    ok("E6 the built-in Dad code is refused as his own; empty is refused (turning it off stays in PIN Settings); nothing written",
      /starter code every family has/.test(type(BUILT.dad, BUILT.dad)) && /exactly 4 digits/.test(type("", "")) && writesOf(E, m).length === 0);
    m = E.db.log.length; type(NEW_DAD, NEW_DAD);
    const w = writesOf(E, m);
    ok("E7 Save: exactly one write, set settings/dadPin, holding his code", w.length === 1 && w[0] === "set settings/dadPin" && E.db.get("settings/dadPin") === NEW_DAD, w.join(" | "));
    ok("E8 the Mom PIN is untouched (still the built-in, still asked for by Mom mode)", E.db.get("settings/pin") === null && E.A.run('nfStarter("mom")') && tryDoor(E.A, DOORS[0], BUILT.mom).mom);
    await E.flush();
    DOORS.filter(d => d.dad).forEach(d => ok("E9 after Save the built-in Dad code no longer opens: " + d.n, !tryDoor(E.A, d, BUILT.dad, { dadLink: true }).opened));
    DOORS.filter(d => d.dad).forEach(d => { const x = tryDoor(E.A, d, NEW_DAD, { dadLink: true }); ok("E10 his new code opens: " + d.n + " — and asks nothing", x.opened && !x.dad); });
    ok("E11 no code value in a toast or log line", !E.A.run("__toasts.join('|')").includes(NEW_DAD) && !E.A.logs.some(l => l.includes(NEW_DAD) || l.includes(BUILT.dad)));
  }

  // F. the middle family: own Mom PIN, Dad code never set
  {
    const M = await family(INDEX, RIDGE, { settings: { pin: OWN_MOM } }), MO = await family(beforePath, RIDGE, { settings: { pin: OWN_MOM } });
    const star = DOORS.find(d => d.mode === "dad");
    DOORS.forEach(d => {
      [[OWN_MOM, false], [BUILT.mom, false], [BUILT.dad, true], [WRONG, true]].forEach(([v, link]) => {
        const a = tryDoor(M.A, d, v, { dadLink: link }), b = tryDoor(MO.A, d, v, { dadLink: link });
        const askOk = (d === star && v === BUILT.dad && link) ? (a.dad && !a.mom) : (!a.dad && !a.mom);
        ok("F " + d.n + " · " + (v === OWN_MOM ? "her own Mom PIN" : v === BUILT.mom ? "the built-in Mom PIN" : v === BUILT.dad ? "the built-in Dad code (Dad's link)" : "a wrong code") + ": opens exactly what the app before opens" + (d === star && v === BUILT.dad ? ", and asks for his own Dad code" : ", asks nothing"), a.opened === b.opened && askOk);
      });
    });
  }

  // G. a family with its own codes · Dad's turned off on purpose: nothing new
  const pages = (A) => {
    const c = A.ctx.document.getElementById("content"), out = {};
    const draw = (k, setup, expr) => { c.innerHTML = ""; A.run(setup); const r = A.run(expr); out[k] = (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); };
    A.run("haMomOn()");
    draw("Admin ▸ settings", 'tab="schedule"; schedShowAdmin=true; adminSubTab="settings";', 'renderSchedule(document.getElementById("content"))');
    draw("Mom's Day ▸ sset", 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="sset";', 'renderMomsPlan(document.getElementById("content"))');
    draw("Mom's Day ▸ hq", 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="hq";', 'renderMomsPlan(document.getElementById("content"))');
    draw("Admin ▸ hq", 'tab="schedule"; schedShowAdmin=true; adminSubTab="hq";', 'renderSchedule(document.getElementById("content"))');
    A.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad"); dadUnlocked=false;');
    draw("Dad's Day, locked (Dad's link)", 'tab="moms-plan"; momDayIn=true; mpSubView="dad";', 'renderMomsPlan(document.getElementById("content"))');
    A.run('HA_LS.removeItem("ha_kiosk")');
    return out;
  };
  for (const [label, tree] of [["own Mom PIN and Dad code", { settings: { pin: OWN_MOM, dadPin: OWN_DAD } }], ["Dad's code turned off", { settings: { pin: OWN_MOM, dadPin: "" } }]]) {
    const G = await family(INDEX, RIDGE, tree), GO = await family(beforePath, RIDGE, tree);
    const asks = [];
    DOORS.forEach(d => [OWN_MOM, OWN_DAD, BUILT.mom, BUILT.dad].forEach(v => [false, true].forEach(link => { const x = tryDoor(G.A, d, v, { dadLink: link }), y = tryDoor(GO.A, d, v, { dadLink: link }); if (x.mom || x.dad || x.opened !== y.opened) asks.push(d.n); })));
    ok("G " + label + ": every door × every code × on / off Dad's link opens what the app before opens, and nothing is ever asked", asks.length === 0, asks.slice(0, 3).join(" | "));
    const p = pages(G.A), q = pages(GO.A);
    Object.keys(p).forEach(k => ok("G " + label + ": " + k + " is byte for byte the app before's", p[k] === q[k] && p[k].length > 0, p[k].length + " vs " + q[k].length));
  }

  // H. no built-in digits on screen; PIN Settings refuses the built-in
  {
    const H = await family(INDEX, RIDGE), HO = await family(beforePath, RIDGE);
    const p = pages(H.A), q = pages(HO.A);
    const digits = (h) => [BUILT.mom, BUILT.dad].filter(x => new RegExp("(?<!\\d)" + x + "(?!\\d)").test(h)).length;
    ok("H0 the app before did show them (the bug)", digits(q["Admin ▸ settings"]) === 2 && digits(q["Mom's Day ▸ hq"]) === 1);
    Object.keys(p).forEach(k => ok("H1 a new family: no built-in digits on " + k, digits(p[k]) === 0));
    ok("H2 PIN Settings says \"the starter code — choose your own below\"; the Dad box hint says \"none\"", /the starter code — choose your own below/.test(p["Admin ▸ settings"]) && /id="dad-pin-set"[^>]*placeholder="none"/.test(p["Admin ▸ settings"]));
    ok("H3 Mom HQ's Dad row: \"Star code: not chosen yet — set it in PIN Settings\"", /Star code: not chosen yet — set it in PIN Settings/.test(p["Mom's Day ▸ hq"]) && /Star code: not chosen yet/.test(p["Admin ▸ hq"]));
    const strip = s => s.replace(/(?<!\d)\d{4}(?!\d)/g, "#").replace(/<span style="font-size:12px;font-weight:600;letter-spacing:0;font-family:inherit;color:var\(--muted\)">the starter code — choose your own below<\/span>/, "#").replace(/placeholder="none"/, 'placeholder="#"').replace(/not chosen yet — set it in PIN Settings/g, "#");
    Object.keys(p).forEach(k => ok("H4 " + k + ": the only change is those words", strip(p[k]) === strip(q[k])));
    // PIN Settings' own Save buttons
    const settingsSave = (A, fn, v) => { const m = H.db.log.length; A.ctx.document.getElementById(fn === "saveNewPin" ? "new-pin-input" : "dad-pin-set").value = v; A.run(fn + "()"); return { w: writesOf(H, m), msg: String(A.ctx.document.getElementById(fn === "saveNewPin" ? "pin-save-msg" : "dad-pin-save-msg").textContent || "") }; };
    let x = settingsSave(H.A, "saveNewPin", BUILT.mom);
    ok("H5 PIN Settings ▸ Save PIN with the built-in: refused in plain words, nothing written", x.w.length === 0 && /starter code every family has/.test(x.msg));
    x = settingsSave(H.A, "saveDadPin", BUILT.dad);
    ok("H6 PIN Settings ▸ Save Dad code with the built-in: refused, nothing written", x.w.length === 0 && /starter code every family has/.test(x.msg));
    x = settingsSave(H.A, "saveDadPin", "");
    ok("H7 PIN Settings ▸ Dad code blank (turn it off): saved as \"\" as today", x.w.join() === "set settings/dadPin" && H.db.get("settings/dadPin") === "" );
    x = settingsSave(H.A, "saveNewPin", NEW_MOM);
    ok("H8 PIN Settings ▸ Save PIN with her own: one write, as today", x.w.join() === "set settings/pin" && H.db.get("settings/pin") === NEW_MOM);
  }

  // I. Howe: the app before, byte for byte
  for (const [label, tree] of [["Howe, nothing saved", {}], ["Howe, own codes saved", { settings: { pin: OWN_MOM, dadPin: OWN_DAD } }]]) {
    const I = await family(INDEX, undefined, tree), IO = await family(beforePath, undefined, tree);
    const diff = [];
    DOORS.forEach(d => [BUILT.mom, BUILT.dad, OWN_MOM, OWN_DAD, WRONG].forEach(v => [false, true].forEach(link => {
      const m1 = I.db.log.length, m2 = IO.db.log.length;
      const x = tryDoor(I.A, d, v, { dadLink: link }), y = tryDoor(IO.A, d, v, { dadLink: link });
      if (x.opened !== y.opened || x.card !== "" || writesOf(I, m1).join() !== writesOf(IO, m2).join()) diff.push(d.n + "/" + link);
    })));
    ok("I " + label + ": every door × 5 codes × on / off Dad's link — what opens, what is written: the app before's; no card ever", diff.length === 0, diff.slice(0, 3).join(" | "));
    const p = pages(I.A), q = pages(IO.A);
    Object.keys(p).forEach(k => ok("I " + label + ": " + k + " is byte for byte the app before's", p[k] === q[k] && p[k].length > 0));
    const save = (A, F, fn, v) => { const m = F.db.log.length; A.ctx.document.getElementById(fn === "saveNewPin" ? "new-pin-input" : "dad-pin-set").value = v; A.run(fn + "()"); return writesOf(F, m).join() + "|" + JSON.stringify(F.db.get("settings")); };
    ok("I " + label + ": PIN Settings saves (the built-ins too, as before) write what the app before writes",
      [["saveNewPin", BUILT.mom], ["saveDadPin", BUILT.dad], ["saveDadPin", ""], ["saveNewPin", NEW_MOM]].every(([fn, v]) => save(I.A, I, fn, v) === save(IO.A, IO, fn, v)));
    ok("I " + label + ": nfStarter is false for Howe", I.A.run('!nfStarter("mom")&&!nfStarter("dad")'));
  }

  // J. three gaps the hub's fault check found (2026-11-30)
  const typeCard = (A, kind, a, b) => { A.ctx.document.getElementById("nf-ask-a").value = a; A.ctx.document.getElementById("nf-ask-b").value = b; A.run('nfAskSave("' + kind + '")'); };
  const cardOpen = (A) => /Choose your own/.test(String(A.run('document.getElementById("nf-ask-wrap").innerHTML')));
  // J1: straight after Save, on the SAME device, before the database has echoed anything back (so the app's own listener
  // can't be what closes the built-in): the database is held for the Save — the write is recorded, never delivered.
  const hold = 'var __realDb=db, __w=[]; db={ref:function(p){ return {set:function(v){ __w.push("set "+p); return Promise.resolve(); },update:function(){ __w.push("update "+p); return Promise.resolve(); },remove:function(){ __w.push("remove "+p); return Promise.resolve(); }}; }};';
  {
    const J = await family(INDEX, RIDGE);
    ok("J1.0 the built-in Mom PIN opened Mom mode and the card is up", tryDoor(J.A, DOORS[0], BUILT.mom).mom);
    J.A.run(hold); typeCard(J.A, "mom", NEW_MOM, NEW_MOM); J.A.run("db=__realDb");
    ok("J1.1 Save sent exactly one write, set settings/pin (held: the database has not answered)", J.A.run("__w.join('|')") === "set settings/pin" && J.db.get("settings/pin") === null, J.A.run("__w.join('|')"));
    DOORS.filter(d => !d.dadOnly).forEach(d => ok("J1.2 same device, no reload, no echo: the built-in Mom PIN no longer opens " + d.n, !tryDoor(J.A, d, BUILT.mom).opened));
    DOORS.filter(d => !d.dadOnly).forEach(d => ok("J1.3 … and her new PIN opens " + d.n, tryDoor(J.A, d, NEW_MOM).opened));
    const star = DOORS.find(d => d.mode === "dad");
    ok("J1.4 the built-in Dad code opened Star controls on his link and the card is up", tryDoor(J.A, star, BUILT.dad, { dadLink: true }).dad);
    J.A.run(hold); typeCard(J.A, "dad", NEW_DAD, NEW_DAD); J.A.run("db=__realDb");
    ok("J1.5 Save sent exactly one write, set settings/dadPin (held)", J.A.run("__w.join('|')") === "set settings/dadPin" && J.db.get("settings/dadPin") === null, J.A.run("__w.join('|')"));
    DOORS.filter(d => d.dad).forEach(d => ok("J1.6 same device, no reload, no echo: the built-in Dad code no longer opens " + d.n, !tryDoor(J.A, d, BUILT.dad, { dadLink: true }).opened));
    DOORS.filter(d => d.dad).forEach(d => ok("J1.7 … and his new code opens " + d.n, tryDoor(J.A, d, NEW_DAD, { dadLink: true }).opened));
  }
  // J2: a stale card — the family's own code arrives from the database (saved on another device) while the card is open
  {
    const K = await family(INDEX, RIDGE);
    ok("J2.0 the card is up", tryDoor(K.A, DOORS[0], BUILT.mom).mom);
    K.db.api("dev_other").ref("settings/pin").set(OWN_MOM); await K.flush();
    ok("J2.1 this device heard the family's own PIN while the card stayed open", K.A.run("_nfPinDb===true") && cardOpen(K.A));
    let m = K.db.log.length; typeCard(K.A, "mom", NEW_MOM, NEW_MOM);
    ok("J2.2 Save on the stale card writes nothing and closes; the family's own PIN stays", writesOf(K, m).length === 0 && !cardOpen(K.A) && K.db.get("settings/pin") === OWN_MOM && tryDoor(K.A, DOORS[0], OWN_MOM).opened && !tryDoor(K.A, DOORS[0], NEW_MOM).opened, writesOf(K, m).join(" | "));
    const star = DOORS.find(d => d.mode === "dad");
    ok("J2.3 the Dad card is up on his link", tryDoor(K.A, star, BUILT.dad, { dadLink: true }).dad);
    K.db.api("dev_other").ref("settings/dadPin").set(OWN_DAD); await K.flush();
    m = K.db.log.length; typeCard(K.A, "dad", NEW_DAD, NEW_DAD);
    ok("J2.4 Save on his stale card writes nothing and closes; the family's own Dad code stays", writesOf(K, m).length === 0 && !cardOpen(K.A) && K.db.get("settings/dadPin") === OWN_DAD, writesOf(K, m).join(" | "));
  }
  // J3: an admin code with the same digits as a built-in (made up for the test): it opens, and nothing is asked
  {
    const L = await family(INDEX, RIDGE, { settings: { adminPin: BUILT.mom } });
    ok("J3.0 the admin code arrived and the family is still on the built-in", L.A.run('_adminPinOk(APP_PIN_BUILTIN)&&nfStarter("mom")&&_nfPinDb===false'));
    DOORS.filter(d => d.mode === "mom").forEach(d => { const x = tryDoor(L.A, d, BUILT.mom); ok("J3.1 admin code = the built-in Mom PIN's digits: " + d.n + " opens Mom mode, no card", x.opened && !x.mom && !x.dad); });
    const L2 = await family(INDEX, RIDGE, { settings: { adminPin: BUILT.dad } });
    const x = tryDoor(L2.A, DOORS.find(d => d.mode === "dad"), BUILT.dad, { dadLink: true });
    ok("J3.2 admin code = the built-in Dad code's digits: Star controls open on his link, no card", x.opened && !x.dad && !x.mom);
  }

  // K. a family that once SAVED the built-in digits as "its own" (her "Yes, add both" 2026-11-30): it counts as never set —
  // the same card as a new family; nothing changes at any door until she saves; a real own code and Howe: never asked.
  {
    const SB = { settings: { pin: BUILT.mom, dadPin: BUILT.dad } };
    const Kf = await family(INDEX, RIDGE, SB), Ko = await family(beforePath, RIDGE, SB);
    ok("K1 a saved copy of the built-in counts as never set, for both codes", Kf.A.run('_nfPinDb===false&&_nfDadDb===false&&nfStarter("mom")&&nfStarter("dad")'));
    const opensSame = [];
    DOORS.forEach(d => [[BUILT.mom, false], [BUILT.dad, true], [WRONG, false]].forEach(([v, link]) => { const x = tryDoor(Kf.A, d, v, { dadLink: link }), y = tryDoor(Ko.A, d, v, { dadLink: link }); if (x.opened !== y.opened) opensSame.push(d.n); }));
    ok("K2 every door opens exactly what it opened before (the built-ins still work until she saves)", opensSame.length === 0, opensSame.slice(0, 3).join(" | "));
    DOORS.filter(d => d.mode === "mom").forEach(d => { const x = tryDoor(Kf.A, d, BUILT.mom); ok("K3 " + d.n + ": the built-in opens Mom mode and the card asks for her own", x.opened && x.mom); });
    DOORS.filter(d => d.mode === "check" || d.mode === "kitchen").forEach(d => { const x = tryDoor(Kf.A, d, d.dad && d.dadOnly ? BUILT.dad : BUILT.mom, { dadLink: !!d.dadOnly }); ok("K4 " + d.n + ": opens, asks nothing", x.opened && !x.mom && !x.dad); });
    tryDoor(Kf.A, DOORS[0], BUILT.mom);
    let m = Kf.db.log.length; Kf.A.run("nfAskClose()");
    ok("K5 Not now writes nothing", writesOf(Kf, m).length === 0 && Kf.db.get("settings/pin") === BUILT.mom);
    tryDoor(Kf.A, DOORS[0], BUILT.mom); m = Kf.db.log.length; typeCard(Kf.A, "mom", NEW_MOM, NEW_MOM);
    ok("K6 Save: one write, set settings/pin — her new PIN replaces the saved built-in", writesOf(Kf, m).join() === "set settings/pin" && Kf.db.get("settings/pin") === NEW_MOM, writesOf(Kf, m).join(" | "));
    await Kf.flush();
    ok("K7 … then the built-in opens nothing at the Mom doors and her PIN does", DOORS.filter(d => !d.dadOnly).every(d => !tryDoor(Kf.A, d, BUILT.mom).opened && tryDoor(Kf.A, d, NEW_MOM).opened));
    const star = DOORS.find(d => d.mode === "dad");
    let x = tryDoor(Kf.A, star, BUILT.dad, { dadLink: true });
    ok("K8 Dad's link: the saved built-in Dad code opens Star controls and the card asks for his own", x.opened && x.dad);
    m = Kf.db.log.length; typeCard(Kf.A, "dad", NEW_DAD, NEW_DAD);
    ok("K9 Save: one write, set settings/dadPin, his new code", writesOf(Kf, m).join() === "set settings/dadPin" && Kf.db.get("settings/dadPin") === NEW_DAD);
    // a real own code: still never asked; Dad's turned off: still saved
    const R = await family(INDEX, RIDGE, { settings: { pin: OWN_MOM, dadPin: "" } });
    ok("K10 a real own PIN is still \"its own\"; Dad's \"\" is still turned off, not never set", R.A.run('_nfPinDb===true&&_nfDadDb===true'));
    ok("K11 … and the built-ins ask nothing there", DOORS.every(d => { const y = tryDoor(R.A, d, d.dadOnly ? BUILT.dad : BUILT.mom, { dadLink: !!d.dadOnly }); return !y.mom && !y.dad; }));
  }
  // K12. Howe whose saved codes happen to equal the built-ins: every door, every write = the app before's; never a card
  {
    const SB = { settings: { pin: BUILT.mom, dadPin: BUILT.dad } };
    const I = await family(INDEX, undefined, SB), IO = await family(beforePath, undefined, SB);
    const diff = [];
    DOORS.forEach(d => [BUILT.mom, BUILT.dad, WRONG].forEach(v => [false, true].forEach(link => {
      const m1 = I.db.log.length, m2 = IO.db.log.length, x = tryDoor(I.A, d, v, { dadLink: link }), y = tryDoor(IO.A, d, v, { dadLink: link });
      if (x.opened !== y.opened || x.card !== "" || writesOf(I, m1).join() !== writesOf(IO, m2).join()) diff.push(d.n + "/" + link);
    })));
    ok("K12 Howe with the built-ins saved as its codes: every door × 3 codes × on / off Dad's link = the app before's; no card", diff.length === 0, diff.slice(0, 3).join(" | "));
    const p = pages(I.A), q = pages(IO.A);
    ok("K13 … and its 5 screens are byte for byte the app before's", Object.keys(p).every(k => p[k] === q[k] && p[k].length > 0));
  }

  // M. a home with no kids (a household, #572's 🔒 Locked / 🔓 Unlocked): the card says "code" / "unlocked", the toast "Your code";
  // a family with kids: the card and the toast byte for byte what they were before this wording (her "Yes, add both" 2026-11-30)
  {
    const noHw = t => t.replace(/, hw=!dad&&typeof hhWords==="function"&&hhWords\(\);   \/\/ NFCODE[^\n]*/, ";").replace(":hw?'Choose your own code':", ":")
      .replace(/\n      :hw\?'This app unlocked[^\n]*/, "").replace('(typeof hhWords==="function"&&hhWords())?"✅ Your code is saved.":', "");
    const nhPath = path.join(os.tmpdir(), "nfcode_nohw_" + process.pid + ".html"); fs.writeFileSync(nhPath, noHw(src));
    ok("M0 this tree minus the household wording has no hw left", !/hw\?|hhWords\(\)\)\?"✅ Your code/.test(fs.readFileSync(nhPath, "utf8").slice(src.indexOf("// NFCODE_START") - 100, src.indexOf("// NFCODE_END") + 100)));
    const HHF = { familyId: "hh_check", familyName: "Check Family", appName: "Check Household", kind: "household", roster: [], adults: { mom: "Pat", dad: "Sam" }, firebase: RIDGE.firebase };
    const H = await family(INDEX, HHF);
    ok("M1 a household reads as one (hhWords) and is still on the built-in", H.A.run('hhWords()&&nfStarter("mom")&&_nfPinDb===false'));
    const switchDoor = DOORS.find(d => /Mom switch/.test(d.n));
    const x = tryDoor(H.A, switchDoor, BUILT.mom), t = x.card.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    ok("M2 the household's card: \"🔐 Choose your own code\"", x.opened && /Choose your own code</.test(x.card) && !/Choose your own Mom PIN/.test(x.card));
    ok("M3 … \"This app unlocked with the starter code … they unlock this app and every lock from now on … keeps working.\"",
      t.indexOf("This app unlocked with the starter code, and every family's app has that same code. Pick 4 digits only you know — they unlock this app and every lock from now on, on all your devices. Until you do, the starter code keeps working.") >= 0, t);
    ok("M4 … and no \"Mom\" anywhere on it", !/Mom/.test(t), t);
    let m = H.db.log.length; typeCard(H.A, "mom", NEW_MOM, NEW_MOM);
    ok("M5 the household's Save: one write, set settings/pin; the toast says \"✅ Your code is saved.\" (no \"Mom\", no digits)",
      writesOf(H, m).join() === "set settings/pin" && H.A.run("__toasts[__toasts.length-1]") === "✅ Your code is saved.");
    // a family with kids: the same bytes as without the household wording
    const K1 = await family(INDEX, RIDGE), K0 = await family(nhPath, RIDGE);
    const a = tryDoor(K1.A, switchDoor, BUILT.mom), b = tryDoor(K0.A, switchDoor, BUILT.mom);
    ok("M6 a family with kids: the card is byte for byte the one before the household wording (\"Choose your own Mom PIN\" · \"Mom mode opened …\")", a.card === b.card && /Choose your own Mom PIN/.test(a.card) && /Mom mode opened with the starter code/.test(a.card));
    typeCard(K1.A, "mom", NEW_MOM, NEW_MOM); typeCard(K0.A, "mom", NEW_MOM, NEW_MOM);
    ok("M7 … and its toast: \"✅ Your Mom PIN is saved.\" as before", K1.A.run("__toasts.join('|')") === K0.A.run("__toasts.join('|')") && /✅ Your Mom PIN is saved\./.test(K1.A.run("__toasts.join('|')")));
    const sx = tryDoor(K1.A, DOORS.find(d => d.mode === "dad"), BUILT.dad, { dadLink: true }), sy = tryDoor(K0.A, DOORS.find(d => d.mode === "dad"), BUILT.dad, { dadLink: true });
    ok("M8 the Dad card is unchanged", sx.card === sy.card && sx.dad);
    // the PIN Settings line a household reads
    const H2 = await family(INDEX, HHF), pg = pages(H2.A)["Mom's Day ▸ sset"], at = pg.indexOf("Current PIN"), row = at < 0 ? "" : pg.slice(at, pg.indexOf("</div></div>", at));
    ok("M9 the household's PIN Settings: the Current PIN row reads \"the starter code — choose your own below\" — no \"Mom\" (left as it was)", /the starter code — choose your own below/.test(row) && !/Mom/.test(row), row.slice(0, 200));
    try { fs.unlinkSync(nhPath); } catch (e) {}
  }

  // P. with the home step (NFHOME, #575): a brand-new family's Household shows "🏡 Set up your home" behind Mom mode. The
  //    built-in at the Mom switch on that page: in the SAME tap the code card comes up (haMomOn) and the page redraws with
  //    the home card under it (momGateTry → renderAll) — the code card sits ON TOP (fixed, full screen); Not now / Save
  //    close it and leave the home card (or the open home step) exactly where it was. Test only — no app change.
  {
    const F = await family(INDEX, RIDGE);
    vm.runInContext(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), F.A.ctx, { filename: "house.js" });
    try { F.A.run("rlHistReady()"); } catch (e) {}
    await F.flush();
    const tx = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const c = F.A.ctx.document.getElementById("content");
    const pg = () => { c.innerHTML = ""; F.A.run('renderMomsPlan(document.getElementById("content"))'); return tx(c.innerHTML); };
    const cardH = () => String(F.A.run('document.getElementById("nf-ask-wrap").innerHTML'));
    const unlock = async () => { F.A.ctx.__V = BUILT.mom; F.A.run('momGateTry({value:__V,focus:function(){}},true)'); await settle(); };
    F.A.run('haMomOff(); tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhView="review"; hcId="";');
    let p = pg();
    ok("P1 Mom mode off: Household shows the 🔒 Mom door — no home card, no code card", !F.A.run("momHere()") && /Enter the code once/.test(p) && !/Set up your home/.test(p) && !/Choose your own/.test(cardH()));
    let m = F.db.log.length;
    await unlock(); p = pg();
    ok("P2 the built-in at the Mom switch: the code card is up and the page under it now shows \"🏡 Set up your home\"", F.A.run("momHere()") && /Choose your own Mom PIN/.test(cardH()) && /Set up your home/.test(p) && !F.A.run("hsOpen"));
    ok("P3 … the code card is on top: fixed, full screen, above the page", /position:fixed;inset:0;z-index:100000/.test(cardH()));
    F.A.run("nfAskClose()"); p = pg();
    ok("P4 Not now: the code card goes, the home card is still there, nothing written", !/Choose your own/.test(cardH()) && /Set up your home/.test(p) && F.db.log.length === m);
    F.A.run("haMomOff()"); await unlock(); m = F.db.log.length;
    ok("P5 locked and the built-in again: the code card comes back over the home card", /Choose your own Mom PIN/.test(cardH()) && /Set up your home/.test(pg()));
    typeCard(F.A, "mom", NEW_MOM, NEW_MOM); await F.flush(); p = pg();
    ok("P6 Save: one write (settings/pin), the card goes, the home card is still there and the home step was not started", writesOf(F, m).join() === "set settings/pin" && !/Choose your own/.test(cardH()) && /Set up your home/.test(p) && !F.A.run("hsOpen"));
    // the home step already open (full screen in place of the page), on a second new family
    const G = await family(INDEX, RIDGE);
    vm.runInContext(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), G.A.ctx, { filename: "house.js" });
    try { G.A.run("rlHistReady()"); } catch (e) {}
    await G.flush();
    const gc = G.A.ctx.document.getElementById("content");
    const gpg = () => { gc.innerHTML = ""; G.A.run('renderMomsPlan(document.getElementById("content"))'); return tx(gc.innerHTML); };
    G.A.run('haMomOn(); document.getElementById("nf-ask-wrap").innerHTML=""; tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhView="review"; hcId=""; hsStart();');
    const open1 = gpg();
    G.A.run("haMomOff()"); G.A.ctx.__V = BUILT.mom; G.A.run('momGateTry({value:__V,focus:function(){}},true)'); await settle();
    const open2 = gpg();
    ok("P7 the home step open, Mom mode relocked and opened with the built-in: the code card is on top and the home step is still open on the same screen",
      G.A.run("hsOpen") === true && /Choose your own Mom PIN/.test(String(G.A.run('document.getElementById("nf-ask-wrap").innerHTML'))) && open1 === open2 && open1.length > 0);
  }

  if (beforeTmp) { try { fs.unlinkSync(beforePath); } catch (e) {} }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
