/*
 * ADDND — "Every N days" on ＋ Add a chore. Andrew's words 2026-12-16: "＋ Add a chore has no "Every N days" choice. add".
 * The whole Household card runs in the vm (test_fixtures/house_vm.js) on a made-up family (Ada, Ben, Cal, Mom, Dad), and this proves:
 *   A  the card: "How often" has an Every N days chip; picked, it is the lit one and a number box (3) shows; before that the row
 *      reads as it always did and there is no box;
 *   B  Save: the card's ONE set of the new row, then ONE update of that row's cad = "<N>d" — the same saved chore as the old way
 *      (save it Daily, open it, change it to Every N days); the number box changes N; 1–99;
 *   C  picking another choice afterwards (Daily, Pick days, One time, Project) drops the N; Cancel and a fresh ＋ Add start plain;
 *   D  not for Up for Grabs; not Mom → nothing; ?dryrun=1 writes nothing; a chore added without it is written exactly as before.
 *   run: node test_house_add_nd.js
 */
"use strict";
const fs = require("fs"), path = require("path"), V = require(path.join(__dirname, "test_fixtures", "house_vm.js"));
const { K, mk, handlers } = V;
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const J = x => JSON.stringify(x), HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const JOBS = () => ({ k1: K({ label: "Wipe the counters", who: "ada", slot: "chores", cad: "daily", room: "kitchen", minutes: 10 }) });
const type = (c, label) => { c.els["hh-add-label"] = { value: label }; c.els["hh-add-emoji"] = { value: "🪴" }; c.els["hh-add-pts"] = { value: "8" }; };
const canon = v => Array.isArray(v) ? v.map(canon) : (v && typeof v === "object") ? Object.keys(v).sort().reduce((a, k) => (a[k] = canon(v[k]), a), {}) : v;
const noStamp = j => { const o = Object.assign({}, j); delete o.ts; if (o.src && o.src.id) o.src = Object.assign({}, o.src, { id: "" }); return canon(o); };

