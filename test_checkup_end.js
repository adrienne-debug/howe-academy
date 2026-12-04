// 🩺 CKWHOLE2 — ⏹ End a whole-unit check-up early, from its results box on the unit page (approved 2026-12-04). Before this the only
// way to stop one was Mom HQ ▸ the kid's study sessions ▸ the 🩺 row ▸ Delete.
//   Runs the REAL code — the CHECKUP block (with CKSPENT), CKWHOLE + CKWHOLE2, MST_ENGINE, RS4K gate (mastBankEligible), PUTSCHED,
//   UNITTRACK, GATESTART, unitEnroll — over a made-up family (kids pip and wren) and made-up units:
//   · the button only for Mom (not a kid, not Dad's link) on a RUNNING whole check-up · the ask is on the page (no dialog)
//   · Yes → the fin leaf (early:true), the hold lifts, ckwStart (the unit's normal start) begins the first few ✗ / never-asked cards
//   · answered cards keep their results · the box says "Check-up ended early ✓" · nothing written in dry run
//   · a finished whole check-up and a staged check-up: identical to the control
// HOUSE RULE: the control is THIS tree with the change taken out — the CKWHOLE2 block removed and every line tagged CKWHOLE2 or CKWEND
// (its three CKSPENT lines; a "CKWHOLE" tag there would be taken for a CKWHOLE line by test_checkup_whole_unit's own control) undone
// (a changed line from the literal before/after pairs below, each found exactly once; an added line dropped). Never another commit.
//   run: node test_checkup_end.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const UNDO = [   // [the line's text now, the text it had before]
  ["function ckwFinish(kid,s,st,early){", "function ckwFinish(kid,s,st){"],
  ["fin:!!st.fin,early:!!(st.fin&&st.fin.early)};", "fin:!!st.fin};"],
  ["(R.early?'Check-up ended early ✓':'Check-up complete ✓'))", "'Check-up complete ✓')"],
  ["if(R.learn&&!R.early) h+=", "if(R.learn) h+="],
  ['if((cards.length&&ckPlan(cards,s,st).complete)||(s.whole&&st.fin)) why="done"; }   // no cards (unit not in) is never "done" · 🩺 CKWEND: a whole one Mom ended (fin) is, answered or not',
   'if(cards.length&&ckPlan(cards,s,st).complete) why="done"; }   // no cards (unit not in) is never "done"'],
  [",early:!!(st.fin&&st.fin.early)};   // 🩺 CKWEND", "};"],
  ['return head+(g.early?"ended early":"done")+', 'return head+"done"+']
];
function withoutCkwhole2(src) {
  const a = src.indexOf("// CKWHOLE2_START"), END = "// CKWHOLE2_END\n", b = src.indexOf(END);
  if (a < 0 || b < a || src.indexOf("// CKWHOLE2_START", a + 1) >= 0) throw new Error("no single CKWHOLE2 block");
  UNDO.forEach(p => { if (src.split(p[0]).length !== 2) throw new Error("not exactly once: " + p[0]); });
  const out = [], undone = [], dropped = [];
  (src.slice(0, a) + src.slice(b + END.length)).split("\n").forEach(l => {
    if (l.indexOf("CKWHOLE2") < 0 && l.indexOf("CKWEND") < 0) { out.push(l); return; }
    const u = UNDO.find(x => l.indexOf(x[0]) >= 0);
    if (u) { out.push(l.replace(u[0], u[1]).replace(/   \/\/ (🩺 )?(CKWHOLE2|CKWEND).*$/, "")); undone.push(u[1]); } else dropped.push(l.trim().slice(0, 50));
  });
  return { src: out.join("\n"), undone, dropped };
}
const CTRL = withoutCkwhole2(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = x => JSON.stringify(x);
const LADDER = ["every_other_day", "weekly", "bi_weekly", "monthly", "graduated"];

function loader(src) {
  const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
  const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
  return ["famDefs", "famList", "famDoneN", "famTrack", "mastDrillSettings", "mastIntroMaxFor", "mastIsParked", "mastIsDue", "mastIsNeverDrill", "mastFullBank", "mastMintFromBank",
    "unitEnroll", "mhqSessDelete", "mastDefKeyOk", "ckSessionFilter", "_ustCards", "_ustStageDef", "_unitStagedEnrollPending", "_wrEnrollLocked", "ubUnchecked"].map(fn).join("\n") + "\n" +
    cut("// UNITTRACK_START", "// UNITTRACK_END") + "\n" + cut("// PUTSCHED_START", "// PUTSCHED_END") + "\n" + cut("// ── RS4K_GATE_START", "// ── RS4K_GATE_END") + "\n" +
    cut("// GATESTART_START", "// GATESTART_END") + "\n" + cut("// ── MST_ENGINE_START ──", "// ── MST_ENGINE_END ──") + "\n" +
    cut("// CHECKUP_START", "// CHECKUP_END") + cut("// CKWHOLE_START", "// CKWHOLE_END");
}

// "Word Lab": no stages, 3 decks, 20 cards (made up).
function WORDLAB() {
  const deck = (key, extra, names) => Object.assign({ key, mode: "flip", cards: names.map((n, i) => Object.assign({ order: i + 1 }, n)) }, extra);
  return { id: "wordlab", title: "Word Lab", emoji: "🔤", decks: [
    deck("Prefixes", { introCap: 3 }, [{ name: "un-", def: "not" }, { name: "re-", def: "again" }, { name: "pre-", def: "before" }, { name: "dis-", def: "opposite of" }, { name: "mis-", def: "wrongly" }, { name: "sub-", def: "under" }, { name: "inter-", def: "between" }]),
    deck("Vocabulary", {}, [{ name: "because", def: "for the reason that" }, { name: "photosynthesis", def: "how plants make food" }, { name: "habitat", def: "where it lives" }, { name: "predator", def: "an animal that hunts" }, { name: "migrate", def: "move with the seasons" }, { name: "camouflage", def: "blending in" }, { name: "evaporate", def: "turn to vapor" }, { name: "fossil", def: "remains in rock" }]),
    deck("Sentences", { introCap: 2 }, [{ name: "A sentence starts with a capital letter.", def: "Capital first." }, { name: "A question ends with a question mark.", def: "Use ?" }, { name: "because", def: "a joining word" }, { name: "Commas separate items in a list.", def: "a, b, and c" }, { name: "A proper noun names one special thing.", def: "Capital letter." }])
  ] };
}
// A staged unit (made-up × facts) — its check-ups must be untouched.
function FACTS() {
  const cards = []; let o = 0;
  [3, 4].forEach(n => { for (let k = 2; k <= 9; k++) cards.push({ family: "× " + n + "s", name: n + "×" + k, def: String(n * k), stage: 1, order: ++o }); });
  return { id: "factlab", title: "Fact Lab", stages: [{ n: 1, label: "Times tables" }], decks: [{ key: "Math Facts", mode: "flash", introCap: 3, cards }] };
}

function world(src, o) {
  o = o || {}; const writes = [], toasts = [], dialogs = [];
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
    DAYKEY: "20261202", mstTodayKey: () => ctx.DAYKEY, MOM: true, momHere: () => ctx.MOM, DAD: false, _kioskD: () => ctx.DAD, DRY: !!o.dry, _dryRun: () => ctx.DRY,
    gwShowToast: m => toasts.push(m), _mastRe: () => {}, renderAll: () => {}, renderUnits: () => {},
    alert: m => dialogs.push(["alert", m]), confirm: m => { dialogs.push(["confirm", m]); return true; }, prompt: m => { dialogs.push(["prompt", m]); return null; },
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), haKeys: x => x,
    HA_LS: { setItem() {}, getItem() { return null; } }, document: { getElementById: () => null },
    // the week (CKSPENT reads it): one check-up card on another day than today
    weekData: { tasks: o.task ? [{ id: "t_ck1", who: "pip", subjectKey: "ckword", day: "Friday" }] : [] }, WK: "week1", sv: () => {}, lastTasksWrite: 0,
    checked: {}, claimed: {}, _todayDay: "Wednesday", effectiveDay: t => t.day,
    gwGetSubjects: k => k === "pip" ? { ckword: { display: "Word Lab check-up", study: "checkup_wordlab_whole" } } : {},
    dbg: () => {}, mhqKid: "pip", mhqSessionRows: () => [], setInterval: () => 0, clearInterval: () => {},
    db: { ref: p => ({ set: v => writes.push(["set", p, J(v)]), update: v => writes.push(["update", p, J(v)]), remove: () => writes.push(["remove", p]), transaction: () => writes.push(["tx", p]) }) } };
  vm.createContext(ctx);
  vm.runInContext(loader(src), ctx);
  return { ctx, writes, toasts, dialogs, M: ctx.masteryData };
}
const RUN = w => vm.runInContext("ckRun", w.ctx);
const noRun = w => vm.runInContext("ckRun = null", w.ctx);
const itemOf = (w, kid, deck, name) => (w.M[kid] || []).find(i => i && i.subject === deck && i.prompt === name) || null;
const inBank = (w, kid, deck, name) => (w.M[kid + "_custom_items"] || []).some(b => b && b.cat === deck && b.name === name);
const front = w => { const s = w.sess(), q = w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState(w.kid, w.sid)); return w.ctx.ckMix(q.queue, w.kid, w.sid, w.ctx.ckDayKey(), false)[0]; };
function startWhole(w, kid) { const sid = w.ctx.ckwCreate("wordlab", kid, 10); w.kid = kid; w.sid = sid; w.sess = () => w.ctx.ckSession(kid, sid); return sid; }
// Answer the next n fronts with the given results (in order); returns [{name, deck, r}].
function answer(w, rs) {
  const done = [];
  if (!RUN(w)) w.ctx.ckStart(w.kid, w.sid, 0);
  rs.forEach(r => { const f = front(w); done.push({ name: f.card.name, deck: f.card._dk, r }); w.ctx.ckTap(r); });
  return done;
}
function runAll(w, rule) {
  let guard = 0;
  while (guard++ < 200) {
    const s = w.sess(), p = w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState(w.kid, w.sid)); if (p.complete) return;
    if (!RUN(w)) { w.ctx.ckStart(w.kid, w.sid, 0); if (!RUN(w) || !w.ctx.ckTodayLeft(s, w.ctx.ckState(w.kid, w.sid), w.ctx.ckDayKey(), RUN(w).extra)) { noRun(w); w.ctx.DAYKEY = String(+w.ctx.DAYKEY + 1); continue; } }
    const f = front(w); w.ctx.ckTap(rule(f.card.name));
  }
  throw new Error("runAll did not finish");
}
const rows = (w, kids) => w.ctx.ckwRowsHtml(w.ctx.unitStudies.wordlab, kids || ["pip"], x => String(x));
const ASK = "End Pip’s check-up?";
const ASKTXT = "Cards already answered keep their result. Cards not asked yet go to Pip’s list and start a few at a time like any unit card.";
// a check-up with three answers (✓, 〰, ✗) and the rest not asked yet
function midway(src, o) { const w = world(src, o); startWhole(w, "pip"); w.ans = answer(w, ["c", "s", "m"]); noRun(w); w.writes.length = 0; return w; }

