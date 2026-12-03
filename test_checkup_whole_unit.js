// 🩺 CKWHOLE — a check-up for a unit WITHOUT stages (her words 2026-12-02: "she would also like them to like run through them once …
// as a checkup. Just once … And see what they know and what they get right. That would probably be with her, and for her to check
// right or wrong. And if they're wrong, then they would be left to be introduced in the unit for the kid to then be quizzed like a
// normal unit and to go into drills and study sessions.")
//   Runs the REAL code — the CHECKUP block, CKWHOLE, MST_ENGINE (mstSessions, mstPile), RS4K gate (mastBankEligible), PUTSCHED,
//   UNITTRACK, GATESTART, unitEnroll — over a made-up family (kids pip and wren) and made-up units:
//   · every card asked once, grouped by deck · Checks a day + Keep going · ✓ / 〰 / ✗ writes (targeted; none in dry run)
//   · ✗ stays in the list, no practice card, and IS started by the unit's normal start afterwards; ✓ / 〰 never start as new
//   · no kidStage · an enrolled kid's check-up skips cards already learning / known · Mom's three lists (kids see none)
//   · long fronts shrink · staged check-ups byte-for-byte the same as before (against the base commit's own code)
//   run: node test_checkup_whole_unit.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
// The baseline for the staged controls = THIS tree minus CKWHOLE (house rule — never another commit): the block removed and every
// line tagged CKWHOLE undone — a changed line gets its before-text back from the small pairs below, an added line is dropped.
const CKW_UNDO = [
  ['const F=((session.whole&&card.family!=null)?ckFamilies(cards).find(x=>x.fam===card.family&&x.cards.some(c=>c.name===card.name)):null)||ckFamilies(cards)', 'const F=ckFamilies(cards)'],
  ['((session.whole&&typeof ckwProgressText==="function")?ckwProgressText(p,cards):ckProgressText(p))', 'ckProgressText(p)'],
  ["'+((session.whole&&typeof ckwFrontCss===\"function\")?ckwFrontCss(String(c.name)):'font-size:64px')+';", "font-size:64px;"],
  ['if(Object.keys(iu).length) db.ref("mastery/"+kid).update(iu);', 'db.ref("mastery/"+kid).update(iu);']
];
function withoutCkwhole(src) {
  const a = src.indexOf("// CKWHOLE_START"), END = "// CKWHOLE_END\n", b = src.indexOf(END);
  if (a < 0 || b < a) throw new Error("no CKWHOLE block");
  const out = [], undone = [], dropped = [];
  (src.slice(0, a) + src.slice(b + END.length)).split("\n").forEach(l => {
    if (l.indexOf("CKWHOLE") < 0) { out.push(l); return; }
    const u = CKW_UNDO.find(x => l.indexOf(x[0]) >= 0);
    if (u) { out.push(l.replace(u[0], u[1]).replace(/   \/\/ 🩺 CKWHOLE.*$/, "")); undone.push(u[1]); } else dropped.push(l.trim().slice(0, 60));
  });
  return { src: out.join("\n"), undone, dropped };
}
const BASE = withoutCkwhole(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = x => JSON.stringify(x);
const LADDER = ["every_other_day", "weekly", "bi_weekly", "monthly", "graduated"];

function loader(src) {
  const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
  const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
  const ck = cut("// CHECKUP_START", "// CHECKUP_END") + (src.indexOf("// CKWHOLE_START") >= 0 ? cut("// CKWHOLE_START", "// CKWHOLE_END") : "");
  return ["famDefs", "famList", "famDoneN", "famTrack", "mastDrillSettings", "mastIntroMaxFor", "mastIsParked", "mastIsDue", "mastIsNeverDrill", "mastFullBank", "mastMintFromBank",
    "unitEnroll", "mhqSessDelete", "mastDefKeyOk", "ckSessionFilter", "_ustCards", "_ustStageDef", "_unitStagedEnrollPending", "_wrEnrollLocked", "ubUnchecked"].map(fn).join("\n") + "\n" +
    cut("// UNITTRACK_START", "// UNITTRACK_END") + "\n" + cut("// PUTSCHED_START", "// PUTSCHED_END") + "\n" + cut("// ── RS4K_GATE_START", "// ── RS4K_GATE_END") + "\n" +
    cut("// GATESTART_START", "// GATESTART_END") + "\n" + cut("// ── MST_ENGINE_START ──", "// ── MST_ENGINE_END ──") + "\n" + ck;
}
const CODE = loader(SRC);

// ── made-up units ───────────────────────────────────────────────────────────────────────────────
// "Word Lab": no stages, 3 decks, 20 cards. "because" is in two decks; the rule deck's fronts are sentences (rule cards).
function WORDLAB() {
  const deck = (key, extra, names) => Object.assign({ key, mode: "flip", cards: names.map((n, i) => Object.assign({ order: i + 1 }, typeof n === "string" ? { name: n } : n)) }, extra);
  return { id: "wordlab", title: "Word Lab", emoji: "🔤", decks: [
    deck("Prefixes", { introCap: 3 }, [{ name: "un-", def: "not" }, { name: "re-", def: "again" }, { name: "pre-", def: "before" }, { name: "dis-", def: "opposite of" }, { name: "mis-", def: "wrongly" }, { name: "sub-", def: "under" }, { name: "inter-", def: "between" }]),
    deck("Vocabulary", {}, [{ name: "because", def: "for the reason that" }, { name: "photosynthesis", def: "how plants make food" }, { name: "habitat", def: "where it lives" }, { name: "predator", def: "an animal that hunts" }, { name: "migrate", def: "move with the seasons" }, { name: "camouflage", def: "blending in" }, { name: "evaporate", def: "turn to vapor" }, { name: "fossil", def: "remains in rock" }]),
    deck("Sentences", { introCap: 2 }, [{ name: "A sentence starts with a capital letter.", def: "Capital first." }, { name: "A question ends with a question mark.", def: "Use ?" }, { name: "because", def: "a joining word" }, { name: "Commas separate items in a list.", def: "a, b, and c" }, { name: "A proper noun names one special thing.", def: "Capital letter." }])
  ] };
}
// A staged control unit (made-up × facts, two families) — check-ups there must behave exactly as before.
function FACTS() {
  const cards = []; let o = 0;
  [3, 4].forEach(n => { for (let k = 2; k <= 9; k++) cards.push({ family: "× " + n + "s", name: n + "×" + k, def: String(n * k), stage: 1, order: ++o }); });
  return { id: "factlab", title: "Fact Lab", stages: [{ n: 1, label: "Times tables" }], decks: [{ key: "Math Facts", mode: "flash", introCap: 3, cards }] };
}

function world(src, o) {
  o = o || {}; const writes = [], toasts = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite,
    masteryKid: null, MAST_BANK_MAP: {}, unitStudies: { wordlab: WORDLAB(), factlab: FACTS() },
    masteryData: { pip: [], pip_custom_items: [], pip_settings: { ladder: LADDER, auto_pull: true }, wren: [], wren_custom_items: [], wren_settings: { ladder: LADDER, auto_pull: true } },
    rulesData: { familyBlocks: {} }, famProgress: {}, cbTodayISO: () => "2026-12-02",
    fbArr: x => Array.isArray(x) ? x : (x && typeof x === "object" ? Object.keys(x).sort().map(k => x[k]) : x),
    MAST_TIER_ORDER: ["daily", "every_other_day", "every_third_day", "weekly", "bi_weekly", "monthly", "learned", "graduated"],
    MAST_TIER_INT: { daily: 1, every_other_day: 2, every_third_day: 3, weekly: 5, bi_weekly: 10, monthly: 20, learned: 60, graduated: null },
    mastKnowledgeType: i => i && i.knowledge_type, famLessonMap: () => null,
    currData: { subjects: {} }, lidStamped: () => true, lidDoneIdx: () => new Set(),
    mastCustomDef: () => "", mastGetDef: () => "", mastGetVisual: () => null, MAST_ANIMAL_EMOJI: {},
    mastUniqueId: (items, b) => { const ids = new Set(items.map(i => i && i.id)); if (!ids.has(b)) return b; let n = 2; while (ids.has(b + "_" + n)) n++; return b + "_" + n; },
    mastGetPrintNum: () => 100, mastStampNextDue: (item, items, tier, pn) => { item.next_due = pn + (tier === "monthly" ? 20 : 1); },
    DAYKEY: "20261202", mstTodayKey: () => ctx.DAYKEY, MOM: true, momHere: () => ctx.MOM, DRY: !!o.dry, _dryRun: () => ctx.DRY,
    gwShowToast: m => toasts.push(m), _mastRe: () => {}, renderAll: () => {}, renderUnits: () => {}, alert: () => {},
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), haKeys: x => x,
    HA_LS: { setItem() {}, getItem() { return null; } }, document: { getElementById: () => null },
    weekData: { tasks: [] }, dbg: () => {}, mhqKid: "pip", mhqSessionRows: () => [], confirm: () => true, setInterval: () => 0, clearInterval: () => {},
    db: { ref: p => ({ set: v => writes.push(["set", p, J(v)]), update: v => writes.push(["update", p, J(v)]), remove: () => writes.push(["remove", p]), transaction: () => writes.push(["tx", p]) }) } };
  vm.createContext(ctx);
  vm.runInContext(src === SRC ? CODE : loader(src), ctx);
  return { ctx, writes, toasts, M: ctx.masteryData };
}
const tap = (w, r) => w.ctx.ckTap(r);
const RUN = w => vm.runInContext("ckRun", w.ctx);   // a top-level let lives in the script, not on ctx
const noRun = w => vm.runInContext("ckRun = null", w.ctx);
const itemOf = (w, kid, deck, name) => (w.M[kid] || []).find(i => i && i.subject === deck && i.prompt === name) || null;
const inBank = (w, kid, deck, name) => (w.M[kid + "_custom_items"] || []).some(b => b && b.cat === deck && b.name === name);
const front = w => { const q = w.ctx.ckPlan(w.ctx.ckCards(w.sess()), w.sess(), w.ctx.ckState(w.kid, w.sid)); return w.ctx.ckMix(q.queue, w.kid, w.sid, w.ctx.ckDayKey(), false)[0]; };
// Grade every asked card by a rule (name → c | s | m), day after day, using Keep going like Mom.
function runAll(w, rule) {
  let guard = 0;
  while (guard++ < 200) {
    const s = w.sess(), p = w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState(w.kid, w.sid)); if (p.complete) return;
    if (!RUN(w)) { w.ctx.ckStart(w.kid, w.sid, 0); if (!RUN(w) || !w.ctx.ckTodayLeft(s, w.ctx.ckState(w.kid, w.sid), w.ctx.ckDayKey(), RUN(w).extra)) { noRun(w); w.ctx.DAYKEY = String(+w.ctx.DAYKEY + 1); continue; } }
    const f = front(w); tap(w, rule(f.card.name, f.card._dk));
  }
  throw new Error("runAll did not finish");
}
function startWhole(w, kid, perDay) { const sid = w.ctx.ckwCreate("wordlab", kid, perDay); w.kid = kid; w.sid = sid; w.sess = () => w.ctx.ckSession(kid, sid); return sid; }

// The outcome rule used below: these are known, these took a moment, the rest missed.
const KNEW = new Set(["un-", "re-", "habitat", "predator", "fossil", "A sentence starts with a capital letter."]);
const SLOW = new Set(["pre-", "migrate", "Commas separate items in a list."]);
const RULE = n => KNEW.has(n) ? "c" : SLOW.has(n) ? "s" : "m";

console.log("── 1 · a unit with no stages gets a check-up over every card, once, grouped by deck ──");
{
  const w = world(SRC); const u = w.ctx.unitStudies.wordlab;
  const rows = w.ctx.ckwRowsHtml(u, ["pip", "wren"], x => String(x));
  ok("the unit page offers “🩺 Check-up first (every card once)” for each kid (Mom)", (rows.match(/Check-up first \(every card once\)/g) || []).length === 2, rows.slice(0, 300));
  const sid = startWhole(w, "pip", 10);
  ok("the session id is checkup_wordlab_whole", sid === "checkup_wordlab_whole", sid);
  const s = w.sess();
  ok("mstSessions keeps whole / missTo / untested all", s && s.whole === true && s.missTo === "bank" && s.untested === "all" && s.perDay === 10, s);
  const cards = w.ctx.ckCards(s);
  ok("all 20 cards, each once", cards.length === 20 && new Set(cards.map(c => c._dk + "|" + c.name)).size === 20, cards.length);
  const fams = w.ctx.ckFamilies(cards).map(F => F.fam + ":" + F.cards.length);
  ok("grouped by deck, in deck order: Prefixes 7 · Vocabulary 8 · Sentences 5", J(fams) === J(["Prefixes:7", "Vocabulary:8", "Sentences:5"]), fams);
  ok("“because” is asked in both decks it is in", cards.filter(c => c.name === "because").map(c => c._dk).join() === "Vocabulary,Sentences");
  const p = w.ctx.ckPlan(cards, s, w.ctx.ckState("pip", sid));
  ok("the plan asks all 20 (no quick-check shortcut)", p.queue.length === 20 && !p.complete, p.queue.length);
  ok("no kidStage is written (the unit stays unstaged)", !w.writes.some(x => /kidStage/.test(x[1])) && !u.kidStage, w.writes.map(x => x[1]));
  ok("the kid is enrolled", u.enrolled && u.enrolled.pip === true && w.writes.some(x => x[0] === "set" && x[1] === "unitStudies/wordlab/enrolled/pip"));
  ok("all 20 cards are in the kid's list (bank)", WORDLAB().decks.every(d => d.cards.every(c => inBank(w, "pip", d.key, c.name))));
  ok("NO card is started as learning before the check-up asks it", w.M.pip.length === 0, w.M.pip);
  ok("the session record is one targeted set", w.writes.filter(x => /_sessions/.test(x[1])).map(x => x[0] + " " + x[1]).join() === "set mastery/pip_sessions/checkup_wordlab_whole");
  ok("every write is a targeted path (no whole mastery/<kid> or settings set)", w.writes.every(x => x[1] !== "mastery/pip" || x[0] === "update") && !w.writes.some(x => x[0] === "set" && /^mastery\/pip(_settings|_custom_items)?$/.test(x[1])));
  ok("a second start for the same kid and unit is refused", w.ctx.ckwCreate("wordlab", "pip", 10) === null);
  const rows2 = w.ctx.ckwRowsHtml(u, ["pip", "wren"], x => String(x));
  ok("the page now shows pip's check-up and still offers wren's", /Pip · Check-up: 0 of 20 cards asked/.test(rows2) && /Check-up first \(every card once\) · Wren/.test(rows2), rows2.slice(0, 400));
  ok("…with the schedule hint (it isn't on the schedule yet)", /Put it on the schedule: \+ Add Subject → Daily → Study session/.test(rows2));
}

console.log("\n── 2 · Checks a day and Keep going ──");
{
  const w = world(SRC); startWhole(w, "pip", 10);
  w.ctx.ckStart("pip", w.sid, 0);
  for (let i = 0; i < 10; i++) tap(w, "c");
  ok("10 a day: the sitting ends after 10", RUN(w) === null);
  const h = w.ctx.ckRenderHtml("pip", w.sess());
  ok("the screen offers “Keep going · 5 more”", /Keep going · 5 more/.test(h) && /Today’s check-up is done ✓/.test(h), h.slice(-300));
  ok("the progress line counts cards: 10 of 20 cards asked · 0 to learn", /10 of 20 cards asked · 0 to learn/.test(h));
  w.ctx.ckStart("pip", w.sid, 5);
  for (let i = 0; i < 5; i++) tap(w, "c");
  ok("Keep going gives exactly 5 more", RUN(w) === null && w.ctx.ckState("pip", w.sid).day[w.ctx.DAYKEY] === 15);
  const w2 = world(SRC); startWhole(w2, "pip", 5); w2.ctx.ckStart("pip", w2.sid, 0); for (let i = 0; i < 5; i++) tap(w2, "c");
  ok("Checks a day 5 → the sitting ends after 5", RUN(w2) === null && w2.ctx.ckState("pip", w2.sid).day[w2.ctx.DAYKEY] === 5);
}

