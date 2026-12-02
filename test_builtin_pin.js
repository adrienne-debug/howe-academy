/*
 * NFPIN1 — the starter Mom PIN lives in ONE place: `const APP_PIN_BUILTIN` in index.html (her words 2026-11-30: "i want my
 * admin pin to stay the same and the built in to be changed"). Everything else reads it: APP_PIN falls back to it, the NFCODE
 * card compares to it, library.js / play.js carry no code of their own (they read APP_PIN, or nothing opens), and no test
 * writes its digits — tests read the constant from the source under test, so the suite passes with any 4 digits.
 *
 * Codes are NEVER printed here. "The old digits" are the starter PIN before her change; the test knows them only as a hash
 * (the 4-digit string whose sha-256 with the salt below is OLD_HASH) so no file holds them. While the built-in still holds
 * the old digits, the checks that need a difference say "(the built-in is still the old digits)" and pass.
 *
 *   A. one place: the constant (not the pre-NFPIN1 digits — by hash —, 4 digits, not the Dad code's), APP_PIN's fallback, no other quoted copy in index.html, none in the library.js / play.js /
 *      classes.js doors; the two side doors fail closed with neither pinOk nor APP_PIN
 *   B. a family that is not Howe, no admin code, no saved PIN: the old digits open nothing; the built-in opens Mom mode and
 *      brings the "choose your own" card
 *   C. … whose admin code holds the old digits (her choice: the admin code stays): the old digits still open, no card
 *   D. … with its own saved PIN: unchanged — its own PIN opens, the built-in and the old digits open nothing, no card
 *   E. Howe, no saved PIN: the built-in opens Mom mode, no card; the old digits open nothing (unless an admin code holds them)
 *
 * STARTERDB (her ask 2026-12-01, "A, none in code"): the starter left the code. `APP_PIN_BUILTIN` keeps its name but is LOADED —
 * the device's cache (ha_starter_pin), then settings/starterPin, saved per family from the howe-families dashboard; "" when none.
 * So A1/A3/A11–A13 now pin that NO starter digits are written (the NFPIN1 digits, like the old ones, are known here only by
 * hash: CUR_HASH), and B–E save a starter made up at run time to each pretend family's database (never printed).
 *
 *   run:  node test_builtin_pin.js        BUILTIN_INDEX=<a changed copy of index.html> node test_builtin_pin.js  (a fault run)
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const S = require("./test_fixtures/demo_week_sandbox.js");

const INDEX = process.env.BUILTIN_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");
const lib = fs.readFileSync(path.join(__dirname, "library.js"), "utf8"), play = fs.readFileSync(path.join(__dirname, "play.js"), "utf8");
const cls = fs.readFileSync(path.join(__dirname, "classes.js"), "utf8");
let pass = 0, fail = 0;
const ok = (m, c) => { if (c) { pass++; console.log("  ok  - " + m); } else { fail++; console.log("  FAIL- " + m); } };

const SALT = "howe-builtin-mom:", OLD_HASH = "66d0e80cc50fde460a38fa34e6987ce547f2d8a27af4b7b514354e9908405517";
const OLD = (() => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update(SALT + d).digest("hex") === OLD_HASH) return d; } return null; })();
// STARTERDB: before — const BUILT = (src.match(/const APP_PIN_BUILTIN="(\d{4})"/) || [])[1] || null;
// The NFPIN1 starter (main 22d678e1's `const APP_PIN_BUILTIN`), hashed once with SALT — the digits are never stored.
const CUR_HASH = "3db454615ce42802ecb1b5709a9c57de415363af502e0b2e73ca13e5d32032fa";
const CUR = (() => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update(SALT + d).digest("hex") === CUR_HASH) return d; } return null; })();
// …and the retired Dad starter (main eb1c6476's `const DAD_PIN_BUILTIN`; DSTARTDB moved it to the database), by hash with its own salt.
const DAD_SALT = "howe-builtin-dad:", DAD_HASH = "9689ade0f172cc4afbdbdd0c5c7cbba3635e06a266ea801d396bfd2aa0cbfbe1";
const DADOLD = (() => { for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (crypto.createHash("sha256").update(DAD_SALT + d).digest("hex") === DAD_HASH) return d; } return null; })();
// The starter now lives in each family's database: one made up at run time (4 different digits, none of the codes above).
// DSTARTDB: before — const no = [OLD, CUR, "4826", "9051", "1111", "0000", (src.match(/const DAD_PIN_BUILTIN="(\d{4})"/) || [])[1]];
const BUILT = (() => { const no = [OLD, CUR, "4826", "9051", "1111", "0000", DADOLD];
  for (;;) { const d = String(1000 + Math.floor(Math.random() * 9000)); if (new Set(d).size === 4 && no.indexOf(d) < 0) return d; } })();
const SAME = BUILT === OLD;   // never, by construction (kept so B–E read as they did)
const note = SAME ? " (the built-in is still the old digits)" : "";
const OWN = "4826", ADMIN_OTHER = "9051";   // made-up codes

// A. one place
// A1 before STARTERDB: ok("A1 index.html: one `const APP_PIN_BUILTIN` with 4 digits", (src.match(/const APP_PIN_BUILTIN="\d{4}"/g) || []).length === 1 && !!BUILT);
ok("A1 index.html: APP_PIN_BUILTIN is declared once, holds no digits, and is loaded (the device's ha_starter_pin cache, else \"\")",
  !/APP_PIN_BUILTIN\s*=\s*["'`]\d/.test(src) && !/const APP_PIN_BUILTIN/.test(src) && (src.match(/let APP_PIN_BUILTIN=/g) || []).length === 1
  && /let APP_PIN_BUILTIN=\(function\(\)\{ try\{ return String\(HA_LS\.getItem\("ha_starter_pin"\)\|\|""\)\.trim\(\); \}catch\(e\)\{ return ""; \} \}\)\(\);/.test(src));
ok("A2 APP_PIN falls back to it (no digits of its own)", /let APP_PIN=HA_LS\.getItem\("ha_app_pin"\)\|\|APP_PIN_BUILTIN;/.test(src));
// A3 before STARTERDB: ok("A3 no other quoted copy of the built-in in index.html", (src.split('"' + BUILT + '"').length - 1) === 1 && (src.split("'" + BUILT + "'").length - 1) === 0);
ok("A3 the NFPIN1 starter's digits are nowhere in index.html — quoted or not (found by hash)", !!CUR && src.split(CUR).length === 1);
const fnIn = (t, name) => { const a = t.indexOf("function " + name + "("); if (a < 0) return ""; let i = t.indexOf("{", a), d = 0, j = i; for (; j < t.length; j++) { if (t[j] === "{") d++; else if (t[j] === "}") { d--; if (!d) break; } } return t.slice(a, j + 1); };
const LB = fnIn(lib, "lbPinTry"), PL = fnIn(play, "plMomPinTry"), CP = fnIn(cls, "cpdrPinOk");
ok("A4 library.js / play.js / classes.js doors carry no code of their own (no quoted digits)", !!LB && !!PL && !!CP && ![LB, PL, CP].some(t => /["']\d{4}["']/.test(t)));
{
  // the two side doors with neither pinOk nor APP_PIN: nothing opens (fail closed); with APP_PIN only: it alone opens
  const run = (fn, call, g) => { const c = Object.assign({ window: {}, document: { getElementById: () => null }, setTimeout: () => 0, plCloseSheet() {}, plSetMode(m) { c.mode = m; } }, g); vm.createContext(c); vm.runInContext(fn, c); vm.runInContext(call, c); return c.window._plMomOk === true; };
  const tries = ["0000", CUR, OWN, BUILT];   // STARTERDB: before — a literal here (the NFPIN1 digits); now found by hash
  ok("A6 Library door with no pinOk and no APP_PIN: nothing opens", tries.every(v => !run(LB, 'lbPinTry("' + v + '")', {})));
  ok("A7 School Room door with no pinOk and no APP_PIN: nothing opens", tries.every(v => !run(PL, 'plMomPinTry("' + v + '")', {})));
  ok("A8 … with APP_PIN only: that code opens both, others don't", run(LB, 'lbPinTry("' + OWN + '")', { APP_PIN: OWN }) && run(PL, 'plMomPinTry("' + OWN + '")', { APP_PIN: OWN }) && !run(LB, 'lbPinTry("0000")', { APP_PIN: OWN }) && !run(PL, 'plMomPinTry("0000")', { APP_PIN: OWN }));
  ok("A9 … with pinOk: pinOk decides", run(LB, 'lbPinTry("' + OWN + '")', { pinOk: v => v === OWN }) && !run(LB, 'lbPinTry("' + OWN + '")', { pinOk: () => false, APP_PIN: OWN }));
}
ok("A10 the test found the old digits from their hash", !!OLD);
// OLD_HASH is the PRE-NFPIN1 starter Mom PIN (main 63ddb028's `let APP_PIN=…||"…"`, hashed once with SALT — the digits are
// never stored). The hub's fault pass 2026-11-30: setting APP_PIN_BUILTIN back to the old digits passed every check that
// reads the constant, so these three pin the value itself without writing it.
const hashOf = d => crypto.createHash("sha256").update(SALT + d).digest("hex");
// DSTARTDB: before — const DADB = (src.match(/const DAD_PIN_BUILTIN="(\d{4})"/) || [])[1] || null;
// A11–A13 before STARTERDB (the constant's value): not the pre-NFPIN1 digits (by hash) · exactly 4 digits · not the Dad code's.
//   ok("A11 the starter Mom PIN is not the pre-NFPIN1 one (compared by hash)", !!BUILT && hashOf(BUILT) !== OLD_HASH);
//   ok("A12 … it is exactly 4 digits", /^\d{4}$/.test(BUILT || ""));
//   ok("A13 … and not the same as the built-in Dad code", !!DADB && BUILT !== DADB);
// Now there is no value in the code: the 4-digit rule is the dashboard's save box (/^\d{4}$/, not in this repo), and these pin
// that neither starter's digits came back, in any of the five files, and that the Dad starter did not move.
const quoted = (t, d) => new RegExp("[\"'`]" + d + "[\"'`]").test(t);
ok("A11 neither the pre-NFPIN1 nor the NFPIN1 starter digits are written quoted in index.html (by hash)", !!OLD && !!CUR && !quoted(src, OLD) && !quoted(src, CUR));
{
  const env = fs.readFileSync(path.join(__dirname, "env.js"), "utf8");
  const standalone = (t, d) => t.split("\n").filter(l => new RegExp("(^|[^0-9])" + d + "(?![0-9])").test(l));
  const clsHits = standalone(cls, CUR);
  ok("A12 library.js, play.js, env.js hold neither starter's digits at all; classes.js only in its weekday sets (Mon–Thu = weekday digits), never as a code",
    [lib, play, env].every(t => t.indexOf(CUR) < 0 && t.indexOf(OLD) < 0) && cls.indexOf(OLD) < 0
    && clsHits.every(l => /weekday|Mon–Thu|CPCO_OPTS/.test(l)) && !/PIN|pin/.test(clsHits.join("\n")));
}
// A13 before DSTARTDB (2026-12-02):
//   ok("A13 the Dad starter is untouched: still one `const DAD_PIN_BUILTIN` with 4 digits, the same digits as before (by hash)",
//     (src.match(/const DAD_PIN_BUILTIN="\d{4}"/g) || []).length === 1 && !!DADB && crypto.createHash("sha256").update(DAD_SALT + DADB).digest("hex") === DAD_HASH);
// Now the Dad starter also lives in each family's database (her "Yes, same way" 2026-12-02): pin that its retired digits are gone
// from index.html and the side files and that it is not a constant any more — test_dad_starter_db.js covers the rest.
ok("A13 the Dad starter is no longer in the code (DSTARTDB): no `const DAD_PIN_BUILTIN`, its retired digits in none of the five files (found by hash)",
  !!DADOLD && !/const DAD_PIN_BUILTIN/.test(src) && /let DAD_PIN_BUILTIN=\(function\(\)\{/.test(src)
  && [src, lib, play, cls, fs.readFileSync(path.join(__dirname, "env.js"), "utf8")].every(t => t.indexOf(DADOLD) < 0));
{
  // the side doors' fallback (no pinOk, no APP_PIN — or APP_PIN empty): nothing opens, an empty entry included. The door's
  // own `length<4` guard hides an empty entry, so the compare is also tried with that guard taken out.
  const noGuard = t => t.replace(/if\((v|val)\.length<4\)return;/, "");
  const run = (fn, call, g) => { const c = Object.assign({ window: {}, document: { getElementById: () => null }, setTimeout: () => 0, plCloseSheet() {}, plSetMode() {} }, g); vm.createContext(c); vm.runInContext(fn, c); vm.runInContext(call, c); return c.window._plMomOk === true; };
  const ent = ["", "    ", "0000", OWN, BUILT || "1111", CUR], states = [{}, { APP_PIN: "" }, { APP_PIN: null }];
  const shut = (fn, name) => states.every(g => ent.every(v => !run(fn, name + "(" + JSON.stringify(v) + ")", g)));
  ok("A14 Library door, no pinOk and no APP_PIN (or an empty one): nothing opens, an empty entry included (also with its length guard taken out)",
    noGuard(LB) !== LB && shut(LB, "lbPinTry") && shut(noGuard(LB), "lbPinTry"));
  ok("A15 School Room door, the same: nothing opens, an empty entry included (also with its length guard taken out)",
    noGuard(PL) !== PL && shut(PL, "plMomPinTry") && shut(noGuard(PL), "plMomPinTry"));
}

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }] };
const START = new Date(2026, 11, 1, 10, 0, 0).getTime();
async function family(fam, tree) {
  tree = JSON.parse(JSON.stringify(tree || {})); tree.settings = tree.settings || {};   // STARTERDB: the dashboard saved the starter here
  if (!("starterPin" in tree.settings)) tree.settings.starterPin = BUILT;
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(tree || {}, clock, sched);
  const A = S.bootDevice({ name: "dev_a", dev: "dev_a", db, clock, sched, family: fam, indexPath: INDEX });
  await sched.run(clock.now + 3000);
  A.run('var __toasts=[]; gwShowToast=function(m){ __toasts.push(String(m)); };');
  return { A, db };
}
const settle = () => new Promise(r => setImmediate(r));
// the Mom switch and the Schedule's Mom box: each turns Mom mode on through pinOk
const DOORS = [["the Mom switch", 'momGateTry({value:V,focus:function(){}},true)'], ["the Schedule's Mom box", 'checkMomPin(V)']];
async function tryAll(F, v) {
  const out = [];
  for (const [n, run] of DOORS) {
    F.A.run('haMomOff(); document.getElementById("nf-ask-wrap")&&(document.getElementById("nf-ask-wrap").innerHTML="");');
    F.A.ctx.__V = v; F.A.run("var V=__V;"); F.A.run(run); await settle();
    const w = F.A.ctx.document.getElementById("nf-ask-wrap");
    out.push({ n, open: !!F.A.run("momHere()"), card: /Choose your own/.test(String(w ? w.innerHTML : "")) });
  }
  return out;
}
const all = (r, f) => r.length === DOORS.length && r.every(f);

(async () => {
  // B. not Howe, no admin code, no saved PIN
  {
    const F = await family(RIDGE, {});
    const b = await tryAll(F, BUILT), o = await tryAll(F, OLD);
    ok("B1 not Howe, no admin code, no saved PIN: the built-in opens Mom mode at both doors and brings the \"choose your own\" card", all(b, x => x.open && x.card));
    ok("B2 … the old digits open nothing" + note, SAME ? all(o, x => x.open && x.card) : all(o, x => !x.open && !x.card));
    ok("B3 … a made-up wrong code opens nothing", all(await tryAll(F, "1111"), x => !x.open && !x.card));
    ok("B4 … the NFPIN1 starter's digits (no longer in the code) open nothing", all(await tryAll(F, CUR), x => !x.open && !x.card));
  }
  // C. not Howe, admin code = the old digits
  {
    const F = await family(RIDGE, { settings: { adminPin: OLD } });
    const o = await tryAll(F, OLD), b = await tryAll(F, BUILT);
    ok("C1 not Howe, no saved PIN, admin code holds the old digits: the old digits still open Mom mode, no card", all(o, x => x.open && !x.card));
    ok("C2 … the built-in opens Mom mode and brings the card" + note, SAME ? all(b, x => x.open && !x.card) : all(b, x => x.open && x.card));
    const G = await family(RIDGE, { settings: { adminPin: ADMIN_OTHER } });
    ok("C3 an admin code with other digits: it opens, no card; the old digits open nothing" + note, all(await tryAll(G, ADMIN_OTHER), x => x.open && !x.card) && (SAME || all(await tryAll(G, OLD), x => !x.open)));
  }
  // D. not Howe, own saved PIN
  {
    const F = await family(RIDGE, { settings: { pin: OWN } });
    ok("D1 not Howe, its own saved PIN: it opens Mom mode, no card", all(await tryAll(F, OWN), x => x.open && !x.card));
    ok("D2 … the built-in opens nothing", all(await tryAll(F, BUILT), x => !x.open && !x.card));
    ok("D3 … the old digits open nothing", all(await tryAll(F, OLD), x => !x.open && !x.card));
    const W = await family(RIDGE, { settings: { pin: OWN, adminPin: OLD } });
    ok("D4 … with an admin code holding the old digits: they open, no card; its own PIN still opens", all(await tryAll(W, OLD), x => x.open && !x.card) && all(await tryAll(W, OWN), x => x.open && !x.card));
  }
  // E. Howe, no saved PIN
  {
    const H = await family(undefined, {});
    ok("E1 Howe, no saved PIN: the built-in opens Mom mode at both doors, no card", H.A.run("HA_IS_HOWE") === true && all(await tryAll(H, BUILT), x => x.open && !x.card));
    ok("E2 … the old digits open nothing" + note, SAME || all(await tryAll(H, OLD), x => !x.open && !x.card));
    const HA = await family(undefined, { settings: { adminPin: OLD } });
    ok("E3 Howe with an admin code holding the old digits: they still open Mom mode, no card; the built-in opens too", all(await tryAll(HA, OLD), x => x.open && !x.card) && all(await tryAll(HA, BUILT), x => x.open && !x.card));
    const HO = await family(undefined, { settings: { pin: OWN } });
    ok("E4 Howe with a saved PIN: unchanged — it opens, the built-in doesn't" + (SAME ? "" : ", nor the old digits"), all(await tryAll(HO, OWN), x => x.open && !x.card) && all(await tryAll(HO, BUILT), x => !x.open) && (SAME || all(await tryAll(HO, OLD), x => !x.open)));
  }
  console.log("\n" + pass + " passed, " + fail + " failed" + (SAME ? "   (the built-in is still the old digits: B2/C2/C3/E2 check the day it changes)" : ""));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
