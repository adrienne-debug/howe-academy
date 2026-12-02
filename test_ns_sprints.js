// 🧮 NSSPRINT — card sprints use the number skills (number sense slice 3, step 5 of PLAN_number_sense_2026-11-25.md §6a; her
// "Yes, start them", 2026-12-01: "sprints pick their number cards from the one source, the way games now do"). For a kid ON the
// 🧮 Math Fluency Path, a path card (or a Numbers 21–100 pack card) stays in a card sprint only when its skill (NSSOURCE strand)
// comes in the speed form; every other card is kept; a sprint the rule would empty keeps today's list.
// Runs the WHOLE app (index.html's main script) in the demo-week sandbox, twice: this tree, and the baseline = this tree minus
// the feature (the NSSPRINT block cut out, every hook line put back as it was). Made-up kids only:
//   k1 stage 1 + Letters · k3 stage 3 + Letters · k6 stage 6, all passed off + Letters · k8 stage 8, all passed off ·
//   kP stage 1 + pack cards 40 / 21 + a "120" that is not a pack card · kBig stage 3, Number Sense = only "Which is bigger?" ·
//   kOff the same cards as k6 (and k3's learning cards) but NOT on the path.
// Each also holds two cards still being learned (status "introduction"): a numeral and a "Which is bigger?".
// The sprints read: the drill pool (From drill items, 🗣 Mom says, every Sprint Plan drill track) and the unit's speed rounds.
// Checks: the hooks are exactly these lines; kOff and a family without the unit are byte for byte the baseline (pools, rounds,
// estimates and the three sprint pages); the same array for a kid off the path; the before/after per sprint; learning cards
// never reach a sprint; nothing is written.   run: node test_ns_sprints.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const HOOKS = [   // [the line with the hook, the line as it was]
  ["  const P=mastSprintPool(kid,o); return (typeof nsSprintItems===\"function\")?nsSprintItems(kid,P):P;   // 🧮 NSSPRINT",
   "  return mastSprintPool(kid,o);"],
  ["  const scoped=(typeof nsSprintScoped===\"function\"?nsSprintScoped:(_k,x)=>x)(masteryKid,items.filter(i=>i&&i.status!==\"introduction\"&&inScope(i.subject)),pool);   // 🧮 NSSPRINT",
   "  const scoped=items.filter(i=>i&&i.status!==\"introduction\"&&inScope(i.subject));"],
  ["    const scoped=(typeof nsSprintScoped===\"function\"?nsSprintScoped:(_k,x)=>x)(kid,items.filter(i=>i&&i.status!==\"introduction\"&&(scope?scope.includes(i.subject):(sprintDeck===\"__all__\"||i.subject===sprintDeck))),pool);   // 🧮 NSSPRINT",
   "    const scoped=items.filter(i=>i&&i.status!==\"introduction\"&&(scope?scope.includes(i.subject):(sprintDeck===\"__all__\"||i.subject===sprintDeck)));"],
  ["    (typeof nsSprintRounds===\"function\"?nsSprintRounds(kid,d.key,rounds):rounds).forEach(r=>{ const n=r.cards.filter(c=>ready(d.key,c.name)).length;   // 🧮 NSSPRINT",
   "    rounds.forEach(r=>{ const n=r.cards.filter(c=>ready(d.key,c.name)).length;"],
  ["    (typeof nsSprintRounds===\"function\"?nsSprintRounds(kid,d.key,rounds):rounds).forEach(r=>{ let m=0; r.cards.forEach(c=>{ m=Math.max(m,etaByName[c.name]||0); }); out[r.key]=m>0?Math.ceil(m):null; });   // 🧮 NSSPRINT",
   "    rounds.forEach(r=>{ let m=0; r.cards.forEach(c=>{ m=Math.max(m,etaByName[c.name]||0); }); out[r.key]=m>0?Math.ceil(m):null; });"]
];