console.log("\n── 3 · what each tap writes ──");
{
  const w = world(SRC); startWhole(w, "pip", 10); w.writes.length = 0;
  const pick = n => { const s = w.sess(); const q = w.ctx.ckMix(w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState("pip", w.sid)).queue, "pip", w.sid, w.ctx.DAYKEY, false); return q.findIndex(x => x.card.name === n); };
  // Tap the front card by its outcome; find one of each kind first.
  w.ctx.ckStart("pip", w.sid, 0);
  const res = {};
  for (let i = 0; i < 10; i++) { const f = front(w); const r = i === 0 ? "c" : i === 1 ? "s" : "m"; const before = w.writes.length; tap(w, r); res[r] = res[r] || { card: f.card, writes: w.writes.slice(before) }; }
  const c = res.c, s = res.s, m = res.m;
  const ic = itemOf(w, "pip", c.card._dk, c.card.name), is = itemOf(w, "pip", s.card._dk, s.card.name), im = itemOf(w, "pip", m.card._dk, m.card.name);
  ok("✓ → a known card (active, graduated)", ic && ic.status === "active" && ic.tier === "graduated", ic);
  ok("〰 → known with the monthly look-back (active, monthly, a due day)", is && is.status === "active" && is.tier === "monthly" && is.next_due === 120, is);
  ok("✗ → NO card at all (nothing to practise)", im === null, im);
  ok("✗ → still in the kid's list", inBank(w, "pip", m.card._dk, m.card.name));
  ok("✗ → the answer is kept as a miss in the check-up", w.ctx.ckState("pip", w.sid).f[w.ctx.ckSlug(m.card._dk)].a[w.ctx.ckSlug(m.card.name)].r === "m");
  ok("✗ writes only the check-up's own state (its deck's answers + the day count) — no card", m.writes.length === 2 && m.writes.every(x => /^mastery\/pip_checkup\//.test(x[1])), m.writes);
  ok("✓ writes the one card (update of its index) + the deck's state + the day count", c.writes.some(x => x[0] === "update" && x[1] === "mastery/pip") && c.writes.some(x => x[1] === "mastery/pip_checkup/" + w.sid + "/f/" + w.ctx.ckSlug(c.card._dk)) && c.writes.some(x => x[1] === "mastery/pip_checkup/" + w.sid + "/day/" + w.ctx.DAYKEY), c.writes);
  ok("no tap ever writes a whole node", w.writes.every(x => x[0] !== "set" || /\/(f|day)\//.test(x[1]) || /\/fin$/.test(x[1])), w.writes.filter(x => x[0] === "set"));
  ok("no practice card exists for any ✗ in this sitting", w.M.pip.every(i => i.status !== "introduction"), w.M.pip.map(i => i.prompt + ":" + i.status));
}

console.log("\n── 3b · a card she knew comes out in the unit's own card shape (one maker with the normal start) ──");
{
  const w = world(SRC); startWhole(w, "pip", 20);
  const calls = []; const real = w.ctx.ckwMakeCard;
  w.ctx.ckwMakeCard = function (kid, dk, c, items) { calls.push(dk + "|" + c.name); return real(kid, dk, c, items); };   // spy: every card this check-up mints
  const want = { "A sentence starts with a capital letter.": "c", "Commas separate items in a list.": "s", "habitat": "c", "fossil": "s" };
  runAll(w, n => want[n] || "m");
  const rc = itemOf(w, "pip", "Sentences", "A sentence starts with a capital letter."), rs = itemOf(w, "pip", "Sentences", "Commas separate items in a list.");
  ok("✓ rule card: recite, the rule as its answer, type card, unitEnroll's id (pip_u_senten_1)", rc && rc.review_mode === "recite" && rc.answer === "Capital first." && rc.type === "card" && rc.id === "pip_u_senten_1" && rc.status === "active" && rc.tier === "graduated", rc);
  ok("〰 rule card: recite, the rule as its answer, type card, pip_u_senten_4, monthly", rs && rs.review_mode === "recite" && rs.answer === "a, b, and c" && rs.type === "card" && rs.id === "pip_u_senten_4" && rs.tier === "monthly", rs);
  const hp = itemOf(w, "pip", "Vocabulary", "habitat"), fo = itemOf(w, "pip", "Vocabulary", "fossil");
  ok("✓ plain card: flash, NO answer on the card (its back is in definitions), pip_u_vocabu_3", hp && hp.review_mode === "flash" && !("answer" in hp) && hp.type === "card" && hp.id === "pip_u_vocabu_3" && w.M.pip_settings.definitions.habitat === "where it lives", hp);
  ok("〰 plain card: the same, monthly (pip_u_vocabu_8)", fo && fo.review_mode === "flash" && !("answer" in fo) && fo.id === "pip_u_vocabu_8" && fo.tier === "monthly", fo);
  ok("known cards still say where they came from (ckFrom, ckLast)", [rc, rs, hp, fo].every(i => i.ckFrom === w.sid && i.ckLast && i.ckLast.r));
  const started = w.M.pip.filter(i => i.status === "introduction");
  ok("the ✗ cards the normal start began went through the same maker", started.length > 0 && started.every(i => calls.indexOf(i.subject + "|" + i.prompt) >= 0), { calls, started: started.map(i => i.prompt) });
  ok("…and so did every known card (4 known + the started ✗ cards = every call)", calls.length === 4 + started.length, calls);
  const keys = i => Object.keys(i).filter(k => ["status", "tier", "tally_dots", "placed", "next_due", "ckFrom", "ckLast"].indexOf(k) < 0).sort().join();
  const vs = started.find(i => i.subject === "Vocabulary");
  ok("a ✓ card and a started ✗ card of one deck have the same fields", vs && keys(hp) === keys(vs), { known: keys(hp), started: vs && keys(vs) });
  ok("every id is unique", new Set(w.M.pip.map(i => i.id)).size === w.M.pip.length);
}

console.log("\n── 4 · dry run writes nothing ──");
{
  const w = world(SRC, { dry: true }); startWhole(w, "pip", 10);
  runAll(w, RULE);
  ok("dry run: the whole check-up, start to finish, writes nothing", w.writes.length === 0, w.writes.slice(0, 5));
  ok("…though it still works in memory (finished, cards started)", !!w.ctx.ckState("pip", w.sid).fin && w.M.pip.some(i => i.status === "introduction"));
}

console.log("\n── 5 · while it runs, the unit hands out no new cards; ✗ cards start afterwards, ✓ / 〰 never ──");
{
  const w = world(SRC); startWhole(w, "pip", 10);
  // a Daily Study session the kid already has (owns every deck)
  w.M.pip_sessions.ds = { name: "Daily Study", emoji: "📚", kind: "all", who: "solo", newPerDay: 5, focusDecks: 0, maxCards: 0, mixInAt: "weekly", handOffAt: "bi_weekly", order: "bank" };
  const unitNew = () => w.ctx.mstPile("pip", "ds", 100, null).newNames.filter(n => n.deck !== "Birds").map(n => n.deck + "|" + n.name);   // Birds = a deck outside the unit
  ok("during: mastBankEligible gives nothing from the unit's decks", ["Prefixes", "Vocabulary", "Sentences"].every(d => w.ctx.mastBankEligible("pip", d).length === 0));
  ok("during: a study session starts no new unit card", unitNew().length === 0, unitNew());
  ok("during: a deck from outside the unit is not held", (w.M.pip_custom_items.push({ cat: "Birds", name: "wren" }), w.ctx.mastBankEligible("pip", "Birds").join() === "wren"));
  w.ctx.ckStart("pip", w.sid, 0); for (let i = 0; i < 4; i++) tap(w, front(w).card.name === "habitat" ? "c" : RULE(front(w).card.name));
  ok("half-way: still held", w.ctx.mastBankEligible("pip", "Vocabulary").length === 0 && unitNew().length === 0, { e: w.ctx.mastBankEligible("pip", "Vocabulary"), n: unitNew() });
  noRun(w); w.writes.length = 0;
  runAll(w, RULE);
  const st = w.ctx.ckState("pip", w.sid);
  ok("finished → a fin marker, one targeted set", !!st.fin && w.writes.some(x => x[0] === "set" && x[1] === "mastery/pip_checkup/" + w.sid + "/fin"), w.writes.filter(x => /fin/.test(x[1])));
  const missed = WORDLAB().decks.flatMap(d => d.cards.filter(c => RULE(c.name) === "m").map(c => d.key + "|" + c.name));
  const learning = w.M.pip.filter(i => i.status === "introduction").map(i => i.subject + "|" + i.prompt);
  // the normal start (unitEnroll's): per deck the first "at a time" cards with no card yet — Prefixes 3, Vocabulary 5, Sentences 2
  const want = ["Prefixes|dis-", "Prefixes|mis-", "Prefixes|sub-", "Vocabulary|because", "Vocabulary|photosynthesis", "Vocabulary|camouflage", "Vocabulary|evaporate", "Sentences|A question ends with a question mark.", "Sentences|because"];
  ok("the normal start began the ✗ cards, a few per deck (Prefixes 3 · Vocabulary 4 of its 5 · Sentences 2)", J(learning) === J(want), learning);
  ok("every started card was a ✗ card", learning.every(k => missed.indexOf(k) >= 0));
  ok("the started cards are unitEnroll's own shape (…_u_<deck>_<order>, learning, daily, 0 dots)", w.M.pip.filter(i => i.status === "introduction").every(i => /^pip_u_[a-z]{1,6}_\d+$/.test(i.id) && i.tier === "daily" && i.tally_dots === 0 && i.type === "card"), w.M.pip.filter(i => i.status === "introduction").map(i => i.id));
  ok("a rule card (a sentence front) starts as a recite card, as unitEnroll starts it", (() => { const i = itemOf(w, "pip", "Sentences", "A question ends with a question mark."); return i && i.review_mode === "recite" && i.answer === "Use ?"; })());
  ok("the started cards went out in one targeted update of mastery/pip", w.writes.filter(x => x[1] === "mastery/pip").some(x => Object.keys(JSON.parse(x[2])).length === want.length));
  const waiting = missed.filter(k => learning.indexOf(k) < 0);
  ok("the other ✗ cards wait in the list (no card yet)", waiting.length === 2 && waiting.every(k => { const [d, n] = k.split("|"); return !itemOf(w, "pip", d, n) && inBank(w, "pip", d, n); }), waiting);
  const knownKeys = WORDLAB().decks.flatMap(d => d.cards.filter(c => RULE(c.name) !== "m").map(c => d.key + "|" + c.name));
  ok("✓ / 〰 cards: each has its known card, none learning", knownKeys.every(k => { const [d, n] = k.split("|"); const i = itemOf(w, "pip", d, n); return i && i.status === "active"; }));
  ok("after: the hold is gone (mastBankEligible gives the unit's list again)", w.ctx.mastBankEligible("pip", "Prefixes").length === 7);
  const nn = unitNew();
  ok("after: the study session's new cards are the waiting ✗ cards", J(nn) === J(waiting), nn);
  ok("after: a study session never offers a ✓ / 〰 card as new", nn.every(k => knownKeys.indexOf(k) < 0));
  // the drill's auto-pull (mastSaveResults): next = mastBankEligible(kid,cat).find(name => !existingPrompts.has(name))
  const autoPull = cat => { const have = new Set(w.M.pip.filter(i => i.subject === cat).map(i => i.prompt)); return w.ctx.mastBankEligible("pip", cat).find(n => !have.has(n)) || null; };
  ok("after: the drill's auto-pull takes the next ✗ card (Prefixes → inter-)", autoPull("Prefixes") === "inter-", autoPull("Prefixes"));
  ok("after: … Vocabulary → fossil? no — fossil was known; it takes nothing new (all ✗ started)", autoPull("Vocabulary") === null, autoPull("Vocabulary"));
  ok("after: … Sentences → the last ✗ rule card", autoPull("Sentences") === "A proper noun names one special thing.", autoPull("Sentences"));
  ok("the finished check-up's own card line says complete", w.ctx.ckCardLine("pip", w.sid) === "\u{1FA7A} check-up complete ✓", w.ctx.ckCardLine("pip", w.sid));
  ok("a card Mom adds later does not reopen it", (w.ctx.unitStudies.wordlab.decks[1].cards.push({ name: "glacier", order: 9 }), w.ctx.ckPlan(w.ctx.ckCards(w.sess()), w.sess(), w.ctx.ckState("pip", w.sid)).complete));
}

console.log("\n── 6 · same enrolment as unitEnroll — only the start waits for the check-up ──");
{
  const a = world(SRC); a.ctx.unitEnroll("wordlab", "pip");
  const b = world(SRC); startWhole(b, "pip", 20); runAll(b, () => "m");
  ok("all ✗: the cards started afterwards are exactly unitEnroll's", J(b.M.pip) === J(a.M.pip), { a: a.M.pip.map(i => i.id), b: b.M.pip.map(i => i.id) });
  ok("the list (bank) is exactly unitEnroll's", J(b.M.pip_custom_items) === J(a.M.pip_custom_items));
  const S = w => { const s = w.M.pip_settings; return J({ m: s.cat_modes, i: s.cat_intro_max, d: s.definitions, g: s.cat_gate }); };
  ok("deck modes, at-a-time, card backs are unitEnroll's", S(a) === S(b), { a: S(a), b: S(b) });
  ok("both enrolled", a.ctx.unitStudies.wordlab.enrolled.pip === true && b.ctx.unitStudies.wordlab.enrolled.pip === true);
}

console.log("\n── 7 · a kid already in the unit: only the cards not started are asked ──");
{
  const w = world(SRC); w.ctx.unitEnroll("wordlab", "pip");
  const known = w.M.pip.find(i => i.prompt === "re-"); known.status = "active"; known.tier = "graduated";
  const started = w.M.pip.map(i => i.subject + "|" + i.prompt);
  w.writes.length = 0;
  const rows = w.ctx.ckwRowsHtml(w.ctx.unitStudies.wordlab, ["pip"], x => String(x));
  ok("the unit page offers “🩺 Check-up (10 not started)” for the enrolled kid", /Check-up \(10 not started\) · Pip/.test(rows), rows);
  startWhole(w, "pip", 10);
  const cards = w.ctx.ckCards(w.sess()).map(c => c._dk + "|" + c.name);
  ok("10 cards asked: none of the 10 already learning / known", cards.length === 10 && cards.every(k => started.indexOf(k) < 0), cards);
  ok("the skipped cards are saved on the session (ckSkip)", (w.M.pip_sessions[w.sid].ckSkip || []).length === 10);
  ok("no enrolment rewrite for a kid already in", !w.writes.some(x => /enrolled|_custom_items|cat_modes/.test(x[1])), w.writes.map(x => x[1]));
  const before = J(w.M.pip.slice(0, 10));
  runAll(w, n => n === "fossil" ? "c" : "m");
  ok("the cards that were learning / known are untouched", J(w.M.pip.slice(0, 10)) === before);
  const fresh = w.M.pip.slice(10).map(i => i.subject + "|" + i.prompt + ":" + i.status);
  // after: Prefixes had 2 learning + re- known → starts 1 more (dis-); Vocabulary had 5 learning → none; Sentences had 2 → none
  ok("after: the normal start fills each deck up to its at-a-time with ✗ cards (Prefixes +1: dis-)", J(fresh) === J(["Vocabulary|fossil:active", "Prefixes|dis-:introduction"]), fresh);
}

console.log("\n── 8 · what she knew — Mom only ──");
{
  const w = world(SRC); startWhole(w, "pip", 20);
  w.ctx.ckStart("pip", w.sid, 0);
  for (let i = 0; i < 6; i++) tap(w, RULE(front(w).card.name));
  const R = w.ctx.ckwResults("pip", w.sess());
  ok("during: the lists count what was asked so far", R.asked === 6 && R.knew + R.slow + R.learn === 6 && R.left === 14, R);
  noRun(w); runAll(w, RULE);
  const R2 = w.ctx.ckwResults("pip", w.sess());
  ok("after: Knew it 6 · Took a moment 3 · To learn 11", R2.knew === 6 && R2.slow === 3 && R2.learn === 11 && R2.left === 0, R2);
  ok("per deck, by name", J(R2.decks.map(D => [D.deck, D.knew, D.slow])) === J([["Prefixes", ["un-", "re-"], ["pre-"]], ["Vocabulary", ["habitat", "predator", "fossil"], ["migrate"]], ["Sentences", ["A sentence starts with a capital letter."], ["Commas separate items in a list."]]]), R2.decks);
  const h = w.ctx.ckwResultsHtml("pip", w.sess(), x => String(x));
  ok("Mom's box: “Check-up complete ✓” and the three lists with counts", /Check-up complete ✓/.test(h) && /✓ Knew it · 6/.test(h) && /〰 Took a moment · 3/.test(h) && /✗ To learn · 11/.test(h), h.slice(0, 300));
  ok("Mom's box names the cards under their deck", /<b>Vocabulary:<\/b> habitat, predator, fossil/.test(h) && /<b>Prefixes:<\/b> dis-, mis-, sub-, inter-/.test(h), h);
  w.ctx.MOM = false;
  ok("kid: the unit page shows none of it", w.ctx.ckwRowsHtml(w.ctx.unitStudies.wordlab, ["pip"], x => String(x)) === "" && w.ctx.ckwResultsHtml("pip", w.sess()) === "");
  const kv = w.ctx.ckRenderHtml("pip", w.sess());
  ok("kid: the check-up screen says only “This is a check-up with Mom.”", /This is a check-up with Mom\./.test(kv) && !/habitat|Knew it|To learn|Prefixes/.test(kv), kv);
  ok("kid: no start, no create", w.ctx.ckwCreate("wordlab", "wren", 10) === null && w.M.wren.length === 0 && !w.M.wren_sessions);
}

console.log("\n── 9 · long fronts fit a phone; the deck heads the card ──");
{
  const px = w => w.ctx.ckwFrontPx;
  const w = world(SRC); const P = w.ctx.ckwFrontPx;
  ok("a short front keeps 64px", P("fossil") === 64 && w.ctx.ckwFrontCss("fossil") === "font-size:64px");
  ok("a long word shrinks so it fits about 300px (photosynthesis)", P("photosynthesis") < 64 && P("photosynthesis") * 0.62 * 14 <= 300, P("photosynthesis"));
  ok("a sentence gets wrap-sized type (≤ 34px) and may wrap", P("A sentence starts with a capital letter.") <= 34 && /overflow-wrap:anywhere/.test(w.ctx.ckwFrontCss("A sentence starts with a capital letter.")));
  ok("a very long word bottoms out at 16px and wraps", P("pneumonoultramicroscopicsilicovolcanoconiosis") === 16);
  startWhole(w, "pip", 20); w.ctx.ckStart("pip", w.sid, 0);
  let guard = 0; while (front(w).card.name !== "photosynthesis" && guard++ < 30) tap(w, "c");
  const h = w.ctx.ckRenderHtml("pip", w.sess());
  ok("the check-up screen shows photosynthesis at the smaller size", h.indexOf("font-size:" + P("photosynthesis") + "px;line-height:1.2;overflow-wrap:anywhere;font-weight:800") > 0, h.slice(h.indexOf("ckFlip"), h.indexOf("ckFlip") + 260));
  ok("…under its deck's name (Vocabulary)", /text-transform:uppercase;letter-spacing:\.05em">Vocabulary</.test(h));
}

console.log("\n── 10 · staged check-ups: exactly as before (this tree minus CKWHOLE, same taps) ──");
{
  ok("the baseline: 4 changed lines undone, 8 added lines dropped", BASE.undone.length === 4 && BASE.dropped.length === 8 && new Set(BASE.undone).size === 4, { undone: BASE.undone, dropped: BASE.dropped });
  ok("the baseline has no CKWHOLE at all (no ckwCards, no hold, no tag)", !/CKWHOLE|ckwCards|ckwHeld|ckwMakeCard|ckwFinish|session\.whole/.test(BASE.src));
  const base = BASE.src;
  const run = src => {
    const w = world(src); const u = w.ctx.unitStudies.factlab;
    const sid = "checkup_factlab_1";
    w.M.pip_sessions = { [sid]: { name: "Check-up: Times tables", emoji: "🩺", kind: "checkup", who: "mom", unit: "factlab", stage: 1, perDay: 10, quick: 5, untested: "spot" } };
    w.kid = "pip"; w.sid = sid; w.sess = () => w.ctx.ckSession("pip", sid);
    const out = { sess: J(w.ctx.mstSessions("pip")), screens: [] };
    // ✗ on every × 4 card, ✓ on the 3s — the 4s family goes to a full check, its misses go to practice
    runAll(w, n => /^4×/.test(n) ? "m" : (/×7$/.test(n) ? "s" : "c"));
    w.ctx.ckStart("pip", sid, 0); out.screens.push(w.ctx.ckRenderHtml("pip", w.sess()));
    out.items = J(w.M.pip); out.bank = J(w.M.pip_custom_items); out.state = J(w.M.pip_checkup); out.writes = J(w.writes);
    out.held = J(["Math Facts"].map(d => w.ctx.mastBankEligible("pip", d)));
    // a rendered card mid-sitting
    const w2 = world(src); w2.M.pip_sessions = w.M.pip_sessions; w2.kid = "pip"; w2.sid = sid; w2.sess = () => w2.ctx.ckSession("pip", sid);
    w2.ctx.ckStart("pip", sid, 0); tap(w2, "c"); vm.runInContext("ckRun.ts = 0", w2.ctx); out.screens.push(w2.ctx.ckRenderHtml("pip", w2.sess()).replace(/⏱ \d+ s/, "⏱ s"));
    w2.ctx.MOM = false; out.screens.push(w2.ctx.ckRenderHtml("pip", w2.sess()));
    return { out, w };
  };
  const now = run(SRC);
  const miss = now.w.M.pip.filter(i => /^4×/.test(i.prompt));
  ok("control: a staged ✗ still goes straight into practice (learning, daily)", miss.length === 8 && miss.every(i => i.status === "introduction" && i.tier === "daily"), miss.map(i => i.prompt + ":" + i.status));
  ok("control: a staged check-up holds nothing (mastBankEligible unchanged)", now.out.held === J([[]]) || now.out.held === J([now.w.ctx.mastBankEligible("pip", "Math Facts")]));
  ok("control: a staged session carries no new fields", !/whole|missTo|ckSkip|ckKid/.test(now.out.sess), now.out.sess);
  {
    const was = run(base);
    ok("same sessions as before", now.out.sess === was.out.sess);
    ok("same cards written to the kid (every ✓ / 〰 / ✗) as before", now.out.items === was.out.items, { now: now.out.items.slice(0, 200), was: was.out.items.slice(0, 200) });
    ok("same list (bank) as before", now.out.bank === was.out.bank);
    ok("same check-up state as before", now.out.state === was.out.state);
    ok("same database writes, in the same order, as before", now.out.writes === was.out.writes);
    ok("same bank eligibility as before", now.out.held === was.out.held);
    ok("same screens (Mom: complete; Mom: a card; kid view) as before", now.out.screens.every((h, i) => h === was.out.screens[i]), now.out.screens.map((h, i) => h === was.out.screens[i]));
    // a spelling (AAS-style) staged check-up's card screen: a long word keeps the 64px it had
    const sp = src => { const w = world(src); w.ctx.unitStudies.spell = { id: "spell", cardLessons: true, stages: [{ n: 1 }], decks: [{ key: "AAS Words", cards: [{ family: "Lesson 1", name: "unbelievable", stage: 1, order: 1 }, { family: "Lesson 1", name: "cat", stage: 1, order: 2 }] }] };
      w.M.pip_sessions = { checkup_spell_1: { name: "Check-up: L1", kind: "checkup", who: "mom", unit: "spell", stage: 1, perDay: 10, quick: 3, untested: "all" } };
      w.ctx.ckStart("pip", "checkup_spell_1", 0); vm.runInContext("ckRun.ts = 0", w.ctx); return w.ctx.ckRenderHtml("pip", w.ctx.ckSession("pip", "checkup_spell_1")).replace(/⏱ \d+ s/, "⏱ s"); };
    const a = sp(SRC), b = sp(base);
    ok("a staged spelling check-up's screen is the same as before", a === b);
  }
}

console.log("\n── 10b · Mom deletes a check-up (Mom HQ → its 🩺 row → Delete) ──");
{
  // mid-way: 8 asked (✓ / 〰 / ✗ by RULE), then deleted
  const mid = o => { const w = world(SRC, o); startWhole(w, "pip", 8); w.ctx.ckStart("pip", w.sid, 0); for (let i = 0; i < 8; i++) tap(w, RULE(front(w).card.name)); return w; };
  const w = mid();
  const calls = []; const real = w.ctx.ckwMakeCard; w.ctx.ckwMakeCard = function (kid, dk, c, items) { calls.push(dk + "|" + c.name); return real(kid, dk, c, items); };
  const known = J(w.M.pip.filter(i => i.status === "active"));
  ok("before the delete: held, nothing learning", w.ctx.mastBankEligible("pip", "Vocabulary").length === 0 && !w.M.pip.some(i => i.status === "introduction"));
  w.writes.length = 0; w.ctx.mhqSessDelete(w.sid);
  ok("the session is gone and the hold lifted", !w.M.pip_sessions[w.sid] && w.ctx.mastBankEligible("pip", "Prefixes").length === 7);
  ok("the kid is still in the unit", w.ctx.unitStudies.wordlab.enrolled.pip === true);
  const lrn = w.M.pip.filter(i => i.status === "introduction");
  const perDeck = d => lrn.filter(i => i.subject === d).length;
  ok("the unit's normal start ran: Prefixes 3 · Vocabulary 5 · Sentences 2 learning", perDeck("Prefixes") === 3 && perDeck("Vocabulary") === 5 && perDeck("Sentences") === 2, lrn.map(i => i.subject + "|" + i.prompt));
  const order = d => WORDLAB().decks.find(x => x.key === d).cards.map(c => c.name);
  ok("…the first cards per deck that had no card yet, in card order", ["Prefixes", "Vocabulary", "Sentences"].every(d => { const have = new Set(JSON.parse(known).filter(i => i.subject === d).map(i => i.prompt)); return J(lrn.filter(i => i.subject === d).map(i => i.prompt)) === J(order(d).filter(n => !have.has(n)).slice(0, d === "Prefixes" ? 3 : d === "Vocabulary" ? 5 : 2)); }));
  ok("…every one made by ckwMakeCard", lrn.length === calls.length && lrn.every(i => calls.indexOf(i.subject + "|" + i.prompt) >= 0), calls);
  ok("the ✓ / 〰 cards are untouched", J(w.M.pip.filter(i => i.status === "active")) === known);
  ok("one targeted update of the started cards, then the session remove — nothing else", w.writes.length === 2 && w.writes[0][0] === "update" && w.writes[0][1] === "mastery/pip" && Object.keys(JSON.parse(w.writes[0][2])).length === lrn.length && w.writes[1][0] === "remove" && w.writes[1][1] === "mastery/pip_sessions/" + w.sid, w.writes.map(x => x[0] + " " + x[1]));
  ok("the check-up's answers stay where they were (mastery/<kid>_checkup, as for any deleted check-up)", Object.keys(w.ctx.ckState("pip", w.sid).f).length > 0);
  const wd = mid({ dry: true }); wd.writes.length = 0; wd.ctx.mhqSessDelete(wd.sid);
  ok("dry run: the start's cards are not written (only the delete's own remove, as the delete always did)", wd.writes.every(x => x[0] === "remove") && wd.M.pip.some(i => i.status === "introduction"), wd.writes);
  const wf = world(SRC); startWhole(wf, "pip", 20); runAll(wf, RULE);
  const after = J(wf.M.pip); wf.writes.length = 0; wf.ctx.mhqSessDelete(wf.sid);
  ok("a FINISHED one: deleted as before — no new cards", J(wf.M.pip) === after && wf.writes.length === 1 && wf.writes[0][0] === "remove", wf.writes);
  const runDel = src => { const v = world(src); const sid = "checkup_factlab_1";
    v.M.pip_sessions = { [sid]: { name: "Check-up: Times tables", emoji: "🩺", kind: "checkup", who: "mom", unit: "factlab", stage: 1, perDay: 10, quick: 5, untested: "spot" } };
    v.kid = "pip"; v.sid = sid; v.sess = () => v.ctx.ckSession("pip", sid); v.ctx.ckStart("pip", sid, 0); for (let i = 0; i < 6; i++) tap(v, i % 3 ? "c" : "m");
    v.ctx.unitStudies.factlab.enrolled = { pip: true }; v.writes.length = 0; v.ctx.mhqSessDelete(sid); return J({ m: v.M, w: v.writes }); };
  ok("a staged check-up: deleted exactly as in the control (this tree minus CKWHOLE)", runDel(SRC) === runDel(BASE.src));
  const runDel2 = src => { const v = world(src); v.M.pip_sessions = { ds: { name: "Daily Study", kind: "all", who: "solo" } }; v.writes.length = 0; v.ctx.mhqSessDelete("ds"); return J({ m: v.M, w: v.writes }); };
  ok("any other session: deleted exactly as in the control", runDel2(SRC) === runDel2(BASE.src));
}

console.log("\n── 11 · the hooks are where they should be ──");
{
  const rud = SRC.slice(SRC.indexOf("function renderUnitDetail("), SRC.indexOf("function renderUnitDetail(") + 6000);
  ok("the unit page calls ckwRowsHtml right under the Start buttons, unstaged units only", /id="unit-enroll-msg"[^\n]*\n\s*if\(!_unitStagedEnrollPending\(u\)&&typeof ckwRowsHtml==="function"\) h\+=ckwRowsHtml\(u,roster,esc\);/.test(rud));
  ok("mastBankEligible reads the hold after the class-site filters, before the gate", /cpAheadBank\(kid,cat,all\);[^\n]*\n\s*if\(typeof ckwHeld==="function"&&ckwHeld\(kid,cat\)\) return \[\];/.test(SRC));
  ok("CKWHOLE sits right after CHECKUP_END", SRC.indexOf("// CHECKUP_END\n// CKWHOLE_START") > 0);
  ok("the block cites her words and the date", /CKWHOLE_START[^\n]*2026-12-02/.test(SRC) && /run through them once/.test(SRC.slice(SRC.indexOf("// CKWHOLE_START"), SRC.indexOf("// CKWHOLE_START") + 800)));
  const blk = SRC.slice(SRC.indexOf("// CKWHOLE_START"), SRC.indexOf("// CKWHOLE_END"));
  ok("no kid names in the block", !/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|caleb|andrew/i.test(blk));
  ok("no 🔀 in the block", blk.indexOf("\u{1F500}") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