console.log("\n── A · the card ──");
{ const c = mk({ jobs: JOBS() }); c.hcAdd("kitchen"); c.hhAddSet("who", "ada"); let h = c.hcCardHTML();
  ok("How often has an “Every N days” chip, not lit, and no number box yet", /onclick="hcAddNSet\(3\)"[^>]*>Every N days</.test(h) && !/class="ce-chip sel" onclick="hcAddNSet/.test(h) && !/hcAddNSet\(this\.value\)/.test(h));
  ok("the other choices' taps are as they always were", handlers(h).includes("hhAddCadMode('daily')") && handlers(h).includes("hhAddSet('kind','once')") && handlers(h).includes("hhAddSet('kind','project')"));
  c.hcAddNSet(3); h = c.hcCardHTML();
  ok("picked: it is the lit chip, Daily is not, and “Every [3] days” shows", /class="ce-chip sel" onclick="hcAddNSet\(3\)"/.test(h) && !/class="ce-chip sel" onclick="[^"]*hhAddCadMode\('daily'\)"/.test(h) && /Every <input type="number"[^>]*value="3"[^>]*onchange="hcAddNSet\(this\.value\)"[^>]*> days/.test(h), h.slice(h.indexOf("How often"), h.indexOf("How often") + 900));
  ok("opening and picking wrote nothing", c.writes.length === 0); }

console.log("\n── B · Save ──");
{ const c = mk({ jobs: JOBS() }); c.hcAdd("kitchen"); c.hhAddSet("who", "ada"); c.hcAddNSet(3); c.hcAddNSet("5"); type(c, "Water the plants");
  const id = c.hcAddSave(), W = c.writes, j = c.get("householdData.jobs['" + id + "']");
  ok("two writes: ONE set of the new row, then ONE update of its how-often", W.length === 2 && W[0][0] === "set" && W[0][1] === "household/jobs/" + id && W[1][0] === "update" && J(Object.keys(W[1][2])) === J(["household/jobs/" + id + "/cad"]) && W[1][2]["household/jobs/" + id + "/cad"] === "5d", W.map(w => [w[0], w[1], w[0] === "update" ? w[2] : ""]));
  ok("the saved chore: Every 5 days, Ada's, the kitchen, 8 stars; the card is shut and the pick forgotten", j.cad === "5d" && j.who === "ada" && j.room === "kitchen" && j.pts === 8 && j.label === "Water the plants" && c.get("hcId") === "" && c.get("hcAddN") === 0, j);
  // the old two-step way, on a twin
  const o = mk({ jobs: JOBS() }); o.hcAdd("kitchen"); o.hhAddSet("who", "ada"); type(o, "Water the plants"); const oid = o.hcAddSave(); o.hhEditSet(oid, "cad", "5d");
  // CHORESTART (2026-12-28): the card now also says when it starts (Today, unless she picks): its first turn, and the clock it counts from.
  const noStart = x => { const y = noStamp(x); ["from", "resumeOn", "resumeLast"].forEach(k => delete y[k]); return y; };
  ok("…it starts today, and the next one counts from then", /^\d{4}-\d{2}-\d{2}$/.test(j.from) && j.resumeOn === j.from && Date.parse(j.from) - Date.parse(j.resumeLast) === 5 * 864e5, [j.from, j.resumeOn, j.resumeLast]);
  ok("it is the same chore the old way made (save Daily, open it, change to Every 5 days)", J(noStart(j)) === J(noStart(o.get("householdData.jobs['" + oid + "']"))) && j.order === o.get("householdData.jobs['" + oid + "']").order, [noStart(j), noStart(o.get("householdData.jobs['" + oid + "']"))]);
  const e = mk({ jobs: JOBS() }); e.hcAdd(); e.hcAddNSet(0); const a0 = e.get("hcAddN"); e.hcAddNSet(500); const a1 = e.get("hcAddN"); e.hcAddNSet("abc"); const a2 = e.get("hcAddN"); e.hcAddNSet(1);
  ok("the number stays 1–99 (nothing typed = 3)", a0 === 3 && a1 === 99 && a2 === 3 && e.get("hcAddN") === 1, [a0, a1, a2]);
  const m = mk({ jobs: JOBS() }); m.hcAdd(); m.hhAddSet("who", "mom"); m.hcAddNSet(10); m.els["hh-add-label"] = { value: "Check the filters" }; const mid = m.hcAddSave();
  ok("a grown-up's chore too", m.get("householdData.jobs['" + mid + "']").cad === "10d" && m.get("householdData.jobs['" + mid + "']").who === "mom"); }

console.log("\n── C · changing her mind ──");
{ const c = mk({ jobs: JOBS() }); c.hcAdd("kitchen"); c.hhAddSet("who", "ada"); c.hcAddNSet(4);
  const taps = handlers(c.hcCardHTML());
  ok("while it is picked, every other choice's tap drops the N first", taps.includes("hcAddN=0;hhAddCadMode('daily')") && taps.includes("hcAddN=0;hhAddCadMode('days')") && taps.includes("hcAddN=0;hhAddSet('kind','once')") && taps.includes("hcAddN=0;hhAddSet('kind','project')"), taps.filter(t => /Cad|kind/.test(t)));
  c.get("hcAddN=0;hhAddCadMode('days')"); type(c, "Sweep"); const id = c.hcAddSave();
  ok("Pick days after it: saved on its day, one write, no N", c.writes.length === 1 && /^wk:/.test(c.get("householdData.jobs['" + id + "']").cad));
  const o = mk({ jobs: JOBS() }); o.hcAdd(); o.hcAddNSet(4); o.get("hcAddN=0;hhAddSet('kind','once')"); o.els["hh-add-label"] = { value: "Fix the gate" }; const oid = o.hcAddSave();
  ok("One time after it: a one-time job, one write", o.writes.length === 1 && o.get("householdData.jobs['" + oid + "']").cad === "once");
  const x = mk({ jobs: JOBS() }); x.hcAdd(); x.hcAddNSet(4); x.hcClose(); const n1 = x.get("hcAddN"); x.hcAdd(); x.hcAddNSet(6); x.hcAdd();
  ok("Cancel forgets it, and a fresh ＋ Add starts plain", n1 === 0 && x.get("hcAddN") === 0 && x.writes.length === 0 && !/hcAddNSet\(this\.value\)/.test(x.hcCardHTML())); }

console.log("\n── D · who, and what stays as it was ──");
{ const p = mk({ jobs: JOBS() }); p.hcAdd("kitchen"); p.hhAddSet("who", "ada"); type(p, "Dust"); const id = p.hcAddSave();
  ok("a chore added without it: one write, Daily, as before", p.writes.length === 1 && p.writes[0][0] === "set" && p.get("householdData.jobs['" + id + "']").cad === "daily");
  const k = mk({ jobs: JOBS(), noMom: true }); k.hcAddNSet(3);
  ok("not Mom: the tap does nothing", k.get("hcAddN") === 0 && k.writes.length === 0);
  const d = mk({ jobs: JOBS(), dry: true }); d.hcAdd(); d.hhAddSet("who", "ada"); d.hcAddNSet(3); type(d, "Water"); d.hcAddSave();
  ok("?dryrun=1: nothing written", d.writes.length === 0);
  const g = mk({ jobs: JOBS() }); g.hcAdd(); g.get("hhAdd.who='grab'"); g.hcAddNSet(3);
  ok("Up for Grabs: the pick does not take", g.get("hcAddN") === 0 && g.get("hcAddNOn()") === false);
  const blk = HOUSE.slice(HOUSE.indexOf("// ADDND_START"), HOUSE.indexOf("// ADDND_END"));
  ok("the block is marked with his words and the date, and writes nothing itself (Save uses the card's own two calls)", /2026-12-16/.test(blk) && /Every N days/.test(blk) && !/db\.ref\(/.test(blk) && /if\(_n\) hhEditSet\(id,"cad",_n\+"d"\)/.test(HOUSE));
  ok("no shuffle emoji", HOUSE.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