console.log("── 0 · the control: this tree with CKWHOLE2 taken out ──");
ok("the control: 7 changed lines undone, 3 added lines dropped, the block removed", CTRL.undone.length === 7 && CTRL.dropped.length === 3 && new Set(CTRL.undone).size === 7, { undone: CTRL.undone, dropped: CTRL.dropped });
ok("the control lacks it (no CKWHOLE2, no ckwEnd…, no early, no ⏹ button)", !/CKWHOLE2|CKWEND|ckwEnd|R\.early|fin\.early|g\.early|ended early|End the check-up here/.test(CTRL.src));
ok("the control still has the whole check-up (CKWHOLE)", /CKWHOLE_START/.test(CTRL.src) && /function ckwFinish\(kid,s,st\)\{/.test(CTRL.src));

console.log("\n── 1 · the button: Mom only, a running whole check-up only ──");
{
  const w = midway(SRC), h = rows(w);
  ok("Mom sees “⏹ End the check-up here” in a running check-up's results box", (h.match(/⏹ End the check-up here/g) || []).length === 1, h.slice(-700));
  ok("it opens the ask for that kid and that check-up", h.indexOf("ckwEndOpen('pip','checkup_wordlab_whole')") >= 0);
  ok("the box still says how far it is (3 of 20 asked)", /Check-up: 3 of 20 cards asked/.test(h));
  w.ctx.MOM = false;
  ok("a kid (not Mom): no button (no box at all)", rows(w) === "" && w.ctx.ckwEndHtml("pip", w.sess(), w.ctx.ckwResults("pip", w.sess()), String) === "");
  w.ctx.MOM = true; w.ctx.DAD = true;
  ok("Dad's link: no button", !/End the check-up here/.test(rows(w)));
  w.ctx.DAD = false;
  const c = midway(CTRL.src);
  ok("control: no button", !/End the check-up here|ckwEnd/.test(rows(c)));
  ok("the rest of the running box is the control's, byte for byte (only the button added)", rows(w).replace(/<div style="margin-top:8px"><button onclick="ckwEndOpen[^]*?<\/button><\/div>/, "") === rows(c));
}

console.log("\n── 2 · the ask is on the page, no dialog ──");
{
  const w = midway(SRC);
  w.ctx.ckwEndOpen("pip", w.sid); const h = rows(w);
  ok("“End Pip’s check-up?” with its line", h.indexOf(ASK) >= 0 && h.indexOf(ASKTXT) >= 0, h.slice(-900));
  ok("“Yes, end it” (ends this one) and “Keep going”", h.indexOf("ckwEndGo('pip','checkup_wordlab_whole')\"") >= 0 && />Yes, end it</.test(h) && h.indexOf('onclick="ckwEndClose()"') >= 0 && />Keep going</.test(h));
  ok("the button is replaced by the ask", !/End the check-up here/.test(h));
  ok("the other kid's box is untouched by the ask", (() => { startWhole(w, "wren"); const r = w.ctx.ckwResultsHtml("wren", w.ctx.ckwSessionFor("wren", "wordlab"), String); w.kid = "pip"; w.sid = "checkup_wordlab_whole"; w.sess = () => w.ctx.ckSession("pip", w.sid); return /End the check-up here/.test(r) && r.indexOf("End Wren") < 0; })());
  w.writes.length = 0;
  w.ctx.ckwEndClose();
  ok("Keep going → the button again, nothing written, still running", /End the check-up here/.test(rows(w)) && rows(w).indexOf(ASK) < 0 && w.writes.length === 0 && !w.ctx.ckState("pip", w.sid).fin);
  ok("no confirm() / alert() / prompt() at any point", w.dialogs.length === 0, w.dialogs);
  w.ctx.MOM = false; w.ctx.ckwEndOpen("pip", w.sid); w.ctx.MOM = true;
  ok("a kid can't open the ask", rows(w).indexOf(ASK) < 0);
}

console.log("\n── 3 · Yes, end it: the hold lifts, the unit's normal start begins the first few ✗ / never-asked cards ──");
{
  const w = midway(SRC, { task: true }), sid = w.sid;
  const before = J(w.M.pip), n0 = w.M.pip.length, st0 = J(w.ctx.ckState("pip", sid).f), R0 = w.ctx.ckwResults("pip", w.sess());
  ok("while it runs every deck is held (no new cards)", ["Prefixes", "Vocabulary", "Sentences"].every(d => w.ctx.ckwHeld("pip", d)) && w.ctx.mastBankEligible("pip", "Vocabulary").length === 0);
  // the twin: the same check-up, the existing start path (ckwStart) run by hand on the same state
  const t = midway(SRC); const twin = t.ctx.ckwStart("pip", t.ctx.unitStudies.wordlab);
  w.ctx.ckwEndOpen("pip", sid); w.ctx.ckwEndGo("pip", sid);
  const st = w.ctx.ckState("pip", sid);
  ok("the fin leaf is set, marked early", st.fin && st.fin.early === true && st.fin.day === "20261202" && typeof st.fin.at === "number", st.fin);
  ok("the hold lifts for every deck", ["Prefixes", "Vocabulary", "Sentences"].every(d => !w.ctx.ckwHeld("pip", d)));
  const started = w.M.pip.slice(n0);
  ok("the cards started are exactly what the unit's normal start (ckwStart) gives", J(started) === J(Object.keys(twin).sort((a, b) => a - b).map(k => twin[k])), { got: started.map(i => i.prompt), want: Object.values(twin).map(i => i.prompt) });
  const per = d => started.filter(i => i.subject === d).map(i => i.prompt);
  const want = (d, cap) => w.ctx.unitStudies.wordlab.decks.find(x => x.key === d).cards.slice().sort((a, b) => a.order - b.order).map(c => c.name)
    .filter(nm => !JSON.parse(before).some(i => i.subject === d && i.prompt === nm)).slice(0, cap);
  ok("Prefixes: its first 3 cards with no card, in card order (its “at a time”)", J(per("Prefixes")) === J(want("Prefixes", 3)), per("Prefixes"));
  ok("Vocabulary: its first 5 (no “at a time” set → 5)", J(per("Vocabulary")) === J(want("Vocabulary", 5)), per("Vocabulary"));
  ok("Sentences: its first 2", J(per("Sentences")) === J(want("Sentences", 2)), per("Sentences"));
  ok("every started card is learning (introduction, daily), the unit card shape", started.length === 10 && started.every(i => i.status === "introduction" && i.tier === "daily" && i.type === "card" && /^pip_u_/.test(i.id)));
  const known = w.ans.filter(a => a.r !== "m").map(a => a.name), miss = w.ans.find(a => a.r === "m");
  ok("no ✓ / 〰 card is started again", !started.some(i => known.indexOf(i.prompt) >= 0 && w.ans.some(a => a.name === i.prompt && a.deck === i.subject)));
  ok("a never-asked card is among the started (it went to her list and started like any unit card)", started.some(i => !w.ans.some(a => a.name === i.prompt && a.deck === i.subject)));
  ok("the ✗ card is still in the list (bank)", inBank(w, "pip", miss.deck, miss.name));
  // writes
  const fin = w.writes.filter(x => x[1] === "mastery/pip_checkup/" + sid + "/fin");
  ok("written: the fin leaf once, {day, at, early:true}", fin.length === 1 && fin[0][0] === "set" && J(Object.keys(JSON.parse(fin[0][2])).sort()) === J(["at", "day", "early"]));
  const up = w.writes.filter(x => x[1] === "mastery/pip");
  ok("written: the started cards only, by index (targeted)", up.length === 1 && up[0][0] === "update" && J(Object.keys(JSON.parse(up[0][2])).map(Number)) === J(started.map((_, i) => n0 + i)));
  ok("its week card comes off as on the last answer (CKSPENT: the one task id, an “off” marker, one note to Mom)",
    w.writes.some(x => x[0] === "update" && x[1] === "week1/tasks" && x[2] === J({ t_ck1: null })) && w.writes.some(x => x[1] === "mastery/pip_checkup/" + sid + "/off") && w.writes.some(x => /^week1\/minAlerts\/ckoff_/.test(x[1])));
  const note = w.writes.find(x => /^week1\/minAlerts\/ckoff_/.test(x[1]));
  ok("Mom's note says “ended early”, not “done”", note && /check-up came off pip’s schedule — ended early Dec 2: 2 of 3 right \(1 took a moment\) · missed 1: /.test(JSON.parse(note[2]).text) && !/— done/.test(JSON.parse(note[2]).text), note && JSON.parse(note[2]).text);
  ok("nothing else written (no session removed, no whole node, no answers rewritten)", w.writes.every(x => ["mastery/pip_checkup/" + sid + "/fin", "mastery/pip", "week1/tasks", "mastery/pip_checkup/" + sid + "/off"].indexOf(x[1]) >= 0 || /^week1\/minAlerts\/ckoff_/.test(x[1])), w.writes.map(x => x[0] + " " + x[1]));
  // answered cards keep their results
  ok("answered cards keep their cards exactly", JSON.parse(before).every((it, i) => J(w.M.pip[i]) === J(it)));
  ok("the answers themselves are untouched", J(w.ctx.ckState("pip", sid).f) === st0);
  const R = w.ctx.ckwResults("pip", w.sess());
  ok("the results keep the same ✓ / 〰 / ✗", R.knew === R0.knew && R.slow === R0.slow && R.learn === R0.learn && R.knew === 1 && R.slow === 1 && R.learn === 1 && R.left === 0 && R.fin && R.early, R);
  ok("the session record stays", !!w.M.pip_sessions[sid] && !!w.ctx.ckwSessionFor("pip", "wordlab"));
  const h = rows(w);
  ok("the box says “Check-up ended early ✓”", /🩺 Pip · Check-up ended early ✓/.test(h), h.slice(0, 400));
  ok("…with the lists and the line that the rest start a few at a time", /✓ Knew it · 1/.test(h) && /〰 Took a moment · 1/.test(h) && /✗ To learn · 1/.test(h) && h.indexOf("The cards to learn and the cards not asked start a few at a time, like any unit card.") >= 0);
  ok("no button any more, no ask, and no offer of a new check-up", !/End the check-up here|ckwEndOpen/.test(h) && h.indexOf(ASK) < 0 && !/Check-up first|not started\) ·/.test(h));
  ok("a toast says it ended and how many started", w.toasts.some(m => m === "🩺 Check-up ended — 10 cards started"), w.toasts);
  w.writes.length = 0;
  ok("ending again does nothing", w.ctx.ckwEnd("pip", sid) === null && w.writes.length === 0);
  ok("Mom HQ Delete afterwards starts nothing more (fin)", w.ctx.ckwOnDelete("pip", sid) === null && w.writes.length === 0);
  ok("the kid's check-up has nothing left to ask", w.ctx.ckPlan(w.ctx.ckCards(w.sess()), w.sess(), st).complete && w.ctx.ckCards(w.sess()).length === 3);
}

console.log("\n── 4 · not Mom / not a whole check-up / no answers yet ──");
{
  const w = midway(SRC);
  w.ctx.MOM = false; ok("a kid: ckwEnd does nothing", w.ctx.ckwEnd("pip", w.sid) === null && w.writes.length === 0 && !w.ctx.ckState("pip", w.sid).fin);
  w.ctx.MOM = true; w.ctx.DAD = true; ok("Dad's link: ckwEnd does nothing", w.ctx.ckwEnd("pip", w.sid) === null && w.writes.length === 0 && !w.ctx.ckState("pip", w.sid).fin);
  w.ctx.DAD = false;
  ok("an unknown session: nothing", w.ctx.ckwEnd("pip", "nope") === null && w.writes.length === 0);
  const z = world(SRC); startWhole(z, "pip"); z.writes.length = 0;
  const iu = z.ctx.ckwEnd("pip", z.sid);
  ok("ended before any answer: fin written, the first few of every deck start", iu && Object.keys(iu).length === 10 && z.writes.filter(x => /\/fin$/.test(x[1])).length === 1 && z.ctx.ckState("pip", z.sid).fin.early === true);
  ok("…and the box says ended early, nothing to list", /Check-up ended early ✓/.test(rows(z)) && /✓ Knew it · 0/.test(rows(z)));
  const run0 = src => { const v = world(src, { task: true }); startWhole(v, "pip"); v.writes.length = 0;
    if (typeof v.ctx.ckwEnd === "function") v.ctx.ckwEnd("pip", v.sid);
    else { const st = {}; v.M.pip_checkup = { [v.sid]: st }; v.ctx.ckwFinish("pip", v.sess(), st); v.ctx.ckSpentHeal(); }   // the control: the same finish by hand
    return v; };
  const e0 = run0(SRC), c0 = run0(CTRL.src);
  const n0 = e0.writes.find(x => /^week1\/minAlerts\/ckoff_/.test(x[1]));
  ok("ended before any answer WITH a week card: the 🩺 week card comes off (one targeted update)", e0.writes.some(x => x[0] === "update" && x[1] === "week1/tasks" && x[2] === J({ t_ck1: null })) && !e0.ctx.weekData.tasks.length, e0.writes.map(x => x[1]));
  ok("…with its “off” marker and one note to Mom: “ended early”", e0.writes.some(x => x[1] === "mastery/pip_checkup/" + e0.sid + "/off" && JSON.parse(x[2]).why === "done") && n0 && / — ended early$/.test(JSON.parse(n0[2]).text), n0 && JSON.parse(n0[2]).text);
  ok("control: the same finish with no answers left the week card on (the bug)", c0.ctx.weekData.tasks.length === 1 && !c0.writes.some(x => /week1/.test(x[1])), c0.writes.map(x => x[1]));
}

console.log("\n── 5 · dry run: nothing written ──");
{
  const w = midway(SRC, { dry: true, task: true });
  ok("dry run: the answers wrote nothing either", w.writes.length === 0);
  w.ctx.ckwEndOpen("pip", w.sid); w.ctx.ckwEndGo("pip", w.sid);
  ok("dry run: ending writes nothing", w.writes.length === 0, w.writes);
  ok("dry run: this screen still shows it ended (local only)", w.ctx.ckState("pip", w.sid).fin.early === true && /Check-up ended early ✓/.test(rows(w)));
}

console.log("\n── 6 · a finished whole check-up: identical to the control ──");
{
  const KNEW = new Set(["un-", "habitat", "fossil"]), RULE = n => KNEW.has(n) ? "c" : (n === "migrate" ? "s" : "m");
  const run = src => { const w = world(src, { task: true }); startWhole(w, "pip"); runAll(w, RULE);
    const norm = s => s.replace(/(\\?"at\\?":)\d+/g, "$10");   // the clock (also inside a written value's JSON)
    return { rows: rows(w, ["pip", "wren"]), items: J(w.M.pip), bank: J(w.M.pip_custom_items), st: norm(J(w.M.pip_checkup)), writes: norm(J(w.writes)), toasts: J(w.toasts), held: J(["Prefixes", "Vocabulary", "Sentences"].map(d => w.ctx.ckwHeld("pip", d))) }; };
  const a = run(SRC), b = run(CTRL.src);
  ok("finished: the box says “Check-up complete ✓” and has no button", /Check-up complete ✓/.test(a.rows) && !/End the check-up here|ended early/.test(a.rows));
  ok("finished: the unit page is byte-for-byte the control's", a.rows === b.rows);
  ok("finished: the same cards, list, answers and fin (no early) as the control", a.items === b.items && a.bank === b.bank && a.st === b.st && !/early/.test(a.st));
  ok("finished: the same writes as the control", a.writes === b.writes);
  ok("finished: the same toasts and hold as the control", a.toasts === b.toasts && a.held === b.held);
  ok("finished: Mom's note still says “done”", /check-up came off pip’s schedule — done Dec \d+: /.test(a.writes) && !/ended early/.test(a.writes));
}

console.log("\n── 7 · staged check-ups: identical to the control ──");
{
  const sid = "checkup_factlab_1";
  const run = src => {
    const w = world(src); w.M.pip_sessions = { [sid]: { name: "Check-up: Times tables", emoji: "🩺", kind: "checkup", who: "mom", unit: "factlab", stage: 1, perDay: 10, quick: 5, untested: "spot" } };
    w.kid = "pip"; w.sid = sid; w.sess = () => w.ctx.ckSession("pip", sid);
    const out = { rows: w.ctx.ckwRowsHtml(w.ctx.unitStudies.factlab, ["pip"], String) };
    runAll(w, n => /^4×/.test(n) ? "m" : (/×7$/.test(n) ? "s" : "c"));
    w.ctx.ckStart("pip", sid, 0); out.screen = w.ctx.ckRenderHtml("pip", w.sess());
    out.items = J(w.M.pip); out.state = J(w.M.pip_checkup).replace(/(\\?"at\\?":)\d+/g, "$10"); out.writes = J(w.writes).replace(/(\\?"at\\?":)\d+/g, "$10");
    if (typeof w.ctx.ckwEnd === "function") { w.writes.length = 0; out.end = w.ctx.ckwEnd("pip", sid); out.endWrites = w.writes.length; out.endHtml = w.ctx.ckwEndHtml("pip", w.sess(), { fin: false }, String); }
    return out;
  };
  const a = run(SRC), b = run(CTRL.src);
  ok("staged: no results box / button on the unit page (as the control)", a.rows === "" && b.rows === "");
  ok("staged: the same screen, cards, answers and writes as the control", a.screen === b.screen && a.items === b.items && a.state === b.state && a.writes === b.writes);
  ok("staged: ckwEnd refuses it, writes nothing, no button", a.end === null && a.endWrites === 0 && a.endHtml === "");
}

console.log("\n── 8 · the wiring ──");
{
  const blk = SRC.slice(SRC.indexOf("// CKWHOLE2_START"), SRC.indexOf("// CKWHOLE2_END"));
  ok("every save in CKWHOLE2 goes through ckwFinish / ckSpentHeal (no db.ref of its own)", !/db\.ref|\.set\(|\.update\(|\.remove\(/.test(blk));
  ok("no confirm() / alert() in CKWHOLE2", !/\bconfirm\(|\balert\(/.test(blk));
  ok("the results box calls ckwEndHtml", /h\+=ckwEndHtml\(kid,s,R,esc\);   \/\/ CKWHOLE2/.test(SRC));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
