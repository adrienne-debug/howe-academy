/*
 * test_newfam_chores.js — the walkthrough's people + chores step (slice 8, NFCHORES in house.js) — DESIGN_new_family_walkthrough_
 * 2026-11-24, Part 3.1 screens 6–7 and 3.2; her "Yes, start it" 2026-11-30; her decisions 2026-11-24: starter chores for kids carry
 * stars ("Fill in the stars"), and nothing of her own Mom list is ever suggested to another mom ("Remove them completely").
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families and compares with "the app before" (this slice taken out of today's house.js by stripHouse below — or, from a
 * clean source, NFCHORE_BEFORE_SRC=<an index.html> and NFCHORE_BEFORE_HOUSE=<a house.js>). Those must be a state WITH the home step
 * (NFHOME) and WITHOUT this slice (NFCHORES): `origin/main` until slice 8 is merged (b13e41ed passes, 2026-12-01); after that, the
 * first parent of its merge. A state that already has NFCHORES fails the "no trace of slice 8 left" check by design.
 *
 *   MAPLE  — three kids: Wren 7th grade, Oli 2nd, Pip Pre-K; two floors, two bedrooms (Wren alone; Oli + Pip), two bathrooms
 *   BIRCH  — a household with no kids (the kid-free kind), one floor
 *   ASPEN  — two kids, one with no grade yet; one floor
 *   HOWE   — Howe (no family file);  OLD — a family already set up on the built-in rooms (chores made in November)
 *   node test_newfam_chores.js [-v]       (NFCHORE_INDEX / NFCHORE_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = process.env.NFCHORE_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NFCHORE_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) : "")); } };

// ── "the app before": slice 8 taken out of today's house.js (index.html carries only its test_src marker) ──────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, from, to) { if (s.indexOf(from) < 0) throw new Error("not found: " + from.slice(0, 70)); return s.split(from).join(to); }
// "the app before" the stars − / + (NFSTARS): its block cut, its call sites put back as they were (main f30cc23c)
function stripStars(s) {
  const i = s.indexOf("// NFSTARS_START"), j = s.indexOf("// NFSTARS_END"); if (i < 0 || j < 0) throw new Error("NFSTARS block not found");
  s = s.slice(0, i) + s.slice(s.indexOf("\n", j) + 1);
  const P = [
    ["r.pts=wcIsKid(w)?(r.mine!=null?r.mine:(r.stars||[5,5,10,15,15][Math.max(0,wcBand(w)||0)])):0;", "r.pts=wcIsKid(w)?(r.stars||[5,5,10,15,15][Math.max(0,wcBand(w)||0)]):0;"],
    ["stars:s[5],mine:(wcIsKid(j.who)&&+j.pts!==s[5])?+j.pts:null,on:", "stars:s[5],on:"],
    ["'+',false)+'</div>'+(kid?_hsStars(r.pts,\"wcStars(\"+i+\",\"):'')+'</div>'; }", "'+',false)+'</div></div>'; }"],
    ["r.pts=wcIsKid(w)?(r.mine!=null?r.mine:(r.stars||5)):0;", "r.pts=wcIsKid(w)?(r.stars||5):0;"],
    ["if(!r||!wcIsKid(r.who)) return; r.pts=r.mine=_hsStarStep(r.pts,dn); hhRender(); }", "if(!r||wcpScr.indexOf(\"care:\")!==0||!wcIsKid(r.who)) return; r.pts=Math.max(0,Math.min(500,(+r.pts||0)+dn)); hhRender(); }"],
    ["      +(kid?_hsStars(r.pts,\"wcpStars(\"+i+\",\"):'')+'</div>'; }", "      +(!pets&&kid?lab('STARS')+'<div style=\"display:flex;align-items:center;gap:8px\">'+_hhBtn(\"wcpStars(\"+i+\",-5)\",'−',false)+'<span style=\"font-size:15px;font-weight:800;min-width:30px;text-align:center\">'+(+r.pts||0)+' ⭐</span>'+_hhBtn(\"wcpStars(\"+i+\",5)\",'+',false)+'</div>':'')+'</div>'; }"],
    ["stars:s[7],mine:(wcIsKid(j.who)&&+j.pts!==s[7])?+j.pts:null,when:", "stars:s[7],when:"]];
  P.forEach(([a, b]) => { if (s.split(a).length !== 2) throw new Error("stripStars: not found once: " + a.slice(0, 60)); s = s.split(a).join(b); });
  return s;
}
function stripHouse(s) {
  if (s.indexOf("// SGROOM_START") >= 0) s = cutBlock(s, "// SGROOM_START", "// SGROOM_END");   // ＋ Suggest chores (SGROOM) stands on slice 8: out with it (its hooks are typeof-guarded)
  if (s.indexOf("// NFSTARS_START") >= 0) s = stripStars(s);   // the stars − / + stand on slices 8 and 9
  if (s.indexOf("// NFCARE_START") >= 0) s = cutBlock(s, "// NFCARE_START", "// NFCARE_END").split("\n").filter(l => l.indexOf("// NFCARE") < 0).join("\n");   // slice 9 stands on slice 8
  s = cutBlock(s, "// NFCHORES_START", "// NFCHORES_END");
  s = s.split("\n").filter(l => l.indexOf("// NFCHORES") < 0).join("\n");
  s = swap(s, "Next: your chores, room by room.</div>'; }", "Chores come next. For now you can add a chore by hand with ＋ Add a chore at the top of this page.</div>'; }");
  s = swap(s, "(last?'<span style=\"flex:1\"></span>'+_hhBtn(\"hsClose()\",'Do this later',false,'#64748b')+_hsBig(\"wcStart()\",'Next →',true):", "(last?_hsBig(\"hsClose()\",'Done',true):");
  s = swap(s, "  return {html:_hsCard('<div style=\"font-size:15px;font-weight:800\">🏡 Your home is partly set up.",
    "  if(S.step===\"chores\"){ const n=hsRoomCount(), m=hsFloorsNow().length;\n    return {html:_hsCard('<div style=\"font-size:14px;font-weight:800\">✅ Your home is set up: '+n+' room'+(n===1?'':'s')+' on '+m+' floor'+(m===1?'':'s')+'.</div><div style=\"font-size:12.5px;color:#475569;margin:4px 0 8px\">Chores come next. For now you can add a chore by hand with ＋ Add a chore.</div>'+_hhBtn(\"hsGo('floors')\",'✎ Change my rooms',false))}; }\n  return {html:_hsCard('<div style=\"font-size:15px;font-weight:800\">🏡 Your home is partly set up.");
  return s;
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfchore-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = SRC, BH = "";
try { BI = process.env.NFCHORE_BEFORE_SRC ? fs.readFileSync(process.env.NFCHORE_BEFORE_SRC, "utf8") : SRC.split("\n").filter(l => l !== "// ⇢ house.js: NFCHORES" && l !== "// ⇢ house.js: NFCARE").join("\n"); } catch (e) { ok(false, "the app before: index.html read", String(e)); }
try { BH = process.env.NFCHORE_BEFORE_HOUSE ? fs.readFileSync(process.env.NFCHORE_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BH && !/NFCHORES|wcDoorHTML|HOUSE_STARTERS|wcStart/.test(BH) && !/NFCHORES/.test(BI), "the app before: no trace of slice 8 left");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const MAPLE = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: FB,
  roster: [kid("wren", "Wren", "7", "#1e3a5f"), kid("oli", "Oli", "2", "#c45e1a"), kid("pip", "Pip", "PreK", "#15803d")] };
const BIRCH = { familyId: "birch", familyName: "Birch Family", kind: "household", roster: [], firebase: FB };
const ASPEN = { familyId: "aspen", familyName: "Aspen Family", windowText: "School day", firebase: FB, roster: [kid("juno", "Juno", "4", "#7c3aed"), kid("bo", "Bo", "", "#0f766e")] };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime();
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(o.tree || {}, clock, sched);
  const A = S.bootDevice({ name: "nf", dev: o.dev || "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.house || (o.before ? HOUSE_BEFORE : HOUSE), "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const textOf = h => String(h || "").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*\splaceholder="([^"]*)"[^>]*>/g, " $1 ").replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const MOM = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '";';
const HH = v => MOM("house") + ' hhView="' + v + '"; hcId="";';
const RENDER = 'renderMomsPlan(document.getElementById("content"))';
function draw(B, setup, expr) {
  const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; if (setup) B.A.run(setup); const r = B.A.run(expr || RENDER); return (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); }
}
const page = B => textOf(draw(B, HH("review")));
const one = (B, m) => { const w = B.since(m); return w.length === 1 && w[0].op === "update" && w[0].path === "" ? w[0] : null; };
const keysOf = w => w ? w.keys.slice().sort() : [];
// the home step for a family (slice 7): floors, rooms per floor, who sleeps where — rooms picked by kind; returns nothing
async function walkHome(B, floors, rooms, beds) {
  B.A.run("hsStart()"); floors.forEach(f => B.A.run('hsFloorTick("' + f + '")')); B.A.run("hsSave()"); B.A.run("hsSave()");
  rooms.forEach(list => { list.forEach(k => B.A.run('hsOptTap("' + k + '",1)')); B.A.run("hsSave()"); });
  if (beds) { Object.keys(beds).forEach(r => beds[r].forEach(w => B.A.run('hsBedTap("' + r + '","' + w + '")'))); B.A.run("hsSave()"); }
  B.A.run("hsClose()"); await B.flush();
}
// the walk through every room: Next on each screen; returns the screens seen
function walkChores(B) { const seen = []; B.A.run("wcStart()"); for (let i = 0; i < 40; i++) { const s = B.A.run("wcScr"); seen.push(s); if (s === "end") break; B.A.run("wcSave()"); } return seen; }

// ── Howe's words, read from the app (the guard list of test_new_family_clean.js, howeWords + scanner) ───────────────────
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = s => new RegExp("(?<![A-Za-z])" + reEsc(s) + "(?![A-Za-z])", "gi");
function howeWords(H, N) {
  const g = (B, e) => JSON.parse(B.A.run("JSON.stringify(" + e + ")"));
  const kids = g(H, "FAMILY_DEFAULT.map(function(k){ return k.name; })");
  const mc = g(H, "MC_DEFAULT"), core = l => String(l).replace(/^[^A-Za-z]+/, "").replace(/\s*\(.*\)\s*$/, "").trim();
  const momChores = Object.keys(mc).map(id => core(mc[id].label));
  const zones = g(N, "ZONE_DEFAULT.map(function(z){ return z.name; })");
  const rooms = Array.from(new Set(g(H, "HH_ROOMS").concat(g(N, "HH_ROOMS")).filter(r => r[0] !== "any").map(r => r[1]))).filter(n => zones.indexOf(n) < 0);
  const grabs = g(H, "GRAB_DEFAULT.map(function(x){ return x.label; })");
  const routine = g(H, "(function(){ var o=[]; Object.keys(RT_DEFAULT).forEach(function(s){ Object.keys(RT_DEFAULT[s]||{}).forEach(function(k){ (RT_DEFAULT[s][k]||[]).forEach(function(x){ o.push(x.label); }); }); }); return o; })()");
  const pets = new Set(["Sunny", "Greg"]);
  routine.concat(grabs).forEach(l => String(l).split(/\s+/).slice(1).forEach(w => { const m = w.match(/^[A-Z][a-z]{2,}/); if (m && kids.indexOf(m[0]) < 0 && !/^(Teeth|Pjs)$/.test(m[0])) { pets.add(m[0]); if (/s$/.test(m[0])) pets.add(m[0].slice(0, -1)); } }));
  // the house things the brief names (a robot vacuum, a china cabinet, tadpoles, reptiles, bokashi, school-room specifics, big beds)
  const things = ["robot vacuum", "china", "tadpole", "reptile", "lizard", "cricket", "bokashi", "bunny", "rabbit", "king", "queen", "column", "island", "buffet", "duplo", "game shelf"];
  return { kids, momChores, rooms, grabs, routine, pets: Array.from(pets), things };
}
function scanner(W) {
  const T = [];
  W.kids.forEach(s => T.push(["kid", word(s)])); W.momChores.forEach(s => T.push(["momChore", word(s)])); W.rooms.forEach(s => T.push(["room", word(s)]));
  W.grabs.forEach(s => T.push(["grab", word(s)])); W.pets.forEach(s => T.push(["pet", word(s)])); W.things.forEach(s => T.push(["thing", word(s)]));
  return text => { const hits = []; T.forEach(([cat, re]) => { const m = String(text).match(re); if (m) hits.push(cat + ": " + m[0]); }); return hits; };
}
const STOP = new Set(["the", "a", "an", "and", "or", "of", "to", "in", "on", "your", "my", "it", "up", "out", "off", "back", "down", "with", "after", "every", "for", "by", "its", "their", "they"]);
const wordsOf = l => new Set(String(l).toLowerCase().replace(/[^a-z ]+/g, " ").split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/s$/, "")));
const shared = (a, b) => { const B = wordsOf(b); return [...wordsOf(a)].filter(w => B.has(w)).length; };
// the starters that do one of the jobs on Howe's own Mom list (kitchen close-down: counters + stove · wash the sheets · tubs & showers ·
// bathroom sinks & counters · mop kitchen + bathrooms) — read by hand from MC_DEFAULT; each must be "nomom"
const MOMJOBS = ["Wipe the table and counters after dinner", "Wipe the stove top", "Mop the kitchen floor", "Wipe the sink and faucet", "Mop the bathroom floor",
  "Clean the bathtub or shower walls", "Pull the sheets and pillowcases off your bed", "Put clean sheets on your bed"];
const overlap = (a, b) => { const A = wordsOf(a), B = wordsOf(b); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.max(1, new Set([...A, ...B]).size); };

(async () => {
  console.log("test_newfam_chores.js — the walkthrough's people + chores step (slice 8)");
  const H = await boot(undefined), M = await boot(MAPLE);
  const W = howeWords(H, M), scan = scanner(W);
  ok(W.kids.length === 4 && W.momChores.length === 8 && W.rooms.length >= 11 && W.grabs.length > 0 && W.routine.length > 20, "Howe's words read from the app (kids, 8 Mom chores, rooms, Up for Grabs, kids' lists, pets)");

  // ── 1. the starter list itself ────────────────────────────────────────────────────────────────────────────────────
  console.log("1. HOUSE_STARTERS");
  const ST = M.j("HOUSE_STARTERS"), RANGE = [[5, 10], [5, 15], [10, 30], [15, 45]], CADS = M.j("WC_CADS").map(c => c[0]);
  const rows = []; Object.keys(ST).forEach(k => ST[k].forEach(s => rows.push(Object.assign({ key: k }, { emoji: s[0], label: s[1], band: s[2], cad: s[3], min: s[4], stars: s[5], area: s[6], flags: s.slice(7) }))));
  ok(rows.length >= 60, rows.length + " starter chores");
  const kinds = M.j("HS_KINDS").map(k => k[0]).filter(k => k !== "other"), opts = M.j("HS_OPTS").filter(o => o[2] === "other").map(o => o[0]);
  ok(kinds.concat(opts).every(k => ST[k] && ST[k].length >= 3), "every room kind the home step saves has its own list (" + kinds.concat(opts).join(", ") + ")", kinds.concat(opts).filter(k => !ST[k]));
  ok(rows.every(r => r.band >= 0 && r.band <= 3 && r.stars >= RANGE[r.band][0] && r.stars <= RANGE[r.band][1]), "every starter's stars are inside its band (Pre-K–K 5–10 · 1st–2nd 5–15 · 3rd–5th 10–30 · 6th–8th 15–45)", rows.filter(r => !(r.stars >= RANGE[r.band][0] && r.stars <= RANGE[r.band][1])).map(r => r.label));
  ok(rows.every(r => r.min > 0 && r.min <= 30 && (CADS.indexOf(r.cad) >= 0 || r.cad === "wk") && /^(pickup|cleaning)$/.test(r.area)), "every starter has minutes, a how-often the app knows, and a house area", rows.filter(r => !(r.min > 0 && CADS.indexOf(r.cad) >= 0)).map(r => r.label));
  ok(rows.every(r => r.flags.every(f => f === "each" || f === "nomom")) && rows.filter(r => r.flags.indexOf("each") >= 0).every(r => r.key === "bedroom"), "flags: \"each\" only on bedroom chores, \"nomom\" the only other");
  ok(Object.keys(ST).every(k => new Set(ST[k].map(s => s[1])).size === ST[k].length), "no chore twice in one room");
  const hw = rows.map(r => [r.label, scan(r.label)]).filter(x => x[1].length);
  ok(hw.length === 0, "no Howe word in any starter (kids, pets, rooms, Mom chores, Up for Grabs, a robot vacuum, china, tadpoles, reptiles, bokashi, big beds…)", hw);
  const howeLabels = W.routine.concat(W.grabs, W.momChores);
  const near = []; rows.forEach(r => howeLabels.forEach(h => { const o = overlap(r.label, h); if (o >= 0.6 || wordsOf(r.label).size && [...wordsOf(r.label)].join(" ") === [...wordsOf(h)].join(" ")) near.push([r.label, h, o.toFixed(2)]); }));
  ok(near.length === 0, "no starter is Howe's own wording copied or lightly reworded (shared words < 60% against every kids'-list, Up for Grabs and Mom label)", near);
  // her decision: nothing of her own Mom list goes to another mom — a starter close to one of her 8 is never offered to a grown-up
  const nearMom = rows.filter(r => W.momChores.some(h => shared(r.label, h) >= 2)).map(r => r.label);
  ok(MOMJOBS.every(l => rows.some(r => r.label === l && r.flags.indexOf("nomom") >= 0)) && nearMom.every(l => MOMJOBS.indexOf(l) >= 0), "every starter that does one of Howe's 8 Mom-list jobs is marked \"nomom\" (" + MOMJOBS.join(" · ") + ")", [MOMJOBS.filter(l => !rows.some(r => r.label === l && r.flags.indexOf("nomom") >= 0)), nearMom]);
  // the source check (newfam-walk-chores-report.md): the bands the guides set
  const bandOf = l => (rows.find(r => r.label === l) || {}).band;
  ok(bandOf("Clean the toilet, inside and out") === 2 && (rows.find(r => r.label === "Clean the toilet, inside and out") || {}).stars === 20, "the toilet: 3rd–5th, 20 ⭐ (her choice 2026-11-30, with AACAP's 10–11; AAP says 11–12)");
  ok(bandOf("Clean the bathtub or shower walls") === 3 && bandOf("Spray and wipe the mirror") === 2 && bandOf("Wipe the sink and faucet") === 2 && bandOf("Mop the bathroom floor") === 2 && bandOf("Empty the bathroom wastebasket") === 1 && bandOf("Hang the towels up") === 0, "…nothing else in the bathroom list moved (tub 6th–8th; mirror, sink, mop 3rd–5th; wastebasket 1st–2nd; towels Pre-K–K)");
  ok(rows.filter(r => /^wk:/.test(r.cad)).map(r => r.label + " " + r.cad).join() === "Take the bins to the curb on trash day wk:0" && rows.filter(r => r.cad === "wk").length >= 30, "once-a-week chores carry no fixed day (\"wk\": the day is picked when suggested) — but the bins, which go out on trash day (Monday)");
  ok(bandOf("Vacuum the floor and under the cushions") === 2 && bandOf("Vacuum the bedroom floor") === 2, "vacuuming: 3rd–5th (AAP 8–10)");
  ok(bandOf("Dust along the baseboards with a cloth") === 1 && bandOf("Wipe the windowsills") === 1 && bandOf("Dust the tables and shelves") === 1, "dusting and low wiping: 1st–2nd (AAP 5–7), not Pre-K");
  ok(bandOf("Put clean sheets on your bed") === 3 && bandOf("Make your bed") === 0, "sheets on a bed: 6th–8th (AAP 11–12); make your own bed: Pre-K–K (AACAP 4–5)");
  ok(rows.filter(r => r.band === 0).every(r => r.area === "pickup" || /plants/.test(r.label)), "Pre-K–K starters are putting-away jobs (and watering plants) only");

  // ── 2. MAPLE: three kids, two floors ──────────────────────────────────────────────────────────────────────────────
  console.log("2. MAPLE: Wren 7th · Oli 2nd · Pip Pre-K, two floors");
  await walkHome(M, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  ok(M.db.get("household/meta/setup/step") === "chores", "the home step done: step = chores");
  const door = page(M);
  ok(/✅ Your home is set up: 6 rooms on 2 floors\. Next: your chores, room by room\. It takes a few minutes, and you can stop any time\. Set up chores ✎ Change my rooms/.test(door), "the door: \"Your home is set up … Next: your chores, room by room\" [Set up chores]", door.slice(0, 300));
  let m = M.mark(); M.A.run("wcStart()");
  const ppl = textOf(draw(M, HH("review")));
  ok(M.A.run("wcScr") === "people" && /Your people From your family list\. Chores are suggested by each one's grade\. Wren 7th grade Oli 2nd grade Pip Pre-K Mom Grown-up Dad Grown-up/.test(ppl), "👪 Your people: names and grades from the family list, read-only", ppl.slice(0, 400));
  ok(!/<input|<select/.test(draw(M, HH("review"))) && M.since(m).length === 0, "…no name box, no grade box, nothing written by opening it");
  m = M.mark(); M.A.run("wcSave()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/meta/setup/step"]' && M.db.get("household/meta/setup/step") === "room:kitchen", "Next on Your people: ONE update, the step only (→ room:kitchen)");
  const band = { wren: 3, oli: 1, pip: 0 };
  const seen = ["people"], drafts = {}, writes = {};
  for (let i = 0; i < 10 && M.A.run("wcScr") !== "end"; i++) {
    const scr = M.A.run("wcScr"), room = scr.slice(5); seen.push(scr); drafts[room] = M.j("wcDraft");
    const t = textOf(draw(M, HH("review")));
    if (room === "kitchen") ok(/🧹 Chores · room 1 of 6 🍳 Kitchen Tick the ones you want\. Tap a line to change who, how often or minutes\. ☑ 🍽️ Clear the table after dinner Pip · Every day · 5 min · 5 ⭐/.test(t) && /＋ Add a chore for this room ← Back Do this later Next →/.test(t), "room screen: her room name, tick-boxes \"chore · who · how often · minutes · stars\", ＋ Add a chore for this room, Back / Do this later / Next", t.slice(0, 400));
    m = M.mark(); M.A.run("wcSave()"); await M.flush(); writes[room] = one(M, m);
  }
  ok(JSON.stringify(seen) === JSON.stringify(["people", "room:kitchen", "room:living", "room:bath", "room:bed", "room:bed2", "room:bath2"]) && M.A.run("wcScr") === "end", "one screen per room, in her room order (Kitchen, Living room, Bathroom, Bedroom, Bedroom 2, Bathroom 2)", seen);
  const all = [].concat(...Object.values(drafts));
  ok(all.every(r => r.who === "mom" || r.who === "dad" || band[r.who] >= r.band), "every suggestion is within its kid's band (a kid gets only chores their grade can do)", all.filter(r => !(band[r.who] >= r.band)).map(r => r.label + "→" + r.who));
  ok(all.filter(r => r.band === 3).every(r => r.who === "wren") && all.filter(r => r.band === 2).every(r => r.who === "wren"), "3rd–5th and 6th–8th chores go to Wren (the only kid old enough)");
  ok(all.some(r => r.who === "pip") && all.some(r => r.who === "oli") && all.filter(r => r.who === "pip").every(r => r.band === 0), "Pip (Pre-K) gets Pre-K–K chores only, and gets some; Oli gets some");
  ok(drafts.bed.filter(r => /your/.test(r.label)).every(r => r.who === "wren") && drafts.bed2.filter(r => /Make your bed/.test(r.label)).map(r => r.who).sort().join() === "oli,pip", "a bedroom's own chores go to the kids who sleep there (Wren's room → Wren; Make your bed in Bedroom 2 → Oli and Pip, one each)");
  ok(!drafts.bed2.some(r => /Put clean sheets/.test(r.label)) && drafts.bed2.some(r => /Vacuum the bedroom/.test(r.label) && r.who === "wren"), "…\"Put clean sheets on your bed\" (6th–8th) is not offered for Oli or Pip; the room's vacuuming (too old for them) goes to Wren");
  ok(all.every(r => r.on && r.minutes > 0 && (r.pts > 0)), "every line ticked, with minutes and stars (all three kids old enough for something)");
  const J = M.db.get("household/jobs") || {}, ids = Object.keys(J);
  ok(ids.length === all.length && ids.every(id => /^wt_[a-z0-9]+_[a-z0-9_]+$/.test(id)), all.length + " chores saved, each at household/jobs/wt_<room>_<chore>[_<kid>]");
  ok(Object.keys(writes).every(r => writes[r] && writes[r].keys.every(k => k.indexOf("household/jobs/wt_" + r + "_") === 0 || k === "household/meta/setup/step" || k === "household/meta/setup/passed/" + r)) && Object.keys(writes).every(r => writes[r].keys.filter(k => /^household\/jobs\//.test(k)).length === drafts[r].length),
    "each room's Next: ONE multi-path update — that room's ticked chores + the step + \"been through this room\" (setup/passed/<room>), nothing else", Object.keys(writes).map(r => writes[r] && writes[r].keys.filter(k => k.indexOf("wt_" + r + "_") < 0)));
  ok(M.db.get("household/meta/setup/step") === "selfcare" && !M.db.get("household/meta/setup/doneAt") && !M.db.get("household/meta/takeover"), "after the last room: step = selfcare (slice 9 picks up); doneAt not written; Take over not turned on");
  const endT = textOf(draw(M, HH("review")));
  ok(/🧹 Chores ✅ Your chores are set up 48 chores in 6 rooms\. More comes next\. For now you can add or change a chore with ＋ Add a chore or ✎ on any chore\. ← Back Done/.test(endT), "the end: \"Your chores are set up — 48 chores in 6 rooms. More comes next…\"", endT.slice(0, 300));
  M.A.run("wcClose()");
  ok(/✅ Your chores are set up: 48 chores in 6 rooms\. (More comes next\.|Next: every-day self-care for each child, then any animals\.)/.test(page(M)) && /✎ Go through the rooms again/.test(page(M)), "closed: the door says so (and, with slice 9, what comes next), with ✎ Go through the rooms again");
  // the row shape: exactly what ＋ Add a chore makes, plus minutes
  const wk = J.wt_kitchen_mop_the_kitchen_floor || {}, kd = J.wt_kitchen_clear_the_table_after_dinner || {};
  ok(!!J.wt_kitchen_mop_the_kitchen_floor && !!J.wt_bed2_make_your_bed_pip, "the ids are fixed: wt_kitchen_mop_the_kitchen_floor, wt_bed2_make_your_bed_pip (one per room + chore [+ kid])", ids.slice(0, 3));
  M.A.run('hcAdd(""); hhAdd.who="wren"; hhAdd.cad="wk:5"; hhAdd.room="kitchen"; hhAdd.emoji="🧽";'); M.A.ctx.document.getElementById("hh-add-label") && (M.A.ctx.document.getElementById("hh-add-label").value = "A made-up chore");
  const addId = M.A.run('hhAdd.label="A made-up chore"; hhAddSave()'); await M.flush(); const add = M.db.get("household/jobs/" + addId) || {};
  ok(!!addId && JSON.stringify(Object.keys(add).filter(k => k !== "emoji").sort()) === JSON.stringify(Object.keys(wk).filter(k => k !== "minutes" && k !== "emoji").sort()), "a walkthrough row has the very keys a ＋ Add a chore row has (+ emoji, minutes)", [Object.keys(add).sort(), Object.keys(wk).sort()]);
  ok(wk.who === "wren" && wk.slot === "chores" && wk.src.kind === "new" && wk.level === 1 && wk.status === "active" && wk.room === "kitchen" && wk.floor === "down" && /^wk:[0-5]$/.test(wk.cad) && wk.minutes === 15 && wk.pts === 25 && wk.source === "walkthrough 2026-12-08" && wk.from === "2026-12-08",
    "…its values: who, slot chores, level 1, room, floor down (downstairs), how often, minutes, stars, source \"walkthrough 2026-12-08\", from today", wk);
  ok(kd.cad === "daily" && kd.pts === 5 && kd.minutes === 5 && kd.who === "pip", "a daily one: Pip, 5 ⭐, 5 min", kd);
  ok((J.wt_bed_make_your_bed_wren || {}).floor === "up" && (J.wt_bath2_hang_the_towels_up || {}).floor === "up" && (J.wt_bath_hang_the_towels_up || {}).floor === "down", "the floor of her room: upstairs rooms up, downstairs rooms down");
  // her "Spread over weekdays" 2026-11-30: each kid's minutes a day, Mon … Sun, from what was saved
  const WT = X => Object.keys(X).filter(id => id.indexOf("wt_") === 0).map(id => X[id]);   // the walkthrough's own rows (＋ Add rows made above are not)
  const perDay = jobs => { const D = {}; WT(jobs).forEach(j => { if (j.status === "retired") return; const d = D[j.who] || (D[j.who] = [0, 0, 0, 0, 0, 0, 0]), m = +j.minutes || 0;
    if (j.cad === "daily") for (let i = 0; i < 7; i++) d[i] += m; else if (/^wk:/.test(j.cad)) j.cad.slice(3).split(",").forEach(x => { d[+x] += m; }); }); return D; };
  const PD = perDay(J), weekly = WT(J).filter(j => /^wk:/.test(j.cad));
  ok(weekly.length >= 20 && weekly.every(j => /^wk:[0-5]$/.test(j.cad)) && !WT(J).some(j => j.cad === "wk"), "every once-a-week chore saved with one weekday, Mon–Sat (never Sunday, never the bare \"wk\")", weekly.filter(j => !/^wk:[0-5]$/.test(j.cad)).map(j => j.label + " " + j.cad));
  // the rule pinned: for each kid, the heaviest of Mon–Sat is at most the lightest plus that kid's single biggest once-a-week chore
  const fair = ["wren", "oli", "pip"].map(k => { const d = PD[k].slice(0, 6), big = Math.max(0, ...weekly.filter(j => j.who === k).map(j => +j.minutes)); return [k, Math.max(...d) - Math.min(...d), big, d.join("/")]; });
  ok(fair.every(f => f[1] <= f[2]), "no day carries more than a fair share: for each kid, heaviest Mon–Sat day − lightest ≤ their biggest once-a-week chore (" + fair.map(f => f[0] + " " + f[3] + " min").join(" · ") + ")", fair);
  ok(new Set(weekly.filter(j => j.who === "wren").map(j => j.cad)).size === 6, "…Wren's once-a-week chores land on all six days, Mon–Sat (none piled on Saturday)");
  const M2 = await boot(MAPLE); await walkHome(M2, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] }); walkChores(M2); await M2.flush();
  const J2 = M2.db.get("household/jobs") || {}, days = X => JSON.stringify(Object.keys(X).filter(id => id.indexOf("wt_") === 0).sort().map(id => [id, X[id].who, X[id].cad]));
  ok(days(J2) === days(J), "the same family and rooms on another fresh run give the very same days (no chance in it)");
  // every existing Household page reads the rows
  const pages = ["review", "room", "rooms", "person", "week", "area", "today"].map(v => [v, draw(M, HH(v) + ' hhRmSel=""; hhOpenRoom="kitchen"; hhOpenWho="wren";')]);
  ok(pages.every(p => !/^ERROR/.test(p[1]) && p[1].length > 500), "every Household page draws with the rows in (Review, Room, Rooms, By person, Week, Area, Today)", pages.filter(p => /^ERROR/.test(p[1])).map(p => p[0] + ": " + p[1]));
  const rk = textOf(draw(M, HH("rooms") + ' hhRmSel="kitchen"; hhRmEditing=false;'));
  ok(/Mop the kitchen floor/.test(rk) && /Wren/.test(textOf(pages[0][1])), "…and shows them (🗺 Rooms ▸ Kitchen lists Mop the kitchen floor)", rk.slice(0, 300));
  const sc = [].concat(...Object.keys(drafts).map(r => drafts[r].map(x => x.label))).concat([ppl, door, endT]).join(" · ");
  const roomNames = Object.values(M.db.get("household/rooms")).map(r => r.name);
  const stripRooms = t => roomNames.reduce((s, n) => s.split(n).join(" "), t);
  ok(scan(stripRooms(sc)).length === 0 && scan(stripRooms(textOf(draw(M, HH("review"))))).length === 0, "no Howe word on any of these screens (her own room names aside)", scan(stripRooms(sc)));

  // ── 3. going round again; Back then Next; untick; change who; her own chore ───────────────────────────────────────────
  console.log("3. Round again, Back, untick, change who, her own chore");
  const before = JSON.stringify(M.db.get("household/jobs"));
  m = M.mark(); const round = walkChores(M); await M.flush();
  const again = M.since(m), jobKeys = [].concat(...again.map(w => w.keys || [w.path])).filter(k => /household\/jobs/.test(k));
  ok(round[0] === "people" && round[round.length - 1] === "end" && jobKeys.length === 0 && JSON.stringify(M.db.get("household/jobs")) === before, "a second run through every room, nothing changed: no chore written, none doubled", jobKeys.slice(0, 5));
  const hhW = ws => ws.filter(w => /^household/.test(w.path) || (w.op === "update" && w.path === "") || (w.keys || []).some(k => /^household/.test(k)));   // an empty update counts as a write
  ok(hhW(again).length === 0 && M.db.get("household/meta/setup/step") === "selfcare", "…and nothing else written: the step stays at selfcare (her \"Yes, remember them\" 2026-12-01: it never moves back)", hhW(again).map(w => w.keys));
  M.A.run("wcGo('room:living')"); M.A.run("wcSave()"); m = M.mark(); M.A.run("wcBack()"); M.A.run("wcSave()"); await M.flush();
  ok(hhW(M.since(m)).length === 0 && Object.keys(M.db.get("household/jobs")).length === ids.length + 1 && M.db.get("household/meta/setup/step") === "selfcare", "Back then Next: nothing doubled, nothing written — the step stays where it was");
  M.A.run("wcGo('room:living')"); const li = M.j("wcDraft"), vac = li.findIndex(r => /^Vacuum/.test(r.label)), toys = li.findIndex(r => /Put toys back/.test(r.label));
  ok(li.every(r => r.saved && r.on), "a room drawn again starts from what is saved (every line ticked, as saved)");
  M.A.run("wcTick(" + vac + ")"); M.A.run("wcSetWho(" + toys + ",'pip')"); m = M.mark(); M.A.run("wcSave()"); await M.flush();
  const vId = li[vac].id, tId = li[toys].id, ch = one(M, m);
  ok(JSON.stringify(keysOf(ch).filter(k => k !== "household/meta/setup/step")) === JSON.stringify(["household/jobs/" + tId + "/order", "household/jobs/" + tId + "/who", "household/jobs/" + vId + "/status", "household/jobs/" + vId + "/verdict"].sort()) && M.db.get("household/jobs/" + vId + "/status") === "retired" && M.db.get("household/jobs/" + tId + "/who") === "pip",
    "untick a saved one → retired (not deleted); give one to someone else → its who (+ order); ONE update", keysOf(ch));
  M.A.run("wcGo('room:living')"); const li2 = M.j("wcDraft"); M.A.run("wcTick(" + li2.findIndex(r => r.id === vId) + ")"); m = M.mark(); M.A.run("wcSave()"); await M.flush();
  ok(M.db.get("household/jobs/" + vId + "/status") === "active" && M.db.get("household/jobs/" + vId + "/verdict") === "", "tick it again → active again, same row");
  M.A.run("wcGo('room:living')"); const own = M.A.run('wcOwnAdd("Fluff the floor pillows")'); M.A.run('wcOwnAdd("Fluff the floor pillows")'); const ln = M.j("wcDraft"), o2 = ln[ln.length - 1];
  M.A.run("wcSetCad(" + (ln.length - 1) + ",'daily')"); M.A.run("wcMin(" + (ln.length - 1) + ",5)"); m = M.mark(); M.A.run("wcSave()"); await M.flush();
  ok(own === "wt_living_fluff_the_floor_pillows" && o2.id === "wt_living_fluff_the_floor_pillows_2" && M.db.get("household/jobs/" + own + "/room") === "living" && M.db.get("household/jobs/" + o2.id + "/cad") === "daily" && M.db.get("household/jobs/" + o2.id + "/minutes") === 15,
    "＋ Add a chore for this room: saved in this room (a second one of the same name gets its own id); how often and minutes from the line", [own, o2.id]);
  M.A.run("wcGo('room:living')"); ok(M.j("wcDraft").filter(r => /Fluff/.test(r.label)).length === 2, "…and they come back on this room's screen");
  M.A.run("wcGo('room:kitchen')"); M.A.run("wcOpenLine(0)"); const open = textOf(draw(M, HH("review")));
  ok(/WHO Wren Oli Pip Mom Dad HOW OFTEN Every day Mon Tue Wed Thu Fri Sat Sun Every 2 weeks Every 4 weeks As needed MINUTES − 5 \+/.test(open), "tap a line: who · how often · minutes to change", open.slice(0, 300));
  M.A.run("wcSetWho(0,'mom')"); ok(M.j("wcDraft")[0].pts === 0 && !/Mom · Every day · 5 min · \d+ ⭐/.test(textOf(draw(M, HH("review")))), "given to a grown-up: no stars");
  M.A.run("wcClose()");

  // ── 4. resume mid-way on another device; dry run ─────────────────────────────────────────────────────────────────────
  const kitDays = JSON.stringify(Object.keys(M.db.get("household/jobs")).filter(id => id.indexOf("wt_kitchen_") === 0).sort().map(id => [id, M.db.get("household/jobs/" + id + "/cad")]));
  M.A.run('hcAdd(""); hhAdd.who="wren"; hhAdd.cad="wk:0"; hhAdd.room="any"; hhAdd.label="A made-up long job"; hhAdd.emoji="";'); M.A.run("hhAddSave()"); await M.flush();
  M.A.run("wcGo('room:kitchen')"); m = M.mark(); M.A.run("wcSave()"); await M.flush();
  ok(JSON.stringify(Object.keys(M.db.get("household/jobs")).filter(id => id.indexOf("wt_kitchen_") === 0).sort().map(id => [id, M.db.get("household/jobs/" + id + "/cad")])) === kitDays && M.since(m).every(w => (w.keys || []).every(k => !/^household\/jobs\//.test(k))),
    "a chore already saved keeps its day: Wren's week changes (a new Monday job), the Kitchen is drawn and saved again — no day moves, no chore written");
  M.A.run("wcClose()");
  console.log("4. Resume on another device; ?dryrun=1");
  const R1 = await boot(MAPLE); await walkHome(R1, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  R1.A.run("wcStart()"); R1.A.run("wcSave()"); R1.A.run("wcSave()"); R1.A.run("wcSave()"); R1.A.run("wcClose()"); await R1.flush();
  ok(R1.db.get("household/meta/setup/step") === "room:bath", "stopped on the third room (Do this later): step = room:bath");
  const R2 = await boot(MAPLE, { tree: JSON.parse(JSON.stringify(R1.db.tree.root)), dev: "dev_b" });
  ok(/🧹 Your chores are partly set up\. Pick up where you left off\. Keep going/.test(page(R2)), "another device: \"Your chores are partly set up — Keep going\"");
  R2.A.run("wcStart()"); ok(R2.A.run("wcScr") === "room:bath", "Keep going opens the third room");
  R2.A.run("wcBack()"); R2.A.run("wcBack()"); const back = R2.j("wcDraft");
  ok(R2.A.run("wcScr") === "room:kitchen" && back.every(r => r.saved && r.on) && back.length === drafts.kitchen.length, "Back to the first room: what the other device saved, ticked");
  R2.A.run("wcBack()"); ok(R2.A.run("wcScr") === "people" && R2.A.run("wcOpen") === true, "…Back again: Your people"); R2.A.run("wcBack()");
  ok(R2.A.run("wcOpen") === false && R2.A.run("hsOpen") === true && R2.A.run("hsScr") === "home", "…and Back once more: the home step's last screen");
  const D = await boot(MAPLE, { dry: true }); await walkHome(D, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  m = D.mark(); const dseen = walkChores(D); await D.flush();
  ok(D.since(m).length === 0 && !D.db.get("household") && dseen[dseen.length - 1] === "end", "?dryrun=1: the whole chores step runs on screen and writes nothing");

  // ── 5. a home with no kids; a one-floor home; a kid with no grade ─────────────────────────────────────────────────────
  console.log("5. No kids · one floor · a kid with no grade");
  const K = await boot(BIRCH);
  await walkHome(K, ["main"], [["kitchen", "living", "bath", "bed"]], { bed: ["mom", "dad"] });
  K.A.run("wcStart()"); const kp = textOf(draw(K, HH("review")));
  ok(/Your people From your family list\. Every chore will be suggested for you to tick the ones you want\. Mom Grown-up Dad Grown-up ← Back/.test(kp) && !/kid|grade|school/i.test(kp), "no kids: Your people shows the two grown-ups — no kid, grade or school wording", kp.slice(0, 300));
  const kseen = walkChores(K), kd2 = []; K.A.run("wcClose()");
  K.A.run("wcGo('room:kitchen')"); kd2.push(...K.j("wcDraft")); K.A.run("wcGo('room:bath')"); kd2.push(...K.j("wcDraft")); K.A.run("wcGo('room:bed')"); const kbed = K.j("wcDraft"); kd2.push(...kbed); K.A.run("wcGo('room:living')"); kd2.push(...K.j("wcDraft"));
  const nomom = new Set(rows.filter(r => r.flags.indexOf("nomom") >= 0).map(r => r.label));
  ok(kd2.length > 10 && kd2.every(r => r.who === "mom" && !r.on && r.pts === 0), "every suggestion goes to Mom, unticked, no stars (" + kd2.length + " lines)");
  const kn = ["Wipe the table and counters after dinner", "Wipe the stove top", "Mop the kitchen floor", "Wipe the sink and faucet", "Mop the bathroom floor", "Clean the bathtub or shower walls"];
  ok(kn.every(l => kd2.some(r => r.label === l && r.who === "mom" && !r.on && r.pts === 0)), "no kids: the jobs that are on Howe's Mom list are offered to her too — unticked, no stars (her \"Yes, unticked\" 2026-11-30)", kn.filter(l => !kd2.some(r => r.label === l)));
  ok(kd2.filter(r => nomom.has(r.label)).every(r => W.momChores.every(h => overlap(r.label, h) < 0.6)), "…each in its own plain words (shared words < 60% with every one of Howe's 8; Howe's wording is never used)", kd2.filter(r => nomom.has(r.label)).map(r => r.label));
  ok(kbed.every(r => !/your/i.test(r.label)), "a grown-ups' bedroom: no \"Make your bed\" / \"Pick up your room\" lines");
  const ktext = textOf(draw(K, HH("review"))); K.A.run("wcClose()");
  ok(!/⭐|kid|grade|school/i.test(ktext), "no kid, star, grade or school word on a room screen", ktext.slice(0, 200));
  ok(!K.db.get("household/jobs") && K.db.get("household/meta/setup/step") === "selfcare" && kseen.length === 6, "nothing ticked → no chore saved; the step still moves on to selfcare");
  K.A.run("wcGo('room:kitchen')"); K.A.run("wcTick(0)"); K.A.run("wcSave()"); await K.flush();
  const kj = Object.values(K.db.get("household/jobs") || {})[0] || {};
  const kOF = K.A.run('typeof hhOneFloor==="function"');   // hhOneFloor (her "Yes, hide it" 2026-12-01) lands on its own branch: both states pinned
  ok(kj.who === "mom" && kj.src && kj.src.kind === "momChore" && kj.slot === "" && kj.pts === 0 && kj.floor === (kOF ? "" : "down"), "ticked for Mom: a Mom row (src momChore, no slot, 0 ⭐); one floor → " + (kOF ? "no floor (hhOneFloor)" : "floor down (no hhOneFloor yet)"), kj);
  const A2 = await boot(ASPEN); await walkHome(A2, ["main"], [["kitchen", "bath"]]);
  A2.A.run("wcStart()"); const ap = textOf(draw(A2, HH("review")));
  ok(/Juno 4th grade Bo No grade yet/.test(ap) && /Add Bo's grade so the right chores can be suggested\. Until then, that one gets no suggestions\. Open the Family page/.test(ap), "a kid with no grade: \"No grade yet\" and a button to the Family page", ap.slice(0, 400));
  A2.A.run("wcSave()"); const ad = A2.j("wcDraft");
  ok(ad.every(r => r.who !== "bo") && ad.some(r => r.who === "juno"), "…and gets no suggestion until then (Juno, 4th grade, gets them)");
  ok(!ad.some(r => /Wipe the stove top|Mop the kitchen floor/.test(r.label)) && ad.filter(r => nomom.has(r.label)).every(r => r.who === "juno") && ad.some(r => r.label === "Wipe the table and counters after dinner" && r.who === "juno"),
    "a family WITH kids: a Mom-list job goes only to a kid old enough (counters → Juno) and is left out when none is (stove top, mopping the kitchen: 6th–8th) — never handed to Mom or Dad", ad.filter(r => nomom.has(r.label)).map(r => r.label + "→" + r.who));
  ok(A2.j("Object.values(householdData.rooms).filter(function(r){ return r.floor; }).map(function(r){ return r.floor; })").every(f => f === "main"), "one-floor home: her one floor is \"main\"");
  A2.A.run("wcSave()"); A2.A.run("wcSave()"); await A2.flush(); const aj = Object.values(A2.db.get("household/jobs") || {});
  const aOF = A2.A.run('typeof hhOneFloor==="function"');
  ok(aj.length > 0 && aj.every(j => j.area === "cleaning" || j.area === "pickup") && aj.every(j => j.floor === (aOF ? "" : "down")), aOF ? "…one-floor home, hhOneFloor there: no chore saves a floor (her \"Yes, hide it\" 2026-12-01)" : "…every chore's floor is down (no upstairs in a one-floor home; no hhOneFloor yet)", aj.map(j => j.floor));
  const A4 = await boot(ASPEN); A4.A.run("hhOneFloor=function(){ return true; }"); await walkHome(A4, ["main"], [["kitchen", "bath"]]); A4.A.run("wcStart()"); A4.A.run("wcSave()"); A4.A.run("wcSave()"); A4.A.run("wcSave()"); await A4.flush();
  const a4 = Object.values(A4.db.get("household/jobs") || {});
  ok(a4.length > 0 && a4.every(j => j.floor === ""), "with hhOneFloor saying \"one floor\": every chore saved with floor \"\" — no Down / Up / Ask (her \"Yes, hide it\" 2026-12-01)", a4.map(j => j.floor));
  const G = await boot(ASPEN); await walkHome(G, ["main"], [["garage"]]); walkChores(G); await G.flush();
  ok((Object.values(G.db.get("household/jobs") || {}).find(j => /bins to the curb/.test(j.label)) || {}).cad === "wk:0", "the bins go to the curb on Monday, whatever else is spread (a chore that belongs to a real day stays put)");
  const A3 = await boot(ASPEN); await walkHome(A3, ["main"], [["kitchen"]]); A3.A.run("wcStart()"); A3.A.run("wcFamily()");
  const fam = textOf(draw(A3, "", RENDER));
  ok(/Save Family/.test(fam) && A3.A.run("mpSubView") === "sset" && A3.A.run("rulesOpen.family") === true, "Open the Family page → Settings with the Family card open (Save Family reloads; the door then says Keep going)");

  // ── 6. who never meets it; Howe and a family on the built-in rooms see exactly what they saw before ────────────────────
  console.log("6. Howe · a family on the built-in rooms · not Mom");
  const HB = await boot(undefined, { before: true }), HN = await boot(undefined);
  const views = ["review", "rooms", "room", "person", "week", "area", "today"];
  const same = (a, b) => views.filter(v => draw(a, HH(v)) !== draw(b, HH(v)));
  ok(same(HN, HB).length === 0, "Howe: every Household page byte-identical before and after", same(HN, HB));
  m = HN.mark(); ok(HN.A.run("wcStart()") === undefined && HN.A.run("wcSave()") === null && HN.A.run("hsDoorHTML().html") === "" && HN.A.run("wcOpen") === false && HN.since(m).length === 0, "Howe: never shown; Start / Next do nothing and write nothing");
  const oldTree = { household: { jobs: { j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts: NOV } } } };
  const OLD = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB, roster: [kid("nora", "Nora", "3", "#1e3a5f")] };
  const OB = await boot(OLD, { before: true, tree: JSON.parse(JSON.stringify(oldTree)) }), ON = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same(ON, OB).length === 0, "a family on the built-in rooms: every Household page byte-identical before and after", same(ON, OB));
  m = ON.mark(); ON.A.run("wcStart()"); ON.A.run("wcGo('people')"); ok(ON.A.run("wcOpen") === false && ON.A.run("wcSave()") === null && ON.since(m).length === 0 && !/Set up chores|Your people/.test(page(ON)), "…never shown, and nothing written");
  const NM = await boot(MAPLE); await walkHome(NM, ["main"], [["kitchen"]]); NM.A.run("momModeActive=false; adminPinUnlocked=false;");
  m = NM.mark(); NM.A.run("wcStart()"); ok(NM.A.run("wcOpen") === false && NM.A.run("wcSave()") === null && NM.since(m).length === 0 && NM.A.run("hsDoorHTML().html") === "", "not in Mom mode: no door; Start / Next do nothing");
  // wcSave's own gate (the hub's planted-fault pass 2026-12-01: "wcSave without its gate" was missed): for each of them the screen is
  // never drawn, but force it open anyway — Next and every tap write nothing and change nothing saved
  for (const [nm, B] of [["Howe", HN], ["a home on the built-in rooms", ON], ["not in Mom mode", NM]]) {
    const hd = JSON.stringify(B.j("householdData")); m = B.mark();
    B.A.run("wcOpen=true; wcScr='room:kitchen'; wcEdit=-1; wcDraft=[{id:'wt_kitchen_gate_probe',emoji:'🧹',label:'Gate probe',who:'mom',cad:'daily',minutes:5,pts:0,area:'cleaning',stars:0,on:true,saved:false,band:0}];");
    const r = B.A.run("wcSave()"); B.A.run("wcTick(0)"); B.A.run("wcSetWho(0,'dad')"); B.A.run("wcSetCad(0,'wk:2')"); B.A.run("wcMin(0,5)"); B.A.run('wcOwnAdd("Gate probe two")'); B.A.run("wcTick(0)"); B.A.run("wcSetWho(0,'" + (B === ON ? "nora" : B === NM ? "wren" : "lincoln") + "')"); B.A.run("wcStars(0,5)"); B.A.run("wcStars(0,-10)");
    B.A.run("wcScr='people'"); const r2 = B.A.run("wcSave()"); await B.flush();
    ok(r === null && r2 === null && B.since(m).length === 0 && JSON.stringify(B.j("householdData")) === hd, nm + ": the chores screen forced open — Next (a room, Your people) and every tap write nothing and change nothing saved (wcSave's own gate)", B.since(m).map(w => w.op + " " + w.path + " " + (w.keys || []).slice(0, 3).join()));
    B.A.run("wcOpen=false; wcDraft=null; wcEdit=-1; wcScr='';");
  }
  const NB = await boot(MAPLE, { before: true }), NN = await boot(MAPLE);
  ok(same(NN, NB).length === 0, "a brand-new family before the home step: the page is byte-identical (slice 8 shows nothing until the home step is done)", same(NN, NB));

  // ── 7. ⭐ − / + on a room line (NFSTARS; her "Yes, all three" 2026-12-01) ─────────────────────────────────────────────
  console.log("7. ⭐ − / + on a room line");
  const T = await boot(MAPLE); await walkHome(T, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  T.A.run("wcStart()"); T.A.run("wcSave()"); const k0 = T.j("wcDraft");
  ok(T.A.run("wcScr") === "room:kitchen" && k0.every(r => r.pts === (band[r.who] != null ? r.stars : 0)), "default stars unchanged: each kid's line at its list's stars, a grown-up's at 0", k0.map(r => r.who + ":" + r.pts + "/" + r.stars));
  const ki = k0.findIndex(r => r.label === "Mop the kitchen floor"), kpts = () => T.j("wcDraft")[ki].pts, kst = k0[ki].stars;
  T.A.run("wcOpenLine(" + ki + ")"); const kt = textOf(draw(T, HH("review")));
  ok(new RegExp("MINUTES − 15 \\+ STARS − " + kst + " ⭐ \\+").test(kt), "tap a kid's line: ⭐ − / + under who · how often · minutes, at the list's stars (" + kst + ")", kt.slice(kt.indexOf("MINUTES"), kt.indexOf("MINUTES") + 60));
  T.A.run("wcStars(" + ki + ",5)"); const kp5 = kpts(); T.A.run("wcStars(" + ki + ",-5)"); T.A.run("wcStars(" + ki + ",-5)"); const km5 = kpts();
  for (let q = 0; q < 20; q++) T.A.run("wcStars(" + ki + ",-5)"); const kz = kpts(); for (let q = 0; q < 105; q++) T.A.run("wcStars(" + ki + ",5)"); const kmax = kpts();
  ok(kp5 === kst + 5 && km5 === kst - 5 && kz === 0 && kmax === 500, "+ 5 · − 5 · never below 0 · never above 500", [kp5, km5, kz, kmax]);
  T.A.run("wcStars(" + ki + ",-470)"); const mineN = kpts(); const kw = T.j("wcDraft")[ki].who, other = ["wren", "oli"].find(w => w !== kw);
  T.A.run("wcSetWho(" + ki + ",'" + other + "')"); const toKid = kpts(); T.A.run("wcSetWho(" + ki + ",'mom')"); const toMom = kpts(); T.A.run("wcOpenLine(" + ki + ")"); T.A.run("wcOpenLine(" + ki + ")");
  const mt = textOf(draw(T, HH("review"))); T.A.run("wcStars(" + ki + ",5)"); const momTap = kpts();
  ok(mineN === 30 && toKid === 30 && toMom === 0 && momTap === 0 && !/STARS/.test(mt), "her number goes with the line to another kid (30); a grown-up's line is 0, with no ⭐ − / + (a tap does nothing)", [mineN, toKid, toMom, momTap]);
  T.A.run("wcSetWho(" + ki + ",'" + kw + "')"); ok(kpts() === 30, "…and back to a kid: her number again");
  m = T.mark(); T.A.run("wcSave()"); await T.flush();
  ok((T.db.get("household/jobs/wt_kitchen_mop_the_kitchen_floor") || {}).pts === 30, "Next: saved in the row's pts (30)");
  m = T.mark(); T.A.run("wcGo('room:kitchen')"); const kr = T.j("wcDraft")[ki]; T.A.run("wcSave()"); await T.flush();
  ok(kr.pts === 30 && kr.mine === 30 && [].concat(...T.since(m).map(w => w.keys || [w.path])).filter(k => /jobs/.test(k)).length === 0, "a re-run keeps her 30 and writes no chore", [kr.pts, T.since(m).map(w => w.keys)]);
  T.A.run("wcGo('room:kitchen')"); T.A.run("wcStars(" + ki + ",-5)"); m = T.mark(); T.A.run("wcSave()"); await T.flush();
  ok(JSON.stringify(keysOf(one(T, m)).filter(k => /jobs/.test(k))) === '["household/jobs/wt_kitchen_mop_the_kitchen_floor/pts"]' && T.db.get("household/jobs/wt_kitchen_mop_the_kitchen_floor/pts") === 25, "a change on a saved line: Next writes that line's pts path only", keysOf(one(T, m)));
  T.A.run("wcGo('room:kitchen')"); T.A.run("wcSetWho(" + ki + ",'" + other + "')"); ok(T.j("wcDraft")[ki].pts === 25, "a saved line whose stars she changed keeps them when it moves to another kid on a re-run");
  // Howe and a home on the built-in rooms: every Household page byte-identical with and without the stars − / + (section 6 compares the
  // whole of slices 8–9; here the stars piece alone)
  const SB = path.join(TMP, "house_nostars.js"); fs.writeFileSync(SB, process.env.NFSTARS_BEFORE_HOUSE ? fs.readFileSync(process.env.NFSTARS_BEFORE_HOUSE, "utf8") : stripStars(HSRC));   // NFSTARS_BEFORE_HOUSE: main's house.js before the stars − / + (f30cc23c), for a fault run
  const HS0 = await boot(undefined, { house: SB }), HS1 = await boot(undefined), OS0 = await boot(OLD, { house: SB, tree: JSON.parse(JSON.stringify(oldTree)) }), OS1 = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same(HS1, HS0).length === 0 && same(OS1, OS0).length === 0, "Howe and a home on the built-in rooms: every Household page byte-identical with and without the stars − / +", [same(HS1, HS0), same(OS1, OS0)]);

  // ── 8. a line she left unticked stays unticked; her place never moves back (NFREMEMBER; her "Yes, remember them" 2026-12-01) ──
  console.log("8. Remember what she left unticked");
  const Q = await boot(MAPLE); await walkHome(Q, ["down", "up"], [["kitchen", "living", "bath"], ["bed", "bed", "bath"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  Q.A.run("wcStart()"); Q.A.run("wcSave()"); const qk = Q.j("wcDraft"), off = [1, 3].map(x => qk[x].id);
  ok(qk.every(r => r.on), "a room she has not been through: every suggestion starts ticked (her \"Tick everything\")");
  off.forEach(id => Q.A.run("wcTick(" + Q.j("wcDraft").findIndex(r => r.id === id) + ")")); m = Q.mark(); Q.A.run("wcSave()"); await Q.flush();
  ok(keysOf(one(Q, m)).indexOf("household/meta/setup/passed/kitchen") >= 0 && Q.db.get("household/meta/setup/passed/kitchen") === true, "Next on a room records that she has been through it, in the same one update (setup/passed/kitchen)", keysOf(one(Q, m)).slice(-2));
  const ql = Q.j("wcDraft"); ql.forEach((r, x) => Q.A.run("wcTick(" + x + ")")); m = Q.mark(); Q.A.run("wcSave()"); await Q.flush();
  ok(JSON.stringify(keysOf(one(Q, m))) === '["household/meta/setup/passed/living","household/meta/setup/step"]' && !Object.keys(Q.db.get("household/jobs") || {}).some(id => /^wt_living_/.test(id)), "a room with everything unticked: no chore, but she has been through it (passed/living + the step)", keysOf(one(Q, m)));
  ok(Q.db.get("household/meta/setup/step") === "room:bath", "her place: room:bath");
  m = Q.mark(); Q.A.run("wcGo('room:kitchen')"); const k2 = Q.j("wcDraft");
  ok(off.every(id => { const r = k2.find(x => x.id === id) || {}; return r.on === false && !r.saved; }) && k2.filter(r => off.indexOf(r.id) < 0).every(r => r.on && r.saved), "through the kitchen again: the two she unticked come back unticked (never saved); the saved ones as saved", k2.map(r => (r.on ? "☑" : "☐") + (r.saved ? "s" : "")));
  Q.A.run("wcSave()"); await Q.flush();
  ok(hhW(Q.since(m)).length === 0 && Q.db.get("household/meta/setup/step") === "room:bath", "…Next writes nothing, and her place stays at room:bath (never back to room:living)", hhW(Q.since(m)).map(w => w.keys));
  Q.A.run("wcGo('room:living')"); const l2 = Q.j("wcDraft"); m = Q.mark(); Q.A.run("wcSave()"); await Q.flush();
  ok(l2.length > 3 && l2.every(r => !r.on && !r.saved) && hhW(Q.since(m)).length === 0, "the living room, all unticked last time: all unticked again (remembered with no chore saved); Next writes nothing", l2.map(r => r.on));
  Q.A.run("wcGo('room:bath')"); ok(Q.j("wcDraft").every(r => r.on), "the bathroom, not been through yet: suggestions still start ticked");
  Q.A.run("wcTick(0)"); Q.A.run("wcSave()"); m = Q.mark(); Q.A.run("wcGo('room:kitchen')"); Q.A.run("wcTick(" + Q.j("wcDraft").findIndex(r => r.id === off[0]) + ")"); Q.A.run("wcSave()"); await Q.flush();
  ok(JSON.stringify(hhW(Q.since(m)).map(w => keysOf(w).filter(k => /jobs/.test(k)).length)) === "[1]" && Q.db.get("household/jobs/" + off[0] + "/status") === "active" && Q.db.get("household/meta/setup/step") === "room:bed", "she ticks one of them on a second pass: that one chore is written; her place stays (room:bed)", hhW(Q.since(m)).map(w => w.keys));
  Q.A.run("wcGo('room:bed2')"); const pipBed = () => Q.j("wcDraft").findIndex(r => r.id === "wt_bed2_make_your_bed_pip");
  ok(pipBed() >= 0 && Q.j("wcDraft")[pipBed()].on, "a bedroom not been through: one \"Make your bed\" per kid, ticked"); Q.A.run("wcTick(" + pipBed() + ")"); Q.A.run("wcSave()"); await Q.flush();
  Q.A.run("wcGo('room:bed2')"); const pb2 = Q.j("wcDraft")[pipBed()]; ok(pb2.on === false && !pb2.saved && Q.j("wcDraft").find(r => r.id === "wt_bed2_make_your_bed_oli").on, "…Pip's, left unticked, comes back unticked; Oli's, saved, ticked", pb2);
  // ✎ Change my rooms afterwards: a new room is not been-through (ticked); the home step puts her place back to "chores" — the rooms she
  // has been through are still remembered
  for (let x = 0; x < 6; x++) Q.A.run("wcSave()"); Q.A.run("wcClose()"); await Q.flush(); const stEnd = Q.db.get("household/meta/setup/step");
  Q.A.run("hsGo('floors')"); for (let x = 0; x < 12 && Q.A.run("hsOpen"); x++) { if (Q.A.run("hsScr") === "rooms:down") Q.A.run('hsOptTap("office",1)'); if (Q.A.run("hsScr") === "home") { Q.A.run("hsClose()"); break; } Q.A.run("hsSave()"); } await Q.flush();
  ok(stEnd === "selfcare" && Q.db.get("household/rooms/office") && Q.db.get("household/meta/setup/step") === "chores", "✎ Change my rooms → a new Office; the home step sets her place to \"chores\" (as it always has)", [stEnd, Q.db.get("household/meta/setup/step")]);
  Q.A.run("wcGo('room:office')"); const of2 = Q.j("wcDraft"); Q.A.run("wcGo('room:kitchen')"); const k3 = Q.j("wcDraft");
  ok(of2.length > 0 && of2.every(r => r.on) && off.slice(1).every(id => (k3.find(x => x.id === id) || {}).on === false), "…the new Office counts as not been through (its suggestions ticked); the kitchen still remembers what she left unticked", [of2.map(r => r.on), off.slice(1).map(id => (k3.find(x => x.id === id) || {}).on)]);
  // before the record existed (slice 8 as merged in #600): a room with a saved row counts as been through; a room with none does not
  const oldQ = JSON.parse(JSON.stringify(Q.db.get(""))); delete oldQ.household.meta.setup.passed;
  const Q2 = await boot(MAPLE, { tree: oldQ }); Q2.A.run("wcGo('room:kitchen')"); const kq = Q2.j("wcDraft"); Q2.A.run("wcGo('room:living')"); const lq = Q2.j("wcDraft");
  ok(off.slice(1).every(id => (kq.find(x => x.id === id) || {}).on === false) && lq.every(r => r.on), "saved before the record: a room with a saved chore counts as been through (kitchen); one with none starts ticked again (living — the one case it cannot know)");

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });
