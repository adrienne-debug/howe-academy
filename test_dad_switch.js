/*
 * test_dad_switch.js — DADSWITCH: Dad's switch, like Mom's. Her ask 2026-11-30: "could we make dad have like the mom switch where he
 * can put code in and then switch it off or leave it on"; her "Yes, build it". On his own link (_kioskD()) the right code in
 * 🔒 Star controls turns "Dad's controls: ON" and it stays on for that device (HA_LS ha_dad_on, a tag of the Dad code — never the
 * digits) through reloads until he taps Turn off. A Dad code changed or blanked anywhere (settings/dadPin) turns it off. It never turns
 * Mom mode on, writes nothing to Firebase, and does nothing off his link.
 * The WHOLE app runs per device (test_fixtures/house_world.js) on the made-up demo family (not Howe, so NFCODE is live). A "reload" =
 * the same device booted again with a copy of its localStorage. Codes are made up here and never printed.
 *   A  switch off: every page = the app before's (his Day locked, Mom's view of Dad's Day, a kid's Corner); a wrong code never turns it on
 *   B  on with his code: ON row + Turn off; saved on the device only (no digits); no database write; Mom mode stays off
 *   C  a reload: still on, no code asked; Turn off → the app before's locked box; a reload after → still off
 *   D  the saved flag without his link (another device's copy, a kid's device): nothing opens
 *   E  the Dad code changed / blanked on Mom's device → off on his, at once; changed while his device was closed → off at its next boot
 *   F  dry-run: on, saved on the device, nothing reaches the database (Mom's switch does the same in dry-run)
 *   G  NFCODE: the built-in code turns it on and the "choose your own" card appears once; saving his own code leaves it off (never on
 *      under the old code); his new code turns it on again with no card; "Not now" leaves it on under the built-in
 * "The app before" = DSW_BEFORE_SRC (default: the tree under test) with DADSWITCH taken out. DSW_INDEX = another copy to test.
 *   run: node test_dad_switch.js
 */
"use strict";
require("./test_fixtures/dad_five_out.js").first();   // the five things on Dad's page (2026-12-28: "Dad's controls", Paid, medicine, food) are taken out first: this file compares with an older app; test_dad_five.js checks them
const fs = require("fs"), path = require("path"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const IDX = process.env.DSW_INDEX || path.join(__dirname, "index.html");

// ── the app before: DADSWITCH taken out (each piece exactly once) ──
const R = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("test_dad_switch: the app before cannot be built — " + l + " found " + n + "×"); return s.replace(a, () => b); };
const BASE_IDX = (() => { let s = fs.readFileSync(process.env.DSW_BEFORE_SRC || IDX, "utf8");
  const re = /^\/\/ DADSWITCH_START[^\n]*\n[\s\S]*?^\/\/ DADSWITCH_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("test_dad_switch: the app before cannot be built — the DADSWITCH block");
  s = s.replace(re, "");
  s = R(s, "    if(typeof dswOn===\"function\") dswOn(); else dadUnlocked=true;   // DADSWITCH: on his link it stays on (this device) until Turn off\n", "    dadUnlocked=true;\n", "dadPinTry");
  s = R(s, "function dadLock(){ if(typeof dswOff===\"function\") dswOff(); else dadUnlocked=false; const el", "function dadLock(){ dadUnlocked=false; const el", "dadLock");
  s = R(s, '      if(typeof dswCheck==="function") dswCheck();   // DADSWITCH: changed or blanked anywhere → his switch goes off here\n', "", "the listener's hook");
  // DSTARTDB (2026-12-02): the starter Dad code's listener reaches the switch too — taken out the same way
  s = R(s, '  if(typeof dswCheck==="function") dswCheck();   // DADSWITCH: a switch turned on under another code goes off here\n', "", "DSTARTDB's hook");
  s = R(s, '  try{ if(!dadUnlocked&&_kioskD()&&dswSaved()&&dswSaved()===_dswTag()) dadUnlocked=true; }catch(e){}   // DADSWITCH: his link, the same code → on, as at boot\n', "", "DSTARTDB's restore");
  s = R(s, "turns a Dad switch left on OFF on that device (dswCheck),\n// the same as a changed settings/dadPin; one still matching the code in force comes back on, as at boot (DADSWITCH).", "(its comment, naming the switch)\n//.", "DSTARTDB's comment");
  const a = s.indexOf("    const _dsw=_kioskD();   // DADSWITCH"), b = s.indexOf("  }\n", a);
  if (a < 0 || b < a) throw new Error("test_dad_switch: the app before cannot be built — the ON row");
  s = s.slice(0, a) + "    h+='<div style=\"margin:10px 12px 0;background:#fff;border-radius:12px;padding:8px 14px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#15803d\">🔓 Star controls unlocked'\n"
    + "      +'<span style=\"flex:1\"></span><button onclick=\"dadLock()\" style=\"border:1.5px solid var(--border);background:none;border-radius:9px;padding:5px 12px;font-size:11px;font-weight:700;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">Lock</button></div>';\n" + s.slice(b);
  if (/DADSWITCH|dswOn|dswOff|dswCheck|_dswTag/.test(s)) throw new Error("test_dad_switch: the app before still has DADSWITCH");
  const t = path.join(os.tmpdir(), "dad_switch_before_" + process.pid + ".html"); fs.writeFileSync(t, s); return t; })();
console.log("(the app before: " + (process.env.DSW_BEFORE_SRC ? "DSW_BEFORE_SRC" : "the tree under test") + " with DADSWITCH taken out" + (process.env.DSW_INDEX ? "; under test: DSW_INDEX" : "") + ")");

// made-up codes (never printed): his own, a second one, a wrong one — none the built-in
// DSTARTDB (2026-12-02): before — const BUILTIN = (() => { const m = /const DAD_PIN_BUILTIN="(\d{4})"/.exec(fs.readFileSync(IDX, "utf8")); return m ? m[1] : ""; })();
// The starter Dad code now lives in each family's database (settings/dadStarterPin, saved from the dashboard): one made up here and
// saved to every pretend family by mkW, so "the built-in" below is that saved starter.
const pick = (...not) => { for (;;) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (not.indexOf(c) < 0) return c; } };
const BUILTIN = pick("0000", "1111");
const CODE = pick(BUILTIN), CODE2 = pick(BUILTIN, CODE), WRONG = pick(BUILTIN, CODE, CODE2), MINE = pick(BUILTIN, CODE, CODE2, WRONG);
const hide = s => [CODE, CODE2, WRONG, MINE, BUILTIN].reduce((t, c) => c ? String(t).split(c).join("####") : t, String(s));   // anything shown on a failure
const CAP = "globalThis.__toast=[];gwShowToast=function(m){ __toast.push(m); };mwToast=function(m){ __toast.push(m); };tab='moms-plan';confirm=function(){ return true; };1";

