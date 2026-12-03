/*
 * Node tests for 📋 Steps on every crop card, part 2: her own steps (GARDENOWNSTEPS 2026-12-02, PLAN §4.17; her words: "Kind of like the
 * recipe cards where you can add different steps that need to be done. I think for all of the crops, there needs to be an option
 * for that"; her answers "Yes, in that order": all three kinds of "when"; preloaded upkeep and her own steps in ONE list, any line
 * can be switched off; Mom or Dad).
 *   · ＋ Add a step on every card: name, note, WHEN (after something · repeating · by the calendar); one record
 *   · renamed, moved, removed on the card; Remove has ↩ Undo
 *   · This week: due for each planting from its real day (or the planned day), Done saves the day, a repeating step comes back,
 *     calendar steps once a year per crop, 💤 Not this week; preloaded lines only with a real time; pest windows as 👀, no Done
 *   · a preloaded line switched off, or given her own timing (✏️ yours, the calendar's one tap away)
 *   · a kind of gets its parent's steps and adds its own
 *   · Mom or Dad; kids nothing; dry run nothing; the door checks paths and values; read only while the page is open
 * Dates are passed in; the clock is never read.
 *   run:  node test_garden_own_steps.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } }
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const SRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const B0 = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X0 = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const K0 = require(path.join(__dirname, "gardencare_nc_central.js"));
const PACKS = { "nc-central": B0, "nc-central-extra": X0 };

function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-02", failCare: !!o.failCare };
  const nodes = {};
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: clone(v) }); }, update(v) { S.writes.push({ op: "update", path: p, val: clone(v) }); },
    remove() { S.writes.push({ op: "remove", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() {} }; } };
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
  S.load = () => { S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0];
    if (S.failCare && /gardencare/.test(f)) { if (e.onerror) e.onerror(); return; }
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.care = () => S.files().filter(f => /gardencare/.test(f)).length;
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.txt = () => S.root.innerHTML.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  S.card = id => { ctx.gdnOpen(id); S.load(); S.load(); S.T.draw(); return S.html(); };
  S.careIds = () => (S.html().match(/data-care="([^"]+)"/g) || []).map(s => s.slice(11, -1));
  return S;
}
function ready(d, o) { const S = boot(o); S.open(o && o.role); S.load(); S.T.setData(d || {}); S.T.reset(); S.load(); S.T.draw(); S.load(); S.writes.length = 0; return S; }
const pick = (...ids) => { const o = {}; ids.forEach(id => { o[id] = { on: true, ts: 1 }; }); return o; };
const SHELF = { pack: "nc-central", has: { shelf: true } };
const CP = "my-cp0001", NEW = "my-zz0001", MU = "my-mu0001";
const KINDS = { [CP]: { name: "Cherokee Purple", base: "tomato", ts: 10 }, [NEW]: { name: "Ground cherry", ts: 12 }, [MU]: { name: "Bronze Star", base: "muscadine", ts: 13 } };

const W = (S, re) => S.writes.filter(w => re.test(w.path));
const T0 = "2027-05-06";
const PL = { p1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20", out: "2027-04-20" }, ts: 1 } };
const st = (name, w, ts) => Object.assign({ name }, w, { ts: ts || 5 });
function form(S, kind, o) {   // fill the ＋ Add a step form
  if (kind !== S.T.stepForm().kind) S.ctx.gdnUpKind(kind);
  const set = (id, v) => { S.ctx.document.getElementById(id).value = v; };
  set("gdn-stn", o.name || ""); set("gdn-stt", o.note || "");
  if (kind === "cal") { set("gdn-stfm", o.fm); set("gdn-stfd", o.fd); set("gdn-sttm", o.tm); set("gdn-sttd", o.td); }
  else { set("gdn-stdn", o.n); set("gdn-stdu", o.u || 7); set("gdn-sta", o.a || "out"); set("gdn-stu", o.until || ""); }
}
const upIds = S => S.T.upItems().items.map(i => i.crop + "/" + i.key + (i.pid ? "@" + i.pid : ""));

console.log("\n# ids and paths");
{
  const S = ready({});
  ok("no care-calendar id starts \"ms-\" (her own steps' ids), and every care id fits the step paths' [a-z0-9-]+",
    ["watch", "unknown", "feed", "water", "fruit", "months"].every(k => K0[k].every(e => !/^ms-/.test(e.id) && /^[a-z0-9-]+$/.test(e.id))));
  ok("no care id looks like a planting-window key (place-season), so 💤 on a step never hides a window", ["watch", "feed", "water", "fruit", "months"].every(k => K0[k].every(e => !/^(indoors|seed|plant|gh|frame|cover|wow|jugs)-(spring|fall|winter)/.test(e.id))));
  ["garden/steps/tomato/ms-abcd1", "garden/stepoff/tomato/cucumber-beetle", "garden/stepwhen/my-cp0001/pack-prune", "garden/plantings/p1/own/ms-abcd1", "garden/plantings/p1/own/fall-nitrogen", "garden/stepdone/tomato/ms-abcd1/2027"]
    .forEach(p => ok("the door's pattern takes " + p, S.T.OK.test(p)));
  ["garden/steps/tomato/sidedress", "garden/steps/tomato/ms-abcd1/name", "garden/steps/tomato", "garden/stepoff/tomato/x/y", "garden/stepdone/tomato/ms-abcd1/27", "garden/stepdone/tomato/ms-abcd1", "garden/plantings/p1/own", "garden/stepwhen/Tomato/x"]
    .forEach(p => ok("… and refuses " + p, !S.T.OK.test(p)));
}

console.log("\n# ＋ Add a step: a name, a note, and one of three kinds of WHEN; one record");
{
  const S = ready({ place: SHELF, picks: pick("tomato") }); S.card("tomato");
  ok("every card has \"＋ Add a step\" under \"✏️ Your steps\"", /✏️ Your steps/.test(S.txt()) && /＋ Add a step/.test(S.txt()));
  S.card("squash-summer"); ok("… a different crop's too", /＋ Add a step/.test(S.txt())); S.card("tomato");
  S.ctx.gdnUpForm(); form(S, "after", { name: "Stake them", note: "tall stakes", n: 2, u: 7, a: "out" }); S.ctx.gdnUpSave();
  const w = W(S, /^garden\/steps\//);
  ok("after: ONE record {name, note, after, days, ts} — 2 weeks saved as 14 days", w.length === 1 && S.writes.length === 1 && /^garden\/steps\/tomato\/ms-[a-z0-9]+$/.test(w[0].path)
    && Object.keys(w[0].val).sort().join() === "after,days,name,note,ts" && w[0].val.days === 14 && w[0].val.after === "out", w);
  ok("… it shows on the card: \"Stake them · 2 weeks after planting out ✏️ yours\" and the note", /Stake them · 2 weeks after planting out ✏️ yours/.test(S.txt()) && /tall stakes/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUpForm(); form(S, "every", { name: "Pinch suckers", n: 1, u: 7, a: "out", until: "first" }); S.ctx.gdnUpSave();
  ok("repeating: {name, after, every, until, ts}", S.writes.length === 1 && JSON.stringify(Object.keys(S.writes[0].val).sort()) === '["after","every","name","ts","until"]' && S.writes[0].val.every === 7);
  ok("… \"every week from planting out until first picking\"", /Pinch suckers · every week from planting out until first picking/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUpForm(); form(S, "every", { name: "Check water", n: 3, u: 1, a: "sow", until: "" }); S.ctx.gdnUpSave();
  ok("repeating with no end: no until; \"until the planting is finished\"", S.writes.length === 1 && S.writes[0].val.until === undefined && /every 3 days from sowing until the planting is finished/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUpForm(); form(S, "cal", { name: "Prune", fm: 2, fd: 1, tm: 2, td: 15 }); S.ctx.gdnUpSave();
  ok("by the calendar: {name, from \"02-01\", to \"02-15\", ts}; \"Feb 1 – Feb 15 every year\"", S.writes.length === 1 && S.writes[0].val.from === "02-01" && S.writes[0].val.to === "02-15" && /Prune · Feb 1 – Feb 15 every year/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUpForm(); form(S, "after", { name: "", n: 2 }); S.ctx.gdnUpSave();
  ok("no name: nothing written, it asks for one", S.writes.length === 0 && /Give the step a name first/.test(S.T.msg()));
  form(S, "after", { name: "X", n: "" }); S.ctx.gdnUpSave();
  ok("no number: nothing written, it asks for one", S.writes.length === 0 && /how many days or weeks/.test(S.T.msg()));
  form(S, "cal", { name: "X", fm: 2, fd: 31, tm: 3, td: 1 }); S.ctx.gdnUpSave();
  ok("Feb 31: nothing written", S.writes.length === 0 && /real date/.test(S.T.msg()));
  S.ctx.gdnUpFormNo();
  ok("Cancel closes the form", S.T.stepForm() === null);
}

console.log("\n# change, move, remove (with ↩ Undo)");
{
  const S = ready({ place: SHELF, picks: pick("tomato"), steps: { tomato: { "ms-aaaa1": st("Pinch suckers", { after: "out", every: 7, until: "first" }, 5), "ms-aaaa2": st("Stake them", { after: "out", days: 14 }, 6), "ms-aaaa3": st("Mulch", { after: "out", days: 21 }, 7) } } });
  S.card("tomato");
  const order = () => (S.html().match(/data-step="(ms-[a-z0-9]+)"/g) || []).map(s => s.slice(11, -1)).join();
  ok("her steps show in their order", order() === "ms-aaaa1,ms-aaaa2,ms-aaaa3");
  S.ctx.gdnUpForm("", "ms-aaaa2"); ok("✏️ Change opens the form filled in", /value="Stake them"/.test(S.html()) && S.T.stepForm().kind === "after");
  form(S, "after", { name: "Stake them tall", n: 10, u: 1, a: "out" }); S.ctx.gdnUpSave();
  ok("renamed and re-timed: ONE record write, its ts (its place) kept", S.writes.length === 1 && S.writes[0].path === "garden/steps/tomato/ms-aaaa2" && S.writes[0].val.name === "Stake them tall" && S.writes[0].val.days === 10 && S.writes[0].val.ts === 6);
  S.writes.length = 0; S.ctx.gdnUpMove("ms-aaaa3", -1);
  ok("↑ moves a step up: the two records swap places (two record writes)", S.writes.length === 2 && order() === "ms-aaaa1,ms-aaaa3,ms-aaaa2", order());
  S.writes.length = 0; S.ctx.gdnUpMove("ms-aaaa1", -1);
  ok("the first can't go higher: nothing written", S.writes.length === 0);
  const keep = clone(S.T.data().steps.tomato["ms-aaaa3"]);
  S.writes.length = 0; S.ctx.gdnUpRemove("ms-aaaa3");
  ok("🗑 Remove: one remove, and ↩ Undo is offered", S.writes.length === 1 && S.writes[0].op === "remove" && /Removed the step "Mulch"/.test(S.txt()) && /↩ Undo/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUndoIt();
  ok("↩ Undo puts the very same record back", S.writes.length === 1 && JSON.stringify(S.writes[0].val) === JSON.stringify(keep) && order() === "ms-aaaa1,ms-aaaa3,ms-aaaa2");
}

console.log("\n# This week: due for each planting, counted from its real day; Done saves the day");
{
  const D = { place: SHELF, picks: pick("tomato"), plantings: clone(PL), steps: { tomato: { "ms-aaaa1": st("Pinch suckers", { after: "out", every: 7, until: "first" }), "ms-aaaa2": st("Stake them", { after: "out", days: 14 }) } } };
  const S = ready(D, { today: T0 }); S.T.draw(); S.load(); S.T.draw();
  ok("two weeks after planting out (Apr 20 → May 4): \"Stake them\" is due, for that planting", upIds(S).indexOf("tomato/ms-aaaa2@p1") >= 0 && /🧰 Steps to do/.test(S.txt()) && /Stake them 2 weeks after planting out Since May 4/.test(S.txt()));
  ok("… with ✓ Done and 💤 Not this week, and the planting it belongs to", /Started indoors Feb 20/.test(S.txt()) && /gdnUpDoneAsk/.test(S.html()) && /gdnUpSnooze/.test(S.html()));
  const id = Object.keys(S.T.upMap()).find(k => k.indexOf("ms-aaaa2") > 0);
  S.ctx.gdnUpDoneAsk(id); S.ctx.gdnUpDoneSave("2027-05-05");
  ok("✓ Done: ONE write, garden/plantings/p1/own/ms-aaaa2 = the day", S.writes.length === 1 && S.writes[0].path === "garden/plantings/p1/own/ms-aaaa2" && S.writes[0].val === "2027-05-05");
  ok("… and it's gone from This week", upIds(S).indexOf("tomato/ms-aaaa2@p1") < 0);
  ok("a repeating step: every week from planting out — first time Apr 27, still due", upIds(S).indexOf("tomato/ms-aaaa1@p1") >= 0);
  S.writes.length = 0; const j = Object.keys(S.T.upMap()).find(k => k.indexOf("ms-aaaa1") > 0); S.ctx.gdnUpDoneAsk(j); S.ctx.gdnUpDoneSave("2027-05-06");
  ok("Done on the repeating step: one write (the day) — it leaves", S.writes.length === 1 && S.writes[0].val === "2027-05-06" && upIds(S).indexOf("tomato/ms-aaaa1@p1") < 0);
  S.today = "2027-05-12"; ok("… not back early (a repeating step isn't shown a week ahead)", !S.T.upItems().items.some(i => i.key === "ms-aaaa1"));
  S.today = "2027-05-13";
  ok("… and comes back counted from THAT day: due May 13", S.T.upItems().items.some(i => i.key === "ms-aaaa1" && i.status === "due" && i.day === "2027-05-13"));
  S.T.data().plantings.p1.did.first = "2027-05-12"; S.today = "2027-05-14";
  ok("until first picking: once first picking is marked, it stops", upIds(S).indexOf("tomato/ms-aaaa1@p1") < 0);
  S.T.data().plantings.p1.did.done = "2027-08-01";
  ok("a finished planting has no steps due", S.T.upItems().items.filter(i => i.pid === "p1").length === 0);
  const P = ready(Object.assign(clone(D), { plantings: { p1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20" }, ts: 1 } } }), { today: "2027-04-28" }); P.load(); P.T.draw();
  const it = P.T.upItems().items.find(i => i.key === "ms-aaaa2");
  ok("not planted out yet: counted from the day gardenflow plans for planting out (no made-up day)", !it || it.day >= "2027-04-15");
  P.today = "2027-05-20";
  ok("… and once that planned day is past with nothing marked, it is never shown as due or late (it waits for the real day)", !P.T.upItems().items.some(i => i.key === "ms-aaaa2" || i.key === "ms-aaaa1"));
  P.today = "2027-04-28";
  P.T.data().plantings.p1.did.out = "2027-04-14";
  ok("… marked planted out Apr 14: re-planned from the real day (Apr 28 is due)", P.T.upItems().items.some(i => i.key === "ms-aaaa2" && i.day === "2027-04-28" && i.status === "due"));
  const two = ready(Object.assign(clone(D), { plantings: Object.assign(clone(PL), { p2: { crop: "tomato", year: 2027, season: "spring", how: "plant", key: "plant-spring", did: { out: "2027-04-25" }, ts: 2 } }) }), { today: T0 }); two.load(); two.T.draw();
  ok("two plantings: a line for each (Stake them for p1 since May 4; p2 from May 9, coming up)", two.T.upItems().items.filter(i => i.key === "ms-aaaa2").map(i => i.pid + ":" + i.status).sort().join() === "p1:due,p2:soon");
  const N = ready(clone(D), { today: T0 }); N.load(); N.T.draw(); N.writes.length = 0;
  const k = Object.keys(N.T.upMap()).find(x => x.indexOf("ms-aaaa2") > 0); N.ctx.gdnUpSnooze(k);
  ok("💤 Not this week: one write, garden/snooze/tomato/ms-aaaa2 = a week from today; it leaves until then", N.writes.length === 1 && N.writes[0].path === "garden/snooze/tomato/ms-aaaa2" && N.writes[0].val === "2027-05-13" && upIds(N).indexOf("tomato/ms-aaaa2@p1") < 0);
  N.today = "2027-05-13"; ok("… and is back on that day", upIds(N).indexOf("tomato/ms-aaaa2@p1") >= 0);
}

console.log("\n# by the calendar: once a year for the crop");
{
  const S = ready({ place: SHELF, picks: pick("tomato", "fig"), steps: { fig: { "ms-fig01": st("Wrap the fig", { from: "11-15", to: "02-15" }) }, tomato: { "ms-cal01": st("Order seed", { from: "01-05", to: "01-20" }) } } }, { today: "2027-01-10" }); S.load(); S.T.draw();
  const fig = S.T.upItems().items.find(i => i.key === "ms-fig01"), tom = S.T.upItems().items.find(i => i.key === "ms-cal01");
  ok("a window across New Year (Nov 15 – Feb 15) on Jan 10: due, its year is the year it opened (2026)", fig && fig.status === "due" && fig.year === "2026" && !fig.pid);
  ok("Jan 5 – 20 on Jan 10: due once, for the crop (no planting needed)", tom && tom.year === "2027" && !tom.pid);
  const id = Object.keys(S.T.upMap()).find(k => k.indexOf("ms-cal01") > 0); S.ctx.gdnUpDoneAsk(id); S.ctx.gdnUpDoneSave("2027-01-10");
  ok("✓ Done: ONE write, garden/stepdone/tomato/ms-cal01/2027 = the day; gone this year", S.writes.length === 1 && S.writes[0].path === "garden/stepdone/tomato/ms-cal01/2027" && S.writes[0].val === "2027-01-10" && !S.T.upItems().items.some(i => i.key === "ms-cal01"));
  S.today = "2028-01-05"; ok("… back the next year", S.T.upItems().items.some(i => i.key === "ms-cal01" && i.year === "2028"));
  S.today = "2027-12-30"; ok("five days before it opens: \"coming up\"", S.T.upItems().items.some(i => i.key === "ms-cal01" && i.status === "soon"));
  S.today = "2027-03-01"; ok("outside its window: not on This week", !S.T.upItems().items.some(i => i.key === "ms-cal01"));
  S.ctx.gdnUpDoneAsk(id); ok("a Done on a line that isn't there does nothing", (S.writes.length = 0, S.ctx.gdnUpDoneSave("2027-03-01"), S.writes.length === 0));
}

console.log("\n# the preloaded upkeep on This week: only with a real time; switch off; your own timing");
{
  const S = ready({ place: SHELF, picks: pick("tomato", "squash-summer"), plantings: clone(PL) }, { today: "2027-06-10" }); S.load(); S.T.draw(); S.load(); S.T.draw();
  ok("June: \"Mulch tomatoes and beans\" (a month in the calendar) is due on This week, with its own source", upIds(S).indexOf("tomato/jun-mulch-tomatoes-beans") >= 0 && /Mulch tomatoes and beans/.test(S.txt()) && /Salisbury Post · quoted/.test(S.txt()));
  ok("a line with no real time (side-dress 2–3 times a season) is never on This week", !S.T.upItems().items.some(i => i.key === "sidedress-fruiting"));
  ok("pest windows open now show as 👀 watch lines — with no Done", S.T.upItems().watch.some(x => x.L.key === "squash-vine-borer") && /👀 Watch for \(/.test(S.txt()) && !S.T.upItems().items.some(i => i.L.watch));
  const wHTML = S.html().slice(S.html().indexOf("👀 Watch for ("), S.html().indexOf("</details>", S.html().indexOf("👀 Watch for (")));
  ok("… (no ✓ Done in the watch list)", !/gdnUpDoneAsk/.test(wHTML));
  S.today = "2027-01-10"; ok("out of its window, a pest line isn't shown", !S.T.upItems().watch.some(x => x.L.key === "squash-vine-borer"));
  S.today = "2027-06-10";
  S.ctx.gdnOpen("tomato"); S.writes.length = 0; S.ctx.gdnUpOff("jun-mulch-tomatoes-beans", true);
  ok("Switch off: ONE write, garden/stepoff/tomato/jun-mulch-tomatoes-beans = true", S.writes.length === 1 && S.writes[0].path === "garden/stepoff/tomato/jun-mulch-tomatoes-beans" && S.writes[0].val === true);
  ok("… it leaves This week and is dimmed on the card with Switch on", upIds(S).indexOf("tomato/jun-mulch-tomatoes-beans") < 0 && /gdn-step gdn-upk gdn-off" data-sure="quoted" data-care="jun-mulch-tomatoes-beans"/.test(S.html()) && /Switched off for your family/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnUpOff("jun-mulch-tomatoes-beans", false);
  ok("Switch on: removes it (one write) — back on This week", S.writes.length === 1 && S.writes[0].op === "remove" && upIds(S).indexOf("tomato/jun-mulch-tomatoes-beans") >= 0);
  S.writes.length = 0; S.ctx.gdnUpForm("jun-mulch-tomatoes-beans");
  ok("✏️ Timing opens with the calendar's window filled in", S.T.stepForm().care === "jun-mulch-tomatoes-beans" && S.T.stepForm().kind === "cal");
  form(S, "after", { n: 3, u: 7, a: "out" }); S.ctx.gdnUpSave();
  ok("her timing (3 weeks after planting out): ONE write, garden/stepwhen/tomato/… = {after, days}", S.writes.length === 1 && S.writes[0].path === "garden/stepwhen/tomato/jun-mulch-tomatoes-beans" && JSON.stringify(S.writes[0].val) === '{"after":"out","days":21}');
  ok("… the card marks it ✏️ yours and offers the calendar's back", /On This week: 3 weeks after planting out ✏️ yours/.test(S.txt()) && /↩ The calendar's: Jun 1 – Jun 30 every year/.test(S.txt()));
  ok("… on This week it is per planting now, from the real day (Apr 20 + 3 weeks = May 11: due), marked yours", S.T.upItems().items.some(i => i.key === "jun-mulch-tomatoes-beans" && i.pid === "p1" && i.day === "2027-05-11"));
  S.writes.length = 0; S.ctx.gdnUpWhenBack("jun-mulch-tomatoes-beans");
  ok("↩ The calendar's: removes her timing (one write)", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/stepwhen/tomato/jun-mulch-tomatoes-beans" && /On This week: Jun 1 – Jun 30 every year/.test(S.txt()));
  const F = ready({ place: SHELF, picks: pick("cabbage"), plantings: { f1: { crop: "cabbage", year: 2027, season: "fall", how: "plant", key: "plant-fall", did: { out: "2027-08-10" }, ts: 1 }, s1: { crop: "cabbage", year: 2027, season: "spring", how: "plant", key: "plant-spring", did: { out: "2027-08-10" }, ts: 1 } } }, { today: "2027-08-31" }); F.load(); F.T.draw(); F.load(); F.T.draw();
  const fn = () => F.T.upItems().items.filter(i => i.key === "fall-nitrogen");
  ok("the care file's \"fall crops: nitrogen 3 and 6 weeks after planting\": due 3 weeks after, for the FALL planting only", fn().length === 1 && fn()[0].pid === "f1" && fn()[0].day === "2027-08-31");
  F.writes.length = 0; F.ctx.gdnUpDoneAsk(Object.keys(F.T.upMap()).find(k => k.indexOf("fall-nitrogen") > 0)); F.ctx.gdnUpDoneSave("2027-08-31");
  ok("… Done (one write); the 6-week one comes on Sep 21", F.writes.length === 1 && F.writes[0].path === "garden/plantings/f1/own/fall-nitrogen" && fn().length === 0 && (F.today = "2027-09-18", fn().length === 1 && fn()[0].day === "2027-09-21"));
}

console.log("\n# a kind of: its parent's steps, and its own");
{
  const S = ready({ place: SHELF, picks: pick("tomato", CP), mycrops: clone(KINDS), stepoff: { tomato: { "jun-mulch-tomatoes-beans": true } },
    steps: { tomato: { "ms-aaaa2": st("Stake them", { after: "out", days: 14 }) } },
    plantings: { c1: { crop: CP, year: 2027, season: "spring", how: "plant", key: "plant-spring", did: { out: "2027-04-20" }, ts: 1 } } }, { today: T0 });
  S.load(); S.card(CP);
  ok("Cherokee Purple shows Tomatoes' own step, said to come from Tomatoes' card", /Stake them · 2 weeks after planting out/.test(S.txt()) && /From Tomatoes' card/.test(S.txt()));
  ok("… and Tomatoes' switched-off line is off here too", /data-care="jun-mulch-tomatoes-beans"/.test(S.html()) && /Switched off on Tomatoes' card/.test(S.txt()));
  ok("… the inherited step is due for ITS planting", upIds(S).indexOf(CP + "/ms-aaaa2@c1") >= 0);
  S.writes.length = 0; S.ctx.gdnUpOff("ms-aaaa2", true);
  ok("it can switch an inherited step off for itself: ONE write, garden/stepoff/" + CP + "/ms-aaaa2", S.writes.length === 1 && S.writes[0].path === "garden/stepoff/" + CP + "/ms-aaaa2" && upIds(S).indexOf(CP + "/ms-aaaa2@c1") < 0);
  ok("… Tomatoes keeps it", S.T.stepsOf("tomato").some(L => L.key === "ms-aaaa2" && !L.off));
  S.writes.length = 0; S.ctx.gdnUpForm(); form(S, "after", { name: "Taste test", n: 70, u: 1, a: "out" }); S.ctx.gdnUpSave();
  ok("… and add its own: garden/steps/" + CP + "/ms-…", S.writes.length === 1 && new RegExp("^garden/steps/" + CP + "/ms-").test(S.writes[0].path));
  S.card("tomato"); ok("Tomatoes doesn't get the kind's own step", !/Taste test/.test(S.txt()));
  S.card(NEW); ok("a crop from scratch: no upkeep, but ＋ Add a step", /＋ Add a step/.test(S.txt()) && /Add your own steps below/.test(S.txt()));
}

console.log("\n# who: Mom or Dad; never a kid's device; dry run writes nothing; the door checks every value");
{
  const D = ready({ place: SHELF, picks: pick("tomato") }, { mom: false, kiosk: true, role: "dad" }); D.card("tomato");
  D.ctx.gdnUpForm(); form(D, "after", { name: "Dad's step", n: 1, a: "out" }); D.ctx.gdnUpSave();
  ok("Dad's link: ＋ Add a step works (garden/steps is not Mom-only)", D.writes.length === 1 && /^garden\/steps\/tomato\/ms-/.test(D.writes[0].path));
  D.writes.length = 0; D.ctx.gdnUpOff("jun-mulch-tomatoes-beans", true);
  ok("… and Switch off", D.writes.length === 1);
  const K = boot({ mom: false }); K.open(); K.T.setData({ picks: pick("tomato"), plantings: clone(PL), steps: {} });
  ["garden/steps/tomato/ms-abcd1", "garden/stepoff/tomato/x", "garden/stepwhen/tomato/x", "garden/plantings/p1/own/x", "garden/stepdone/tomato/x/2027"].forEach(p =>
    ok("a kid's device: a direct write to " + p.split("/").slice(0, 2).join("/") + "… is refused", K.T.put(p, /steps\//.test(p) ? st("x", { after: "out", days: 1 }) : /stepoff/.test(p) ? true : /stepwhen/.test(p) ? { after: "out", days: 1 } : "2027-05-01") === false));
  ok("… and its buttons write nothing", (K.ctx.gdnUpOff("x", true), K.ctx.gdnUpRemove("x"), K.ctx.gdnUpSnooze("x"), K.writes.length === 0));
  const Y = ready({ place: SHELF, picks: pick("tomato") }, { dry: true }); Y.card("tomato");
  Y.ctx.gdnUpForm(); form(Y, "after", { name: "Dry", n: 1, a: "out" }); Y.ctx.gdnUpSave(); Y.ctx.gdnUpOff("jun-mulch-tomatoes-beans", true);
  ok("?dryrun=1: nothing reaches the database", Y.writes.length === 0);
  const S = ready({ place: SHELF, picks: pick("tomato"), plantings: clone(PL) });
  const put = (p, v) => S.T.put(p, v);
  ok("a step record with a key it doesn't know is refused", !put("garden/steps/tomato/ms-abcd1", Object.assign(st("x", { after: "out", days: 1 }), { color: "red" })));
  ok("… two kinds of when at once are refused", !put("garden/steps/tomato/ms-abcd1", st("x", { after: "out", days: 1, from: "01-01", to: "01-05" })));
  ok("… an anchor it doesn't know, a day count too big, until = from, no name: refused", !put("garden/steps/tomato/ms-abcd1", st("x", { after: "bloom", days: 1 })) && !put("garden/steps/tomato/ms-abcd1", st("x", { after: "out", days: 9999 }))
    && !put("garden/steps/tomato/ms-abcd1", st("x", { after: "out", every: 7, until: "out" })) && !put("garden/steps/tomato/ms-abcd1", st(" ", { after: "out", days: 1 })));
  ok("stepoff takes only true (or a remove)", !put("garden/stepoff/tomato/x", false) && !put("garden/stepoff/tomato/x", "yes") && put("garden/stepoff/tomato/x", true) && put("garden/stepoff/tomato/x", null));
  ok("stepwhen takes only a when (no name, no ts)", !put("garden/stepwhen/tomato/x", st("x", { after: "out", days: 1 })) && put("garden/stepwhen/tomato/x", { from: "06-01", to: "06-30" }));
  ok("a planting's own done mark takes a day, and only on a planting that is there", !put("garden/plantings/p1/own/x", "soon") && !put("garden/plantings/nope/own/x", "2027-05-01") && put("garden/plantings/p1/own/x", "2027-05-01"));
  ok("stepdone takes a day under a 4-digit year", !put("garden/stepdone/tomato/x/2027", 5) && put("garden/stepdone/tomato/x/2027", "2027-01-02"));
}

console.log("\n# reading: only while the page is open");
{
  const N = boot(); N.T.setData({ picks: pick("tomato") }); N.ctx.gardenNowLines(); N.load(); N.ctx.gardenNowLines(); N.load();
  ok("the NOW line reads none of garden/steps, stepoff, stepwhen, stepdone", !N.listens.some(p => /garden\/step/.test(p)));
  const S = boot(); S.open();
  ok("the page open: one listener on each of the four", ["steps", "stepoff", "stepwhen", "stepdone"].every(k => S.listens.filter(p => p === "garden/" + k).length === 1));
  const A = ready({ place: SHELF, picks: pick("tomato"), plantings: clone(PL), steps: { tomato: { "ms-aaaa2": st("Stake them", { after: "out", days: 14 }) } } }, { today: T0 });
  const B = ready({ place: SHELF, picks: pick("tomato"), plantings: clone(PL) }, { today: T0 });
  ok("the NOW lines are the same with or without steps", JSON.stringify(A.T.nowTexts()) === JSON.stringify(B.T.nowTexts()));
}

console.log("\n# house rules");
{
  const a = SRC.indexOf("// GARDENOWNSTEPS_START"), b = SRC.indexOf("// GARDENOWNSTEPS_END"), blk = SRC.slice(a, b);
  ok("one marked block, GARDENOWNSTEPS_START … _END, with her words, her answers and the date", a > 0 && b > a && /recipe cards/.test(blk) && /Yes, in that order/.test(blk) && /2026-12-02/.test(blk));
  const names = (blk.match(/function (gdn\w+)/g) || []).map(s => s.slice(9));
  ok("every button handler is gdn… and on window", names.length >= 12 && names.every(n => new RegExp("\\b" + n + "\\b").test(SRC.slice(SRC.indexOf("Object.assign(window,")))), names);
  ok("every css class it uses starts gdn- (sm · main · wide · late are the page's own modifiers)", (blk.match(/class="([^"]+)"/g) || []).every(c => { const L = c.slice(7, -1).split(" "); return /^gdn-/.test(L[0]) && L.every(x => /^gdn-/.test(x) || /^(sm|main|wide)$/.test(x)); }));
  ok("it writes only through put() — no db.ref of its own", !/db\.ref/.test(blk));
  ok("no family's names, towns or ZIPs", !/\b(Lincoln|Ellis|Lucy|Julian|Adrienne|Howe|Raleigh|Durham|Cary|Apex|2\d\d\d\d)\b/.test(blk));
  ok("no 🔀 in garden.js; never \"Tomatoes's\"", SRC.indexOf("🔀") < 0 && (() => { const Z = ready({ place: SHELF, picks: pick("tomato"), mycrops: clone(KINDS), steps: { tomato: { "ms-aaaa2": st("Stake", { after: "out", days: 14 }) } } }); Z.load(); Z.card(CP); return !/s's card/.test(Z.txt()); })());
  ok("index.html does not mention the new nodes (garden.js is the only reader and writer)", !/garden\/step|stepoff|stepwhen|stepdone/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
