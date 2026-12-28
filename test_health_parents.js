/*
 * test_health_parents.js — HEALTHPARENTS, ❤️ Health slice 5 "Mom's and Dad's pages" (PLAN_health_category_2026-11-17.md §4 and slice 5;
 * her "start those other 9" 2026-12-05; her answers 2026-11-18, "Decided so far" row 5: her Weigh-In is "Yours only", Dad's own weight
 * page comes later). index.html HEALTHPARENTS (the chip rule hpWeighChip) + three /*HPARENTS*\/ insertions; health.js HPCARDS (the cards).
 *
 * The WHOLE app runs per device in the sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family, with made-up wellness
 * numbers and made-up codes (never printed). Every db.ref(...).on / once path each device asks for is recorded, and every write.
 * "The app before" = this tree with HEALTHPARENTS taken out (test_fixtures/health_parents_out.js), checked to be main byte for byte.
 *   A  the code: one block each in index.html and health.js, three closed insertions, her words and the date, writes and reads nothing,
 *      every call typeof-guarded, the strip gives back main
 *   B  Mom's own device: her Health page shows the Weigh-In page's own cards (same bytes, same order, her numbers); Dad's page shows his
 *      🫀 card; a kid's page and 📋 Today are the app before's; the ⚖️ chip is gone from the Health row and the Medicines row, and stays
 *      lit on the Weigh-In page itself (which is the app before's byte for byte); with Take over off everything is the app before's
 *   C  a save from her page and from Dad's page: the same write as the Weigh-In page / Dad's Day makes, and the page stays put
 *   D  per device type (Mom, a kid's tablet, the Corner link, a routines link, Dad's link, a device that remembers Dad's link): every
 *      read, in order, at boot and after opening every Health page and the Weigh-In page = the app before's; Dad's link still sees
 *      the lock on her Weigh-In and her numbers nowhere
 *   E  nothing is written: opening every page writes nothing, on every device, and the writes = the app before's
 *   F  planted faults: each one is caught
 * No real family's names.   run: node test_health_parents.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HPAO = require(path.join(__dirname, "test_fixtures", "health_parents_out.js"));
const FX = require(path.join(__dirname, "test_fixtures", "living_demo_family.json"));
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const count = (s, t) => s.split(t).length - 1;
const pick = (...not) => { for (;;) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (not.indexOf(c) < 0) return c; } };
const MOMPIN = pick("0000", "1111"), DADPIN = pick(MOMPIN);
const hide = s => [MOMPIN, DADPIN].reduce((t, c) => String(t).split(c).join("####"), String(s));
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + hide(J(x)).slice(0, 700) + ")" : "")); } };

const SEVEN = ["wellness/weighins", "wellness/cycle", "wellness/periods", "wellness/bpDad", "wellness/bp", "wellness/symptoms", "wellness/symptomBank"];
const PFX = FX.family.familyId + ":";
// made-up numbers around the test day, nobody's real data
const WELL = {
  weighins: { "2026-11-06": { iso: "2026-11-06", lb: 172.8, note: "", ts: 1 }, "2026-11-20": { iso: "2026-11-20", lb: 171.4, note: "", ts: 2 }, "2026-12-01": { iso: "2026-12-01", lb: 169.6, note: "made up", ts: 3 } },
  cycle: { anchor: "2026-11-10", len: 29 },
  periods: { "2026-10-12": { iso: "2026-10-12", ts: 1 }, "2026-11-10": { iso: "2026-11-10", ts: 2 } },
  bp: { "2026-12-01": { am: { sys: 118, dia: 77, ts: 1 } }, "2026-12-02": { am: { sys: 121, dia: 79, pulse: 66, ts: 2 } } },
  bpDad: { "2026-12-02": { am: { sys: 133, dia: 84, pulse: 71, ts: 3 } } },
  symptoms: { "2026-12-01": { headache: 1 }, "2026-12-02": { tired: 2 } },
  symptomBank: { kneeache: "Knee ache" }
};
const TREE = () => Object.assign(clone(FX.db), { wellness: clone(WELL), settings: { pin: MOMPIN, dadPin: DADPIN } });
const START = new Date(2026, 11, 2, 10, 0, 0).getTime();   // Wednesday 2 Dec 2026, 10:00
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "hparents-"));
process.on("exit", () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { } });
const NOW = path.join(TMP, "index_now.html"); fs.writeFileSync(NOW, SRC);
const BEFORE = path.join(TMP, "index_before.html"); fs.writeFileSync(BEFORE, HPAO.out(SRC));
const HJS0 = HPAO.outJs(HJS);
function storeOf(init) { const m = new Map(); Object.keys(init || {}).forEach(k => m.set(k, String(init[k])));
  return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; }, _map: m }; }

// one device on its own database copy; every on / once path and every write recorded
async function boot(indexPath, hjs, o) {
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(TREE(), clock, sched);
  const reads = [];
  const api0 = db.api.bind(db);
  const wrap = (r) => { const w = Object.create(r);
    w.on = function (ev, cb, err) { reads.push("on:" + ev + " " + r.path); return r.on(ev, cb, err); };
    w.once = function (ev, cb, err) { reads.push("once:" + ev + " " + r.path); return r.once(ev, cb, err); };
    w.child = (c) => wrap(r.child(c));
    ["orderByKey", "limitToLast", "orderByChild", "equalTo", "limitToFirst"].forEach(k => { w[k] = function () { r[k].apply(r, arguments); return w; }; });
    return w; };
  db.api = (dev) => { const a = api0(dev); return Object.assign({}, a, { ref: (p) => wrap(a.ref(p == null ? "" : p)) }); };
  const st = storeOf(Object.assign({ "ha_dev_id": o.dev, [PFX + "ha_dev_id"]: o.dev }, o.ls || {}));
  const search = o.search || "";
  let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const globals = { Math: M, localStorage: st,
    location: { search, hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/" + search, origin: "https://demo.local", hash: "", reload() {}, assign() {}, replace() {} } };
  const D = S.bootDevice({ name: o.dev, dev: o.dev, db, clock, sched, family: FX.family, indexPath, globals });
  await sched.run(clock.now + 120000);
  const dev = { D, db, clock, sched, reads,
    async flush(ms) { await sched.run(clock.now + (ms == null ? 5000 : ms)); },
    run: (e) => D.run(e),
    take(on) { D.run("if(!householdData||typeof householdData!=='object') householdData={}; householdData.meta=householdData.meta||{}; householdData.meta.takeover=" + (on ? 1 : 0) + ";1"); },
    // a page into a loose element (as test_wellness_private.js does); who = the Health page's person
    page(sub, who) { D.run("tab='moms-plan';momSchedView=false;mpSubView=" + J(sub) + ";" + (who ? "hpgWho=" + J(who) + ";" : "") + "globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1");
      try { D.run("renderMomsPlan(__el);1"); } catch (e) { return "threw " + e.message; } return String(D.run("__el.innerHTML")); },
    writes: () => db.log.filter(w => w.dev === o.dev).map(w => w.op + " " + w.path.replace(/^connDiary\/([^/]+)\/[^/]+/, "connDiary/$1/<dev>")) };
  if (o.health) D.run(hjs);   // health.js arrives, as the browser fetches it the first time ❤️ Health opens on a Mom device
  return dev;
}
const pathOf = s => s.replace(/^\S+ /, "");
const wellReads = d => d.reads.map(pathOf).filter(p => p === "" || p === "wellness" || p.indexOf("wellness/") === 0);
const diffSeq = (a, b) => { const out = []; const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) { out.push(i + ": " + a[i] + " | " + b[i]); if (out.length > 6) break; } return out; };
const strip = h => String(h).replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");

// the devices
const MOM = { dev: "dev_mom", ls: { [PFX + "ha_mom_on"]: "1" }, health: true };
const KID = { dev: "dev_kid", ls: { [PFX + "ha_kc_kid"]: "kid_b", [PFX + "ha_mom_on"]: "0" } };
const CORNER = { dev: "dev_corner", search: "?kiosk=corner" };
const ROUTINES = { dev: "dev_rt", search: "?kiosk=routines" };
const DAD = { dev: "dev_dad", search: "?kiosk=dad" };
const DADLS = { dev: "dev_dad2", ls: { [PFX + "ha_kiosk"]: "dad" } };
const DEVICES = [[MOM, "Mom's own device", "mom"], [KID, "a kid's tablet (Kids' Corner, a kid picked)", "kid"], [CORNER, "the Kids' Corner link", "corner"],
  [ROUTINES, "a routines link", "rt"], [DAD, "Dad's link (?kiosk=dad)", "dad"], [DADLS, "a device that remembers Dad's link", "dadls"]];
// what every device opens: every Health page, the Weigh-In page, the Medicines page, Home Base, Dad's Day (Take over on)
const PAGES = [["health", "today"], ["health", "mom"], ["health", "dad"], ["health", "kid_a"], ["weigh"], ["meds"], ["plan"], ["dad"]];
const CHIP = /<button onclick="mpGoto\('weigh'\)"[^>]*>⚖️ Weigh-In<\/button>/;
async function walk(d) {
  d.take(true); d.page("health", "today"); await d.flush(3000);   // the chore history (the dots) comes in, as on a first open
  const out = {};
  for (const [sub, who] of PAGES) { d.take(true); out[sub + (who ? "/" + who : "")] = d.page(sub, who); await d.flush(500); }
  d.take(false);
  for (const who of ["mom", "dad"]) out["off/" + who] = d.page("health", who);
  out.offweigh = d.page("weigh"); await d.flush(500);
  return out;
}

// ── every check, as [name, pass, detail], run against one copy of the app (so a planted fault can be run through it) ──
async function checks(idx, hjs, B) {
  const R = []; const c = (n, v, x) => R.push([n, !!v, x]);
  // B · Mom's own device
  { const a = await boot(idx, hjs, MOM);
    const bootReads = a.reads.slice(), bootWrites = a.writes();
    const P = await walk(a);
    a.take(true);
    const cards = String(a.run('renderMPWeigh("cards")'));
    const inner = cards.replace(/^<div class="mwv"[^>]*><style>[\s\S]*?<\/style>/, "").replace(/<\/div>$/, "");
    c("B1 her Health page holds the Weigh-In cards (renderMPWeigh(\"cards\")), once", cards.length > 2000 && count(P["health/mom"], cards) === 1, [cards.length, count(P["health/mom"], cards)]);
    c("B2 …the same cards, byte for byte, as on the ⚖️ Weigh-In page (same ids, so the same saves)", inner.length > 2000 && P.weigh.indexOf(inner) > 0 && P.weigh.indexOf('<div style="padding:12px 12px 0;display:flex;flex-direction:column;gap:11px">\n      ' + inner + "\n    </div></div>") > 0);
    const heads = ["⚖️</span> Latest Weigh-In", "🩸</span> Period Log", "📊</span> How You", "📈</span> Trend", "➕</span> Log This Week", "🫀</span> Blood Pressure", "🌡</span> Symptoms", "🗓️</span> History", "⚙️ Cycle Settings"];
    const at = heads.map(h => P["health/mom"].indexOf(h));
    c("B3 …in the Weigh-In page's order: weight, period, comparison, trend, log, blood pressure, symptoms, history, cycle settings", at.every((x, i) => x > 0 && (i === 0 || x > at[i - 1])), at);
    c("B4 …with her made-up numbers on it (169.6 lb, 121/79, the added symptom, the period starts)", /169\.6/.test(P["health/mom"]) && /121\/79/.test(P["health/mom"]) && /Knee ache/.test(P["health/mom"]) && /11\/10/.test(P["health/mom"]));
    c("B5 …under ✅ Daily health and 💊, above 📝 / 📅 (slice 1's second slot), inside #hpg-cards", P["health/mom"].indexOf('<div id="hpg-cards" data-who="mom">') >= 0 && P["health/mom"].indexOf(cards) > P["health/mom"].indexOf('<div id="hpg-cards" data-who="mom">') && P["health/mom"].indexOf("✅ Daily health") < P["health/mom"].indexOf(cards));
    const rmChip = h => h.replace(CHIP, "");
    c("B6 her Health page = the app before's with the cards added and the ⚖️ chip gone, nothing else", P["health/mom"].replace(cards, "") === rmChip(B.mom.P["health/mom"]) && CHIP.test(B.mom.P["health/mom"]), diffSeq(strip(P["health/mom"].replace(cards, "")).split("|"), strip(rmChip(B.mom.P["health/mom"])).split("|")));
    const dcard = '<div style="margin-bottom:10px">' + String(a.run("mdCardBPDad()")) + "</div>";
    c("B7 Dad's Health page holds his 🫀 card from Dad's Day (mdCardBPDad, 133/84), once, and none of her cards", /133\/84/.test(dcard) && count(P["health/dad"], dcard) === 1 && P["health/dad"].indexOf("Latest Weigh-In") < 0 && P["health/dad"].indexOf("169.6") < 0 && P.dad.indexOf(String(a.run("mdCardBPDad()"))) > 0);
    c("B8 …= the app before's with his card added and the ⚖️ chip gone, nothing else", P["health/dad"].replace(dcard, "") === rmChip(B.mom.P["health/dad"]), diffSeq(strip(P["health/dad"].replace(dcard, "")).split("|"), strip(rmChip(B.mom.P["health/dad"])).split("|")));
    for (const k of ["health/today", "health/kid_a"]) c("B9 " + k + ": = the app before's but for the ⚖️ chip; no wellness card, no number", P[k] === rmChip(B.mom.P[k]) && !/169\.6|121\/79|133\/84|Blood Pressure/.test(P[k]), diffSeq(strip(P[k]).split("|"), strip(rmChip(B.mom.P[k])).split("|")));
    c("B10 the Health row on every Health page and on 💊 Medicines: no ⚖️ Weigh-In chip (the app before had it)", ["health/today", "health/mom", "health/dad", "health/kid_a", "meds"].every(k => !/⚖️ Weigh-In/.test(P[k]) && CHIP.test(B.mom.P[k])), ["health/today", "health/mom", "health/dad", "health/kid_a", "meds"].map(k => [k, /⚖️ Weigh-In/.test(P[k])]));
    c("B11 💊 Medicines = the app before's but for the chip", P.meds === B.mom.P.meds.replace(/<button onclick="mpGoto\('weigh'\)"[^>]*>⚖️ Weigh-In<\/button>/, ""));
    c("B12 the ⚖️ Weigh-In page itself (Home Base's \"Full view →\") = the app before's, byte for byte, its chip lit", P.weigh === B.mom.P.weigh && /⚖️ Weigh-In/.test(P.weigh) && P.weigh.length > 5000);
    c("B13 Home Base and Dad's Day = the app before's, byte for byte", P.plan === B.mom.P.plan && P.dad === B.mom.P.dad && P.plan.length > 1000);
    c("B14 Take over off: her page, his page and the Weigh-In page = the app before's (the chip stays: her page cannot show the cards then)", ["off/mom", "off/dad", "offweigh"].every(k => P[k] === B.mom.P[k]) && /⚖️ Weigh-In/.test(P["off/mom"]), ["off/mom", "off/dad", "offweigh"].map(k => P[k] === B.mom.P[k]));
    // the cycle-day line under ➕ Log This Week: the Weigh-In page fills it after drawing; her Health page does the same
    a.take(true); a.run('document.getElementById("wi-date").value="2026-12-01"; document.getElementById("wi-daybadge").innerHTML="";1');
    a.page("health", "mom"); await a.flush(100);
    c("B15 …the date's cycle-day line under ➕ Log This Week is filled in, as on the Weigh-In page", /cycle day \d+/.test(String(a.run('document.getElementById("wi-daybadge").innerHTML'))));
    c("D1 Mom's device: every read, in order, at boot = the app before's (" + bootReads.length + "), all seven wellness feeds once each", bootReads.length > 50 && J(bootReads) === J(B.mom.bootReads) && SEVEN.every(p => bootReads.map(pathOf).filter(x => x === p).length === 1), diffSeq(B.mom.bootReads, bootReads));
    c("D2 …and after opening every page = the app before's (no new read)", J(a.reads) === J(B.mom.reads), diffSeq(B.mom.reads, a.reads));
    c("E1 Mom's device: opening every page wrote nothing, and its writes = the app before's", J(a.writes()) === J(bootWrites) && J(a.writes()) === J(B.mom.writes), diffSeq(B.mom.writes, a.writes())); }
  // C · a save from her Health page and from Dad's Health page: the Weigh-In page's / Dad's Day's own write, and the page stays put
  { const a = await boot(idx, hjs, MOM); a.take(true); a.page("health", "today"); await a.flush(3000);
    const w0 = a.writes().length;
    a.run('tab="moms-plan";mpSubView="health";hpgWho="mom";momSchedView=false;renderMomsPlan(document.getElementById("content"));'
      + 'document.getElementById("bp-sys").value="124";document.getElementById("bp-dia").value="81";document.getElementById("bp-pulse").value="";mwSaveBP();1'); await a.flush(500);
    const w1 = a.writes().slice(w0), html = String(a.run('document.getElementById("content").innerHTML'));
    c("C1 🫀 Save on her Health page writes one reading to wellness/bp/<today>/<am|pm>, as the Weigh-In page does", w1.length === 1 && /^set wellness\/bp\/2026-12-02\/(am|pm)$/.test(w1[0]) && J(w1) === J(B.save.mom), [w1, B.save.mom]);
    c("C2 …and she stays on her Health page, the new reading on it", a.run("mpSubView") === "health" && a.run("hpgWho") === "mom" && /124\/81/.test(html) && html.indexOf("Latest Weigh-In") > 0);
    const w2 = a.writes().length;
    a.run('hpgWho="dad";renderMomsPlan(document.getElementById("content"));document.getElementById("dbp-sys").value="131";document.getElementById("dbp-dia").value="83";document.getElementById("dbp-pulse").value="";ddSaveBP();1'); await a.flush(500);
    const w3 = a.writes().slice(w2), html2 = String(a.run('document.getElementById("content").innerHTML'));
    c("C3 🫀 Save on Dad's Health page writes one reading to wellness/bpDad/<today>/<am|pm>, as Dad's Day does", w3.length === 1 && /^set wellness\/bpDad\/2026-12-02\/(am|pm)$/.test(w3[0]) && J(w3) === J(B.save.dad), [w3, B.save.dad]);
    c("C4 …and the page stays Dad's Health page, the new reading on it", a.run("mpSubView") === "health" && a.run("hpgWho") === "dad" && /131\/83/.test(html2)); }
  // D, E · every other device type
  for (const [o, nm, k] of DEVICES.slice(1)) {
    const a = await boot(idx, hjs, o); const bootReads = a.reads.slice(), bootWrites = a.writes();
    const P = await walk(a);
    c("D3 " + nm + ": every read at boot, in order = the app before's", J(bootReads) === J(B[k].bootReads), diffSeq(B[k].bootReads, bootReads));
    c("D4 …and after opening every Health page, the Weigh-In page, 💊, Home Base and Dad's Day = the app before's", J(a.reads) === J(B[k].reads), diffSeq(B[k].reads, a.reads));
    const wr = wellReads(a);
    if (k === "dad" || k === "dadls") c("D5 …of the seven wellness feeds it reads only wellness/bpDad (and MEDDAD's short list of the medicines he may see, 2026-12-28)", J(wr.filter(p => p !== "wellness/medDad")) === J(["wellness/bpDad"]), wr);
    else c("D5 …it reads none of the seven wellness feeds", wr.length === 0, wr);
    c("D6 …every page it opened = the app before's, byte for byte", Object.keys(P).every(x => P[x] === B[k].P[x]), Object.keys(P).filter(x => P[x] !== B[k].P[x]));
    c("D7 …her numbers on none of them", Object.keys(P).every(x => !/169\.6|121\/79|Knee ache|Latest Weigh-In/.test(P[x])));
    if (k === "dad" || k === "dadls") c("D8 …her ⚖️ Weigh-In still shows WELLPRIV's lock, and the Health row still offers ⚖️ Weigh-In (the way to that lock)", /This page is Mom’s\. Type her code to open it here\./.test(P.weigh) && /⚖️ Weigh-In/.test(P["health/mom"]));
    c("E2 " + nm + ": nothing written by opening the pages; its writes = the app before's", J(a.writes()) === J(bootWrites) && J(a.writes()) === J(B[k].writes), diffSeq(B[k].writes, a.writes()));
    // the second lock: even with health.js on this device (it never fetches it: the Health page is Mom only), the cards draw nothing
    // of hers, and start no feed; Dad's link may draw his own card
    const r0 = a.reads.length; a.run(hjs);
    const mo = String(a.run('healthPersonCardsHTML("mom")')), da = String(a.run('healthPersonCardsHTML("dad")')); await a.flush(500);
    c("D9 …health.js run in anyway: her cards draw nothing here, and no feed starts", mo === "" && a.reads.length === r0, [mo.length, a.reads.slice(r0)]);
    if (k === "dad" || k === "dadls") c("D10 …and Dad's card is his own (his bpDad, 133/84)", /133\/84/.test(da));
    else c("D10 …and nothing of Dad's either", da === "" && !/133\/84/.test(da)); }
  return R;
}
// the app before: the same walk on every device, and the same two saves from the Weigh-In page and Dad's Day
async function baseline() {
  const B = {};
  for (const [o, , k] of DEVICES) { const a = await boot(BEFORE, HJS0, o); const bootReads = a.reads.slice(); const P = await walk(a);
    const m = { bootReads, reads: a.reads.slice(), writes: a.writes(), P };
    if (k === "mom") { a.take(false); for (const sub of ["off/mom", "off/dad", "offweigh"]) m.P[sub] = P[sub]; }
    B[k] = m; }
  const a = await boot(BEFORE, HJS0, MOM); a.take(true); a.page("health", "today"); await a.flush(3000);
  let w0 = a.writes().length;
  a.run('tab="moms-plan";mpSubView="weigh";renderMomsPlan(document.getElementById("content"));document.getElementById("bp-sys").value="124";document.getElementById("bp-dia").value="81";document.getElementById("bp-pulse").value="";mwSaveBP();1'); await a.flush(500);
  const mom = a.writes().slice(w0); w0 = a.writes().length;
  a.run('mpSubView="dad";renderMomsPlan(document.getElementById("content"));document.getElementById("dbp-sys").value="131";document.getElementById("dbp-dia").value="83";document.getElementById("dbp-pulse").value="";ddSaveBP();1'); await a.flush(500);
  B.save = { mom, dad: a.writes().slice(w0) };
  return B;
}

(async function () {
  const T0 = Date.now();
  // ── A · the code ──
  console.log("A. the code");
  const blk = SRC.slice(SRC.indexOf("// HEALTHPARENTS_START"), SRC.indexOf("// HEALTHPARENTS_END"));
  const cardsBlk = HJS.slice(HJS.indexOf("// HPCARDS_START"), HJS.indexOf("// HPCARDS_END"));
  const code = s => s.replace(/\/\/[^\n]*/g, "");
  ok("A1 index.html: one HEALTHPARENTS block, right after MEDS_END, holding health.js's HPCARDS marker", count(SRC, "// HEALTHPARENTS_START") === 1 && count(SRC, "// HEALTHPARENTS_END") === 1 && SRC.indexOf("// MEDS_END\n// HEALTHPARENTS_START") > 0 && blk.indexOf("\n// ⇢ health.js: HPCARDS\n") > 0);
  ok("A2 health.js: one HPCARDS block, after HEALTHPAGE_END; the file still ends with its ready flag", count(HJS, "// HPCARDS_START") === 1 && count(HJS, "// HPCARDS_END") === 1 && /\n\/\/ HEALTH[A-Z]+_END\n\/\/ HPCARDS_START/.test(HJS) && HJS.endsWith('if(typeof window!=="undefined") window._haLazy_health=true;\n'));
  ok("A3 index.html: 3 /*HPARENTS*/ insertions (5 tags open, 5 closed): renderMPWeigh's cards line, the chip in hpgRowHTML and in medRowHTML", count(SRC, "/*HPARENTS*/") === 5 && count(SRC, "/*HPARENTS_*/") === 5 && SRC.split("\n").filter(l => l.indexOf("/*HPARENTS*/") >= 0).length === 3, [count(SRC, "/*HPARENTS*/"), count(SRC, "/*HPARENTS_*/")]);
  ok("A4 her words and the dates are in the block", /2026-12-05/.test(blk) && /2026-11-18/.test(blk) && /Yours only/.test(blk) && /which stays there too/.test(blk));
  { let G = null; try { G = { idx: cp.execSync("git show origin/main:index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show origin/main:health.js", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString() }; } catch (e) { G = null; }
    if (G && /HEALTHPARENTS_START/.test(G.idx)) console.log("  (HEALTHPARENTS is already on main: the byte-for-byte check is skipped)");
    else if (G) ok("A5 taken out, index.html and health.js = main, byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(SRC) === G.idx && require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).outHealth(HJS) === G.hjs   /* the Health wave bundle (2026-12-08) */);
    else console.log("  (no git here: the byte-for-byte check is skipped)"); }
  ok("A6 taken out, nothing of it is left", !/HPARENTS|hpWeighChip|healthPersonCardsHTML\(who\)\{|HPCARDS/.test(HPAO.out(SRC) + HJS0));
  const mine = code(blk) + "\n" + code(cardsBlk) + "\n" + SRC.split("\n").filter(l => l.indexOf("/*HPARENTS*/") >= 0).join("\n");
  ok("A7 the new code writes and reads nothing (no db, no set / update / remove / push / once / on, no HA_LS, no timers)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.push\(|\.once\(|\.on\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval/.test(mine));
  { const lines = SRC.split("\n").filter(l => l.indexOf("/*HPARENTS*/") >= 0);
    ok("A8 every insertion that calls the new code is typeof-guarded on its line", lines.every(l => l.indexOf("hpWeighChip(") < 0 || l.indexOf('typeof hpWeighChip==="function"') >= 0) && HJS.indexOf('typeof healthPersonCardsHTML==="function"?healthPersonCardsHTML:null') > 0);
    ok("A9 the cards honour WELLPRIV: hers only where wpHerOk, his only where wpDadOk", /who==="mom"\)\{\s*if\(typeof wpHerOk==="function"&&!wpHerOk\(\)\) return '';/.test(cardsBlk) && /who==="dad"\)\{\s*if\(typeof wpDadOk==="function"&&!wpDadOk\(\)\) return '';/.test(cardsBlk)); }
  ok("A10 no em dash in the new code's strings; no 🔀 in index.html", !/—/.test((code(blk + cardsBlk).match(/'[^'\n]*'|"[^"\n]*"/g) || []).join(" ")) && SRC.indexOf("\u{1F500}") < 0);

  // ── B … E · the app, per device, against the app before ──
  console.log("B–E. the app, per device (the app before: this tree with HEALTHPARENTS taken out)");
  const B = await baseline();
  const R = await checks(NOW, HJS, B);
  for (const [n, v, x] of R) ok(n, v, x);

  // ── F · planted faults ──
  console.log("F. planted faults (each must make at least one check fail)");
  const FAULTS = [
    ["Mom's cards on every person's page", "j", 'if(who==="mom"){\n    if(typeof wpHerOk', 'if(who==="mom"||1){\n    if(typeof wpHerOk'],
    ["Dad's page shows her cards instead of his", "j", 'if(who==="dad"){', 'if(who==="dad"){ return healthPersonCardsHTML("mom");'],
    ["the chip is never taken off", "i", "function hpWeighChip(active){   // true = the ⚖️ Weigh-In chip stays on the Health row\n  try{", "function hpWeighChip(active){   // true = the ⚖️ Weigh-In chip stays on the Health row\n  return true; try{"],
    ["the chip is taken off everywhere (Dad's link, Take over off, the Weigh-In page)", "i", "function hpWeighChip(active){   // true = the ⚖️ Weigh-In chip stays on the Health row\n  try{", "function hpWeighChip(active){   // true = the ⚖️ Weigh-In chip stays on the Health row\n  return false; try{"],
    ["the chip ignores Take over", "i", "&&(typeof hhTakeoverOn===\"function\"&&hhTakeoverOn()));", "&&true);"],
    ["the cards read a wellness feed of their own", "j", "const h=String(renderMPWeigh(\"cards\")||'');", "if(typeof db!==\"undefined\"&&db) db.ref(\"wellness/weighins\").once(\"value\",function(){}); const h=String(renderMPWeigh(\"cards\")||'');"],
    ["the cards write something", "j", "const h=String(renderMPWeigh(\"cards\")||'');", "if(typeof db!==\"undefined\"&&db) db.ref(\"wellness/seen\").set(1); const h=String(renderMPWeigh(\"cards\")||'');"],
    ["the period card left out of her page", "i", "+currentCard+(mwCycleShown()?periodCard:'')+comparisonCard", "+currentCard+comparisonCard"],
    ["the cards in another order", "i", "+logCard+bpCard+symCard+historyCard+", "+bpCard+logCard+symCard+historyCard+"],
    ["the day-badge step dropped", "j", "if(h&&typeof mwUpdateDayBadge===\"function\") Promise.resolve()", "if(false) Promise.resolve()"],
    ["her cards on a device WELLPRIV keeps them from (the gate gone)", "j", 'if(typeof wpHerOk==="function"&&!wpHerOk()) return \'\';', "if(typeof wpStart===\"function\") wpStart();"],
  ];
  for (const [name, where, from, to] of FAULTS) {
    const s = where === "i" ? SRC : HJS;
    if (count(s, from) !== 1) { ok("F fault \"" + name + "\" applies once", false, count(s, from)); continue; }
    const fi = path.join(TMP, "index_fault_" + FAULTS.findIndex(f => f[0] === name) + ".html");   // a name per fault: the sandbox keeps the script by path
    fs.writeFileSync(fi, where === "i" ? SRC.replace(from, to) : SRC);
    const fj = where === "j" ? HJS.replace(from, to) : HJS;
    let R2, err = null; try { R2 = await checks(fi, fj, B); } catch (e) { err = e.message; R2 = []; }
    const caught = R2.filter(r => !r[1]).map(r => r[0].split(" ")[0]);
    ok("F caught: " + name + "  (" + [...new Set(caught)].join(", ") + ")", !err && caught.length > 0, err);   // a run that throws is not a catch
  }
  console.log("\n" + pass + " passed, " + fail + " failed  (" + ((Date.now() - T0) / 1000).toFixed(1) + "s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
