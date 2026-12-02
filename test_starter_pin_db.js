/*
 * STARTERDB — the starter Mom PIN is saved from the howe-families dashboard, not written in the (public) page source.
 * Her ask 2026-12-01: "could we in howe familes have a section to type in the default pin that save to the sites just like
 * the admin pin"; asked how — "A, none in code": a family has no starter until she saves one from the dashboard.
 *
 * The real app runs in the demo-week sandbox (a pretend database in memory, nothing leaves the computer). The families are
 * made up (Ridge, not Howe; the code's own Howe), every code is made up AT RUN TIME and NEVER printed — checks say "the
 * starter", "her own PIN", "the admin code". The pretend dashboard writes settings/starterPin as device "dash".
 *
 *   S0 the block, its listener, no app write to settings/starterPin, no starter digits in index.html / library.js / play.js /
 *      classes.js / env.js (the NFPIN1 digits known only by hash); the Dad starter is no constant either (DSTARTDB, 2026-12-02 —
 *      test_dad_starter_db.js)
 *   S1 not Howe, a starter saved, no own PIN: it opens Mom mode at every Mom door and brings the "choose your own" card
 *   S2 none saved and no own PIN (not Howe, and Howe): every door refuses every entry plainly (no throw, an empty entry
 *      included) — only the admin code opens; no card; PIN Settings says "none yet"
 *   S3 the starter changed from the dashboard while a device is open: the old one stops at every door, the new one works
 *   S4 cleared from the dashboard: as none — and a device where Mom mode is already on stays on
 *   S5 her own PIN saved: the starter opens nothing, her own PIN opens; the card refuses the starter as "her own"
 *   S6 a saved copy of the starter still counts as "not chosen yet" — whichever of the two answers first
 *   S7 before the database answers: a device that loaded the starter before still opens with it (cache); a brand-new device
 *      opens nothing (no starter yet) and never shows the card
 *   S8 Howe with no own PIN: the starter opens Mom mode, no card
 *   S9 nothing the app does here writes settings/starterPin; no code value in any toast or log line
 *
 *   run:  node test_starter_pin_db.js            STARTERDB_INDEX=<a changed copy of index.html> node test_starter_pin_db.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const S = require("./test_fixtures/demo_week_sandbox.js");

const INDEX = process.env.STARTERDB_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (m, c) => { if (c) { pass++; console.log("  ok  - " + m); } else { fail++; console.log("  FAIL- " + m); } };

// ── codes: the two retired starters by hash only; everything else made up now ──────────────────────────────────────────
const SALT = "howe-builtin-mom:";
const byHash = h => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update(SALT + d).digest("hex") === h) return d; } return null; };
const OLD = byHash("66d0e80cc50fde460a38fa34e6987ce547f2d8a27af4b7b514354e9908405517");   // pre-NFPIN1 starter
const CUR = byHash("3db454615ce42802ecb1b5709a9c57de415363af502e0b2e73ca13e5d32032fa");   // NFPIN1 starter (main 22d678e1)
// DSTARTDB: before — const DADB = (src.match(/const DAD_PIN_BUILTIN="(\d{4})"/) || [])[1] || "";
// the retired Dad starter (main eb1c6476's constant), found by hash with its own salt — never stored, never printed
const DADB = (() => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update("howe-builtin-dad:" + d).digest("hex") === "9689ade0f172cc4afbdbdd0c5c7cbba3635e06a266ea801d396bfd2aa0cbfbe1") return d; } return ""; })();
const used = [OLD, CUR, DADB, "0000", "1111"];
const made = () => { for (;;) { const d = String(1000 + Math.floor(Math.random() * 9000)); if (new Set(d).size === 4 && used.indexOf(d) < 0) { used.push(d); return d; } } };
const STARTER = made(), STARTER2 = made(), OWN = made(), ADMIN = made(), WRONG = made();
const ALL = [STARTER, STARTER2, OWN, ADMIN, WRONG, CUR, OLD, DADB].filter(Boolean);

// ── S0 static ────────────────────────────────────────────────────────────────────────────────────────────────────────
const blk = src.slice(src.indexOf("// STARTERDB_START"), src.indexOf("// STARTERDB_END"));
ok("S0.1 the STARTERDB block is marked start and end, before NFCODE", src.indexOf("// STARTERDB_START") > 0 && src.indexOf("// STARTERDB_END") > src.indexOf("// STARTERDB_START") && src.indexOf("// STARTERDB_END") < src.indexOf("// NFCODE_START"));
ok("S0.2 APP_PIN_BUILTIN is loaded (ha_starter_pin cache, else \"\") and APP_PIN = own PIN || the starter",
  /let APP_PIN_BUILTIN=\(function\(\)\{ try\{ return String\(HA_LS\.getItem\("ha_starter_pin"\)\|\|""\)\.trim\(\); \}catch\(e\)\{ return ""; \} \}\)\(\);/.test(blk)
  && /let APP_PIN=HA_LS\.getItem\("ha_app_pin"\)\|\|APP_PIN_BUILTIN;/.test(blk) && !/const APP_PIN_BUILTIN/.test(src));
ok("S0.3 a listener on settings/starterPin hands every answer (null included) to stpApply — next to the admin code's",
  /db\.ref\("settings\/starterPin"\)\.on\("value",s=>\{ stpApply\(s\.val\(\)\); \}\);[^\n]*\n\s*db\.ref\("settings\/adminPin"\)\.on\("value"/.test(src));
ok("S0.4 the app never writes settings/starterPin (set only from the dashboard)",
  !/settings\/starterPin"\)\.(set|update|remove|push|transaction)\(/.test(src) && !/["']settings\/starterPin["']\s*:/.test(src) && !/starterPin["']?\s*:/.test(src.replace(blk, "")));
ok("S0.5 the block logs nothing and writes no database path", !/console\.|_debug|rlog|db\.ref\(|\.push\(/.test(blk.replace(/\/\/[^\n]*/g, "")));
{
  const files = { "index.html": src, "library.js": read("library.js"), "play.js": read("play.js"), "env.js": read("env.js") };
  ok("S0.6 the NFPIN1 and pre-NFPIN1 starter digits are nowhere in index.html, library.js, play.js, env.js (found by hash, never printed)",
    !!CUR && !!OLD && Object.keys(files).every(f => files[f].indexOf(CUR) < 0 && files[f].indexOf(OLD) < 0));
  const cls = read("classes.js"), hits = cls.split("\n").filter(l => new RegExp("(^|[^0-9])" + CUR + "(?![0-9])").test(l));
  ok("S0.7 classes.js: those digits only as a weekday set (Mon–Thu), never quoted near a PIN; the old ones nowhere",
    cls.indexOf(OLD) < 0 && hits.every(l => /weekday|Mon–Thu|CPCO_OPTS/.test(l) && !/pin|PIN/.test(l)));
}
// S0.8 before DSTARTDB (2026-12-02):
//   ok("S0.8 the Dad starter is untouched: one `const DAD_PIN_BUILTIN` (by hash, the same digits as before)",
//     (src.match(/const DAD_PIN_BUILTIN="\d{4}"/g) || []).length === 1 && crypto.createHash("sha256").update("howe-builtin-dad:" + DADB).digest("hex") === "9689ade0f172cc4afbdbdd0c5c7cbba3635e06a266ea801d396bfd2aa0cbfbe1"
ok("S0.8 the Dad starter moved the same way (DSTARTDB): no `const DAD_PIN_BUILTIN`, its retired digits (by hash) nowhere in index.html, and STARTERDB never reads settings/dadStarterPin",
  !!DADB && !/const DAD_PIN_BUILTIN/.test(src) && src.indexOf(DADB) < 0 && !/dadStarterPin|ha_dad_starter/.test(blk.replace(/\/\/[^\n]*/g, "")));
ok("S0.9 nfStarter(\"mom\") is never true with no starter loaded", /nfStarter\(kind\)\{[^\n]*:\(!!APP_PIN_BUILTIN&&_pinStr\(APP_PIN\)===_pinStr\(APP_PIN_BUILTIN\)\)/.test(src));

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }] };
const START = new Date(2026, 11, 1, 10, 0, 0).getTime();
const SIDE = { "play.js": ["plMomPinTry"], "library.js": ["lbPinTry"], "classes.js": ["cpdrPinOk"] };
function fnIn(t, name) { const a = t.indexOf("function " + name + "("); if (a < 0) throw new Error("missing " + name); let i = t.indexOf("{", a), d = 0, j = i; for (; j < t.length; j++) { if (t[j] === "{") d++; else if (t[j] === "}") { d--; if (!d) break; } } return t.slice(a, j + 1); }
// a database that never answers (a device before the first answer): listeners and reads stay silent
const silentDb = real => ({ api(dev) { const a = real.api(dev); const wrap = r => Object.assign({}, r, { on() { return function () {}; }, once() { return new Promise(() => {}); }, child(c) { return wrap(r.child(c)); } });
  return { ref: p => wrap(a.ref(p)), goOnline() {}, goOffline() {} }; } });
async function family(fam, tree, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(tree || {}, clock, sched);
  const boot = async (dev, bo) => {
    bo = bo || {};
    const A = S.bootDevice({ name: dev, dev, db: bo.silent ? silentDb(db) : db, clock, sched, family: fam, indexPath: INDEX, globals: bo.storage ? { localStorage: bo.storage } : undefined });
    await sched.run(clock.now + 3000);
    Object.keys(SIDE).forEach(f => SIDE[f].forEach(n => vm.runInContext(fnIn(read(f), n), A.ctx, { filename: f })));
    A.run('if(typeof plCloseSheet!=="function") plCloseSheet=function(){}; if(typeof plSetMode!=="function") plSetMode=function(){}; var __toasts=[]; gwShowToast=function(m){ __toasts.push(String(m)); };');
    return A;
  };
  const A = await boot("dev_a", o);
  const dash = db.api("dash");   // the pretend howe-families dashboard
  return { A, db, sched, clock, boot, dash, flush: () => sched.run(clock.now + 500) };
}
const settle = () => new Promise(r => setImmediate(r));

