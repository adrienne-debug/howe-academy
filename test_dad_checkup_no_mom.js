/*
 * test_dad_checkup_no_mom.js — DADCKNOMOM: Dad's code at the 🩺 check-up's code box "runs the check-up and nothing more" (her "Yes,
 * fix that" 2026-11-30). ckMomStart → kitPinGate(…,{dad:true}) → kitPinCheck: when ONLY the Dad code matched, the door runs with
 * {dad:true} and haMomOn() is not called; the check-up gets a pass for this kid's one check-up and this sitting (ckDadPassOk, read by
 * ckMomOk), spent when the sitting ends. The Mom PIN / admin code: exactly as before (Mom's rule wins when the digits are both).
 * The WHOLE app runs per device (test_fixtures/house_world.js) on the made-up demo family; kid_a has a made-up math check-up (8 facts,
 * 4 a day). Codes are made up at run time and never printed.
 *   A  Dad's code: the check-up runs to the same result as the app before; Mom mode off before, during and after, the device's
 *      storage byte-identical (nothing saved at all), Dad's controls not on; mid-sitting and afterwards the kid's pages = a device where no code was typed;
 *      a reload mid-sitting stays a kid's device (the app before: Mom mode, and it survived the reload — the hole)
 *   B  the Mom PIN, the admin code, the digits that are both: = the app before (writes, Mom mode, ha_mom_on, the pages)
 *   C  a wrong code refused · Mom mode already on: = the app before · the pass opens nothing else (another kid, another check-up)
 *   D  dry-run: Dad's code runs it on that screen, nothing reaches the database, no Mom mode
 *   E  every other kitPinGate door (no {dad:true}): Dad's code refused, Mom's PIN = the app before
 * "The app before" = DCM_BEFORE_SRC (default: the tree under test) with DADCKNOMOM taken out. DCM_INDEX = another copy to test.
 *   run: node test_dad_checkup_no_mom.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const SB = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const IDX = process.env.DCM_INDEX || path.join(__dirname, "index.html");

// ── the app before: DADCKNOMOM taken out (each piece exactly once) ──
const R = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("test_dad_checkup_no_mom: the app before cannot be built — " + l + " found " + n + "×"); return s.replace(a, () => b); };
const BASE_IDX = (() => { let s = fs.readFileSync(process.env.DCM_BEFORE_SRC || IDX, "utf8");
  const re = /^\/\/ DADCKNOMOM_START[^\n]*\n[\s\S]*?^\/\/ DADCKNOMOM_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("test_dad_checkup_no_mom: the app before cannot be built — the DADCKNOMOM block");
  s = s.replace(re, "");
  s = R(s, '  const momOk=pinOk(v);\n  if(dadOk&&!momOk){ const t=window._kitPinThen; kitPinClose(); if(typeof t==="function") t({dad:true}); return; }   // DADCKNOMOM: Dad\'s code alone runs the door and nothing more — no Mom mode\n  if(momOk||dadOk){ haMomOn();',
    "  if(pinOk(v)||dadOk){ haMomOn();", "kitPinCheck");
  s = R(s, '||(typeof ckDadPassOk==="function"&&ckDadPassOk(kid,sid)); }', "; }", "ckMomOk");
  s = R(s, '  const go=function(o){ if(o&&o.dad&&typeof ckDadPassGo==="function"){ ckDadPassGo(kid,sid); return; } ckKidUnlock=!was; ckStart(kid,sid,0); };   // DADCKNOMOM: Dad\'s code → this sitting only',
    "  const go=function(){ ckKidUnlock=!was; ckStart(kid,sid,0); };", "ckMomStart's go");
  if (/DADCKNOMOM|ckDadPass/.test(s)) throw new Error("test_dad_checkup_no_mom: the app before still has DADCKNOMOM");
  const t = path.join(os.tmpdir(), "dad_ck_nomom_before_" + process.pid + ".html"); fs.writeFileSync(t, s); return t; })();
console.log("(the app before: " + (process.env.DCM_BEFORE_SRC ? "DCM_BEFORE_SRC" : "the tree under test") + " with DADCKNOMOM taken out" + (process.env.DCM_INDEX ? "; under test: DCM_INDEX" : "") + ")");

// made-up codes (never printed)
const pick = (...not) => { for (;;) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (not.indexOf(c) < 0) return c; } };
const MOM = pick(), DAD = pick(MOM), ADMIN = pick(MOM, DAD), WRONG = pick(MOM, DAD, ADMIN);
const CODES = [MOM, DAD, ADMIN, WRONG];
const hide = s => CODES.reduce((t, c) => String(t).split(c).join("####"), String(s));
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + hide(J(x)).slice(0, 700) + ")" : "")); } };

const FACTS = () => { const c = []; let o = 0; for (const n of [2, 3]) for (let k = 1; k <= 4; k++) c.push({ family: "× · " + n + "s", name: n + "×" + k, def: String(n * k), stage: 1, order: o++ }); return c; };
const CAP = "globalThis.__toast=[];gwShowToast=function(m){ __toast.push(m); };mwToast=function(m){ __toast.push(m); };confirm=function(){ return true; };1";
async function mkW(index, settings) {
  const w = await W.world({ index, mode: "off", tree: { config: clone(W.FX.db.config), settings: settings || { pin: MOM, dadPin: DAD, adminPin: ADMIN },
    unitStudies: { mf: { id: "mf", title: "Facts", stages: [{ n: 1, label: "L1" }], decks: [{ key: "F", mode: "flash", cards: FACTS() }], enrolled: { kid_a: true, kid_b: true }, kidStage: { kid_a: { stage: 1 }, kid_b: { stage: 1 } } } },
    mastery: { kid_a_sessions: { ck1: { name: "Check-up: facts", kind: "checkup", who: "mom", unit: "mf", stage: 1, perDay: 4, quick: 2, untested: "spot" }, ck2: { name: "Check-up: more", kind: "checkup", who: "mom", unit: "mf", stage: 1, perDay: 4, quick: 2, untested: "spot" } },
      kid_b_sessions: { ck1: { name: "Check-up: facts", kind: "checkup", who: "mom", unit: "mf", stage: 1, perDay: 4, quick: 2, untested: "spot" } } } } });
  const B = w.boot("B", "devB"), C = w.boot("C", "devC");   // two kid-screen devices: B gets the code, C never does
  for (const d of [B, C]) { d.run(CAP); kidScreen(d); }
  await w.flush(); return { w, B, C, index };
}
const kidScreen = d => d.run("tab='mastery';masteryKid='kid_a';1");
function reboot(S, d, name) {
  const m = new Map(), st = { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; } };
  const old = d.ctx.localStorage; for (let i = 0; i < old.length; i++) { const k = old.key(i); st.setItem(k, old.getItem(k)); }
  const i = S.w.devs.indexOf(d); if (i >= 0) S.w.devs.splice(i, 1);
  const D2 = SB.bootDevice({ name, dev: d.id, db: S.w.db, clock: S.w.clock, sched: S.w.sched, family: W.FX.family, indexPath: S.index, globals: { localStorage: st } });
  S.w.devs.push(D2); D2.run(CAP); kidScreen(D2); return D2;
}
const door = (d, code, kid, sid) => { d.run("ckMomStart(" + J(kid || "kid_a") + "," + J(sid || "ck1") + ");1"); d.set("__c", code); d.run("kitPinCheck(__c);delete globalThis.__c;1"); };
const st = d => JSON.parse(d.run("JSON.stringify({mom:momHere(),mma:momModeActive,mpu:momPinUnlocked,apu:adminPinUnlocked,mast:mastAdminPinOk,ls:HA_LS.getItem('ha_mom_on'),dad:dadAwardOk(),run:!!ckRun,box:((document.getElementById('kit-pin-wrap')||{}).innerHTML||'')!==''})"));
// the device's whole storage, every key and value, localStorage and sessionStorage (for "nothing saved at all")
const store = d => { const o = {}; for (const nm of ["localStorage", "sessionStorage"]) { const s = d.ctx[nm], m = {}; for (let i = 0; i < s.length; i++) { const k = s.key(i); m[k] = s.getItem(k); } o[nm] = m; } return J(o); };
const storeDiff = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), out = []; for (const nm of Object.keys(x)) for (const k of new Set([...Object.keys(x[nm]), ...Object.keys(y[nm])])) if (x[nm][k] !== y[nm][k]) out.push(nm + ":" + k); return out; };
const CKBOX = "ckRenderHtml('kid_a',ckSession('kid_a','ck1')).length";
const MOMOFF = s => !s.mom && !s.mma && !s.mpu && !s.apu && !s.mast;
const writes = (w, m) => w.since(m).filter(e => !/^(get|once|on|off|read)/.test(String(e.op || ""))).map(e => e.op + " " + e.path);
const page = (d, f) => { d.run("globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1"); try { d.run(f + "(__el);1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
// the kid's screens: the check-up box, the Mastery page, Kids' Corner, Mom's Day (its door), the Schedule
const pages = d => { const o = {}; o.ck = d.run("ckRenderHtml('kid_a',ckSession('kid_a','ck1'))"); o.mastery = page(d, "renderMastery");
  d.run("tab='kids';1"); o.corner = page(d, "renderKidsCorner"); d.run("tab='moms-plan';1"); o.momsDay = page(d, "renderMomsPlan"); d.run("tab='schedule';1"); o.sched = page(d, "renderSchedule"); kidScreen(d); return o; };
const samePages = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
const diffPages = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]);
// grade the sitting through: ✓ on every card until today's share is done (or 12 taps)
const sit = async (S, d) => { let n = 0; while (d.run("!!ckRun") && n < 12) { d.run("ckTap('c');1"); await S.w.flush(); n++; } return n; };
const ckData = w => clone(w.get("mastery/kid_a_checkup"));
const RUNNING = /✓ Got it<\/button>|tap the fact/;

(async () => {
console.log("\n── A · Dad's code: the check-up runs, nothing more ──");
const N = await mkW(IDX), O = await mkW(BASE_IDX);
ok("(setup) kid_a's check-up: 8 facts, 4 today; both devices are a kid's screen (not Mom, no code)", N.B.run("ckCards(ckSession('kid_a','ck1')).length") === 8 && MOMOFF(st(N.B)) && /This is a check-up with Mom/.test(N.B.run("ckRenderHtml('kid_a',ckSession('kid_a','ck1'))")));
const before = st(N.B), m0 = N.w.mark(), mo = O.w.mark();
door(N.B, DAD); door(O.B, DAD); await N.w.flush(); await O.w.flush();
{ const s = st(N.B), so = st(O.B);
  ok("Dad's code: the box closes and the sitting starts (the run screen), as in the app before", s.run && !s.box && so.run && RUNNING.test(N.B.run("ckRenderHtml('kid_a',ckSession('kid_a','ck1'))")));
  ok("…Mom mode OFF: momHere / momModeActive / momPinUnlocked / adminPinUnlocked / mastAdminPinOk all false (the app before: all on)", MOMOFF(s) && so.mom && so.mma && so.apu, [s, so]);
  ok("…nothing about Mom mode saved on the device (ha_mom_on as it was before the code; the app before saved \"1\")", s.ls === before.ls && so.ls === "1", [before.ls, s.ls, so.ls]);
  ok("…Dad's controls not turned on (dadAwardOk false)", !s.dad);
  ok("…nothing written to the database by the door", writes(N.w, m0).length === 0 && writes(O.w, mo).length === 0, writes(N.w, m0)); }
// mid-sitting: one fact graded
N.B.run("ckTap('c');1"); O.B.run("ckTap('c');1"); await N.w.flush(); await O.w.flush();
{ const pB = pages(N.B), pC = pages(N.C);
  ok("mid-sitting, the check-up box is running and grading on the kid's device (no Mom mode)", RUNNING.test(pB.ck) && MOMOFF(st(N.B)) && !!((ckData(N.w) || {}).ck1 || {}).f);
  const rest = k => k !== "ck" && k !== "mastery";   // the check-up box (and the Mastery page that holds it) show the running sitting
  ok("mid-sitting, every other page on that device = a device where no code was typed (Kids' Corner, Mom's Day door, Schedule)", Object.keys(pB).filter(rest).every(k => pB[k] === pC[k]), diffPages(pB, pC).filter(rest));
  const oB = pages(O.B), oC = pages(O.C);
  ok("…(the hole, in the app before: those pages were Mom's — " + diffPages(oB, oC).filter(rest).join(", ") + ")", diffPages(oB, oC).filter(rest).length > 0); }
// a reload mid-sitting
{ const nR = reboot(N, N.B, "B2"), oR = reboot(O, O.B, "B2"); await N.w.flush(); await O.w.flush();
  ok("a reload mid-sitting: a kid's device again — no Mom mode, the check-up locked (\"This is a check-up with Mom\")", MOMOFF(st(nR)) && !nR.run("!!ckRun") && /This is a check-up with Mom/.test(nR.run("ckRenderHtml('kid_a',ckSession('kid_a','ck1'))")));
  ok("…(the app before: Mom mode came back on after the reload, from ha_mom_on)", st(oR).mom === true);
  N.B = nR; O.B = oR; }
// the whole sitting, Dad's code vs the app before's, from a fresh world each
{ const N2 = await mkW(IDX), O2 = await mkW(BASE_IDX); const m1 = N2.w.mark(), m2 = O2.w.mark();
  for (const S of [N2, O2]) S.B.run("HA_LS.removeItem('ha_mom_on');1");   // a device that never had Mom mode: no key at all
  N2.ls0 = st(N2.B).ls; N2.s0 = store(N2.B); O2.s0 = store(O2.B); door(N2.B, DAD); door(O2.B, DAD); await N2.w.flush(); await O2.w.flush(); N2.s1 = store(N2.B);
  const tn = await sit(N2, N2.B), to = await sit(O2, O2.B); for (const S of [N2, O2]) { S.B.run(CKBOX); S.s2 = store(S.B); }   // the check-up box drawn (its ckMomOk read spends the pass), before Mastery is drawn (that saves its deck shuffle on any device)
  ok("the sitting runs to the same result as the app before: " + tn + " taps, the same check-up record, the same database writes", tn === to && tn >= 4 && J(ckData(N2.w)) === J(ckData(O2.w)) && J(writes(N2.w, m1)) === J(writes(O2.w, m2).filter(p => true)), { tn, to, n: writes(N2.w, m1), o: writes(O2.w, m2) });
  const s = st(N2.B), so = st(O2.B);
  ok("today's share done: the sitting ends, Mom mode never came on, ha_mom_on never written — still no key (the app before: \"1\" during, \"0\" after its relock)", !s.run && MOMOFF(s) && N2.ls0 === null && s.ls === null && so.ls === "0", [s.ls, so.ls]);
  ok("…the pass is spent: the check-up asks for a code again (\"This is a check-up with Mom\")", N2.B.run("ckMomOk('kid_a','ck1')") === false && /This is a check-up with Mom/.test(N2.B.run("ckRenderHtml('kid_a',ckSession('kid_a','ck1'))")));
  const pB = pages(N2.B), pC = pages(N2.C);
  ok("afterwards every page of the kid's device = a device where no code was typed (check-up, Mastery, Kids' Corner, Mom's Day, Schedule)", samePages(pB, pC), diffPages(pB, pC));
  // Stop mid-sitting ends it too
  const N3 = await mkW(IDX); N3.B.run("HA_LS.removeItem('ha_mom_on');1"); const l3 = st(N3.B).ls; N3.s0 = store(N3.B); door(N3.B, DAD); await N3.w.flush(); N3.B.run("ckTap('c');1"); await N3.w.flush(); N3.s1 = store(N3.B); N3.B.run("ckStop();1"); await N3.w.flush(); N3.B.run(CKBOX); N3.s2 = store(N3.B);
  ok("Stop mid-sitting: the pass is spent, nothing about Mom mode on the device, the pages = no code typed", N3.B.run("ckMomOk('kid_a','ck1')") === false && MOMOFF(st(N3.B)) && l3 === null && st(N3.B).ls === null && samePages(pages(N3.B), pages(N3.C)), diffPages(pages(N3.B), pages(N3.C)));
  // nothing saved at all (hub's ask 2026-12-01): any key a Dad run writes — not just ha_mom_on — fails here
  { const e2 = N2.s2, e3 = N3.s2, bad = { door: storeDiff(N2.s0, N2.s1), share: storeDiff(N2.s0, e2), tap: storeDiff(N3.s0, N3.s1), stop: storeDiff(N3.s0, e3), before: storeDiff(O2.s0, O2.s2) };
    ok("Dad's run leaves the device's storage byte-identical — every localStorage and sessionStorage key: after the code, through today's share, and after a tap then Stop (the app before wrote " + bad.before.join(", ") + ")",
      N2.s1 === N2.s0 && e2 === N2.s0 && N3.s1 === N3.s0 && e3 === N3.s0 && bad.before.length > 0, bad); } }

console.log("\n── B · the Mom PIN, the admin code, digits that are both: the app before ──");
for (const [nm, code, settings] of [["the Mom PIN", MOM], ["the admin code", ADMIN], ["digits that are both the Mom PIN and the Dad code (Mom's rule wins)", MOM, { pin: MOM, dadPin: MOM, adminPin: ADMIN }]]) {
  const a = await mkW(IDX, settings), b = await mkW(BASE_IDX, settings); const ma = a.w.mark(), mb = b.w.mark();
  door(a.B, code); door(b.B, code); await a.w.flush(); await b.w.flush();
  const sa = st(a.B), sb = st(b.B); const ta = await sit(a, a.B), tb = await sit(b, b.B);
  ok(nm + ": Mom mode on and saved for the sitting, the check-up runs and ends, the writes, the record and the pages = the app before", J(sa) === J(sb) && sa.mom && sa.ls === "1" && ta === tb && J(st(a.B)) === J(st(b.B)) && J(writes(a.w, ma)) === J(writes(b.w, mb)) && J(ckData(a.w)) === J(ckData(b.w)) && samePages(pages(a.B), pages(b.B)), { sa, sb, ta, tb }); }

console.log("\n── C · a wrong code, Mom already here, nothing else opens ──");
{ const a = await mkW(IDX), b = await mkW(BASE_IDX); const ma = a.w.mark();
  door(a.B, WRONG); door(b.B, WRONG); await a.w.flush(); await b.w.flush();
  ok("a wrong code: refused — the box stays with \"Incorrect PIN\", no sitting, no Mom mode, nothing written; = the app before", st(a.B).box && !st(a.B).run && MOMOFF(st(a.B)) && /Incorrect PIN/.test(a.B.run("(document.getElementById('kit-pin-err')||{}).textContent||''")) && writes(a.w, ma).length === 0 && J(st(a.B)) === J(st(b.B)));
  a.B.run("kitPinClose();1"); b.B.run("kitPinClose();1");
  a.B.run("haMomOn();1"); b.B.run("haMomOn();1"); const ma2 = a.w.mark(), mb2 = b.w.mark();
  a.B.run("ckMomStart('kid_a','ck1');1"); b.B.run("ckMomStart('kid_a','ck1');1"); await a.w.flush(); await b.w.flush();
  ok("Mom mode already on: no box, the sitting starts, = the app before", J(st(a.B)) === J(st(b.B)) && st(a.B).run && !st(a.B).box && J(writes(a.w, ma2)) === J(writes(b.w, mb2)));
  a.B.run("ckStop();haMomOff();1");
  const c = await mkW(IDX); door(c.B, DAD); await c.w.flush();
  ok("the pass opens nothing else: kid_a's other check-up, kid_b's check-up — locked; Mom's Day still the door", c.B.run("ckMomOk('kid_a','ck2')") === false && c.B.run("ckMomOk('kid_b','ck1')") === false && /This is a check-up with Mom/.test(c.B.run("ckRenderHtml('kid_b',ckSession('kid_b','ck1'))")) && pages(c.B).momsDay === pages(c.C).momsDay);
  ok("…and asking about them leaves kid_a's sitting open (ckMomOk true, a tap grades)", c.B.run("ckMomOk('kid_a','ck1')") === true && (c.B.run("ckTap('c');1"), await c.w.flush(), !!((ckData(c.w) || {}).ck1 || {}).f));
  c.B.run("ckStart('kid_b','ck1',0);1");
  ok("…ckStart on kid_b's check-up from that device: refused (still kid_a's sitting)", c.B.run("ckRun&&ckRun.kid") === "kid_a"); }

console.log("\n── D · dry-run ──");
{ const a = await mkW(IDX); const Dr = a.w.boot("Dr", "devDr"); await a.w.flush(); Dr.run(CAP); kidScreen(Dr); Dr.run("HA_LS.setItem('ha_dryrun','1');1");
  const l0 = st(Dr).ls, m = a.w.mark(); door(Dr, DAD); await a.w.flush(); const s = st(Dr); Dr.run("ckTap('c');1"); await a.w.flush();
  ok("?dryrun=1, Dad's code: the sitting runs on that screen, no Mom mode, nothing saved about it, nothing reaches the database", Dr.run("_dryRun()") === true && s.run && MOMOFF(s) && s.ls === l0 && st(Dr).ls === l0 && writes(a.w, m).length === 0, writes(a.w, m)); }

console.log("\n── E · every other kitPinGate door (no {dad:true}) ──");
{ const a = await mkW(IDX), b = await mkW(BASE_IDX);
  const tryDoor = (d, code) => { d.run("globalThis.__k=0;kitPinGate(function(){ __k=1; },'Laundry times are for Mom.');1"); d.set("__c", code); d.run("kitPinCheck(__c);delete globalThis.__c;1"); return { k: d.run("__k"), s: st(d) }; };
  const da = tryDoor(a.B, DAD), db_ = tryDoor(b.B, DAD);
  ok("Dad's code at a Mom-only door: refused (the door does not run, no Mom mode), = the app before", da.k === 0 && MOMOFF(da.s) && J(da) === J(db_));
  a.B.run("kitPinClose();1"); b.B.run("kitPinClose();1");
  const ma = tryDoor(a.B, MOM), mb = tryDoor(b.B, MOM);
  ok("the Mom PIN at that door: it runs and turns Mom mode on, = the app before", ma.k === 1 && ma.s.mom && ma.s.ls === "1" && J(ma) === J(mb)); }

try { fs.unlinkSync(BASE_IDX); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(hide(e && e.stack || e)); try { fs.unlinkSync(BASE_IDX); } catch (x) {} process.exit(1); });
