/*
 * DSTARTDB — the starter Dad code is saved from the howe-families dashboard, not written in the (public) page source.
 * Her "Yes, same way" 2026-12-02 (after STARTERDB, the starter Mom PIN, 2026-12-01): the built-in Dad code moves to each family's
 * database too — settings/dadStarterPin, set only from the dashboard, cached on the device as ha_dad_starter.
 *
 * The real app runs in the demo-week sandbox (a pretend database in memory, nothing leaves the computer). The families are
 * made up (Ridge, not Howe; the code's own Howe), every code is made up AT RUN TIME and NEVER printed — checks say "the
 * Dad starter", "his own code", "the admin code". The pretend dashboard writes settings/dadStarterPin as device "dash".
 *
 *   D0 the block, its listener next to settings/dadPin, no app write to settings/dadStarterPin, the marker used nowhere else, no
 *      Dad starter digits in index.html or any side file or test (the retired constant known only by hash), dswCheck reached
 *   D1 not Howe, a Dad starter saved, no own code: it opens every Dad door; on his link 🔒 Star controls brings "choose your own";
 *      the check-up box runs the check-up with no Mom mode (DADCKNOMOM); ✓ Done today's gate opens on his link (DADDONE)
 *   D2 none saved and no own code (not Howe, and Howe): every Dad door refuses plainly (no throw, an empty entry included) —
 *      only the admin code opens; with no admin code either, Star controls and gifts say "Mom hasn't set a Dad code yet."
 *   D3 the Dad starter changed from the dashboard while a device is open: the old one stops at every door, the new one works
 *   D4 DADSWITCH: a switch left on under the starter goes off when the starter changes or is cleared; one under his own code stays on;
 *      a switch whose code is still in force comes back on once the starter arrives (as at boot) — on his link only: the same
 *      device's saved tag never opens the plain app (D4.6–4.8), and a stale tag storage refused to delete never reopens (D4.9)
 *   D5 his own code saved: the starter opens nothing; "" saved on purpose (turned off) stays off whatever the starter does;
 *      PIN Settings can still turn his code off when no starter is loaded
 *   D6 a saved copy of the Dad starter still counts as "not chosen yet" — whichever of the two answers first
 *   D7 before the database answers: the cached starter works on a reload; a brand-new device opens nothing and shows no card
 *   D8 Howe: the Dad starter saved → it is Howe's Dad code, no card; none saved → only the admin code
 *   D9 nothing the app does here writes settings/dadStarterPin; no code value in any toast or log line; the Mom and Dad starters
 *      stay apart (neither opens the other's doors)
 *
 *   run:  node test_dad_starter_db.js            DSTARTDB_INDEX=<a changed copy of index.html> node test_dad_starter_db.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const S = require("./test_fixtures/demo_week_sandbox.js");

const INDEX = process.env.DSTARTDB_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (m, c) => { if (c) { pass++; console.log("  ok  - " + m); } else { fail++; console.log("  FAIL- " + m); } };

// ── codes: the retired ones by hash only; everything else made up now ──────────────────────────────────────────────────
const byHash = (salt, h) => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update(salt + d).digest("hex") === h) return d; } return null; };
const DADOLD = byHash("howe-builtin-dad:", "9689ade0f172cc4afbdbdd0c5c7cbba3635e06a266ea801d396bfd2aa0cbfbe1");   // main eb1c6476's `const DAD_PIN_BUILTIN`
const MOMCUR = byHash("howe-builtin-mom:", "3db454615ce42802ecb1b5709a9c57de415363af502e0b2e73ca13e5d32032fa");   // the retired Mom starter (NFPIN1)
const used = [DADOLD, MOMCUR, "0000", "1111"];
const made = () => { for (;;) { const d = String(3000 + Math.floor(Math.random() * 7000)); if (new Set(d).size === 4 && used.indexOf(d) < 0) { used.push(d); return d; } } };   // 4 different digits, 3xxx–9xxx
const DST = made(), DST2 = made(), OWN = made(), MOMST = made(), ADMIN = made(), WRONG = made();
const ALL = [DST, DST2, OWN, MOMST, ADMIN, WRONG, DADOLD, MOMCUR].filter(Boolean);
const hide = s => ALL.reduce((t, c) => String(t).split(c).join("####"), String(s));

// ── D0 static ────────────────────────────────────────────────────────────────────────────────────────────────────────
const A0 = src.indexOf("// DSTARTDB_START"), B0 = src.indexOf("// DSTARTDB_END");
const blk = src.slice(A0, B0);
const code = blk.replace(/\/\/[^\n]*/g, "");
ok("D0.1 the DSTARTDB block is marked start and end, after STARTERDB and before NFCODE", A0 > 0 && B0 > A0 && A0 > src.indexOf("// STARTERDB_END") && B0 < src.indexOf("// NFCODE_START"));
ok("D0.2 DAD_PIN_BUILTIN is loaded (ha_dad_starter cache, else \"\") and DAD_PIN = his own code || the starter; no constant",
  /let DAD_PIN_BUILTIN=\(function\(\)\{ try\{ return String\(HA_LS\.getItem\("ha_dad_starter"\)\|\|""\)\.trim\(\); \}catch\(e\)\{ return ""; \} \}\)\(\);/.test(blk)
  && /let DAD_PIN=HA_LS\.getItem\("ha_dad_pin"\)\|\|DAD_PIN_BUILTIN;/.test(blk) && !/const DAD_PIN_BUILTIN/.test(src) && (src.match(/let DAD_PIN_BUILTIN=/g) || []).length === 1);
ok("D0.3 a listener on settings/dadStarterPin hands every answer (null included) to dspApply — right before settings/dadPin's",
  /db\.ref\("settings\/dadStarterPin"\)\.on\("value",s=>\{ dspApply\(s\.val\(\)\); \}\);[^\n]*\n\s*db\.ref\("settings\/dadPin"\)\.on\("value"/.test(src)
  && (src.replace(blk, "").replace(/\/\/[^\n]*/g, "").match(/settings\/dadStarterPin/g) || []).length === 1);
ok("D0.4 settings/dadPin's listener records its answer (\"\" kept) before anything else",
  /db\.ref\("settings\/dadPin"\)\.on\("value",s=>\{\n      const v=s\.val\(\);\n      try\{ _dspDadRaw=v; _nfDadDb=_dspOwn\(v\); \}catch\(e\)\{\}/.test(src));
ok("D0.5 the app never writes settings/dadStarterPin (set only from the dashboard)",
  !/settings\/dadStarterPin"\)\.(set|update|remove|push|transaction)\(/.test(src) && !/dadStarterPin["']?\s*:/.test(src));
ok("D0.6 the block logs nothing and writes no database path", !/console\.|_debug|rlog|db\.ref\(|\.push\(|\.set\(|\.update\(/.test(code));
{
  const house = read("house.js"), lines = src.split("\n").filter(l => l.indexOf("DSTARTDB") >= 0);
  const blockLines = blk.split("\n").length;
  ok("D0.7 the marker DSTARTDB is its own: in index.html only on the block's lines and its listener's line; nowhere in house.js",
    house.indexOf("DSTARTDB") < 0 && lines.every(l => blk.indexOf(l) >= 0 || /db\.ref\("settings\/dadStarterPin"\)/.test(l) || l.indexOf("// DSTARTDB_END") === 0) && blockLines > 5);
}
{
  const files = ["index.html"].concat(fs.readdirSync(__dirname).filter(f => /\.(js|json)$/.test(f) && f !== "test_dad_starter_db.js"));
  const hit = files.filter(f => (f === "index.html" ? src : read(f)).indexOf(DADOLD) >= 0);
  ok("D0.8 the retired Dad starter's digits (found by hash, never printed) are in no file here: index.html, house.js, every side file, every test (" + files.length + " files)", !!DADOLD && hit.length === 0);
  if (hit.length) console.log("       (in: " + hit.join(", ") + ")");
}
ok("D0.9 dspApply reaches dswCheck (DADSWITCH) after it sets DAD_PIN, and re-decides NFCODE's \"his own\" when settings/dadPin has answered",
  /DAD_PIN=own!==null\?own:DAD_PIN_BUILTIN;[\s\S]*if\(_dspDadRaw!==undefined\) _nfDadDb=_dspOwn\(_dspDadRaw\);[\s\S]*if\(typeof dswCheck==="function"\) dswCheck\(\);/.test(blk));
ok("D0.10 the block touches neither the check-up's pass (DADCKNOMOM) nor ✓ Done today (DADDONE), nor Mom mode", !/ckDadPass|ktDone|haMomOn|haMomOff|APP_PIN/.test(code));
ok("D0.11 nfStarter(\"dad\") is never true with no code in force", /nfStarter\(kind\)\{[^\n]*kind==="dad"\?\(!!DAD_PIN&&_pinStr\(DAD_PIN\)===_pinStr\(DAD_PIN_BUILTIN\)\)/.test(src));

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }] };
const START = new Date(2026, 11, 2, 10, 0, 0).getTime();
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
    A.run('var __toasts=[]; gwShowToast=function(m){ __toasts.push(String(m)); };');
    return A;
  };
  const A = await boot("dev_a", o);
  const dash = db.api("dash");   // the pretend howe-families dashboard
  return { A, db, sched, clock, boot, dash, flush: () => sched.run(clock.now + 500) };
}
const settle = () => new Promise(r => setImmediate(r));

// Dad's doors: the two that are only his, the check-up box opened with {dad:true}, and the two check-only boxes that take his code
const DOORS = [
  { n: "🔒 Star controls (dadPinTry)", k: "star", run: 'dadUnlocked=false; document.getElementById("dad-pin-err").textContent=""; document.getElementById("dad-pin-input").value=V; dadPinTry()', open: 'dadUnlocked===true', err: "dad-pin-err" },
  { n: "Dad's gifts (giftDadTry)", k: "gifts", run: 'giftDadIn=false; HA_LS.removeItem("ha_gd_try"); document.getElementById("gd-pin-err").textContent=""; document.getElementById("gd-pin").value=V; giftDadTry()', open: 'giftDadIn===true', err: "gd-pin-err" },
  { n: "the check-up box (kitPinGate {dad:true})", k: "checkup", run: '__k=0; __ka=null; kitPinGate(function(o){ __k=1; __ka=o||null; },"x",{dad:true}); document.getElementById("kit-pin-err").textContent=""; kitPinCheck(V)', open: '__k===1', err: "kit-pin-err", still: '!!window._kitPinThen' },
  { n: "the game judge (gameJudgeCode)", k: "judge", run: '__st={}; var __t={gj:{momAsk:true,mode:"mom"}}; _gjTurn=function(){ return __t; }; _gjCtx=function(){ return {st:__st}; }; _gjRe=function(){}; gameJudgeCode(V)', open: '__st.gjMomOk===true', still: '__t.gj.momAsk===true' },
  { n: "the Kids' Corner log box (kcLogCode)", k: "kclog", run: '__k=0; kcPlay={askLog:true,askAfter:function(){ __k=1; }}; kcLogCode(V)', open: '__k===1', still: 'kcPlay.askLog===true' },
];
const STAR = DOORS[0], CHECKUP = DOORS[2];
async function tryDoor(A, d, v, link) {
  A.run('haMomOff(); dadUnlocked=false; HA_LS.removeItem("ha_dad_on"); window._kitPinThen=null; ' + (link ? 'HA_LS.setItem("ha_kiosk","dad");' : 'HA_LS.removeItem("ha_kiosk");') + ' document.getElementById("nf-ask-wrap").innerHTML="";');
  A.ctx.__V = v; A.run("var V=__V;");
  let threw = false; try { A.run(d.run); } catch (e) { threw = true; }
  await settle();
  const opened = !!A.run(d.open), card = String(A.run('document.getElementById("nf-ask-wrap").innerHTML'));
  const msg = d.err ? String(A.run('document.getElementById(' + JSON.stringify(d.err) + ').textContent')) : null;
  const still = d.still ? !!A.run(d.still) : null;
  const r = { opened, threw, dadCard: /Choose your own Dad code/.test(card), momCard: /Choose your own Mom PIN/.test(card), mom: !!A.run("momHere()"), msg, still,
    arg: d.k === "checkup" ? A.run("JSON.stringify(__ka)") : null };
  A.run('window._kitPinThen=null; HA_LS.removeItem("ha_kiosk"); dadUnlocked=false; HA_LS.removeItem("ha_dad_on"); haMomOff();');
  return r;
}
async function every(A, v, f, link) { for (const d of DOORS) { if (!f(await tryDoor(A, d, v, link), d)) return false; } return true; }
const sameAs = (A, name, v) => { A.ctx.__C = v; return A.run("_pinStr(" + name + ")===__C"); };   // compared inside, never printed
const typeStar = (A, v) => { A.ctx.__V = v; A.run('document.getElementById("dad-pin-input").value=__V; dadPinTry();'); };
const flag = A => A.run('HA_LS.getItem("ha_dad_on")');

(async () => {
  // D1 not Howe, a Dad starter saved, no own code
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST, starterPin: MOMST } });
    ok("D1.1 the Dad starter arrived: DAD_PIN_BUILTIN and DAD_PIN are it; cached on the device (compared, not printed)",
      sameAs(F.A, "DAD_PIN_BUILTIN", DST) && sameAs(F.A, "DAD_PIN", DST) && sameAs(F.A, 'HA_LS.getItem("ha_dad_starter")', DST));
    ok("D1.2 still on the starter, the database said \"no Dad code of its own\"", F.A.run('nfStarter("dad")===true&&_nfDadDb===false'));
    ok("D1.3 the starter opens every Dad door (" + DOORS.length + ") off his link, with no card and no Mom mode", await every(F.A, DST, r => r.opened && !r.threw && !r.dadCard && !r.mom, false));
    ok("D1.4 on his link: 🔒 Star controls opens and brings the \"choose your own Dad code\" card", await (async () => { const r = await tryDoor(F.A, STAR, DST, true); return r.opened && r.dadCard && !r.momCard && !r.mom; })());
    ok("D1.5 … every other door on his link opens and asks nothing", await (async () => { for (const d of DOORS.slice(1)) { const r = await tryDoor(F.A, d, DST, true); if (!r.opened || r.dadCard || r.mom) return false; } return true; })());
    const c = await tryDoor(F.A, CHECKUP, DST, false);
    ok("D1.6 DADCKNOMOM: the loaded Dad starter at the check-up box runs the check-up with {dad:true} and Mom mode stays OFF (nothing saved as on)",
      c.opened && c.arg === JSON.stringify({ dad: true }) && !c.mom && F.A.run('HA_LS.getItem("ha_mom_on")') !== "1");
    F.A.run('HA_LS.setItem("ha_kiosk","dad");'); typeStar(F.A, DST); await settle();
    ok("D1.7 DADDONE: with the starter in on his link, ✓ Done today's gate opens for Dad (ktDoneOk, by \"dad\"), Mom mode off",
      F.A.run('dadAwardOk()===true&&ktDoneOk()===true&&ktDoneBy()==="dad"&&momHere()===false'));
    F.A.run('dadLock(); HA_LS.removeItem("ha_kiosk"); nfAskClose();');
    ok("D1.8 the retired Dad digits and a wrong code open nothing", await every(F.A, DADOLD, r => !r.opened && !r.threw) && await every(F.A, WRONG, r => !r.opened && !r.threw));
    ok("D1.9 the two starters stay apart: the Dad starter is not a Mom PIN, the Mom starter opens no Dad-only door", F.A.run("(function(){ return !pinOk(__C); })()".replace("__C", JSON.stringify(DST)))
      && !(await tryDoor(F.A, STAR, MOMST, true)).opened && !(await tryDoor(F.A, DOORS[1], MOMST, true)).opened);
  }
  // D2 none saved, no own code
  for (const [who, fam] of [["not Howe", RIDGE], ["Howe", undefined]]) {
    const F = await family(fam, { settings: { adminPin: ADMIN } });
    ok("D2.1 " + who + ", no Dad starter and no own code: DAD_PIN and DAD_PIN_BUILTIN are empty, nothing cached, not \"on the starter\"",
      F.A.run('DAD_PIN===""&&DAD_PIN_BUILTIN===""&&HA_LS.getItem("ha_dad_starter")===null&&nfStarter("dad")===false'));
    let plain = true;
    for (const v of ["", "    ", WRONG, DST, DADOLD]) for (const link of [false, true]) plain = plain && await every(F.A, v, r => !r.opened && !r.threw && !r.dadCard && !r.mom, link);
    ok("D2.2 " + who + ": every Dad door refuses an empty entry, blanks, a wrong code, a never-saved code and the retired digits — on his link and off it; no throw, no card", plain);
    ok("D2.3 " + who + ": dadPinOk refuses \"\", blanks, null and undefined", F.A.run('!dadPinOk("")&&!dadPinOk("    ")&&!dadPinOk(null)&&!dadPinOk(undefined)'));
    const s = await tryDoor(F.A, DOORS[0], WRONG, true), g = await tryDoor(F.A, DOORS[1], WRONG, true), k = await tryDoor(F.A, DOORS[2], WRONG, false),
      j = await tryDoor(F.A, DOORS[3], WRONG, false), l = await tryDoor(F.A, DOORS[4], WRONG, false);
    ok("D2.4 " + who + ": what each door shows (admin code set) — Star controls and gifts \"Not right — try again.\", the check-up \"Incorrect PIN\", the game judge and the log box stay asking with no message",
      s.msg === "Not right — try again." && g.msg === "Not right — try again." && k.msg === "Incorrect PIN" && k.still && j.still && !j.opened && l.still && !l.opened);
    ok("D2.5 " + who + ": the admin code opens every Dad door, no card", await every(F.A, ADMIN, r => r.opened && !r.dadCard, true) && await every(F.A, ADMIN, r => r.opened && !r.dadCard, false));
    const N = await family(fam, {});
    const s2 = await tryDoor(N.A, DOORS[0], WRONG, true), g2 = await tryDoor(N.A, DOORS[1], WRONG, true), k2 = await tryDoor(N.A, DOORS[2], WRONG, false);
    ok("D2.6 " + who + ", no admin code either: Star controls and gifts say \"Mom hasn't set a Dad code yet.\", the check-up \"Incorrect PIN\"; nothing opens",
      s2.msg === "Mom hasn't set a Dad code yet." && g2.msg === "Mom hasn't set a Dad code yet." && k2.msg === "Incorrect PIN" && !s2.opened && !g2.opened && !k2.opened
      && await every(N.A, "", r => !r.opened && !r.threw, true));
  }
  // D3 changed from the dashboard while a device is open
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST, adminPin: ADMIN } });
    ok("D3.0 the first Dad starter opens Star controls", (await tryDoor(F.A, STAR, DST, true)).opened);
    F.dash.ref("settings/dadStarterPin").set(DST2); await F.flush();
    ok("D3.1 changed from the dashboard (no reload): the old Dad starter opens no Dad door", await every(F.A, DST, r => !r.opened && !r.dadCard, true));
    ok("D3.2 … the new one opens every Dad door, and Star controls on his link brings the card", await every(F.A, DST2, (r, d) => r.opened && r.dadCard === (d.k === "star"), true));
    ok("D3.3 … the device's cache follows (compared, not printed)", sameAs(F.A, 'HA_LS.getItem("ha_dad_starter")', DST2) && sameAs(F.A, "DAD_PIN", DST2));
    const B = await F.boot("dev_b");
    ok("D3.4 a second device booted later gets the new one", (await tryDoor(B, STAR, DST2, false)).opened && !(await tryDoor(B, STAR, DST, false)).opened);
    F.dash.ref("settings/dadStarterPin").remove(); await F.flush();
    ok("D3.5 cleared from the dashboard: DAD_PIN empty and the cache gone, on both devices", F.A.run('DAD_PIN===""&&DAD_PIN_BUILTIN===""&&HA_LS.getItem("ha_dad_starter")===null') && B.run('DAD_PIN===""'));
    ok("D3.6 … the cleared starter (and an empty entry) open no Dad door; the admin code opens every one", await every(F.A, DST2, r => !r.opened && !r.threw, true) && await every(F.A, "", r => !r.opened && !r.threw, true) && await every(F.A, ADMIN, r => r.opened && !r.dadCard, true));
  }
  // D4 DADSWITCH
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST } });
    F.A.run('HA_LS.setItem("ha_kiosk","dad");'); typeStar(F.A, DST); await settle(); F.A.run("nfAskClose();");
    const on1 = F.A.run("dadAwardOk()") === true && !!flag(F.A);
    F.dash.ref("settings/dadStarterPin").set(DST2); await F.flush();
    ok("D4.1 his switch on under the Dad starter; the dashboard changes the starter → off on his device at once, the flag gone", on1 && F.A.run("dadAwardOk()") === false && !flag(F.A));
    typeStar(F.A, DST2); await settle(); F.A.run("nfAskClose();");
    const on2 = F.A.run("dadAwardOk()") === true && !!flag(F.A);
    F.dash.ref("settings/dadStarterPin").remove(); await F.flush();
    ok("D4.2 on again under the new starter; the dashboard clears it → off, the flag gone", on2 && F.A.run("dadAwardOk()") === false && !flag(F.A));
    const G = await family(RIDGE, { settings: { dadStarterPin: DST, dadPin: OWN } });
    G.A.run('HA_LS.setItem("ha_kiosk","dad");'); typeStar(G.A, OWN); await settle();
    const on3 = G.A.run("dadAwardOk()") === true && !!flag(G.A);
    G.dash.ref("settings/dadStarterPin").set(DST2); await G.flush();
    const mid = G.A.run("dadAwardOk()") === true && !!flag(G.A);
    G.dash.ref("settings/dadStarterPin").remove(); await G.flush();
    ok("D4.3 his switch on under his OWN code: the starter changed or cleared leaves it on (his code is still the one in force)", on3 && mid && G.A.run("dadAwardOk()") === true && !!flag(G.A));
    // the switch left on, and the device reloads before it has the starter cached (the first load after this change ships)
    const H = await family(RIDGE, { settings: { dadStarterPin: DST } });
    H.A.run('HA_LS.setItem("ha_kiosk","dad");'); typeStar(H.A, DST); await settle(); H.A.run("nfAskClose();");
    const store = H.A.ctx.localStorage, keys = []; for (let i = 0; i < store.length; i++) keys.push(store.key(i));
    keys.filter(k => /ha_dad_starter$/.test(k)).forEach(k => store.removeItem(k));
    const R = await H.boot("dev_a", { silent: true, storage: store });
    const before = R.run("dadAwardOk()");
    const R2 = await H.boot("dev_a", { storage: store }); await H.flush();
    ok("D4.4 a switch left on, reloaded with no starter cached: off until the database answers (no code in force), then back on with the same starter — as at boot",
      before === false && R2.run("dadAwardOk()") === true && !!flag(R2));
    keys.filter(k => /ha_dad_starter$/.test(k)).forEach(k => store.removeItem(k));
    H.dash.ref("settings/dadStarterPin").set(DST2); await H.flush();
    const R3 = await H.boot("dev_a", { storage: store }); await H.flush();
    ok("D4.5 … but if the starter changed meanwhile, it does not come back: off, the flag gone", R3.run("dadAwardOk()") === false && !flag(R3));
    // Hub pins (2026-12-02): dspApply's last line. A tag saved from his link on this device's storage must NOT open the
    // controls when the plain app (not his link) is open — boot's own line refuses that, and so must the starter arriving.
    const onLink = async fam => { const X = await family(RIDGE, fam); X.A.run('HA_LS.setItem("ha_kiosk","dad");'); typeStar(X.A, DST); await settle(); X.A.run("nfAskClose();");
      const st = X.A.ctx.localStorage, ks = []; for (let i = 0; i < st.length; i++) ks.push(st.key(i)); return { X, st, ks, was: X.A.run("dadAwardOk()") === true && !!flag(X.A) }; };
    const drop = (o, re) => o.ks.filter(k => re.test(k)).forEach(k => o.st.removeItem(k));
    const shut = A => A.run("dadAwardOk()") === false && A.run("dadUnlocked") === false && !A.run("_kioskD()");
    {   // the starter in the database's first answer
      const o = await onLink({ settings: { dadStarterPin: DST } });
      drop(o, /ha_dad_starter$/); drop(o, /ha_kiosk$/);
      const R = await o.X.boot("dev_a", { storage: o.st }); await o.X.flush();
      ok("D4.6 the same device's storage with his switch's tag saved, opened on the plain app (NOT his link): the matching Dad starter arrives → the controls stay shut (dadUnlocked false, no Dad control open)",
        o.was && !!flag(R) && shut(R) && !(await tryDoor(R, STAR, WRONG, false)).opened);
    }
    {   // the starter arriving after settings/dadPin already answered "none" — not his link, then his link
      const o = await onLink({ settings: { dadStarterPin: DST } });
      o.X.dash.ref("settings/dadStarterPin").remove(); await o.X.flush();   // the switch goes off with it — save its tag back as it was
      const tag = (() => { o.X.A.ctx.__C = DST; return o.X.A.run('(function(){ var p=DAD_PIN; DAD_PIN=__C; var t=_dswTag(); DAD_PIN=p; return t; })()'); })();
      const plant = () => { o.ks.filter(k => /ha_dad_on$/.test(k)).concat(o.ks.filter(k => /ha_dad_on$/.test(k)).length ? [] : [o.ks.find(k => /ha_kiosk$/.test(k)).replace(/ha_kiosk$/, "ha_dad_on")]).forEach(k => o.st.setItem(k, tag)); };
      plant(); drop(o, /ha_dad_starter$/); drop(o, /ha_kiosk$/);
      const R = await o.X.boot("dev_a", { storage: o.st }); await o.X.flush();
      const pre = R.run('_dspDadRaw===null&&DAD_PIN===""&&dadUnlocked===false') && !!flag(R);
      o.X.dash.ref("settings/dadStarterPin").set(DST); await o.X.flush();
      ok("D4.7 … the same, with the starter arriving AFTER settings/dadPin answered \"none\" (not his link) → still shut",
        o.was && pre && sameAs(R, "DAD_PIN", DST) && !!flag(R) && shut(R));
      o.X.dash.ref("settings/dadStarterPin").remove(); await o.X.flush();
      plant(); drop(o, /ha_dad_starter$/); o.st.setItem(o.ks.find(k => /ha_kiosk$/.test(k)), "dad");
      const L = await o.X.boot("dev_a", { storage: o.st }); await o.X.flush();
      const preL = L.run('_dspDadRaw===null&&DAD_PIN===""&&dadUnlocked===false') && !flag(L);   // on his link the "none" answer already turned it off (as D4.2)
      o.X.dash.ref("settings/dadStarterPin").set(DST); await o.X.flush();
      const offL = L.run("dadAwardOk()") === false && !flag(L);
      typeStar(L, DST); await settle(); L.run("nfAskClose();");
      ok("D4.8 … on his link the same steps: the \"none\" answer turns his switch off (no code in force, the tag gone), the starter arriving later doesn't open it by itself; typing it turns it on",
        preL && offL && L.run("_kioskD()") === true && L.run("dadAwardOk()") === true && !!flag(L));
    }
    {   // the tag check itself: on his link dswCheck has already cleared a tag that no longer matches — unless storage refused
      const o = await onLink({ settings: { dadStarterPin: DST } });
      o.X.A.run('var __rm=HA_LS.removeItem; HA_LS.removeItem=function(k){ if(k==="ha_dad_on") throw new Error("storage refused"); return __rm.apply(this,arguments); };');
      o.X.dash.ref("settings/dadStarterPin").set(DST2); await o.X.flush();
      const st = o.X.A.run("dadAwardOk()") === false && !!flag(o.X.A);   // the old tag is still there
      o.X.A.run("HA_LS.removeItem=__rm;");
      ok("D4.9 on his link, storage refusing to delete the old switch tag: the Dad starter changed → the controls stay OFF (the stale tag doesn't match the new code)",
        o.was && st && o.X.A.run("_kioskD()") === true);
    }
  }
  // D5 his own code saved; turned off on purpose
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST, dadPin: OWN } });
    ok("D5.1 his own code saved: the Dad starter opens no Dad door", await every(F.A, DST, r => !r.opened && !r.dadCard, true));
    ok("D5.2 … his own code opens every Dad door, no card", await every(F.A, OWN, r => r.opened && !r.dadCard, true) && F.A.run('nfStarter("dad")===false&&_nfDadDb===true'));
    F.dash.ref("settings/dadStarterPin").set(DST2); await F.flush();
    ok("D5.3 … a new Dad starter from the dashboard changes nothing for him (his own code still wins)", sameAs(F.A, "DAD_PIN", OWN) && !(await tryDoor(F.A, STAR, DST2, true)).opened && (await tryDoor(F.A, STAR, OWN, true)).opened);
    // "" saved on purpose
    const G = await family(RIDGE, { settings: { dadStarterPin: DST, dadPin: "", adminPin: ADMIN } });
    ok("D5.4 his code turned OFF on purpose (\"\" saved): DAD_PIN stays empty with a starter saved; counted as his own (no card ever)", G.A.run('DAD_PIN===""&&_nfDadDb===true&&nfStarter("dad")===false'));
    ok("D5.5 … the Dad starter opens no Dad door; Star controls says \"Not right — try again.\"; the admin code still opens", await every(G.A, DST, r => !r.opened && !r.dadCard, true) && (await tryDoor(G.A, STAR, DST, true)).msg === "Not right — try again." && await every(G.A, ADMIN, r => r.opened, true));
    G.dash.ref("settings/dadStarterPin").set(DST2); await G.flush();
    const H = await family(RIDGE, { settings: { dadPin: "" } });
    H.dash.ref("settings/dadStarterPin").set(DST); await H.flush();
    ok("D5.6 … a starter changed later, or arriving after the \"\" answer: still off (nothing opens with it)", G.A.run('DAD_PIN===""') && !(await tryDoor(G.A, STAR, DST2, true)).opened && H.A.run('DAD_PIN===""&&_nfDadDb===true') && !(await tryDoor(H.A, STAR, DST, true)).opened);
    // PIN Settings turning his code off, not Howe, no starter loaded
    const P = await family(RIDGE, {});
    P.A.run('document.getElementById("dad-pin-set").value=""; document.getElementById("dad-pin-save-msg").textContent=""; saveDadPin();'); await P.flush();
    ok("D5.7 PIN Settings, no starter loaded: blank → \"Dad code turned off.\" and settings/dadPin = \"\" (never \"That's the starter code …\")",
      String(P.A.run('document.getElementById("dad-pin-save-msg").textContent')) === "Dad code turned off." && P.db.get("settings/dadPin") === "");
    const Q = await family(RIDGE, { settings: { dadStarterPin: DST } });
    Q.A.ctx.__V = DST; Q.A.run('document.getElementById("dad-pin-set").value=__V; saveDadPin();'); await Q.flush();
    ok("D5.8 … with the starter loaded, PIN Settings still refuses it as his own code, nothing written", /starter code every family has/.test(String(Q.A.run('document.getElementById("dad-pin-save-msg").textContent'))) && Q.db.get("settings/dadPin") == null);
    // the card refuses the loaded starter; his own saved from the card
    const C = await family(RIDGE, { settings: { dadStarterPin: DST } });
    await tryDoor(C.A, STAR, DST, true);
    C.A.run('HA_LS.setItem("ha_kiosk","dad"); document.getElementById("dad-pin-input").value=' + 'String(DAD_PIN_BUILTIN)' + '; dadPinTry();'); await settle();
    const typeCard = (a, b) => { C.A.ctx.__A = a; C.A.ctx.__B = b; C.A.run('document.getElementById("nf-ask-a").value=__A; document.getElementById("nf-ask-b").value=__B; nfAskSave("dad");'); return String(C.A.run('document.getElementById("nf-ask-err").textContent')); };
    const m = C.db.log.length;
    ok("D5.9 the card refuses the loaded Dad starter as \"his own\", nothing written", /starter code every family has/.test(typeCard(DST, DST)) && C.db.log.length === m);
    typeCard(OWN, OWN); await C.flush();
    ok("D5.10 he saves his own: ONE write to settings/dadPin; then the starter opens nothing and his opens", C.db.get("settings/dadPin") === OWN && C.db.log.slice(m).filter(w => w.dev === "dev_a").length === 1
      && await every(C.A, DST, r => !r.opened, true) && await every(C.A, OWN, r => r.opened && !r.dadCard, true));
  }
  // D6 a saved copy of the Dad starter
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST, dadPin: DST } });
    ok("D6.1 settings/dadPin holds a copy of the Dad starter: still \"not chosen yet\", the starter brings the card on his link", F.A.run('_nfDadDb===false&&nfStarter("dad")===true') && (await tryDoor(F.A, STAR, DST, true)).dadCard);
    const G = await family(RIDGE, { settings: { dadPin: DST } });
    ok("D6.2 … the copy answered first with no starter: counted as his own for now", G.A.run("_nfDadDb===true"));
    G.dash.ref("settings/dadStarterPin").set(DST); await G.flush();
    ok("D6.3 … the same starter then arrives: re-decided as \"not chosen yet\", the card comes", G.A.run('_nfDadDb===false&&nfStarter("dad")===true') && (await tryDoor(G.A, STAR, DST, true)).dadCard);
  }
  // D7 before the database answers
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST } });
    const store = F.A.ctx.localStorage;   // this device's storage, with the Dad starter cached
    const R = await F.boot("dev_a", { silent: true, storage: store });
    ok("D7.1 the same device reloaded, the database not answering yet: the cached Dad starter opens Star controls", R.run("_nfDadDb===null") && (await tryDoor(R, STAR, DST, true)).opened);
    ok("D7.2 … and no card before the database has answered", !(await tryDoor(R, STAR, DST, true)).dadCard);
    const N = await F.boot("dev_new", { silent: true });
    ok("D7.3 a brand-new device before the database answers: no starter, DAD_PIN empty", N.run('DAD_PIN===""&&DAD_PIN_BUILTIN===""'));
    ok("D7.4 … every Dad door refuses (the starter included), no throw, no card", await every(N, DST, r => !r.opened && !r.threw && !r.dadCard, true) && await every(N, "", r => !r.opened && !r.threw, true));
  }
  // D8 Howe
  {
    const H = await family(undefined, { settings: { dadStarterPin: DST, starterPin: MOMST } });
    ok("D8.1 Howe, no own Dad code, a Dad starter saved: it is Howe's Dad code — every Dad door opens, on his link too, no card", H.A.run("HA_IS_HOWE") === true && sameAs(H.A, "DAD_PIN", DST) && await every(H.A, DST, r => r.opened && !r.dadCard && !r.mom, true) && await every(H.A, DST, r => r.opened && !r.dadCard, false));
    ok("D8.2 … the retired digits open nothing", await every(H.A, DADOLD, r => !r.opened, true));
  }
  // D9 no writes, no leaks — one more family run end to end, then its log
  {
    const F = await family(RIDGE, { settings: { dadStarterPin: DST, adminPin: ADMIN } });
    for (const v of [DST, WRONG, ADMIN]) for (const link of [false, true]) await every(F.A, v, () => true, link);
    F.dash.ref("settings/dadStarterPin").set(DST2); await F.flush(); await every(F.A, DST2, () => true, true);
    F.dash.ref("settings/dadStarterPin").remove(); await F.flush();
    ok("D9.1 the app wrote nothing to settings/dadStarterPin (only the pretend dashboard did)", F.db.log.filter(w => /settings\/dadStarterPin/.test(w.path) || (w.keys || []).some(k => /dadStarterPin/.test(k))).every(w => w.dev === "dash"));
    ok("D9.2 no code value in any toast or log line", !ALL.some(c => F.A.logs.some(l => l.indexOf(c) >= 0) || String(F.A.run("__toasts.join('|')")).indexOf(c) >= 0));
    const pg = (() => { F.dash.ref("settings/dadStarterPin").set(DST); return null; })();
    await F.flush();
    F.A.run('tab="schedule"; schedShowAdmin=true; adminPinUnlocked=true; adminSubTab="settings"; try{ renderSchedule(document.getElementById("content")); }catch(e){}');
    const h = String(F.A.run('document.getElementById("content").innerHTML')), at = h.indexOf('id="dad-pin-set"');
    ok("D9.3 PIN Settings' Dad box never shows the Dad starter's digits (not Howe): its hint says \"none\"", at > 0 && h.indexOf(DST) < 0 && /placeholder="none"/.test(h.slice(at, at + 200)));
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(hide(e && e.stack || e)); process.exit(1); });