console.log("── wiring ──");
const bA = IDX.indexOf("// NSSPRINT_START"), bB = IDX.indexOf("// NSSPRINT_END\n"), BLOCK = IDX.slice(bA, bB + "// NSSPRINT_END\n".length);
ok("one NSSPRINT block, right after NSGAMES_END", bA > 0 && IDX.split("// NSSPRINT_START").length === 2 && IDX.indexOf("// NSGAMES_END\n// NSSPRINT_START") > 0);
ok("the block quotes her yes, dated", /"Yes, start them", 2026-12-01/.test(BLOCK));
ok("every hook line is there exactly once (" + HOOKS.length + ")", HOOKS.every(h => IDX.split(h[0] + "\n").length === 2), HOOKS.filter(h => IDX.split(h[0] + "\n").length !== 2).map(h => h[0].slice(0, 60)));
ok("nothing else names the block's functions outside the block and the hooks", (() => {
  let o = IDX.replace(BLOCK, ""); HOOKS.forEach(h => { o = o.replace(h[0] + "\n", ""); }); return !/\b(nsSprintItems|nsSprintScoped|nsSprintRounds|_nsSprintKeep)\b/.test(o); })());
ok("it reuses the games' map (_nsgKidForms: each path the kid is on, 2026-12-01) and NSSOURCE's speed form — no second map", /_nsgKidForms\(kid\)/.test(BLOCK) && /NS_SURFACE_FORMS\.sprint/.test(BLOCK) && !/NS_STRAND_FORMS\[/.test(BLOCK));
const strip = s => { s = s.replace(BLOCK, ""); HOOKS.forEach(h => { s = s.replace(h[0] + "\n", () => h[1] + "\n"); }); return s; };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block or the hook lines", !NAMES.test(BLOCK) && HOOKS.every(h => !NAMES.test(h[0])));
ok("no Firebase write in the block or the hooks", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|db\.|firebase/.test(BLOCK + HOOKS.map(h => h[0]).join("\n")));
ok("no 🔀", BLOCK.indexOf("\u{1F500}") < 0);
ok("the baseline is main's lines: stripping gives back no NSSPRINT anywhere", strip(IDX).indexOf("NSSPRINT") < 0 && /nsGameItems/.test(strip(IDX)));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nssprints-"));
fs.writeFileSync(path.join(dir, "index.html"), strip(IDX));
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-01T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  return { dev, db };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
const FAM = {}; MFP.decks.forEach(d => (d.cards || []).forEach(c => { FAM[d.key + "|" + c.name] = c.family; }));
let seq = 0;
const card = (dk, name, def, tier, status) => { const it = { id: "c" + (seq++), subject: dk, type: dk.toLowerCase(), prompt: String(name), review_mode: "flash", status: status || "active", tier, placed: true, tally_dots: 5, next_due: 9 };
  if (def != null) it.answer = String(def); return it; };
function cardsTo(n, tier, keep) {
  const out = [];
  MFP.decks.forEach(d => (d.cards || []).forEach(c => { if (+c.stage > n || (keep && !keep(d.key, c))) return; out.push(card(d.key, c.name, c.def, tier)); }));
  return out;
}
const LEARNING = () => [card("Numbers", "15", null, "daily", "introduction"), card("Number Sense", "Which is bigger: 12 or 15?", 15, "daily", "introduction")];
const LETTERS = () => "ABCDEFGHIJKLMNOPQRSTUV".split("").map(p => card("Letters", p, null, "weekly"));
const PK = n => card("Numbers", n, null, "weekly");
const KIDS = {
  k1: [1, () => cardsTo(1, "weekly").concat(LETTERS(), LEARNING())],
  k3: [3, () => cardsTo(3, "weekly").concat(LETTERS(), LEARNING())],
  k6: [6, () => cardsTo(6, "graduated").concat(LETTERS(), LEARNING())],
  k8: [8, () => cardsTo(8, "graduated").concat(LEARNING())],
  kP: [1, () => cardsTo(1, "weekly").concat([PK("40"), PK("21"), PK("120")], LETTERS(), LEARNING())],
  kBig: [3, () => cardsTo(3, "weekly", (dk, c) => dk !== "Number Sense" || c.family === "Bigger").concat(LETTERS())],
  kOff: [0, () => cardsTo(6, "graduated").concat(LETTERS(), LEARNING())]
};
function setup(W, opt) {
  opt = opt || {}; seq = 0;
  const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
  for (const k in KIDS) { md[k] = KIDS[k][1](); md[k + "_settings"] = { gate_tier: "weekly", sprint_default: true }; }
  md.history = {};
  Object.keys(us).forEach(k => delete us[k]);
  if (!opt.noUnit) {
    const u = JSON.parse(JSON.stringify(MFP)); u.enrolled = {}; u.kidStage = {};
    for (const k in KIDS) { u.enrolled[k] = true; if (KIDS[k][0]) u.kidStage[k] = { stage: KIDS[k][0] }; }   // kOff: enrolled, no stage → not on the path
    us.math_fluency_path = u;
  }
  vm.runInContext("typeof _nsgMap!=='undefined'&&(_nsgMap=null)", W.dev.ctx);
}
const DECKS = ["__all__", "Numbers", "Counting", "Number Sense", "Math Facts", "Letters"];
function look(W, kid) {
  const d = W.dev; d.set("masteryKid", kid); d.set("sprintDeckScope", null);
  const md = d.get("masteryData"), o = { pool: {}, momsays: {}, drillHtml: {}, momHtml: {}, rounds: null, eta: null, unitHtml: "" };
  d.momOn();
  for (const dk of DECKS) {
    d.set("sprintDeck", dk); d.set("sprintSource", "drill");
    o.pool[dk] = d.fn("sprintDrillPool")(kid, md[kid], d.fn("mastDrillSettings")(), md.history).map(x => x.id).join(",");
    o.momsays[dk] = d.fn("msaysPool")(kid).map(x => x.id).join(",");
    o.drillHtml[dk] = d.fn("buildSprintFromDrillHtml")("#123456");
    d.set("msaysUI", null); o.momHtml[dk] = d.fn("buildSprintMomSaysHtml")("#123456");
  }
  const u = d.get("unitStudies").math_fluency_path;
  if (u) {
    o.rounds = d.fn("unitSprintRounds")(u, kid).map(r => ({ key: r.key, label: r.label, names: r.names, ready: r.ready, total: r.total, unlocked: r.unlocked, whole: r.whole }));
    o.eta = d.fn("unitSprintEtaDays")(u, kid);
    d.set("sprintSource", "unit"); d.set("sprintUnitId", "math_fluency_path"); d.set("sprintUnitKey", null);
    o.unitHtml = d.fn("buildSprintUnitHtml")("#123456");
  }
  d.set("sprintSource", "drill"); d.set("sprintDeck", "__all__");
  return o;
}
setup(NEW); setup(BASE);
const writes0 = NEW.db.log.length, bwrites0 = BASE.db.log.length;
const L = {}, B = {}; for (const k in KIDS) { L[k] = look(NEW, k); B[k] = look(BASE, k); }
const famCount = (W, k, ids) => { const md = W.dev.get("masteryData")[k], o = {}; ids.split(",").filter(Boolean).forEach(id => { const it = md.find(x => x.id === id);
  const f = it.subject === "Number Sense" || it.subject === "Math Facts" ? (FAM[it.subject + "|" + it.prompt] || it.subject + "?") : it.subject; o[f] = (o[f] || 0) + 1; }); return o; };
const dropped = (k, dk) => { const b = B[k].pool[dk].split(",").filter(Boolean), l = new Set(L[k].pool[dk].split(",").filter(Boolean)); return famCount(BASE, k, b.filter(x => !l.has(x)).join(",")); };
const cnt = s => s.split(",").filter(Boolean).length;
const rlab = rs => (rs || []).map(r => r.label + " " + r.ready + "/" + r.total + (r.unlocked ? " ✓" : ""));
const rdiff = k => { const b = rlab(B[k].rounds), l = rlab(L[k].rounds); return { gone: b.filter(x => l.indexOf(x) < 0), now: l.filter(x => b.indexOf(x) < 0) }; };
const NONSPEED_GROUPS = ["Bigger", "Halves & fourths", "Fifths & tenths", "Eighths", "Thirds & sixths", "Percent shortcuts", "Customary units", "Metric"];
const same4 = k => ["pool", "momsays", "drillHtml", "momHtml"].every(p => JSON.stringify(L[k][p]) === JSON.stringify(B[k][p]));
// Every path kid: the rounds that leave the list are exactly the non-speed families; each round left keeps its own cards and numbers
// except the two whole-deck rounds that held non-speed cards (All Number Sense, All Math Facts).
const roundsOk = k => { const gone = B[k].rounds.filter(r => !L[k].rounds.some(x => x.key === r.key)).map(r => r.label).sort();
  return JSON.stringify(gone) === JSON.stringify(NONSPEED_GROUPS.slice().sort()) &&
    L[k].rounds.every(r => ["All Number Sense", "All Math Facts"].indexOf(r.label) >= 0 || JSON.stringify(r) === JSON.stringify(B[k].rounds.find(x => x.key === r.key))); };

console.log("\n── kids the rule doesn't touch: byte for byte the baseline ──");
ok("a kid NOT on the path (enrolled, no stage; same cards as the stage-6 kid): every pool, Mom says, page, round and estimate is the baseline's",
  JSON.stringify(L.kOff) === JSON.stringify(B.kOff));
ok("for a kid not on the path the sprint gets the SAME array (nothing copied)", vm.runInContext("(()=>{ const a=masteryData.kOff; const r=[{cards:[{name:'Which is bigger: 3 or 7?'}]}]; return nsSprintItems('kOff',a)===a&&nsSprintScoped('kOff',a,a)===a&&nsSprintRounds('kOff','Number Sense',r)===r; })()", NEW.dev.ctx));
ok("a family without the unit: every kid's pools, Mom says and pages are the baseline's", (() => {
  setup(NEW, { noUnit: true }); setup(BASE, { noUnit: true });
  const r = Object.keys(KIDS).every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(BASE, k))); setup(NEW); setup(BASE); return r; })());
ok("every Letters card stays in every sprint for every kid", Object.keys(KIDS).every(k => DECKS.every(dk => {
  const md = NEW.dev.get("masteryData")[k], lt = ids => ids.split(",").filter(id => { const it = md.find(x => x.id === id); return it && it.subject === "Letters"; }).join();
  return lt(L[k].pool[dk]) === lt(B[k].pool[dk]) && lt(L[k].momsays[dk]) === lt(B[k].momsays[dk]); })));

console.log("\n── step 3: cards still being learned are never on a timer (before or after) ──");
ok("no learning card (status introduction) is in any drill pool or Mom says, in either world", Object.keys(KIDS).every(k => {
  const md = NEW.dev.get("masteryData")[k], intro = new Set(md.filter(i => i.status === "introduction").map(i => i.id));
  return DECKS.every(dk => [L[k].pool[dk], B[k].pool[dk], L[k].momsays[dk], B[k].momsays[dk]].every(s => s.split(",").every(id => !intro.has(id)))); }));
ok("no unit round with a learning card in it is unlocked, in either world", Object.keys(KIDS).every(k => {
  const md = NEW.dev.get("masteryData")[k], learn = new Set(md.filter(i => i.status === "introduction").map(i => i.subject + "|" + i.prompt));
  return [L[k].rounds, B[k].rounds].every(rs => (rs || []).every(r => !r.unlocked || r.names.every(n => !learn.has(r.key.split("|")[1] + "|" + n)))); }));

console.log("\n── what changes for a kid on the path (before → after) ──");
// k1: stage 1 — numerals + how many: all speed skills
ok("stage 1: every drill-pool sprint, Mom says and both pages are the baseline's (numerals and how-many are speed skills)", same4("k1"));
// The unit's speed rounds cover the WHOLE path (every stage; a round stays locked until every card in it is solid), so its
// non-speed rounds leave the list for any kid on the path — at stage 1 they are locked rounds the kid couldn't run yet.
ok("stage 1: unit speed rounds — the locked Bigger, fractions and units rounds leave the list; All Number Sense 86 → 76 cards, All Math Facts 724 → 615",
  roundsOk("k1") && rdiff("k1").now.join() === "All Number Sense 0/76,All Math Facts 0/615", rdiff("k1"));
ok("stage 1: the unit's 🔮 estimates lose exactly the left-out rounds' lines", (() => { const b = Object.keys(B.k1.eta), l = Object.keys(L.k1.eta);
  return JSON.stringify(b.filter(x => l.indexOf(x) < 0).map(x => x.split("|")[2]).sort()) === JSON.stringify(NONSPEED_GROUPS.slice().sort()) && l.every(x => b.indexOf(x) >= 0); })(),
  Object.keys(B.k1.eta).filter(x => !(x in L.k1.eta)));
ok("stage 1: the Numbers sprint holds 1–10 (10 cards) and Counting one–ten (10)", cnt(L.k1.pool.Numbers) === 10 && cnt(L.k1.pool.Counting) === 10);
// k3: stage 3 — Bigger (compare) is the one non-speed skill
ok("stage 3: the Number Sense sprint drops the 10 \"Which is bigger?\" cards, keeps the 38 One more / One less",
  JSON.stringify(dropped("k3", "Number Sense")) === '{"Bigger":10}' && cnt(B.k3.pool["Number Sense"]) === 48 && cnt(L.k3.pool["Number Sense"]) === 38, [dropped("k3", "Number Sense"), cnt(L.k3.pool["Number Sense"])]);
ok("stage 3: All decks drops the same 10, nothing else; Numbers, Counting and Letters unchanged",
  JSON.stringify(dropped("k3", "__all__")) === '{"Bigger":10}' && ["Numbers", "Counting", "Letters"].every(dk => L.k3.pool[dk] === B.k3.pool[dk]));
ok("stage 3: 🗣 Mom says follows the same pool", DECKS.every(dk => L.k3.momsays[dk] === L.k3.pool[dk]) && L.k3.momsays["Number Sense"] !== B.k3.momsays["Number Sense"]);
ok("stage 3: the sprint page's count reads 38, and its \"eligible\" chip matches it (was 48 and 48)",
  />38<\/span>/.test(L.k3.drillHtml["Number Sense"]) && /38 eligible/.test(L.k3.drillHtml["Number Sense"]) && /48 eligible/.test(B.k3.drillHtml["Number Sense"]));
ok("stage 3: unit speed rounds — the Bigger round (9 of 10 solid, one still learning) leaves the list with the locked fractions / units rounds; All Number Sense 47/86 → 38/76",
  roundsOk("k3") && rdiff("k3").gone[0] === "Bigger 9/10" && rdiff("k3").now.join() === "All Number Sense 38/76,All Math Facts 0/615", rdiff("k3"));
// k6: stage 6, passed off
ok("stage 6: Number Sense drops the 10 Bigger cards (86 → 76); Math Facts keeps all of + and − (facts race)",
  JSON.stringify(dropped("k6", "Number Sense")) === '{"Bigger":10}' && cnt(L.k6.pool["Number Sense"]) === 76 && L.k6.pool["Math Facts"] === B.k6.pool["Math Facts"] && cnt(L.k6.pool["Math Facts"]) > 0,
  [dropped("k6", "Number Sense"), cnt(L.k6.pool["Math Facts"])]);
ok("stage 6: \"All Number Sense\" unlocks — 85 of 86 before (one \"Which is bigger?\" still learning) → 76 of 76 after, every card in it solid",
  roundsOk("k6") && rdiff("k6").now.join() === "All Number Sense 76/76 ✓,All Math Facts 200/615" && L.k6.rounds.find(r => r.label === "All Number Sense").names.every(n => !/bigger/.test(n)), rdiff("k6"));
// k8: fractions and units drop too
const fr = ["Halves & fourths", "Fifths & tenths", "Eighths", "Thirds & sixths", "Percent shortcuts"], ms = ["Customary units", "Metric"];
ok("stage 8: Math Facts drops the fractions and units cards only; squares, powers, primes, signs and the facts stay",
  Object.keys(dropped("k8", "Math Facts")).sort().join() === fr.concat(ms).sort().join() && Object.keys(famCount(NEW, "k8", L.k8.pool["Math Facts"])).every(f => fr.concat(ms).indexOf(f) < 0),
  dropped("k8", "Math Facts"));
ok("stage 8: those families' unit rounds are left out", fr.concat(ms).every(f => B.k8.rounds.some(r => r.label === f) && !L.k8.rounds.some(r => r.label === f)));
// kP: the pack
ok("pack kid: 40 and 21 stay in the Numbers sprint (numerals race), and so does 120 (not a path card): every pool and page is the baseline's",
  L.kP.pool.Numbers === B.kP.pool.Numbers && cnt(L.kP.pool.Numbers) === 13 && same4("kP"));
ok("pack kid: the unit's rounds change exactly as for any stage-1 kid", roundsOk("kP") && JSON.stringify(rdiff("kP")) === JSON.stringify(rdiff("k1")));
ok("stage 8: the unit's rounds left are the same ones, and All Math Facts unlocks with 615 cards", roundsOk("k8") && rdiff("k8").now.join() === "All Number Sense 76/76 ✓,All Math Facts 615/615 ✓", rdiff("k8"));
// kBig: the rule would empty the Number Sense sprint
ok("never-empty: Number Sense holds only \"Which is bigger?\" cards → that sprint keeps today's list (10), and Mom says too",
  L.kBig.pool["Number Sense"] === B.kBig.pool["Number Sense"] && cnt(L.kBig.pool["Number Sense"]) === 10 && L.kBig.momsays["Number Sense"] === B.kBig.momsays["Number Sense"]);
ok("never-empty: the page for that sprint is the baseline's (count and chips)", L.kBig.drillHtml["Number Sense"] === B.kBig.drillHtml["Number Sense"]);
ok("never-empty, unit: that kid's \"All Number Sense\" round would only lose cards it doesn't hold → the Bigger round is left out, the deck keeps a round",
  !L.kBig.rounds.some(r => r.label === "Bigger") && L.kBig.rounds.some(r => r.label === "All Number Sense"));
ok("never-empty, unit: a deck whose every card is a non-speed card keeps all its rounds", vm.runInContext(
  "(()=>{ const r=[{label:'Bigger',cards:[{name:'Which is bigger: 3 or 7?'}]},{label:'All',cards:[{name:'Which is bigger: 3 or 7?'},{name:'Which is bigger: 8 or 5?'}]}]; return nsSprintRounds('k3','Number Sense',r)===r; })()", NEW.dev.ctx));
ok("a card the code doesn't know (another deck, a renamed family) is kept", vm.runInContext(
  "(()=>{ const a=[{subject:'Our Number Sense',prompt:'Which is bigger: 3 or 7?'},{subject:'Number Sense',prompt:'Which is bigger: 3 or 7?'}]; const o=nsSprintItems('k3',a); return o.length===1&&o[0].subject==='Our Number Sense'; })()", NEW.dev.ctx));

console.log("\n── nothing is written ──");
ok("no Firebase write from any of it (this tree and the baseline)", NEW.db.log.length === writes0 && BASE.db.log.length === bwrites0, NEW.db.log.slice(writes0).map(w => w.op + " " + w.path));

// The keep / drop table for the report.
console.log("\n── table: what each sprint keeps and drops (before → after) ──");
for (const k of ["k1", "k3", "k6", "k8", "kP", "kBig"]) {
  const row = DECKS.filter(dk => dk !== "Letters").map(dk => dk + " " + cnt(B[k].pool[dk]) + "→" + cnt(L[k].pool[dk]) + (cnt(B[k].pool[dk]) !== cnt(L[k].pool[dk]) ? " (drops " + JSON.stringify(dropped(k, dk)) + ")" : ""));
  console.log("  " + k + ": " + row.join(" · "));
  const rd = rdiff(k); if (rd.gone.length) console.log("      unit rounds: " + rd.gone.join(", ") + "  →  " + (rd.now.join(", ") || "(left out)"));
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