// the doors (as test_newfam_codes.js lists them) that take the Mom PIN; Dad's own two doors don't (his code is not this)
const DOORS = [
  { n: "Schedule ▸ Mom box (checkMomPin)", mode: "mom", run: 'checkMomPin(V)', open: 'momHere()', err: ["mom-pin-err", /^Incorrect PIN$/] },
  { n: "Admin code box (checkAdminPin)", mode: "mom", run: 'checkAdminPin(V,"x-err")', open: 'momHere()' },
  { n: "the Mom switch (momGateTry)", mode: "mom", run: 'momGateTry({value:V,focus:function(){}},true)', open: 'momHere()', err: ["mg-err", /didn.t match/] },
  { n: "Mastery ▸ Mom (mastAdminCheckPin)", mode: "mom", run: 'mastAdminCheckPin(V)', open: 'momHere()' },
  { n: "Blockouts' code box", mode: "mom", run: '(function(){ var t={value:V,style:{}}; if(t.value.length>=4){ if(pinOk(t.value)){ haMomOn(); } } })()', open: 'momHere()' },
  { n: "Kitchen door (kitPinCheck)", mode: "kitchen", run: '__k=0; kitPinGate(function(){ __k=1; },"x"); kitPinCheck(V)', open: '__k===1', err: ["kit-pin-err", /^Incorrect PIN$/] },
  { n: "Points (checkPtsPin)", mode: "check", run: 'ptsEditUnlocked=false; checkPtsPin(V)', open: 'ptsEditUnlocked===true' },
  { n: "Attendance (checkAttPin)", mode: "check", run: 'attEditUnlocked=false; document.getElementById("att-pin-input").value=V; checkAttPin()', open: 'attEditUnlocked===true' },
  { n: "Store (storePinCheck)", mode: "check", run: 'storeEditPinOk=false; storePinCheck(V)', open: 'storeEditPinOk===true' },
  { n: "Mastery list edit (mastListEditCheck)", mode: "check", run: 'mastListEditMode=false; mastListEditCheck(V)', open: 'mastListEditMode===true' },
  { n: "Kids' Corner drill log (kcLogCode)", mode: "check", run: '__k=0; kcPlay={askLog:true,askAfter:function(){ __k=1; }}; kcLogCode(V)', open: '__k===1' },
  { n: "Game judge (gameJudgeCode)", mode: "check", run: '__st={}; var __t={gj:{momAsk:true,mode:"mom"}}; _gjTurn=function(){ return __t; }; _gjCtx=function(){ return {st:__st}; }; _gjRe=function(){}; gameJudgeCode(V)', open: '__st.gjMomOk===true' },
  { n: "School Room (play.js plMomPinTry)", mode: "check", run: 'window._plMomOk=false; plMomPinTry(V)', open: 'window._plMomOk===true' },
  { n: "Library (library.js lbPinTry)", mode: "check", run: 'window._plMomOk=false; window._lbPinThen=null; lbPinTry(V)', open: 'window._plMomOk===true' },
  { n: "Envirothon class (classes.js cpdrPinOk)", mode: "check", run: '__k=cpdrPinOk(V)?1:0', open: '__k===1' },
];
const MOMDOORS = DOORS.filter(d => d.mode === "mom");
async function tryDoor(A, d, v) {
  A.run('haMomOff(); window._kitPinThen=null; HA_LS.removeItem("ha_kiosk"); document.getElementById("nf-ask-wrap").innerHTML=""; ' + (d.err ? 'document.getElementById(' + JSON.stringify(d.err[0]) + ').textContent="";' : ''));
  A.ctx.__V = v; A.run("var V=__V;");
  let threw = false; try { A.run(d.run); } catch (e) { threw = true; }
  await settle();
  const opened = !!A.run(d.open), card = String(A.run('document.getElementById("nf-ask-wrap").innerHTML'));
  const msg = d.err ? String(A.run('document.getElementById(' + JSON.stringify(d.err[0]) + ').textContent')) : null;
  return { opened, threw, card: /Choose your own/.test(card), msg };
}
async function every(A, doors, v, f) { for (const d of doors) { if (!f(await tryDoor(A, d, v), d)) return false; } return true; }
const has = (A, expr) => { A.ctx.__V = null; return A.run(expr); };
const sameAs = (A, name, v) => { A.ctx.__C = v; return A.run("_pinStr(" + name + ")===__C"); };   // compared inside, never printed

(async () => {
  // S1 not Howe, a starter saved, no own PIN
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER } });
    ok("S1.1 the starter arrived: APP_PIN_BUILTIN and APP_PIN are it; cached on the device (compared, not printed)",
      sameAs(F.A, "APP_PIN_BUILTIN", STARTER) && sameAs(F.A, "APP_PIN", STARTER) && sameAs(F.A, 'HA_LS.getItem("ha_starter_pin")', STARTER));
    ok("S1.2 still on the starter, the database said \"no PIN of its own\"", F.A.run('nfStarter("mom")===true&&_nfPinDb===false'));
    ok("S1.3 the starter opens Mom mode at every Mom door and brings the \"choose your own\" card", await every(F.A, MOMDOORS, STARTER, r => r.opened && r.card && !r.threw));
    ok("S1.4 … and opens every check-only door and the kitchen door, with no card", await every(F.A, DOORS.filter(d => d.mode !== "mom"), STARTER, r => r.opened && !r.card && !r.threw));
    ok("S1.5 the retired starters and a wrong code open nothing", await every(F.A, DOORS, CUR, r => !r.opened) && await every(F.A, DOORS, OLD, r => !r.opened) && await every(F.A, DOORS, WRONG, r => !r.opened));
  }
  // S2 none saved, no own PIN
  for (const [who, fam] of [["not Howe", RIDGE], ["Howe", undefined]]) {
    const F = await family(fam, { settings: { adminPin: ADMIN } });
    ok("S2.1 " + who + ", no starter and no own PIN: APP_PIN and APP_PIN_BUILTIN are empty, nothing cached", F.A.run('APP_PIN===""&&APP_PIN_BUILTIN===""&&HA_LS.getItem("ha_starter_pin")===null&&nfStarter("mom")===false'));
    let plain = true;
    for (const v of ["", "    ", WRONG, STARTER, CUR, OLD]) plain = plain && await every(F.A, DOORS, v, r => !r.opened && !r.card && !r.threw);
    ok("S2.2 " + who + ": every door (" + DOORS.length + ") refuses an empty entry, blanks, a wrong code, a never-saved code and the retired starters — no throw, no card", plain);
    ok("S2.3 " + who + ": pinOk refuses \"\", blanks, null and undefined", F.A.run('!pinOk("")&&!pinOk("    ")&&!pinOk(null)&&!pinOk(undefined)'));
    ok("S2.4 " + who + ": the refusal is the plain one any wrong code gets (Mom box \"Incorrect PIN\", the Mom switch \"didn't match\", the kitchen \"Incorrect PIN\")",
      await every(F.A, DOORS.filter(d => d.err), WRONG, (r, d) => d.err[1].test(r.msg)));
    ok("S2.5 " + who + ": the admin code opens every door, no card", await every(F.A, DOORS, ADMIN, r => r.opened && !r.card && !r.threw));
    const pg = (() => { F.A.run('tab="schedule"; schedShowAdmin=true; adminPinUnlocked=true; adminSubTab="settings"; try{ renderSchedule(document.getElementById("content")); }catch(e){}'); return String(F.A.run('document.getElementById("content").innerHTML')); })();
    const at = pg.indexOf("Current PIN");
    ok("S2.6 " + who + ": PIN Settings' Current PIN row says \"none yet — choose one below\" (no digits)", at > 0 && /none yet — choose one below/.test(pg.slice(at, at + 600)) && !/\d{4}/.test(pg.slice(at, at + 600).replace(/<[^>]*>/g, "")));
  }
  // S3 changed from the dashboard while a device is open; S4 cleared
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER, adminPin: ADMIN } });
    ok("S3.0 the first starter opens Mom mode", (await tryDoor(F.A, DOORS[0], STARTER)).opened);
    F.dash.ref("settings/starterPin").set(STARTER2); await F.flush();
    ok("S3.1 changed from the dashboard (no reload): the old starter opens no door", await every(F.A, DOORS, STARTER, r => !r.opened && !r.card));
    ok("S3.2 … the new one opens every door, and the Mom doors bring the card", await every(F.A, DOORS, STARTER2, (r, d) => r.opened && r.card === (d.mode === "mom")));
    ok("S3.3 … the device's cache follows (compared, not printed)", sameAs(F.A, 'HA_LS.getItem("ha_starter_pin")', STARTER2));
    const B = await F.boot("dev_b");
    ok("S3.4 a second device booted later gets the new one", (await tryDoor(B, DOORS[0], STARTER2)).opened && !(await tryDoor(B, DOORS[0], STARTER)).opened);
    // S4: Mom mode left on, then cleared
    F.A.ctx.__V = STARTER2; F.A.run('momGateTry({value:__V,focus:function(){}},true); nfAskClose();'); await settle();
    const wasOn = F.A.run("momHere()");
    F.dash.ref("settings/starterPin").remove(); await F.flush();
    ok("S4.1 cleared from the dashboard: a device where Mom mode was already on stays on (ha_mom_on)", wasOn === true && F.A.run('momHere()===true&&HA_LS.getItem("ha_mom_on")==="1"'));
    ok("S4.2 … APP_PIN is empty again and the cache is gone", F.A.run('APP_PIN===""&&APP_PIN_BUILTIN===""&&HA_LS.getItem("ha_starter_pin")===null'));
    ok("S4.3 … the cleared starter (and an empty entry) open no door; the admin code opens every door", await every(F.A, DOORS, STARTER2, r => !r.opened && !r.threw) && await every(F.A, DOORS, "", r => !r.opened && !r.threw) && await every(F.A, DOORS, ADMIN, r => r.opened && !r.card));
    ok("S4.4 … on the second device too", await every(B, DOORS, STARTER2, r => !r.opened) && B.run('APP_PIN===""'));
  }
  // S5 her own PIN saved
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER, pin: OWN } });
    ok("S5.1 her own PIN saved: the starter opens no door", await every(F.A, DOORS, STARTER, r => !r.opened && !r.card));
    ok("S5.2 … her own PIN opens every door, no card", await every(F.A, DOORS, OWN, r => r.opened && !r.card) && F.A.run('nfStarter("mom")===false&&_nfPinDb===true'));
    F.dash.ref("settings/starterPin").set(STARTER2); await F.flush();
    ok("S5.3 … a new starter from the dashboard changes nothing for her (own PIN still wins)", sameAs(F.A, "APP_PIN", OWN) && !(await tryDoor(F.A, DOORS[0], STARTER2)).opened && (await tryDoor(F.A, DOORS[0], OWN)).opened);
    const G = await family(RIDGE, { settings: { starterPin: STARTER } });
    await tryDoor(G.A, DOORS[0], STARTER);
    const typeCard = (a, b) => { G.A.ctx.__A = a; G.A.ctx.__B = b; G.A.run('document.getElementById("nf-ask-a").value=__A; document.getElementById("nf-ask-b").value=__B; nfAskSave("mom");'); return String(G.A.run('document.getElementById("nf-ask-err").textContent')); };
    const m = G.db.log.length;
    ok("S5.4 the card refuses the loaded starter as \"her own\", nothing written", /starter code every family has/.test(typeCard(STARTER, STARTER)) && G.db.log.length === m);
    typeCard(OWN, OWN); await G.flush();
    ok("S5.5 she saves her own: ONE write to settings/pin; then the starter opens nothing and hers opens", G.db.get("settings/pin") === OWN && G.db.log.slice(m).filter(w => w.dev === "dev_a").length === 1
      && await every(G.A, DOORS, STARTER, r => !r.opened) && await every(G.A, MOMDOORS, OWN, r => r.opened && !r.card));
  }
  // S6 a saved copy of the starter
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER, pin: STARTER } });
    ok("S6.1 settings/pin holds a copy of the starter: still \"not chosen yet\", the starter brings the card", F.A.run('_nfPinDb===false&&nfStarter("mom")===true') && (await tryDoor(F.A, DOORS[0], STARTER)).card);
    // the copy answered first, the starter later (a dashboard save arriving after the device booted)
    const G = await family(RIDGE, { settings: { pin: STARTER } });
    ok("S6.2 … the copy answered first with no starter: counted as her own for now", G.A.run("_nfPinDb===true"));
    G.dash.ref("settings/starterPin").set(STARTER); await G.flush();
    ok("S6.3 … the same starter then arrives: re-decided as \"not chosen yet\", the card comes", G.A.run('_nfPinDb===false&&nfStarter("mom")===true') && (await tryDoor(G.A, DOORS[0], STARTER)).card);
  }
  // S7 before the database answers
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER } });
    const store = F.A.ctx.localStorage;   // this device's storage, with the starter cached
    const R = await F.boot("dev_a", { silent: true, storage: store });
    ok("S7.1 the same device reloaded, the database not answering yet: the cached starter opens Mom mode", R.run("_nfPinDb===null") && (await tryDoor(R, DOORS[0], STARTER)).opened);
    ok("S7.2 … and no card before the database has answered", !(await tryDoor(R, DOORS[0], STARTER)).card);
    const N = await F.boot("dev_new", { silent: true });
    ok("S7.3 a brand-new device before the database answers: no starter, APP_PIN empty", N.run('APP_PIN===""&&APP_PIN_BUILTIN===""'));
    ok("S7.4 … every door refuses (the starter included), no throw, no card", await every(N, DOORS, STARTER, r => !r.opened && !r.threw && !r.card) && await every(N, DOORS, "", r => !r.opened && !r.threw));
  }
  // S8 Howe with no own PIN
  {
    const H = await family(undefined, { settings: { starterPin: STARTER } });
    ok("S8.1 Howe, no own PIN, a starter saved: it opens Mom mode at every Mom door, no card", H.A.run("HA_IS_HOWE") === true && await every(H.A, MOMDOORS, STARTER, r => r.opened && !r.card));
    ok("S8.2 … and every other door", await every(H.A, DOORS.filter(d => d.mode !== "mom"), STARTER, r => r.opened && !r.card));
    ok("S8.3 … the retired starters open nothing", await every(H.A, DOORS, CUR, r => !r.opened) && await every(H.A, DOORS, OLD, r => !r.opened));
  }
  // S9 no writes, no leaks — one more family run end to end, then its log
  {
    const F = await family(RIDGE, { settings: { starterPin: STARTER, adminPin: ADMIN } });
    for (const v of [STARTER, WRONG, ADMIN]) await every(F.A, DOORS, v, () => true);
    F.dash.ref("settings/starterPin").set(STARTER2); await F.flush(); await every(F.A, DOORS, STARTER2, () => true);
    F.dash.ref("settings/starterPin").remove(); await F.flush();
    ok("S9.1 the app wrote nothing to settings/starterPin (only the pretend dashboard did)", F.db.log.filter(w => /settings\/starterPin/.test(w.path) || (w.keys || []).some(k => /starterPin/.test(k))).every(w => w.dev === "dash"));
    ok("S9.2 no code value in any toast or log line", !ALL.some(c => F.A.logs.some(l => l.indexOf(c) >= 0) || String(F.A.run("__toasts.join('|')")).indexOf(c) >= 0));
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(String(e && e.stack || e).split(STARTER).join("####").split(STARTER2).join("####")); process.exit(1); });
