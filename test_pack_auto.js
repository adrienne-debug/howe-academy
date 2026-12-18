// test_pack_auto.js — PACKAUTO (index.html): 🧮 Numbers 21–100 starts by itself once every first number 1–20 is open
// (Dad 2026-12-18: "it should move from the first numbers to that"). Pins: the rule (all of 1–20 are cards, pack names missing),
// one claim (a transaction) then the tap's own plan in one targeted multi-path update, once only, never before the data is in /
// on a dry run / on a locked row / with the row's start-by-itself switch off, and the Mom's Day line.
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } }
const a = src.indexOf("// PACKAUTO_START"), b = src.indexOf("// PACKAUTO_END");
const BLOCK = src.slice(a, b), code = BLOCK.replace(/^\s*\/\/.*$/gm, "");
const pa = src.indexOf("// MFP_NUM100_START"), pb = src.indexOf("// MFP_NUM100_END");
const PACK = src.slice(pa, pb);   // the real pack code: the plan the tap makes is the plan this feature writes

console.log("1. the block and its two lines");
ok("PACKAUTO_START / _END once each", src.split("// PACKAUTO_START").length === 2 && src.split("// PACKAUTO_END").length === 2 && a > 0 && b > a);
ok("cites the ask and the date", /2026-12-18/.test(BLOCK) && /it should move from/.test(BLOCK) && /the first numbers to that/.test(BLOCK));
ok("its own database calls: the claim (one transaction) and the cards (one multi-path update), nothing else", (code.match(/db\.ref\(/g) || []).length === 2
  && /db\.ref\("mastery\/"\+kid\+"_settings\/num100_auto"\)\.transaction\(/.test(code) && /db\.ref\("mastery"\)\.update\(P\.paths\)/.test(code) && !/\.set\(|\.remove\(|\.push\(\{/.test(code));
ok("the cards come from the tap's own plan", /mfpNum100Plan\(kid\)/.test(code) && /mfpNum100Status\(kid\)/.test(code));
ok("after-drill line, once, second in checkDrillsGraduation", src.split("paAfterDrill(kid); }catch(e){}").length === 2
  && /function checkDrillsGraduation\(kid,preDone\)\{\n  const pre=new Set\(preDone\|\|\[\]\);\n  try\{[^\n]*\n  try\{ if\(typeof paAfterDrill==="function"\) paAfterDrill\(kid\)/.test(src));
ok("Mom's Day line, once, in the Heads-up section", src.split("h+=paMomDayHtml();").length === 2);
ok("no dialogs, no 🔀", !/confirm\(|alert\(|prompt\(/.test(code) && src.indexOf("\u{1F500}") < 0);
ok("names nothing an older fixture looks for", !/STAGEAUTO|saAfterDrill|saMomDayHtml|saRowHtml|ROUTEBUILD|rbHas|rbAfterDrill|_rbLoaded|_rbLive/.test(BLOCK));
ok("in the control chain, and the fixture takes it out whole", require("./test_fixtures/control_chain.js").files().indexOf("pack_auto_out.js") >= 0 && !/PACKAUTO|paAfterDrill|paMomDayHtml/.test(require("./test_fixtures/pack_auto_out.js").out(src)));

const NOW = 1797600000000;
const card = (n, status, tier) => ({ id: "jul_" + n, subject: "Numbers", type: "numbers", prompt: String(n), status: status || "active", tier: tier || "monthly" });
function world(o) {
  o = o || {};
  const calls = { tx: [], updates: [], toast: [] };
  const upTo = o.upTo == null ? 20 : o.upTo, items = [];
  for (let n = 1; n <= upTo; n++) items.push(card(n, n === upTo ? "introduction" : "active", n === upTo ? "daily" : "monthly"));
  items.push({ id: "jul_A", subject: "Letters", prompt: "A", status: "active", tier: "weekly" });
  const bankNames = []; for (let n = 1; n <= 20; n++) bankNames.push(String(n));
  const masteryData = { jul: items, jul_custom_items: [], jul_settings: Object.assign({ max_intro_per_cat: 3 }, o.settings || {}) };
  if (o.packIn) for (let n = 21; n <= 100; n++) bankNames.push(String(n));
  const unitStudies = o.units || { math_fluency_path: { id: "math_fluency_path", title: "Math Fluency Path", enrolled: { jul: true }, stages: [{ n: 1, label: "1–10" }, { n: 2, label: "11–20" }],
    kidStage: { jul: Object.assign({ stage: 2 }, o.ks || {}) } } };
  const db = { ref: p => ({
    transaction: fn => { const cur = o.txCur !== undefined ? o.txCur : null; const v = fn(cur); calls.tx.push([p, cur, v]); return o.txFail ? Promise.reject(new Error("denied")) : Promise.resolve({ committed: v !== undefined }); },
    update: v => { calls.updates.push([p, v]); } }) };
  const W = {
    db: o.noDb ? null : db, unitStudies, masteryData, ROSTER: ["jul", "luc"], Date: { now: () => (o.now || NOW) },
    momHere: () => o.mom !== false, _kioskD: () => false, _dryRun: () => !!o.dry, _haUnitsReady: o.loaded !== false, _haMastReady: o.loaded !== false,
    _wrEnrollLocked: () => false, uaLocked: (u, k) => !!o.locked,
    mastFullBank: () => ({ Numbers: bankNames.concat(masteryData.jul_custom_items.map(x => x.name)) }),
    mastIntroMaxFor: (cat, s) => s.max_intro_per_cat, STARTER_HOWTO: { Numbers: { main: "Say the number.", kid: "Say it!" } },
    HA_LS: { setItem: () => {} }, gwShowToast: m => { calls.toast.push(m); }, renderUnits: () => {}, document: { getElementById: () => null }, confirm: () => { throw new Error("a question was asked"); },
    cap: s => s.charAt(0).toUpperCase() + s.slice(1), utsEsc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
  };
  const names = Object.keys(W);
  const api = new Function(...names, PACK + "\n" + code + "\nreturn {paUnit,paDue,paAfterDrill,paGo,paMomDayHtml,mfpNum100Status};")(...names.map(n => W[n]));
  return { api, calls, W, M: masteryData };
}
const tick = () => new Promise(r => setTimeout(r, 5));

(async function () {
  console.log("2. the rule: every first number is open, the pack is not in yet");
  ok("Julian's morning (1–19 on the ladder, 20 learning, no pack): due", world().api.paDue("jul") === true);
  ok("19 is the newest card (20 still to open): not due", world({ upTo: 19 }).api.paDue("jul") === false);
  ok("the pack is already in the bank: not due", world({ packIn: true }).api.paDue("jul") === false);
  ok("it started by itself once already: not due", world({ settings: { num100_auto: 5 } }).api.paDue("jul") === false);
  ok("the row's start-by-itself switch is off: not due", world({ ks: { autoNext: false } }).api.paDue("jul") === false);
  ok("a locked row: not due", world({ locked: true }).api.paDue("jul") === false);
  ok("a kid not on the Math Fluency Path: not due", world().api.paDue("luc") === false && world({ units: { other: { id: "other", enrolled: { jul: true }, kidStage: { jul: { stage: 1 } } } } }).api.paDue("jul") === false);
  ok("a family's own copy of the path (starter) counts", world({ units: { u9: { id: "u9", starter: "math_fluency_path", enrolled: { jul: true }, kidStage: { jul: { stage: 2 } } } } }).api.paDue("jul") === true);

  console.log("3. after a drill: one claim, then the tap's writes");
  {
    const w = world(); const r = w.api.paAfterDrill("jul");
    ok("the claim: one transaction on mastery/<kid>_settings/num100_auto, empty → the time", r === true && w.calls.tx.length === 1 && w.calls.tx[0][0] === "mastery/jul_settings/num100_auto" && w.calls.tx[0][2] === NOW);
    ok("nothing is written before the claim comes back", w.calls.updates.length === 0);
    await tick();
    const up = w.calls.updates;
    ok("then ONE multi-path update on mastery", up.length === 1 && up[0][0] === "mastery");
    const paths = up.length ? up[0][1] : {}, keys = Object.keys(paths);
    ok("every path is this kid's own (cards, bank, settings), never a whole list", keys.length > 0 && keys.every(k => /^jul\/\d+$/.test(k) || /^jul_custom_items\/\d+$/.test(k) || /^jul_settings\/cat_(modes|instructions|instructions_kid)\/Numbers$/.test(k)), keys.filter(k => !/^jul/.test(k)));
    const bank = keys.filter(k => /^jul_custom_items\//.test(k)).map(k => paths[k].name);
    ok("the 80 names join the bank in counting order 21 … 100", bank.length === 80 && bank.join(",") === Array.from({ length: 80 }, (_, i) => String(21 + i)).join(","));
    const newCards = keys.filter(k => /^jul\/\d+$/.test(k)).map(k => paths[k]);
    ok("the open learning spots fill from 21 (20 is learning, 3 spots → 21 and 22)", newCards.map(c => c.prompt).join(",") === "21,22" && newCards.every(c => c.status === "introduction" && c.subject === "Numbers"));
    ok("new cards go after the last card (no card replaced)", keys.filter(k => /^jul\/\d+$/.test(k)).map(k => Number(k.split("/")[1])).join(",") === "21,22");
    ok("this device's own copy matches, and remembers it started", w.M.jul.length === 23 && w.M.jul_custom_items.length === 80 && w.M.jul_settings.num100_auto === NOW);
    ok("no question was asked, Mom's device gets a toast", w.calls.toast.length === 1 && /Jul: Numbers 21–100 started/.test(w.calls.toast[0]));
    ok("the next drill: nothing more", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 1);
  }
  console.log("4. never");
  {
    let w = world({ txCur: 123 }); w.api.paAfterDrill("jul"); await tick();
    ok("another device claimed it first: no cards from this one", w.calls.tx.length === 1 && w.calls.tx[0][2] === undefined && w.calls.updates.length === 0 && w.M.jul.length === 21);
    w = world({ txFail: true }); w.api.paAfterDrill("jul"); await tick();
    ok("the claim is refused: nothing written, nothing thrown", w.calls.updates.length === 0 && w.M.jul.length === 21);
    w = world({ loaded: false }); ok("before the units and drills have loaded", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 0);
    w = world({ dry: true }); ok("on a ?dryrun=1 copy", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 0);
    w = world({ noDb: true }); ok("with no database", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 0);
    w = world({ upTo: 19 }); ok("while a first number is still to open", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 0);
    w = world({ ks: { autoNext: false } }); ok("with the row's switch off", w.api.paAfterDrill("jul") === false && w.calls.tx.length === 0);
    w = world(); w.api.paAfterDrill("jul"); for (let n = 21; n <= 100; n++) w.M.jul_custom_items.push({ cat: "Numbers", name: String(n) }); await tick();
    ok("a grown-up's tap landed while the claim was out: no second copy", w.calls.updates.length === 0 && w.M.jul_settings.num100_auto === NOW);
    w = world({ mom: false }); w.api.paAfterDrill("jul"); await tick();
    ok("on a kid's device it still starts (that is where drills are saved), with no toast", w.calls.updates.length === 1 && w.calls.toast.length === 0);
  }
  console.log("5. Mom's Day");
  {
    ok("nothing to say → nothing", world().api.paMomDayHtml() === "");
    const h = world({ settings: { num100_auto: NOW - 1000 } }).api.paMomDayHtml();
    ok("just started: one line naming the kid and the pack", /id="pa-note"/.test(h) && /<b>Jul<\/b>/.test(h) && /Numbers 21–100 started by itself/.test(h));
    ok("after 3 days the line is gone", world({ settings: { num100_auto: NOW - 3 * 24 * 60 * 60 * 1000 } }).api.paMomDayHtml() === "");
    ok("not Mom: nothing", world({ mom: false, settings: { num100_auto: NOW - 1000 } }).api.paMomDayHtml() === "");
    ok("before the drills load: nothing", world({ loaded: false, settings: { num100_auto: NOW - 1000 } }).api.paMomDayHtml() === "");
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