async function mkW(index, settings) {
  // DSTARTDB: before — tree: { config: clone(W.FX.db.config), settings: settings || {} }
  const w = await W.world({ index, mode: "off", tree: { config: clone(W.FX.db.config), settings: Object.assign({ dadStarterPin: BUILTIN }, settings || {}) } });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"), Dd = w.boot("D", "devD");
  Dd.run("HA_LS.setItem('ha_kiosk','dad');1"); B.run("kcKid='kid_a';1");
  for (const d of [A, B, Dd]) d.run(CAP); await w.flush(); return { w, A, B, Dd, index };
}
// a reload: the same device id booted again with a copy of its storage (the old one stops counting)
function reboot(S, d, name, edit) {
  const st = (() => { const m = new Map(); return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; }, _map: m }; })();
  const old = d.ctx.localStorage; for (let i = 0; i < old.length; i++) { const k = old.key(i); st.setItem(k, old.getItem(k)); }
  if (edit) edit(st);
  const i = S.w.devs.indexOf(d); if (i >= 0) S.w.devs.splice(i, 1);
  const D2 = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js")).bootDevice({ name: name || d.name + "'", dev: d.id, db: S.w.db, clock: S.w.clock, sched: S.w.sched, family: W.FX.family, indexPath: S.index, globals: { localStorage: st } });
  S.w.devs.push(D2); D2.run(CAP); return D2;
}
const LSK = k => (W.FX.family && W.FX.family.familyId && W.FX.family.familyId !== "howe" ? W.FX.family.familyId + ":" : "") + k;
const writes = (w, m) => w.since(m).filter(e => !/^(get|once|on|off|read)/.test(String(e.op || ""))).map(e => e.op + " " + e.path);
const page = (d, f) => { d.run("globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1"); try { d.run(f + "(__el);1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
const dadDay = d => page(d, "renderDadsDay");
const momDad = d => { d.run("mpSubView='dad';1"); const h = page(d, "renderMomsPlan"); d.run("mpSubView=null;1"); return h; };
const corner = d => { d.run("tab='kids';1"); const h = page(d, "renderKidsCorner"); d.run("tab='moms-plan';1"); return h; };
const type = (d, c) => { d.set("__c", c); d.run('document.getElementById("dad-pin-input").value=__c;dadPinTry();delete globalThis.__c;1'); };
const st = d => JSON.parse(d.run("JSON.stringify({open:dadAwardOk(),mom:momHere(),momOn:HA_LS.getItem('ha_mom_on'),flag:HA_LS.getItem('ha_dad_on')})"));
const ON = /🔓 Dad's controls: ON/, OFFBOX = /id="dad-pin-input"/;
const nfCard = d => String(d.run('(document.getElementById("nf-ask-wrap")||{}).innerHTML||""'));
// his Day with the switch on, from the app before's unlocked one: only the row's words, wrap and button differ
const onRow = h => h.replace('display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#15803d">🔓 Star controls unlocked<span style="flex:1"></span><button onclick="dadLock()"',
  'display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#15803d">🔓 Dad\'s controls: ON<span style="font-size:10.5px;font-weight:600;color:var(--muted)">stays on on this device until you turn it off</span><span style="flex:1"></span><button onclick="dadLock()"')
  .replace(/(onclick="dadLock\(\)"[^>]*>)Lock</, "$1Turn off<");

(async () => {
const N = await mkW(IDX, { dadPin: CODE }), O = await mkW(BASE_IDX, { dadPin: CODE });
ok("(setup) his device is on his link, not Mom; Mom's is Mom; the Dad code came from the database", N.Dd.run("_kioskD()") === true && N.Dd.run("momHere()") === false && N.A.run("momHere()") === true && N.Dd.run("DAD_PIN===" + J(CODE)));

console.log("\n── A · switch off: the app before, byte for byte; a wrong code never turns it on ──");
ok("his Day, locked (the code box): the app before's", dadDay(N.Dd) === dadDay(O.Dd) && OFFBOX.test(dadDay(N.Dd)));
ok("Mom's view of Dad's Day: the app before's", momDad(N.A) === momDad(O.A) && momDad(N.A).length > 1000);
ok("a kid's Kids' Corner: the app before's", corner(N.B) === corner(O.B) && corner(N.B).length > 200);
{ const m = N.w.mark(); type(N.Dd, WRONG); await N.w.flush(); const s = st(N.Dd);
  ok("a wrong code: not open, nothing saved on the device, nothing written, his Day still the app before's", !s.open && !s.flag && writes(N.w, m).length === 0 && dadDay(N.Dd) === dadDay(O.Dd), hide(J(s))); }

console.log("\n── B · on with his code ──");
let m0 = N.w.mark(); type(N.Dd, CODE); type(O.Dd, CODE); await N.w.flush(); await O.w.flush();
{ const s = st(N.Dd), h = dadDay(N.Dd);
  ok("his code: open (dadAwardOk), and his Day says \"🔓 Dad's controls: ON\" with \"Turn off\"", s.open && ON.test(h) && /dadLock\(\)"[^>]*>Turn off</.test(h) && !OFFBOX.test(h));
  ok("…the rest of his Day = the app before's unlocked Day (the row's words, wrap and button only)", h === onRow(dadDay(O.Dd)), [h.length, onRow(dadDay(O.Dd)).length]);
  ok("saved on this device only: ha_dad_on is a tag, not the digits", !!s.flag && /^d[0-9a-z]+$/.test(s.flag) && [CODE, BUILTIN].every(c => String(s.flag).indexOf(c) < 0));
  ok("nothing written to the database for the switch", writes(N.w, m0).length === 0, writes(N.w, m0));
  ok("Mom mode stays off (momHere false, ha_mom_on not on)", !s.mom && s.momOn !== "1", hide(J(s)));
  ok("off his link the code still unlocks for this visit only (Mom's device out of Mom mode, Dad's Day): the old \"Star controls unlocked\" row, nothing saved", await (async () => {
    const P = N.w.boot("P", "devP"); await N.w.flush(); P.run(CAP); type(P, CODE); const h2 = momDad(P), s2 = st(P);
    return s2.open && /🔓 Star controls unlocked/.test(h2) && !ON.test(h2) && !s2.flag; })()); }

console.log("\n── C · reload, Turn off, reload ──");
N.Dd = reboot(N, N.Dd, "D2"); O.Dd = reboot(O, O.Dd, "D2"); await N.w.flush(); await O.w.flush();
{ const s = st(N.Dd);
  ok("after a reload: still on, no code asked (ON row, no code box); the app before asked again", s.open && ON.test(dadDay(N.Dd)) && !OFFBOX.test(dadDay(N.Dd)) && !O.Dd.run("dadAwardOk()") && OFFBOX.test(dadDay(O.Dd)));
  ok("…still not Mom", !s.mom && s.momOn !== "1"); }
{ const m = N.w.mark(); N.Dd.run("dadLock();1"); const s = st(N.Dd);
  ok("Turn off: closed, the device flag gone, his Day = the app before's locked Day, nothing written", !s.open && !s.flag && dadDay(N.Dd) === dadDay(O.Dd) && writes(N.w, m).length === 0); }
N.Dd = reboot(N, N.Dd, "D3"); await N.w.flush();
ok("a reload after Turn off: still off, the code box asks", !N.Dd.run("dadAwardOk()") && OFFBOX.test(dadDay(N.Dd)) && dadDay(N.Dd) === dadDay(O.Dd));

console.log("\n── D · the saved flag without his link does nothing ──");
type(N.Dd, CODE); await N.w.flush();
{ const Px = reboot(N, N.Dd, "Dx", s => s.removeItem(LSK("ha_kiosk"))); await N.w.flush(); N.w.devs.push(N.Dd);
  ok("his device's storage, the link taken off: the flag is there but nothing opens", !!Px.run("HA_LS.getItem('ha_dad_on')") && Px.run("_kioskD()") === false && !Px.run("dadAwardOk()"));
  const Bx = reboot(N, N.B, "Bx", s => s.setItem(LSK("ha_dad_on"), N.Dd.run("HA_LS.getItem('ha_dad_on')"))); await N.w.flush(); N.w.devs.push(N.B); Bx.run("kcKid='kid_a';1");
  ok("a kid's device with his flag copied in: nothing opens, the Corner = the app before's", !Bx.run("dadAwardOk()") && corner(Bx) === corner(O.B));
  const Cx = reboot(N, N.Dd, "Dc", s => s.setItem(LSK("ha_dad_pin"), CODE2)); const cBoot = Cx.run("dadAwardOk()"); N.w.devs.splice(N.w.devs.indexOf(Cx), 1); N.w.devs.push(N.Dd);
  ok("his link, but the device's code is not the one the switch was turned on under (before the database answers): closed at boot", cBoot === false); }

console.log("\n── E · the Dad code changed or blanked elsewhere → off ──");
{ ok("(setup) his switch is on", N.Dd.run("dadAwardOk()") === true);
  N.A.set("__c", CODE2); N.A.run('document.getElementById("dad-pin-set").value=__c;saveDadPin();delete globalThis.__c;1'); await N.w.flush();
  ok("Mom saves a new Dad code on her device (settings/dadPin): his switch goes off at once, its flag gone, the code box back", !N.Dd.run("dadAwardOk()") && !N.Dd.run("HA_LS.getItem('ha_dad_on')") && OFFBOX.test(dadDay(N.Dd)));
  ok("…Mom's own device: still Mom, nothing of his saved there", N.A.run("momHere()") === true && !N.A.run("HA_LS.getItem('ha_dad_on')"));
  type(N.Dd, CODE); ok("…the old code no longer turns it on", !N.Dd.run("dadAwardOk()"));
  type(N.Dd, CODE2); ok("…the new code does", N.Dd.run("dadAwardOk()") === true && !!N.Dd.run("HA_LS.getItem('ha_dad_on')"));
  N.A.set("__c", ""); N.A.run('document.getElementById("dad-pin-set").value=__c;saveDadPin();delete globalThis.__c;1'); await N.w.flush();
  ok("Mom blanks the Dad code (turned off): his switch goes off; his Day says the controls are off, as the app before's does", !N.Dd.run("dadAwardOk()") && !N.Dd.run("HA_LS.getItem('ha_dad_on')") && /Star controls are off/.test(dadDay(N.Dd)));
  // changed while his device was closed: the database moves on, then his device boots with its old cached code and its flag
  N.A.set("__c", CODE); N.A.run('document.getElementById("dad-pin-set").value=__c;saveDadPin();delete globalThis.__c;1'); await N.w.flush(); type(N.Dd, CODE); await N.w.flush();
  ok("(setup) on again under the code", N.Dd.run("dadAwardOk()") === true);
  const shut = reboot(N, N.Dd, "Dshut"); N.w.devs.splice(N.w.devs.indexOf(shut), 1); shut.run("db.goOffline&&db.goOffline();1");   // the copy taken while it was closed
  const saved = {}; for (let i = 0; i < shut.ctx.localStorage.length; i++) { const k = shut.ctx.localStorage.key(i); saved[k] = shut.ctx.localStorage.getItem(k); }
  N.w.db.api("devAdmin").ref("settings/dadPin").set(CODE2); await N.w.flush();
  const back = reboot(N, { ctx: { localStorage: { length: Object.keys(saved).length, key: i => Object.keys(saved)[i], getItem: k => saved[k] } }, id: "devD", name: "D" }, "Dback");
  const atBoot = back.run("dadAwardOk()"); await N.w.flush();
  ok("changed while his device was closed: at its next boot it is on (its cached code), then hears the new code and goes off (flag gone, code box)", atBoot === true && !back.run("dadAwardOk()") && !back.run("HA_LS.getItem('ha_dad_on')") && OFFBOX.test(dadDay(back)), { atBoot });
  N.Dd = back; }

console.log("\n── F · dry-run ──");
{ const w = N.w, Dr = w.boot("Dr", "devDr"); await w.flush(); Dr.run(CAP); Dr.run("HA_LS.setItem('ha_kiosk','dad');HA_LS.setItem('ha_dryrun','1');1");
  const m = w.mark(); type(Dr, CODE2); await w.flush();
  ok("?dryrun=1 on his link: on, saved on the device, nothing written", Dr.run("_dryRun()") === true && Dr.run("dadAwardOk()") === true && !!Dr.run("HA_LS.getItem('ha_dad_on')") && writes(w, m).length === 0, writes(w, m));
  const Dr2 = reboot(N, Dr, "Dr2"); await w.flush();
  ok("…a reload in dry-run: still on (as Mom's switch: device-only, so dry-run does not change it)", Dr2.run("dadAwardOk()") === true);
  const Mr = w.boot("Mr", "devMr"); await w.flush(); Mr.run(CAP); Mr.run("HA_LS.setItem('ha_dryrun','1');haMomOn();1");
  ok("(the fact mirrored) Mom's switch in dry-run is saved on the device too", Mr.run("HA_LS.getItem('ha_mom_on')") === "1"); }

console.log("\n── G · NFCODE: a new family's built-in Dad code ──");
{ const G = await mkW(IDX, {}), Ob = await mkW(BASE_IDX, {});
  ok("(setup) a new family: no Dad code saved (the database said never set), the built-in in force", G.Dd.run("_nfDadDb===false") && G.Dd.run("nfStarter('dad')") === true);
  type(G.Dd, BUILTIN); type(Ob.Dd, BUILTIN); await G.w.flush(); await Ob.w.flush();
  ok("the built-in turns his switch on and the \"choose your own\" card appears — as the app before's card", G.Dd.run("dadAwardOk()") === true && /nf-ask-a/.test(nfCard(G.Dd)) && nfCard(G.Dd) === nfCard(Ob.Dd));
  ok("…once: a reload brings the switch back without the card", await (async () => { const R2 = reboot(G, G.Dd, "Gr"); await G.w.flush(); const r = R2.run("dadAwardOk()") === true && !/nf-ask-a/.test(nfCard(R2)); G.Dd2 = R2; return r; })());
  // save his own code on the card (the first device, where the card is open)
  G.w.devs.push(G.Dd); G.Dd.set("__c", MINE); G.Dd.run('document.getElementById("nf-ask-a").value=__c;document.getElementById("nf-ask-b").value=__c;nfAskSave("dad");delete globalThis.__c;1'); await G.w.flush();
  ok("saving his own code: the database has it (settings/dadPin set)", G.w.get("settings/dadPin") === MINE);
  ok("…and the switch is NOT left on under the built-in: off on the device that saved it and on his reloaded one, flags gone", !G.Dd.run("dadAwardOk()") && !G.Dd.run("HA_LS.getItem('ha_dad_on')") && !G.Dd2.run("dadAwardOk()") && !G.Dd2.run("HA_LS.getItem('ha_dad_on')"));
  type(G.Dd, BUILTIN); ok("…the built-in no longer opens it", !G.Dd.run("dadAwardOk()"));
  type(G.Dd, MINE); await G.w.flush();
  ok("…his own code turns it on again, with no card", G.Dd.run("dadAwardOk()") === true && !/nf-ask-a/.test(nfCard(G.Dd)));
  // "Not now": a second new family
  const H = await mkW(IDX, {}); type(H.Dd, BUILTIN); await H.w.flush(); H.Dd.run("nfAskClose();1"); await H.w.flush();
  ok("\"Not now\": nothing written, the switch stays on under the built-in (still the code in force); a reload keeps it on", H.w.get("settings/dadPin") == null && H.Dd.run("dadAwardOk()") === true && await (async () => { const R3 = reboot(H, H.Dd, "Hr"); await H.w.flush(); return R3.run("dadAwardOk()") === true; })()); }

try { fs.unlinkSync(BASE_IDX); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(hide(e && e.stack || e)); try { fs.unlinkSync(BASE_IDX); } catch (x) {} process.exit(1); });
