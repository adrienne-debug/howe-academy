/*
 * test_newfam_care.js — the walkthrough's self-care + pets step (slice 9, NFCARE in house.js) — DESIGN_new_family_walkthrough_
 * 2026-11-24, Part 3.1 screens 8–9; the hub's brief 2026-12-01 (screen 10, Mom and Dad, waits on her). Her decisions that shape it:
 * starter chores for kids carry stars (pet lines do); her own app's self-care rows carry none (so self-care starts at 0 ⭐); a no-kid
 * home is offered lines unticked.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families and compares with "the app before" (this slice taken out of today's house.js by stripHouse below — or, from a
 * clean source, NFCARE_BEFORE_SRC=<an index.html> and NFCARE_BEFORE_HOUSE=<a house.js>). Those must be a state WITH the chores step
 * (NFCHORES) and WITHOUT this slice (NFCARE): since slice 8 merged (#600, main c53ac450, 2026-12-01) that is `origin/main` itself,
 * until slice 9 is merged (`git show origin/main:index.html` / `:house.js`); after that, the first parent of its merge. A state
 * with no NFCHORES, or one that already has NFCARE, fails the first check by design.
 *
 *   MAPLE  — three kids: Wren 7th grade, Oli 2nd, Pip Pre-K; a dog, a cat, chickens
 *   BIRCH  — a household with no kids (the kid-free kind): no pets, then a dog
 *   ASPEN  — two kids, one with no grade yet; no pets
 *   HOWE   — Howe (no family file);  OLD — a family already set up on the built-in rooms
 *   node test_newfam_care.js [-v]       (NFCARE_INDEX / NFCARE_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = process.env.NFCARE_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NFCARE_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) : "")); } };

// ── "the app before": slice 9 taken out of today's house.js (index.html carries only its test_src marker) ──────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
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
function stripHouse(s) { if (s.indexOf("// NFSTARS_START") >= 0) s = stripStars(s); s = cutBlock(s, "// NFCARE_START", "// NFCARE_END"); return s.split("\n").filter(l => l.indexOf("// NFCARE") < 0).join("\n"); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfcare-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = SRC, BH = "";
try { BI = process.env.NFCARE_BEFORE_SRC ? fs.readFileSync(process.env.NFCARE_BEFORE_SRC, "utf8") : SRC.split("\n").filter(l => l !== "// ⇢ house.js: NFCARE").join("\n"); } catch (e) { ok(false, "the app before: index.html read", String(e)); }
try { BH = process.env.NFCARE_BEFORE_HOUSE ? fs.readFileSync(process.env.NFCARE_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BH && !/NFCARE|wcpDoorHTML|CARE_STARTERS|PET_STARTERS|wcpStart/.test(BH) && !/NFCARE/.test(BI) && /NFCHORES_START/.test(BH), "the app before: slice 8 there, no trace of slice 9 left");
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
async function walkHome(B, floors, rooms, beds) {
  B.A.run("hsStart()"); floors.forEach(f => B.A.run('hsFloorTick("' + f + '")')); B.A.run("hsSave()"); B.A.run("hsSave()");
  rooms.forEach(list => { list.forEach(k => B.A.run('hsOptTap("' + k + '",1)')); B.A.run("hsSave()"); });
  if (beds) { Object.keys(beds).forEach(r => beds[r].forEach(w => B.A.run('hsBedTap("' + r + '","' + w + '")'))); B.A.run("hsSave()"); }
  B.A.run("hsClose()"); await B.flush();
}
async function walkChores(B) { B.A.run("wcStart()"); for (let i = 0; i < 40 && B.A.run("wcScr") !== "end"; i++) B.A.run("wcSave()"); B.A.run("wcClose()"); await B.flush(); }
const jobs = B => B.db.get("household/jobs") || {};
const NFREC = /passed\/"\+wcpScr/.test(fs.readFileSync(HOUSE, "utf8"));   // NFDONE: each screen she has been through is recorded in its Next (setup/passed/<screen>)
const wcIsKidT = w => ["wren", "oli", "pip", "juno", "bo"].indexOf(w) >= 0;
const careOf = (B, who) => Object.keys(jobs(B)).filter(id => id.indexOf("wt_care_") === 0 && jobs(B)[id].who === who);

(async () => {
  console.log("test_newfam_care.js — the walkthrough's self-care + pets step (slice 9)");
  const H = await boot(undefined), M = await boot(MAPLE);
  const CS = M.j("CARE_STARTERS"), PS = M.j("PET_STARTERS"), PK = M.j("PET_KINDS"), CADS = M.j("WC_CADS").map(c => c[0]);
  const RANGE = [[5, 10], [5, 15], [10, 30], [15, 45]];

  // ── 1. the lists themselves ───────────────────────────────────────────────────────────────────────────────────────
  console.log("1. CARE_STARTERS · PET_STARTERS");
  const care = CS.map(s => ({ emoji: s[0], label: s[1], lo: s[2], hi: s[3], when: s[4], cad: s[5], min: s[6], flags: s.slice(7) }));
  ok(care.length >= 9 && care.every(r => r.lo >= 0 && r.lo <= r.hi && r.hi <= 4 && /^(morning|evening)$/.test(r.when) && (CADS.indexOf(r.cad) >= 0 || /^wk:[0-6](,[0-6])+$/.test(r.cad)) && r.min > 0 && r.min <= 30 && r.flags.every(f => f === "off")),
    care.length + " self-care steps, each with a band, morning or bedtime, a how-often the app knows and minutes", care.filter(r => !(r.min > 0)));
  const cb = l => care.filter(r => r.label === l);
  ok(cb("Get dressed")[0].lo === 0 && cb("Brush your teeth").length === 2 && cb("Brush your teeth").every(r => r.lo === 0) && cb("Put on pajamas")[0].lo === 0, "dressed, teeth (morning and bedtime), pajamas: from Pre-K–K (AACAP: dressing, with help, at 2–3)");
  ok(cb("Floss")[0].lo === 3 && cb("Put on deodorant")[0].lo === 3 && cb("Brush your hair")[0].lo === 1, "floss from 6th–8th (ADA: kids take over flossing around 10–11); deodorant 6th–8th; hair 1st–2nd");
  ok(cb("Bath or shower")[0].hi === 2 && /^wk:\d,\d,\d$/.test(cb("Bath or shower")[0].cad) && cb("Take a shower")[0].lo === 3 && cb("Take a shower")[0].cad === "daily", "bath or shower on set days up to 5th grade; a shower every day from 6th");
  ok(care.filter(r => r.flags.indexOf("off") >= 0).map(r => r.label).join() === "Take your vitamins", "vitamins only if her family uses them: the one step that starts unticked");
  const pets = []; Object.keys(PS).forEach(k => PS[k].forEach(s => pets.push({ kind: k, key: s[0], emoji: s[1], label: s[2], band: s[3], when: s[4], cad: s[5], min: s[6], stars: s[7] })));
  ok(PK.map(k => k[0]).join() === "dog,cat,small,fish,reptile,bird,chicken,other" && PK.every(k => PS[k[0]] && PS[k[0]].length >= 2), "eight kinds (dog, cat, rabbit or small pet, fish, reptile, bird, chickens, other — typed), each with its own lines");
  ok(pets.every(p => p.band >= 0 && p.band <= 3 && p.stars >= RANGE[p.band][0] && p.stars <= RANGE[p.band][1] && p.min > 0 && /^(morning|evening|chores)$/.test(p.when) && (CADS.indexOf(p.cad) >= 0 || p.cad === "wk")),
    pets.length + " pet lines: stars inside the band ranges (as starter chores), minutes, a list (morning / bedtime / chores), a how-often the app knows", pets.filter(p => !(p.stars >= RANGE[p.band][0] && p.stars <= RANGE[p.band][1])).map(p => p.label));
  ok(pets.filter(p => p.kind === "chicken" || p.kind === "reptile").every(p => p.band >= 1), "chickens and reptiles: no line below 1st grade (CDC: no child under 5 handles poultry or reptiles)");
  const pb = (k, key) => (pets.find(p => p.kind === k && p.key === key) || {}).band;
  ok(pb("dog", "am") === 1 && pb("dog", "walk") === 2 && pb("cat", "scoop") === 2, "feeding from 1st–2nd (AAP fills a pet's dish at 5–7); walking a dog 3rd–5th (AAP 8–10); the litter box 3rd–5th");
  ok([["cat", "scoop"], ["chicken", "eggs"], ["reptile", "spot"]].every(([k, key]) => /, then wash your hands$/.test((pets.find(p => p.kind === k && p.key === key) || {}).label)), "the litter box, the eggs and a tank's spot-clean say \"then wash your hands\" (CDC)");
  // Howe's own words: kids, pets by name, rooms, her routine wording — never in a step or a line
  const g = e => H.j(e), hKids = g("FAMILY_DEFAULT.map(function(k){ return k.name; })");
  const hRoutine = g("(function(){ var o=[]; Object.keys(RT_DEFAULT).forEach(function(s){ Object.keys(RT_DEFAULT[s]||{}).forEach(function(k){ (RT_DEFAULT[s][k]||[]).forEach(function(x){ o.push(x.label); }); }); }); return o; })()")
    .concat(g("(function(){ var o=[]; Object.keys(MORNING_STEPS_DEFAULT||{}).forEach(function(k){ (MORNING_STEPS_DEFAULT[k]||[]).forEach(function(x){ o.push(x.label); }); }); return o; })()"));
  const howe = hKids.concat(["Sunny", "Greg", "Chloe", "bunny", "hay", "cricket", "tadpole", "bokashi", "lights", "king", "queen", "boys", "playroom", "school room"]);
  const allLabels = care.map(r => r.label).concat(pets.map(p => p.label), PK.map(k => k[2]));
  const hit = allLabels.filter(l => howe.some(w => new RegExp("(?<![A-Za-z])" + w + "(?![A-Za-z])", "i").test(l)));
  ok(hRoutine.length > 20 && hit.length === 0, "no Howe word in a step, a line or a kind (her kids, her pets by name, bunny, hay, crickets, tadpoles, reptile lights, her rooms)", hit);
  const low = s => String(s).toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
  const same = allLabels.filter(l => hRoutine.some(h => low(h) === low(l) || low(h) === low(l.replace("{x}", "the dog")) || low(h) === low(l.replace("{x}", "the dogs"))));
  ok(same.length === 0, "no step or line is one of Howe's own rows word for word (\"Brush Teeth\", \"Put pjs on\", \"Feed dogs\", \"Water dogs\", \"Take vitamins\"…)", same);

  // ── 2. MAPLE: three kids ──────────────────────────────────────────────────────────────────────────────────────────
  console.log("2. MAPLE: Wren 7th · Oli 2nd · Pip Pre-K");
  await walkHome(M, ["main"], [["kitchen", "bath", "bed", "bed"]], { bed: ["wren"], bed2: ["oli", "pip"] });
  await walkChores(M);
  ok(M.db.get("household/meta/setup/step") === "selfcare", "the chores step done: step = selfcare");
  const door = page(M);
  ok(/✅ Your chores are set up: \d+ chores in 4 rooms\. Next: every-day self-care for each child, then any animals\. Set up self-care and pets ✎ Go through the rooms again/.test(door), "the door: \"Your chores are set up … Next: every-day self-care for each child, then any animals\" [Set up self-care and pets]", door.slice(0, 300));
  const choreIds = Object.keys(jobs(M)).sort().join();
  let m = M.mark(); M.A.run("wcpStart()");
  const w1 = textOf(draw(M, HH("review")));
  ok(M.A.run("wcpScr") === "care:wren" && M.since(m).length === 0, "Set up self-care opens Wren's screen; nothing written by opening it");
  ok(/🪥 Self-care · child 1 of 3 Wren · 7th grade Every-day steps for 7th grade\. Untick any\. Tap a line to change when, how often or minutes\. 🌅 Morning/.test(w1) && /🌙 Bedtime/.test(w1) && /Another step ＋ Another step ← Back Do this later Next →/.test(w1), "Wren's screen: her grade, 🌅 Morning and 🌙 Bedtime, ＋ Another step, Back · Do this later · Next", w1.slice(0, 400));
  const dw = M.j("wcpDraft");
  ok(dw.map(r => r.label).join("|") === "Brush your teeth|Get dressed|Wash your face and hands|Brush your hair|Put on deodorant|Take your vitamins|Take a shower|Put on pajamas|Brush your teeth|Floss" && dw.every(r => r.who === "wren" && r.pts === 0) && dw.filter(r => !r.on).map(r => r.label).join() === "Take your vitamins",
    "7th grade: 10 steps (deodorant, a daily shower, floss; no set-day bath), all hers, 0 ⭐, vitamins unticked", dw.map(r => r.label + (r.on ? "" : "(off)")));
  ok(!/\d ⭐/.test(w1), "no stars on a self-care screen (her app's own self-care rows carry none)");
  M.A.run("wcpOpenLine(0)"); const sw = textOf(draw(M, HH("review"))); M.A.run("wcpOpenLine(0)");
  ok(/MINUTES − 2 \+ STARS − 0 ⭐ \+/.test(sw) && !/Brush your teeth Morning · Every day · 2 min · \d+ ⭐/.test(sw), "tap a step: ⭐ − / + next to when · how often · minutes, at 0 — and the line shows no ⭐ (her \"i say no but the ability to add stars\" 2026-12-01)", sw.slice(sw.indexOf("WHEN"), sw.indexOf("WHEN") + 160));
  m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  const u1 = one(M, m), wren = careOf(M, "wren");
  ok(!!u1 && JSON.stringify(keysOf(u1)) === JSON.stringify(wren.map(id => "household/jobs/" + id).concat(["household/meta/setup/step"], NFREC ? ["household/meta/setup/passed/care:wren"] : []).sort()) && wren.length === 9 && M.db.get("household/meta/setup/step") === "care:oli",
    "Next: ONE multi-path update — Wren's 9 ticked steps + the step (→ care:oli); the vitamins line not written", keysOf(u1));
  const tw = jobs(M)["wt_care_morning_brush_your_teeth_wren"] || {}, sh = jobs(M)["wt_care_evening_take_a_shower_wren"] || {};
  ok(tw.who === "wren" && tw.slot === "morning" && tw.area === "health" && tw.room === "any" && tw.floor === "" && tw.pts === 0 && tw.src && tw.src.kind === "new" && tw.level === 1 && tw.status === "active" && tw.cad === "daily" && tw.minutes === 2 && tw.source === "walkthrough 2026-12-08" && !tw.doneAt,
    "a step's row is shaped as the app's own self-care rows: her morning list, area health, no room, no floor, 0 ⭐, src new (as ＋ Add a chore), source walkthrough", tw);
  ok(sh.slot === "evening" && !!jobs(M)["wt_care_evening_brush_your_teeth_wren"] && jobs(M)["wt_care_evening_brush_your_teeth_wren"].slot === "evening", "bedtime steps go on her evening list; teeth twice = two rows (morning, evening)");
  const dO = M.j("wcpDraft");
  ok(M.A.run("wcpScr") === "care:oli" && dO.map(r => r.label).join("|") === "Brush your teeth|Get dressed|Wash your face and hands|Brush your hair|Take your vitamins|Bath or shower|Put on pajamas|Brush your teeth" && (dO.find(r => r.label === "Bath or shower") || {}).cad === "wk:1,3,5",
    "2nd grade: 8 steps — hair, a bath or shower Tue · Thu · Sat; no deodorant, floss or daily shower", dO.map(r => r.label));
  ok(/Bath or shower Bedtime · Tue, Thu, Sat · 15 min/.test(textOf(draw(M, HH("review")))), "…the set days shown as days (Tue, Thu, Sat)");
  // her edits on Oli's screen: untick hair; the bath → morning, Wednesdays, +1 min; her own step
  const ix = l => M.j("wcpDraft").findIndex(r => r.label === l);
  M.A.run("wcpTick(" + ix("Brush your hair") + ")"); M.A.run("wcpOpenLine(" + ix("Bath or shower") + ")");
  const ed = textOf(draw(M, HH("review")));
  ok(/WHEN Morning Bedtime HOW OFTEN Every day Mon Tue Wed Thu Fri Sat Sun Every 2 weeks Every 4 weeks As needed MINUTES − 15 \+/.test(ed) && !/WHO/.test(ed), "tap a line: when · how often · minutes (no who — it is Oli's own)", ed.slice(0, 300));
  M.A.run("wcpSetWhen(" + ix("Bath or shower") + ",'morning')"); M.A.run("wcpSetCad(" + ix("Bath or shower") + ",'wk:2')"); M.A.run("wcpMin(" + ix("Bath or shower") + ",1)");
  const own = M.A.run('wcpOwnAdd("Put on sunscreen")'); M.A.run('wcpOwnAdd("")');
  ok(own === "wt_care_own_put_on_sunscreen_oli" && M.j("wcpDraft").length === 9, "＋ Another step: her own line, fixed id wt_care_own_put_on_sunscreen_oli (an empty name adds nothing)");
  m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  const bo = jobs(M)["wt_care_evening_bath_or_shower_oli"] || {}, so = jobs(M)[own] || {};
  ok(bo.slot === "morning" && bo.cad === "wk:2" && bo.minutes === 16 && bo.from === "2026-12-08" && !jobs(M)["wt_care_morning_brush_your_hair_oli"] && so.who === "oli" && so.slot === "morning" && so.area === "health" && so.cad === "daily",
    "…saved as she left them: the bath on Wednesday mornings, 16 min (from today); no hair row; her sunscreen step on Oli's morning list", [bo, so]);
  const dP = M.j("wcpDraft");
  ok(M.A.run("wcpScr") === "care:pip" && dP.map(r => r.label).join("|") === "Brush your teeth|Get dressed|Wash your face and hands|Take your vitamins|Bath or shower|Put on pajamas|Brush your teeth", "Pre-K: 7 steps (no hair, deodorant, floss, daily shower)", dP.map(r => r.label));
  M.A.run("wcpSave()"); await M.flush();
  ok(M.db.get("household/meta/setup/step") === "pets" && M.A.run("wcpScr") === "pets", "after the last child: the pets screen (step = pets)");

  // ── 3. pets ───────────────────────────────────────────────────────────────────────────────────────────────────────
  console.log("3. Pets");
  const p0 = textOf(draw(M, HH("review")));
  ok(/🐾 Pets Any animals\? Tick every kind you have, or tap Next if none\. 🐕 Dog 🐈 Cat 🐇 Rabbit or small pet 🐟 Fish 🦎 Reptile 🐦 Bird 🐔 Chickens 🐾 Other ← Back/.test(p0), "\"Any animals?\" with the eight kinds", p0.slice(0, 300));
  M.A.run("wcpPetKind('dog')"); M.A.run("wcpPetN('dog',1)"); M.A.run("wcpPetNames('dog','Rex, Biscuit')"); M.A.run("wcpPetKind('cat')"); M.A.run("wcpPetKind('chicken')");
  const dd = M.j("wcpDraft"), lab = id => (dd.find(r => r.id === id) || {}).label, whoOf = id => (dd.find(r => r.id === id) || {}).who;
  ok(lab("wt_pets_dog_am") === "Feed Rex and Biscuit in the morning" && lab("wt_pets_dog_walk") === "Walk Rex and Biscuit" && lab("wt_pets_cat_am") === "Feed the cat in the morning" && lab("wt_pets_chicken_feed") === "Food and water for the chickens",
    "her names in the lines (\"Feed Rex and Biscuit in the morning\"); no names → \"the cat\"", dd.map(r => r.label).slice(0, 6));
  const bandK = { wren: 3, oli: 1, pip: 0 }, spec = {}; pets.forEach(p => { spec["wt_pets_" + p.kind + "_" + p.key] = p; });
  ok(dd.length === 15 && dd.every(r => r.on && bandK[r.who] >= spec[r.id].band && r.pts === spec[r.id].stars), "every line goes to a kid old enough, ticked, with its stars (" + dd.length + " lines)", dd.map(r => r.id + "→" + r.who));
  ok(dd.filter(r => /chicken/.test(r.id)).every(r => r.who !== "pip") && whoOf("wt_pets_dog_yard") === "wren" && whoOf("wt_pets_cat_litter") === "wren", "…never Pip for the chickens (CDC); 6th–8th lines → Wren");
  ok(new Set(dd.map(r => r.who)).size >= 2, "…shared out by slice 8's rule (the least of their day used): more than one kid gets lines", dd.map(r => r.who));
  ok(dd.filter(r => /^wk:/.test(r.cad)).every(r => /^wk:[0-5]$/.test(r.cad)), "once-a-week lines on a weekday, Mon–Sat (the person's lightest day)", dd.filter(r => /^wk/.test(r.cad)).map(r => r.cad));
  const pt = textOf(draw(M, HH("review")));
  ok(/🐕 Dog How many − 2 \+ Their names \(optional\)/.test(pt) && /Feed Rex and Biscuit in the morning Oli · Morning · Every day · 3 min · 5 ⭐/.test(pt) && /Another pet chore ＋ Add a pet chore/.test(pt), "each kind: how many, names; each line: who · list · how often · minutes · stars", pt.slice(0, 500));
  M.A.run("wcpOpenLine(0)"); ok(/WHO Wren Oli Pip Mom Dad HOW OFTEN/.test(textOf(draw(M, HH("review")))), "tap a pet line: who · how often · minutes");
  m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  const u2 = one(M, m), petIds = Object.keys(jobs(M)).filter(id => id.indexOf("wt_pets_") === 0);
  ok(!!u2 && JSON.stringify(keysOf(u2)) === JSON.stringify(petIds.map(id => "household/jobs/" + id).concat(["household/meta/setup/pets", "household/meta/setup/step"], NFREC ? ["household/meta/setup/passed/pets"] : []).sort()) && petIds.length === 15,
    "Next: ONE multi-path update — the 15 lines + her kinds (setup/pets) + the step", keysOf(u2).slice(0, 4));
  ok(JSON.stringify(M.db.get("household/meta/setup/pets")) === JSON.stringify({ dog: { n: 2, names: "Rex, Biscuit", what: "" }, cat: { n: 1, names: "", what: "" }, chicken: { n: 1, names: "", what: "" } }), "her kinds, how many and names kept with the setup record (so another device shows them)", M.db.get("household/meta/setup/pets"));
  const dj = jobs(M)["wt_pets_dog_am"] || {}, cj = jobs(M)["wt_pets_cat_scoop"] || {};
  ok(dj.area === "animals" && dj.slot === "morning" && dj.room === "any" && dj.floor === "" && dj.pts === 5 && dj.src.kind === "new" && dj.level === 1 && cj.slot === "chores" && (jobs(M)["wt_pets_dog_pm"] || {}).slot === "evening",
    "a pet line is shaped as the app's own animal rows: area animals, the kid's morning / evening / chores list, no room, no floor, its stars", dj);
  ok(M.db.get("household/meta/setup/step") === "grownups" && M.A.run("wcpScr") === "end" && !M.db.get("household/meta/setup/doneAt") && !M.db.get("household/meta/takeover"), "after pets: step = grownups (screen 10 waits on her); doneAt not written; Take over not turned on");
  const et = textOf(draw(M, HH("review")));
  ok(/✅ Self-care and pets are set up 22 self-care steps, 15 pet chores\. More comes next\./.test(et) && Object.keys(jobs(M)).filter(id => /^wt_care_/.test(id)).length === 22 && /← Back Done/.test(et), "the end: \"22 self-care steps (Wren 9, Oli 7, Pip 6), 15 pet chores. More comes next…\"", et.slice(0, 300));
  M.A.run("wcpClose()");
  ok(/✅ Self-care and pets are set up: 22 self-care steps, 15 pet chores\./.test(page(M)) && Object.keys(jobs(M)).filter(id => id.indexOf("wt_care_") < 0 && id.indexOf("wt_pets_") < 0).sort().join() === choreIds, "closed: the door says so; the room chores untouched");
  ok(Object.keys(M.j("householdData.jobs")).length === Object.keys(jobs(M)).length, "the app's own copy and the database agree");

  // ── 4. a second run, changes, Back, Do this later, another device, dry-run ───────────────────────────────────────────
  console.log("4. A second run · changes · Back · resume · dry-run");
  const before = JSON.stringify(jobs(M)); m = M.mark();
  M.A.run("wcpGo('care:wren')"); for (let i = 0; i < 6 && M.A.run("wcpScr") !== "end"; i++) M.A.run("wcpSave()"); await M.flush();
  const jk = [].concat(...M.since(m).map(w => w.keys || [w.path])).filter(k => /household\/jobs/.test(k));
  ok(jk.length === 0 && JSON.stringify(jobs(M)) === before, "a second run, nothing changed: no row written, none doubled, none moved", jk.slice(0, 4));
  ok(M.since(m).length === 0 && M.db.get("household/meta/setup/step") === "grownups", "…and nothing else written: the step never moves back (still grownups)", M.since(m).map(w => w.keys));
  M.A.run("wcpGo('care:wren')"); const wr = M.j("wcpDraft");
  ok(wr.length === 10 && new Set(wr.map(r => r.id)).size === 10 && wr.filter(r => r.saved).length === 9 && wr.every(r => r.saved || r.label === "Take your vitamins"), "back on Wren's screen: her 9 saved steps by their fixed ids, once each, + the vitamins line", wr.map(r => r.id));
  M.A.run("wcpGo('care:oli')"); const hair = M.j("wcpDraft").find(r => r.label === "Brush your hair") || {};
  ok(hair.on === false && !hair.saved && M.j("wcpDraft").find(r => r.label === "Take your vitamins").on === false, "a line she left unticked (Oli's hair) comes back unticked — never saved, never re-offered ticked", hair);
  M.A.run("wcpGo('care:pip')"); const pj = () => M.j("wcpDraft").findIndex(r => r.label === "Put on pajamas");
  M.A.run("wcpTick(" + pj() + ")"); m = M.mark(); M.A.run("wcpSave()"); await M.flush(); const pjr = jobs(M)["wt_care_evening_put_on_pajamas_pip"] || {};
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/jobs/wt_care_evening_put_on_pajamas_pip/status","household/jobs/wt_care_evening_put_on_pajamas_pip/verdict"]' && pjr.status === "retired" && pjr.verdict === "retire" && pjr.label === "Put on pajamas",
    "untick a saved step (Pip's pajamas): retired (status / verdict), never deleted; ONE update", keysOf(one(M, m)));
  M.A.run("wcpGo('care:pip')"); M.A.run("wcpTick(" + pj() + ")"); M.A.run("wcpSave()"); await M.flush();
  ok((jobs(M)["wt_care_evening_put_on_pajamas_pip"] || {}).status === "active" && (jobs(M)["wt_care_evening_put_on_pajamas_pip"] || {}).verdict === "", "…tick it again: back to active");
  // ⭐ on a self-care step (her answer to Q-A 2026-12-01): + 5 at a time, − back to 0, 0–500, saved in pts, kept on a re-run
  M.A.run("wcpGo('care:pip')"); const tb = M.j("wcpDraft").findIndex(r => r.id === "wt_care_morning_brush_your_teeth_pip"), ptsOf = () => M.j("wcpDraft")[tb].pts;
  M.A.run("wcpStars(" + tb + ",5)"); const s5 = ptsOf(); M.A.run("wcpOpenLine(" + tb + ")"); const st5 = textOf(draw(M, HH("review")));
  ok(s5 === 5 && /Brush your teeth Morning · Every day · 2 min · 5 ⭐/.test(st5) && /STARS − 5 ⭐ \+/.test(st5), "＋ gives 5 ⭐, and the line shows \"· 5 ⭐\"", st5.slice(0, 200));
  M.A.run("wcpStars(" + tb + ",-5)"); const s0 = ptsOf(); M.A.run("wcpStars(" + tb + ",-5)"); const sneg = ptsOf(); const st0 = textOf(draw(M, HH("review")));
  for (let k = 0; k < 105; k++) M.A.run("wcpStars(" + tb + ",5)"); const smax = ptsOf();
  ok(s0 === 0 && sneg === 0 && !/Brush your teeth Morning · Every day · 2 min · \d+ ⭐/.test(st0) && smax === 500, "− back to 0 removes it (no ⭐ on the line); never below 0; never above 500 (a chore's stars on its card)", [s0, sneg, smax]);
  M.A.run("wcpStars(" + tb + ",-490)"); m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/jobs/wt_care_morning_brush_your_teeth_pip/pts"]' && jobs(M)["wt_care_morning_brush_your_teeth_pip"].pts === 10, "Next: saved in the row's pts like any chore (10 ⭐) — that one path only", keysOf(one(M, m)));
  M.A.run("wcpGo('care:pip')"); const kept = M.j("wcpDraft")[tb];
  ok(kept.pts === 10 && kept.saved, "a re-run keeps the stars she set", kept);
  m = M.mark(); M.A.run("wcpSave()"); await M.flush(); ok(M.since(m).length === 0, "…and Next on it again writes nothing");
  M.A.run("wcpGo('care:pip')"); M.A.run("wcpStars(" + tb + ",-5)"); M.A.run("wcpStars(" + tb + ",-5)"); M.A.run("wcpSave()"); await M.flush();
  ok(jobs(M)["wt_care_morning_brush_your_teeth_pip"].pts === 0, "taken back to 0 and saved: pts 0 again");
  // ⭐ − / + on a pet line (NFSTARS; her "Yes, all three" 2026-12-01): at the list's stars; + / −; her number goes with it to another kid; a
  // grown-up's line 0 with no control; saved in pts; a re-run keeps it
  M.A.run("wcpGo('pets')"); const pd = M.j("wcpDraft"), pi = pd.findIndex(r => r.id === "wt_pets_dog_brush"), pp = () => M.j("wcpDraft")[pi].pts;
  ok(pd.filter(r => wcIsKidT(r.who)).every(r => r.pts === r.stars) && pd.filter(r => !wcIsKidT(r.who)).every(r => r.pts === 0), "pet lines start at the stars the list gives them (a grown-up's at 0)", pd.map(r => r.id.slice(8) + ":" + r.pts));
  M.A.run("wcpOpenLine(" + pi + ")"); const pt0 = textOf(draw(M, HH("review")));
  ok(/MINUTES − 10 \+ STARS − 10 ⭐ \+/.test(pt0), "tap a pet line: ⭐ − / + under who · how often · minutes, at its 10", pt0.slice(pt0.indexOf("MINUTES"), pt0.indexOf("MINUTES") + 50));
  M.A.run("wcpStars(" + pi + ",5)"); const pp15 = pp(); M.A.run("wcpStars(" + pi + ",-25)"); const pp0 = pp(); for (let q = 0; q < 105; q++) M.A.run("wcpStars(" + pi + ",5)"); const ppm = pp(); M.A.run("wcpStars(" + pi + ",-480)");
  const pw = M.j("wcpDraft")[pi].who, po = pw === "wren" ? "oli" : "wren"; M.A.run("wcpSetWho(" + pi + ",'" + po + "')"); const ppk = pp(); M.A.run("wcpSetWho(" + pi + ",'dad')"); const ppd = pp();
  M.A.run("wcpOpenLine(" + pi + ")"); M.A.run("wcpOpenLine(" + pi + ")"); const ptd = textOf(draw(M, HH("review"))); M.A.run("wcpStars(" + pi + ",5)"); const ppdt = pp(); M.A.run("wcpSetWho(" + pi + ",'" + pw + "')");
  ok(pp15 === 15 && pp0 === 0 && ppm === 500 && ppk === 20 && ppd === 0 && ppdt === 0 && !/STARS/.test(ptd) && pp() === 20, "+ / − in fives, 0–500; her 20 goes with the line to another kid; Dad's line is 0 with no ⭐ − / +; back to a kid, 20 again", [pp15, pp0, ppm, ppk, ppd, ppdt, pp()]);
  m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m)).filter(k => /jobs/.test(k))) === '["household/jobs/wt_pets_dog_brush/pts"]' && M.db.get("household/jobs/wt_pets_dog_brush/pts") === 20, "Next: that line's pts path only (20)", keysOf(one(M, m)));
  M.A.run("wcpGo('pets')"); const pk = M.j("wcpDraft")[pi]; m = M.mark(); M.A.run("wcpSave()"); await M.flush();
  ok(pk.pts === 20 && pk.mine === 20 && M.since(m).filter(w => /^household/.test(w.path) || (w.keys || []).some(k => /^household/.test(k))).length === 0, "a re-run keeps her 20 (counted as hers) and writes nothing", [pk.pts, pk.mine, M.since(m).map(w => w.op + " " + w.path + " " + (w.keys || []).join())]);
  M.A.run("wcpGo('pets')"); const again = M.j("wcpDraft");
  ok(again.length === 15 && again.every(r => r.saved) && again.find(r => r.id === "wt_pets_dog_am").label === "Feed Rex and Biscuit in the morning", "the pets screen comes back as saved (kinds, names, lines)");
  M.A.run("wcpPetKind('cat')"); M.A.run("wcpPetN('dog',-1)"); M.A.run("wcpPetNames('dog','Rex')");
  m = M.mark(); M.A.run("wcpSave()"); await M.flush(); const u3 = one(M, m), k3 = keysOf(u3);
  ok(!!u3 && k3.filter(k => /wt_pets_cat_/.test(k)).length === 10 && k3.filter(k => /wt_pets_cat_/.test(k)).every(k => /\/(status|verdict)$/.test(k)) && jobs(M)["wt_pets_cat_am"].status === "retired" && jobs(M)["wt_pets_cat_am"].verdict === "retire",
    "untick a kind: its 5 lines retired (status / verdict), never deleted", k3.filter(k => /cat/.test(k)));
  ok(jobs(M)["wt_pets_dog_am"].label === "Feed Rex in the morning" && jobs(M)["wt_pets_dog_walk"].label === "Walk Rex" && k3.filter(k => /wt_pets_dog_/.test(k)).every(k => /\/label$/.test(k)) && JSON.stringify(M.db.get("household/meta/setup/pets")) === JSON.stringify({ dog: { n: 1, names: "Rex", what: "" }, chicken: { n: 1, names: "", what: "" } }),
    "new names: the lines' words follow (\"Feed Rex in the morning\"), only the label written; her kinds updated", k3.filter(k => /dog/.test(k)));
  M.A.run("wcpGo('care:wren')"); M.A.run("wcpBack()");
  ok(M.A.run("wcOpen") === true && M.A.run("wcpOpen") === false && M.A.run("wcScr") === "room:bed2", "← Back on the first child: the last room's chores");
  M.A.run("wcClose()"); M.A.run("wcpGo('pets')"); M.A.run("wcpBack()"); ok(M.A.run("wcpScr") === "care:pip", "← Back on pets: the last child");
  m = M.mark(); M.A.run("wcpClose()"); ok(M.since(m).length === 0 && M.A.run("wcpOpen") === false, "Do this later: closes, writes nothing");
  // another device, mid-way: Wren saved, then stopped
  const R1 = await boot(MAPLE); await walkHome(R1, ["main"], [["kitchen"]]); await walkChores(R1); R1.A.run("wcpStart()"); R1.A.run("wcpSave()"); R1.A.run("wcpClose()"); await R1.flush();
  const R2 = await boot(MAPLE, { dev: "dev_b", tree: JSON.parse(JSON.stringify(R1.db.get(""))) });
  const rd = page(R2);
  ok(/🪥 Self-care and pets are partly set up\. Pick up where you left off\. Keep going/.test(rd), "another device: \"Self-care and pets are partly set up\" [Keep going]", rd.slice(0, 200));
  R2.A.run("wcpStart()"); ok(R2.A.run("wcpScr") === "care:oli" && R2.j("wcpDraft").every(r => r.who === "oli"), "…Keep going opens the next child (Oli), as saved");
  // dry-run
  const D = await boot(MAPLE, { dry: true }); await walkHome(D, ["main"], [["kitchen"]]); await walkChores(D);
  m = D.mark(); D.A.run("wcpStart()"); for (let i = 0; i < 4; i++) D.A.run("wcpSave()"); D.A.run("wcpPetKind('dog')"); D.A.run("wcpSave()"); await D.flush();
  ok(D.since(m).length === 0 && !D.db.get("household") && D.A.run("wcpScr") === "end", "?dryrun=1: the whole self-care and pets step runs on screen and writes nothing");

  // ── 5. no kids; no pets; a kid with no grade ──────────────────────────────────────────────────────────────────────
  console.log("5. No kids · no pets · a kid with no grade");
  const K = await boot(BIRCH); await walkHome(K, ["main"], [["kitchen"]]); await walkChores(K);
  const kd = page(K);
  ok(/Next: any animals\. Set up pets/.test(kd) && !/self-care|child/i.test(kd), "no kids: the door says \"Next: any animals\" [Set up pets] — no self-care", kd.slice(0, 200));
  K.A.run("wcpStart()"); ok(K.A.run("wcpScr") === "pets" && JSON.stringify(K.j("wcpSeq()")) === '["pets"]', "…straight to the pets screen (no self-care screen)");
  m = K.mark(); K.A.run("wcpSave()"); await K.flush();
  ok(JSON.stringify(keysOf(one(K, m))) === (NFREC ? '["household/meta/setup/passed/pets","household/meta/setup/step"]' : '["household/meta/setup/step"]') && K.db.get("household/meta/setup/step") === "grownups" && !K.db.get("household/jobs"), "no kids, no animals: Next writes the step only (→ grownups) — straight through");
  K.A.run("wcpGo('pets')"); K.A.run("wcpPetKind('dog')"); const kp = K.j("wcpDraft");
  ok(kp.length === 6 && kp.every(r => r.who === "mom" && !r.on && r.pts === 0 && r.slot === ""), "no kids, a dog: every line to the grown-up, unticked, no stars, no kid list", kp.map(r => r.who + (r.on ? "" : "(off)")));
  ok(!/⭐|kid|grade|school|child/i.test(textOf(draw(K, HH("review")))), "…no kid, star, grade or school word on the screen");
  K.A.run("wcpTick(0)"); K.A.run("wcpSave()"); await K.flush(); const kj = jobs(K)["wt_pets_dog_am"] || {};
  ok(kj.who === "mom" && kj.src && kj.src.kind === "momChore" && kj.slot === "" && kj.pts === 0 && Object.keys(jobs(K)).length === 1, "ticked for her: one Mom row (src momChore, no slot, 0 ⭐)", kj);
  const A2 = await boot(ASPEN); await walkHome(A2, ["main"], [["kitchen"]]); await walkChores(A2); A2.A.run("wcpStart()");
  ok(A2.j("wcpDraft").map(r => r.label).join("|") === "Brush your teeth|Get dressed|Wash your face and hands|Brush your hair|Take your vitamins|Bath or shower|Put on pajamas|Brush your teeth", "4th grade (Juno): the 3rd–5th steps");
  A2.A.run("wcpSave()"); const bt = textOf(draw(A2, HH("review")));
  ok(A2.A.run("wcpScr") === "care:bo" && A2.j("wcpDraft").length === 0 && /Add Bo's grade so the right steps can be suggested\. You can add your own below\. Open the Family page/.test(bt), "a kid with no grade: no steps suggested, a button to the Family page, ＋ Another step still there", bt.slice(0, 300));
  m = A2.mark(); A2.A.run("wcpSave()"); await A2.flush();
  ok(JSON.stringify(keysOf(one(A2, m))) === (NFREC ? '["household/meta/setup/passed/care:bo","household/meta/setup/step"]' : '["household/meta/setup/step"]') && careOf(A2, "bo").length === 0, "…Next writes his step only");
  A2.A.run("wcpSave()"); await A2.flush(); ok(A2.db.get("household/meta/setup/step") === "grownups" && !Object.keys(jobs(A2)).some(id => /^wt_pets_/.test(id)), "no animals ticked: no pet line; the step moves on");

  // ── 6. who never meets it; Howe and a family on the built-in rooms see exactly what they saw before ────────────────────
  console.log("6. Howe · a family on the built-in rooms · not Mom");
  const HB = await boot(undefined, { before: true }), HN = H;
  const views = ["review", "rooms", "room", "person", "week", "area", "today"];
  const same2 = (a, b) => views.filter(v => draw(a, HH(v)) !== draw(b, HH(v)));
  ok(same2(HN, HB).length === 0, "Howe: every Household page byte-identical before and after", same2(HN, HB));
  m = HN.mark(); ok(HN.A.run("wcpStart()") === undefined && HN.A.run("wcpGo('pets')") === undefined && HN.A.run("wcpSave()") === null && HN.A.run("wcpOpen") === false && HN.since(m).length === 0, "Howe: never shown; Start / Next do nothing and write nothing");
  const oldTree = { household: { jobs: { j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts: NOV } } } };
  const OLD = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB, roster: [kid("nora", "Nora", "3", "#1e3a5f")] };
  const OB = await boot(OLD, { before: true, tree: JSON.parse(JSON.stringify(oldTree)) }), ON = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same2(ON, OB).length === 0, "a family on the built-in rooms: every Household page byte-identical before and after", same2(ON, OB));
  m = ON.mark(); ON.A.run("wcpStart()"); ON.A.run("wcpGo('pets')"); ok(ON.A.run("wcpOpen") === false && ON.A.run("wcpSave()") === null && ON.since(m).length === 0, "…never shown, and nothing written");
  const NM = await boot(MAPLE); await walkHome(NM, ["main"], [["kitchen"]]); await walkChores(NM); NM.A.run("momModeActive=false; adminPinUnlocked=false;");
  m = NM.mark(); NM.A.run("wcpStart()"); ok(NM.A.run("wcpOpen") === false && NM.A.run("wcpSave()") === null && NM.since(m).length === 0 && NM.A.run("hsDoorHTML().html") === "", "not in Mom mode: no door; Start / Next do nothing");
  // wcpSave's own gate (as the hub's fault pass asked of slice 8, 2026-12-01): the screen is never drawn for these, but force it open
  // anyway — Next on a child's screen and on pets, and every tap, write nothing and change nothing saved
  for (const [nm, B] of [["Howe", HN], ["a home on the built-in rooms", ON], ["not in Mom mode", NM]]) {
    const hd = JSON.stringify(B.j("householdData")); m = B.mark();
    B.A.run("wcpOpen=true; wcpScr='care:" + (B === HN ? "lincoln" : B === ON ? "nora" : "wren") + "'; wcpEdit=-1; wcpPets={}; wcpDraft=[{id:'wt_care_morning_gate_probe',emoji:'⭐',label:'Gate probe',who:'mom',slot:'morning',cad:'daily',minutes:2,pts:0,area:'health',on:true,saved:false}];");
    const r = B.A.run("wcpSave()"); B.A.run("wcpTick(0)"); B.A.run("wcpSetWhen(0,'evening')"); B.A.run("wcpSetCad(0,'wk:2')"); B.A.run("wcpMin(0,1)"); B.A.run('wcpOwnAdd("Gate probe two")'); B.A.run("wcpTick(0)");
    B.A.run("wcpScr='pets'"); B.A.run("wcpPetKind('dog')"); B.A.run("wcpPetN('dog',1)"); B.A.run("wcpPetNames('dog','Rex')"); B.A.run("wcpPetKind('other')"); B.A.run("wcpPetWhat('goats')"); B.A.run("wcpSetWho(0,'dad')"); B.A.run("wcpSetWho(0,'" + (B === HN ? "lincoln" : B === ON ? "nora" : "wren") + "')"); B.A.run("wcpStars(0,5)");
    const r2 = B.A.run("wcpSave()"); await B.flush();
    ok(r === null && r2 === null && B.since(m).length === 0 && JSON.stringify(B.j("householdData")) === hd, nm + ": the self-care and pets screens forced open — Next and every tap write nothing and change nothing saved (wcpSave's own gate)", B.since(m).map(w => w.op + " " + w.path + " " + (w.keys || []).slice(0, 3).join()));
    B.A.run("wcpOpen=false; wcpDraft=null; wcpPets=null; wcpEdit=-1; wcpScr='';");
  }
  const NB = await boot(MAPLE, { before: true }), NN = await boot(MAPLE);
  for (const B of [NB, NN]) { await walkHome(B, ["main"], [["kitchen"]]); B.A.run("wcStart()"); B.A.run("wcSave()"); }
  ok(textOf(draw(NN, HH("review"))) === textOf(draw(NB, HH("review"))), "mid-way through the chores step, the screen is the same before and after (slice 9 shows nothing until the chores step is done)");

  // ── 7. the self-care screen is byte-identical with and without the shared stars row (NFSTARS), on screen and in what it saves ───
  console.log("7. Self-care with the shared ⭐ row");
  const SB = path.join(TMP, "house_nostars.js"); fs.writeFileSync(SB, process.env.NFSTARS_BEFORE_HOUSE ? fs.readFileSync(process.env.NFSTARS_BEFORE_HOUSE, "utf8") : stripStars(HSRC));   // NFSTARS_BEFORE_HOUSE: main's house.js before the stars − / + (f30cc23c), for a fault run
  const Z = [await boot(MAPLE, { house: SB }), await boot(MAPLE)], zs = [], zj = [];
  for (const B of Z) { await walkHome(B, ["main"], [["kitchen"]]); await walkChores(B); B.A.run("wcpStart()"); const sh = [];
    for (let q = 0; q < 10; q++) { B.A.run("wcpOpenLine(" + q + ")"); sh.push(draw(B, HH("review"))); B.A.run("wcpOpenLine(" + q + ")"); }
    B.A.run("wcpStars(0,5)"); B.A.run("wcpStars(4,15)"); B.A.run("wcpStars(4,-5)"); B.A.run("wcpOpenLine(4)"); sh.push(draw(B, HH("review"))); B.A.run("wcpSave()"); await B.flush(); zs.push(sh); zj.push(JSON.stringify(B.db.get("household/jobs"))); }
  ok(zs[0].length === 11 && zs[0].every((h, q) => h === zs[1][q]) && /STARS/.test(zs[1][10]), "self-care: every tapped line and a starred one draw byte-identical with and without the shared row", zs[0].map((h, q) => h === zs[1][q]));
  ok(zj[0] === zj[1] && /"pts":10/.test(zj[1]), "…and Next saves the same rows, byte for byte (stars included)");

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });
