// 🧮 MFP_NUM100 — Math Fluency Path stage "Numbers 21–100" (PLAN_number_sense_2026-11-25.md §1e B–C, §6b slice 2; her answer
// to Q9, 2026-11-30: "Yes, to 100"). Runs the real STARTER_UNITS block (MFP + UNIT_STAGES + STARTERUP) twice: as it is, and
// with the MFP_NUM100 block cut out (the baseline = the tree before this change). Fixture kids are made up (no family's names).
//  · the card list: Tens 30–100 first, then one decade per family (21–29 … 91–99), the crossing 29 → (30 known) → 31 kept in
//    order, ends at 100, no name the 1–20 cards already use, every name / family a legal database key;
//  · stage number 2.5: between 2 and 3, no saved stage number moves; ➡ after 2 offers it, ➡ after it offers 3;
//  · every other card, deck and stage is byte-for-byte the baseline's; a kid started on stage 1, 2, 6 gets the same cards as before;
//  · a kid started on 2.5 gets exactly its 80 cards in the bank, 3 learning; "knows Tens" puts the 8 tens on the ladder;
//  · a family that added the unit at version 1 gets STARTERUP's "＋ Add the new stages": only adds, no kid's list, stage or card;
//  · a check-up on 2.5 gets a key-safe id ("2_5"); a whole-number stage's id is unchanged.
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(process.env.UNITS_SRC || path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };

const a = src.indexOf("// STARTER_UNITS_START"), b = src.indexOf("// STARTER_UNITS_END");
const m0 = src.indexOf("// MFP_NUM100_START"), m1 = src.indexOf("// MFP_NUM100_END");
ok("MFP_NUM100 block once, inside STARTER_UNITS, right before _mfpEarlyDecks' comment", m0 > a && m1 > m0 && m1 < b && src.indexOf("// MFP_NUM100_START", m0 + 1) < 0
  && src.indexOf("function _mfpEarlyDecks(") > m1 && src.slice(m1, src.indexOf("function _mfpEarlyDecks(")).split("\n").length <= 6);
const block = src.slice(a, b);
const mBlock = src.slice(m0, m1 + "// MFP_NUM100_END".length);
const baseBlock = block.replace(mBlock, "").replace('starterVer:2,', 'starterVer:1,');

function world(blk, o) {
  o = o || {};
  const G = { masteryData: o.mastery || {}, currData: { subjects: {} }, writes: [], dry: false, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction() { return Promise.resolve({ committed: false }); } }; } };
  const api = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); }
    function mastGateChapter(){ return null; }
    ${blk}
    return { STARTER_UNITS, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, _unitStageRowsHtml,
      _ustCards, _ustFamilies, _ustStagesWithCards, suPending, suPlan };`)(G, db);
  const u = o.unit || api.STARTER_UNITS.math_fluency_path(); G.unitStudies[u.id] = u; api.u = u; api.G = G; return api;
}
function enroll(w, kid, stage, knows) {
  w.unitStageFormOpen("math_fluency_path", kid); w.unitStageFormSet("stage", String(stage));
  if (knows) w.unitStageFormSet("knows", knows);
  w.unitStageEnroll();
}
const J = v => JSON.stringify(v);
const NEW = world(block), OLD = world(baseBlock);
const deckOf = (u, k) => u.decks.find(d => d.key === k);

// ── the card list ──
const nums = deckOf(NEW.u, "Numbers").cards, s25 = nums.filter(c => c.stage === 2.5), names = s25.map(c => c.name);
const want = ["30", "40", "50", "60", "70", "80", "90", "100"];
for (let d = 20; d <= 90; d += 10) for (let n = d + 1; n <= d + 9; n++) want.push(String(n));
ok("stage 2.5 = 80 Numbers cards: the tens 30–100 first, then 21–29, 31–39 … 91–99", J(names) === J(want) && s25.length === 80, names);
ok("families in order: Tens 30–100, 21–29, 31–39 … 91–99 (9 each)", J(NEW._ustFamilies(NEW.u, 2.5)) === J(["Tens 30–100", "21–29", "31–39", "41–49", "51–59", "61–69", "71–79", "81–89", "91–99"])
  && ["21–29", "51–59", "91–99"].every(f => s25.filter(c => c.family === f).length === 9) && s25.filter(c => c.family === "Tens 30–100").length === 8);
ok("crossings kept together: 29 → 31 back to back, 30 already started before (a landmark), same for 39/41 … 89/91",
  [2, 3, 4, 5, 6, 7, 8].every(t => names.indexOf(t + "9") + 1 === names.indexOf((t + 1) + "1") && names.indexOf((t + 1) + "0") < names.indexOf(t + "9")));
ok("ends at 100: no number past 100, 100 is on the list", names.every(n => +n >= 21 && +n <= 100) && names.indexOf("100") >= 0);
ok("no name twice in the Numbers deck, none of 1–20 repeated", new Set(nums.map(c => c.name)).size === nums.length && !s25.some(c => +c.name <= 20));
ok("same flash card as 1–20: Numbers deck, flash mode, no back (the kid says it)", deckOf(NEW.u, "Numbers").mode === "flash" && s25.every(c => c.def === undefined));
ok("orders run on after 20 (21…100 → 21…100th card), the 1–20 orders unchanged", J(nums.map(c => c.order)) === J(Array.from({ length: 100 }, (_, i) => i + 1)));
ok("every name and family is a legal database key (no . # $ [ ] /)", s25.every(c => !/[.#$\[\]\/]/.test(c.name + c.family)));
ok("only the Numbers deck got cards", NEW.u.decks.every(d => d.key === "Numbers" || !d.cards.some(c => c.stage === 2.5)));

// ── stages ──
const st = NEW.u.stages.map(s => s.n);
ok("stages 1, 2, 2.5, 3 … 8 — 2.5 = Numbers 21–100, every other number where it was", J(st) === J([1, 2, 2.5, 3, 4, 5, 6, 7, 8]) && NEW.u.stages[2].label === "Numbers 21–100" && NEW.u.stages[2].weeklyFrom === 0);
ok("➡ order: 2 → 2.5 → 3", J(NEW._ustStagesWithCards(NEW.u).map(s => s.n)) === J([1, 2, 2.5, 3, 4, 5, 6, 7, 8]));
ok("starterVer 1 → 2 (a family's copy catches up by its own tap)", NEW.u.starterVer === 2 && OLD.u.starterVer === 1);

// ── baseline: everything else is the tree before this change ──
const strip = u => { const c = JSON.parse(J(u)); c.decks.forEach(d => { d.cards = d.cards.filter(x => x.stage !== 2.5); }); c.stages = c.stages.filter(s => s.n !== 2.5); delete c.starterVer; return c; };
const ob = JSON.parse(J(OLD.u)); delete ob.starterVer;
ok("baseline has no stage 2.5 and 20 Numbers cards", !OLD.u.stages.some(s => s.n === 2.5) && deckOf(OLD.u, "Numbers").cards.length === 20);
ok("every other card, deck, stage and field is byte-for-byte the baseline's", J(strip(NEW.u)) === J(ob));

// ── a kid already on a stage: the same cards as before ──
[[1, ""], [2, "6–10"], [6, "+ − · 10 family"], [7, ""]].forEach(([n, knows]) => {
  const wN = world(block), wO = world(baseBlock); enroll(wN, "kidx", n, knows); enroll(wO, "kidx", n, knows);
  const pick = w => ({ m: w.G.masteryData.kidx, b: w.G.masteryData.kidx_custom_items, s: w.G.masteryData.kidx_settings, wr: J(w.G.writes).replace(/"ts":\d+/g, "\"ts\":0") });
  ok("a kid started on stage " + n + " gets exactly what the baseline gives (cards, rungs, bank, settings, writes)", J(pick(wN)) === J(pick(wO)) && wN.G.masteryData.kidx.length > 0);
  const sN = wN.unitStageStatus(wN.u, "kidx"), sO = wO.unitStageStatus(wO.u, "kidx");
  if (n !== 2) ok("stage " + n + ": status and ➡ unchanged", J(sN) === J(sO));
  else ok("stage 2: status unchanged, ➡ now offers 2.5 · Numbers 21–100 (was 3 · More & less)", sN.total === sO.total && sN.on === sO.on && sN.next.n === 2.5 && sO.next.n === 3
    && /Start Stage 2\.5: Numbers 21–100/.test(wN._unitStageRowsHtml(wN.u, ["kidx"])));
});

// ── a kid started on the new stage ──
{ const w = world(block); enroll(w, "kidn", 2.5);
  const bank = w.G.masteryData.kidn_custom_items, it = w.G.masteryData.kidn;
  ok("started on 2.5: the bank gets exactly the 80 stage cards, in path order, nothing else", J(bank.map(x => x.cat + "|" + x.name)) === J(want.map(n => "Numbers|" + n)));
  ok("started on 2.5: 3 start learning (30, 40, 50), daily, no answer on the card", J(it.map(i => i.prompt)) === J(["30", "40", "50"]) && it.every(i => i.status === "introduction" && i.tier === "daily" && i.answer === undefined && i.subject === "Numbers"));
  ok("started on 2.5: flash mode, 3 at a time, the Numbers How-to note", w.G.masteryData.kidn_settings.cat_modes.Numbers === "flash" && w.G.masteryData.kidn_settings.cat_intro_max.Numbers === 3 && /What number is this/.test(w.G.masteryData.kidn_settings.cat_instructions_kid.Numbers));
  ok("started on 2.5: kidStage 2.5 written, no definitions written", w.G.writes.some(x => x[1] === "unitStudies/math_fluency_path/kidStage/kidn" && x[2].stage === 2.5) && !w.G.writes.some(x => /definitions/.test(x[1])));
  const s = w.unitStageStatus(w.u, "kidn"); const h = w._unitStageRowsHtml(w.u, ["kidn"]);
  ok("row: Stage 2.5 · Numbers 21–100, 0 of 80, ➡ Start Stage 3: More & less", s.total === 80 && s.learn === 3 && s.next.n === 3 && /Stage 2\.5 · Numbers 21–100/.test(h) && /Start Stage 3: More &amp; less/.test(h)); }
{ const w = world(block); enroll(w, "kidk", 2.5, "Tens 30–100"); const it = w.G.masteryData.kidk;
  ok("knows the tens: 30–100 on the ladder (8), 21, 22, 23 learning", it.filter(i => i.status === "active").map(i => i.prompt).join() === "30,40,50,60,70,80,90,100" && J(it.filter(i => i.status === "introduction").map(i => i.prompt)) === J(["21", "22", "23"])); }

// ── ➡ from 2 into 2.5, then 3 ──
{ const live = [];
  for (let n = 1; n <= 20; n++) live.push({ id: "k_" + n, subject: "Numbers", prompt: String(n), status: "active", tier: "monthly", placed: true, review_mode: "flash" });
  const w = world(block, { mastery: { kidm: live.slice(), kidm_custom_items: live.map(i => ({ cat: "Numbers", name: i.prompt })), kidm_settings: {} } });
  w.u.enrolled = { kidm: true }; w.u.kidStage = { kidm: { stage: 2, knows: "", subject: "", map: "", ts: 1 } };
  const before = J(live);
  w.unitStageMoveUp("math_fluency_path", "kidm");
  const it = w.G.masteryData.kidm;
  ok("➡ from 2: the 20 live cards untouched, 80 join the bank, 30/40/50 start", J(it.slice(0, 20)) === before && it.length === 23 && J(it.slice(20).map(i => i.prompt)) === J(["30", "40", "50"])
    && w.G.masteryData.kidm_custom_items.length === 100);
  ok("➡ from 2: kidStage → 2.5 (from 2)", w.u.kidStage.kidm.stage === 2.5 && w.u.kidStage.kidm.from === 2);
  w.unitStageMoveUp("math_fluency_path", "kidm");   // not ready → confirm() is undefined here, so it goes ahead
  ok("➡ from 2.5: More & less starts, the 2.5 cards stay", w.u.kidStage.kidm.stage === 3 && w.G.masteryData.kidm.filter(i => i.subject === "Numbers").length === 23 && w.G.masteryData.kidm.some(i => i.subject === "Number Sense")); }

// ── a family that added the unit before: ＋ Add the new stages (create-only) ──
{ const fam = OLD.STARTER_UNITS.math_fluency_path();   // the version-1 record a family saved
  fam.enrolled = { kidp: true, kidq: true }; fam.kidStage = { kidp: { stage: 2 }, kidq: { stage: 6 } };
  const mastery = { kidp: [{ id: "p1", subject: "Numbers", prompt: "12", status: "active" }], kidp_custom_items: [{ cat: "Numbers", name: "12" }],
    kidq: [{ id: "q1", subject: "Math Facts", prompt: "3+4", answer: "7", status: "active" }], kidq_custom_items: [{ cat: "Math Facts", name: "3+4" }] };
  const w = world(block, { unit: fam, mastery });
  const pend = w.suPending(fam);
  ok("the family's unit shows ＋ Add the new stages (80 new cards)", pend && pend.cards === 80 && pend.stages === 1);
  const P = w.suPlan("math_fluency_path", 1), paths = P.writes.map(x => x.path);
  ok("plan: 80 cards appended to the family's Numbers deck (indices 20–99), Stage 2.5 added, starterVer → 2", P.ok && paths.filter(p => /^unitStudies\/math_fluency_path\/decks\/0\/cards\/(\d+)$/.test(p) && +RegExp.$1 >= 20 && +RegExp.$1 <= 99).length === 80
    && P.writes.some(x => /\/stages\/8$/.test(x.path) && x.value.n === 2.5) && P.writes.some(x => /\/starterVer$/.test(x.path) && x.value === 2) && P.writes.length === 82, paths.slice(-4));
  ok("plan: no kid's list, card, stage or enrolment is written", !paths.some(p => /^mastery\//.test(p) || /kidStage|enrolled/.test(p)));
  ok("plan: the stage-2 kid gets them later (by ➡), the stage-6 kid wasn't given that stage", P.sum.kids.find(k => k.kid === "kidp").later.Numbers === 80 && P.sum.kids.find(k => k.kid === "kidq").notGiven.Numbers === 80);
  const w2 = world(block); ok("a family adding the unit now gets version 2 — no ＋ row", w2.suPending(w2.u) === null); }

// ── check-up ids ──
{ const ck = new Function(src.slice(src.indexOf("function ckSlug("), src.indexOf("\n", src.indexOf("function ckSlug("))) + "\nreturn ckSlug;")();
  ok("ckSlug: 2.5 → 2_5, 7 → 7, 10 → 10", ck(2.5) === "2_5" && ck(7) === "7" && ck(10) === "10");
  ok("both check-up ids put the stage through ckSlug", src.indexOf('const sid="checkup_"+ckSlug(f.unitId)+"_"+ckSlug(f.stage);') > 0
    && src.indexOf('const sid="checkup_"+ckSlug(F.unitId)+"_"+ckSlug(F.level)+(span?"-"+ckSlug(sess.stageTo):"")') > 0
    && src.indexOf('"_"+f.stage;') < 0); }

// ── nothing of one family ──
ok("the block names no family or child", !/howe|julian|lincoln|ellis|lucy|dewalt|caleb|taylor|kenzie|andrew|adrienne/i.test(mBlock.replace(/her answer|her words/g, "")));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
