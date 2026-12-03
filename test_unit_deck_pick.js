// 🗂 UNITDECKPICK — Mom chooses which decks a kid gets, in a unit WITHOUT stages (2026-12-03). Runs the REAL code — UNITDECKPICK,
// unitEnroll, the CHECKUP block, CKWHOLE, MST_ENGINE, the RS4K gate (mastBankEligible), PUTSCHED, UNITTRACK, GATESTART — over a
// made-up family (kids pip, wren, moss) and made-up units:
//   · every deck ticked = today, byte for byte: the same writes and the same data as the code without UNITDECKPICK (plain start,
//     🩺 Check-up first, a one-deck unit, any unitEnroll caller without Mom's ask);
//   · a deck left out: one leaf unitStudies/<unit>/deckOff/<kid>/<deck>; never in the kid's list, modes, backs or gates; not asked in
//     the check-up; not held by it; not started when it finishes; mastFullBank / mastBankEligible / Waiting Decks never see it;
//   · the check-up's counts, "about N days", results and hold follow the ticked decks only;
//   · ＋ <deck> later: ▶ Start it (its first few start, nothing else moves) or 🩺 Check-up first (the "not started yet" check-up);
//     neither while the kid's check-up is still asking; Check-up first only when the kid has no check-up record;
//   · staged units and existing enrolments untouched; dry run writes nothing; a kid's device does nothing.
// Control (house rule): THIS tree with the UNITDECKPICK block cut out and its tagged lines put back from literal before/after pairs
// (each found exactly once, applied in order) — never another commit.
//   run: node test_unit_deck_pick.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = x => JSON.stringify(x);
const LADDER = ["every_other_day", "weekly", "bi_weekly", "monthly", "graduated"];

// ── the control ──
const PAIRS = [
  ["    if(isMom) inner+='<button onclick=\"'+(staged?'openUnit(\\''+utsJ(u.id)+'\\');unitStageFormOpen(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')':'unitEnroll(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')')+'\" style=\"flex-shrink:0;padding:6px 12px;border-radius:9px;border:1.5px solid var(--border);background:#fff;color:#1f2937;font-size:11.5px;font-weight:700;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">+ '+utsEsc(utsCap(kid))+'</button>';   // 🗂 UNITDECKPICK", "    if(isMom) inner+='<button onclick=\"'+(staged?'openUnit(\\''+utsJ(u.id)+'\\');unitStageFormOpen(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')':'unitEnroll(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')')+'\" style=\"flex-shrink:0;padding:6px 12px;border-radius:9px;border:1.5px solid var(--border);background:#fff;color:#1f2937;font-size:11.5px;font-weight:700;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">+ '+utsEsc(utsCap(kid))+'</button>';"],
  ["      h+='<button onclick=\"unitEnroll(\\''+u.id+'\\',\\''+k+'\\',1)\" '+(on?'disabled':'')+' style=\"padding:7px 14px;border-radius:10px;border:1.5px solid '+(on?'#86efac':'var(--border)')+';background:'+(on?'#f0fdf4':'#fff')+';color:'+(on?'#15803d':'#1f2937')+';font-size:12px;font-weight:700;cursor:'+(on?'default':'pointer')+';font-family:\\'DM Sans\\',sans-serif\">'+(on?'✓ ':'+ ')+cap(k)+'</button>'; });   // 🗂 UNITDECKPICK", "      h+='<button onclick=\"unitEnroll(\\''+u.id+'\\',\\''+k+'\\')\" '+(on?'disabled':'')+' style=\"padding:7px 14px;border-radius:10px;border:1.5px solid '+(on?'#86efac':'var(--border)')+';background:'+(on?'#f0fdf4':'#fff')+';color:'+(on?'#15803d':'#1f2937')+';font-size:12px;font-weight:700;cursor:'+(on?'default':'pointer')+';font-family:\\'DM Sans\\',sans-serif\">'+(on?'✓ ':'+ ')+cap(k)+'</button>'; });"],
  ["    if(!_unitStagedEnrollPending(u)&&typeof udpRowsHtml===\"function\") h+=udpRowsHtml(u,roster,esc);   // 🗂 UNITDECKPICK: + Kid's deck ticks · ＋ a deck left out earlier", ""],
  ["function unitEnroll(unitId,kid,ask){   // 🗂 UNITDECKPICK: ask = Mom's + Kid tap", "function unitEnroll(unitId,kid){"],
  ["  if(ask&&typeof udpAsk===\"function\"&&udpAsk(u,kid)) return;   // 🗂 UNITDECKPICK: the deck ticks are open — their Start calls back without ask", ""],
  ["  (typeof udpKeep===\"function\"?udpKeep(u,kid,u.decks||[]):(u.decks||[])).forEach(d=>{   // 🗂 UNITDECKPICK: a deck left out for this kid gets nothing", "  (u.decks||[]).forEach(d=>{"],
  ["    if(settings.cat_gate&&(typeof udpKeep===\"function\"?udpKeep(u,kid,u.decks||[]):(u.decks||[])).some(d=>d&&d.gate&&d.gate.subject)){ const _gu={}; (typeof udpKeep===\"function\"?udpKeep(u,kid,u.decks||[]):(u.decks||[])).forEach(d=>{ if(d&&d.gate&&d.gate.subject) _gu[d.key]={subject:d.gate.subject}; }); db.ref(\"mastery/\"+kid+\"_settings/cat_gate\").update((typeof haKeys===\"function\"?haKeys(_gu):_gu)); }   // 🗂 UNITDECKPICK", "    if(settings.cat_gate&&(u.decks||[]).some(d=>d&&d.gate&&d.gate.subject)){ const _gu={}; (u.decks||[]).forEach(d=>{ if(d&&d.gate&&d.gate.subject) _gu[d.key]={subject:d.gate.subject}; }); db.ref(\"mastery/\"+kid+\"_settings/cat_gate\").update((typeof haKeys===\"function\"?haKeys(_gu):_gu)); }"],
  ["function ckwCards(session,kid){   // 🗂 UNITDECKPICK: kid (or the session's ckKid) → only the decks that kid gets", "function ckwCards(session){"],
  ["  (t=>typeof udpKeep===\"function\"?udpKeep(u,kid!=null?kid:session.ckKid,t):t)(Array.isArray(u.decks)?u.decks:Object.values(u.decks||{})).forEach(d=>{   // 🗂 UNITDECKPICK", "  (Array.isArray(u.decks)?u.decks:Object.values(u.decks||{})).forEach(d=>{"],
  ["  ckwCards({unit:u.id},kid).forEach(c=>{ if(have.has(String(c._dk)+\"\\n\"+String(c.name))) out.push({d:c._dk,n:c.name}); });   // 🗂 UNITDECKPICK", "  ckwCards({unit:u.id}).forEach(c=>{ if(have.has(String(c._dk)+\"\\n\"+String(c.name))) out.push({d:c._dk,n:c.name}); });"],
  ["      if(!(t=>typeof udpKeep===\"function\"?udpKeep(u,kid,t):t)(Array.isArray(u.decks)?u.decks:Object.values(u.decks||{})).some(d=>d&&d.key===cat)) return false;   // 🗂 UNITDECKPICK: a deck left out for this kid is not held", "      if(!(Array.isArray(u.decks)?u.decks:Object.values(u.decks||{})).some(d=>d&&d.key===cat)) return false;"],
  ["  (typeof udpKeep===\"function\"?udpKeep(u,kid,u.decks||[]):(u.decks||[])).forEach(d=>{   // 🗂 UNITDECKPICK", "  (u.decks||[]).forEach(d=>{"],
  ["  (typeof udpKeep===\"function\"?udpKeep(u,kid,(u&&u.decks)||[]):((u&&u.decks)||[])).forEach(d=>{   // 🗂 UNITDECKPICK", "  ((u&&u.decks)||[]).forEach(d=>{"],
  ["  if(!ckwCards(rec,kid).length){ if(typeof gwShowToast===\"function\") gwShowToast(\"Every card in this unit is already started\"); return null; }   // 🗂 UNITDECKPICK", "  if(!ckwCards(rec).length){ if(typeof gwShowToast===\"function\") gwShowToast(\"Every card in this unit is already started\"); return null; }"],
  ["  ckwCards(s,kid).forEach(c=>{   // 🗂 UNITDECKPICK", "  ckwCards(s).forEach(c=>{"],
  ["function ckwOpen(unitId,kid){ if(!(typeof momHere===\"function\"&&momHere())) return; ckwForm={unitId:unitId,kid:kid,perDay:CK_DEFAULTS.perDay,off:{}}; ckwRe(); }   // 🗂 UNITDECKPICK: off = the decks she unticks", "function ckwOpen(unitId,kid){ if(!(typeof momHere===\"function\"&&momHere())) return; ckwForm={unitId:unitId,kid:kid,perDay:CK_DEFAULTS.perDay}; ckwRe(); }"],
  ["  if(!ckwForm) return; const F=ckwForm; if(typeof udpCkSave===\"function\"&&!udpCkSave(F)) return;   // 🗂 UNITDECKPICK: her pick is saved first, so the check-up and the enrolment read it\n  const sid=ckwCreate(F.unitId,F.kid,F.perDay); if(!sid) return;", "  if(!ckwForm) return; const F=ckwForm, sid=ckwCreate(F.unitId,F.kid,F.perDay); if(!sid) return;"],
  ["    const n=enrolled?ckwCards({unit:u.id,ckSkip:ckwHaveSkip(k,u)},k).length:ckwCards({unit:u.id},k).length;   // 🗂 UNITDECKPICK", "    const n=enrolled?ckwCards({unit:u.id,ckSkip:ckwHaveSkip(k,u)}).length:ckwCards({unit:u.id}).length;"],
  ["      const sel='font-size:11px;padding:3px 6px;border-radius:7px;border:1px solid #cbd5e1;background:#fff', per=+ckwForm.perDay||CK_DEFAULTS.perDay, nn=(enrolled||typeof udpCount!==\"function\")?n:udpCount(u,ckwForm.off);   // 🗂 UNITDECKPICK: nn = the ticked decks' cards", "      const sel='font-size:11px;padding:3px 6px;border-radius:7px;border:1px solid #cbd5e1;background:#fff', per=+ckwForm.perDay||CK_DEFAULTS.perDay;"],
  ["      if(!enrolled&&typeof udpPickHtml===\"function\"&&udpDeckList(u).length>1) h+=udpPickHtml(u,ckwForm.off,\"udpCkToggle\",esc);   // 🗂 UNITDECKPICK: which decks she gets\n      h+='<div>Checks a day <select style=\"'+sel+'\" onchange=\"ckwSet(this.value)\">'+[5,10,15,20].map(x=>'<option value=\"'+x+'\"'+(x===per?' selected':'')+'>'+x+'</option>').join('')+'</select> · '+nn+' cards · about '+Math.ceil(nn/per)+' day'+(Math.ceil(nn/per)===1?'':'s')+'</div>';   // 🗂 UNITDECKPICK", "      h+='<div>Checks a day <select style=\"'+sel+'\" onchange=\"ckwSet(this.value)\">'+[5,10,15,20].map(x=>'<option value=\"'+x+'\"'+(x===per?' selected':'')+'>'+x+'</option>').join('')+'</select> · '+n+' cards · about '+Math.ceil(n/per)+' day'+(Math.ceil(n/per)===1?'':'s')+'</div>';"],
  ["      h+='<div style=\"display:flex;gap:8px;margin-top:8px\"><button onclick=\"ckwGo()\" '+(nn?'':'disabled ')+'style=\"padding:6px 12px;border-radius:9px;border:none;background:#0f766e;color:#fff;font-size:12px;font-weight:800;cursor:pointer\">Start check-up</button><button onclick=\"ckwClose()\" style=\"padding:6px 12px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;font-weight:700;cursor:pointer\">Cancel</button></div></div>';   // 🗂 UNITDECKPICK", "      h+='<div style=\"display:flex;gap:8px;margin-top:8px\"><button onclick=\"ckwGo()\" style=\"padding:6px 12px;border-radius:9px;border:none;background:#0f766e;color:#fff;font-size:12px;font-weight:800;cursor:pointer\">Start check-up</button><button onclick=\"ckwClose()\" style=\"padding:6px 12px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;font-weight:700;cursor:pointer\">Cancel</button></div></div>';"]
];   // [new text, text before UNITDECKPICK] — generated from the change itself
function withoutUdp(src) {
  const a = src.indexOf("// UNITDECKPICK_START"), END = "// UNITDECKPICK_END\n", b = src.indexOf(END);
  if (a < 0 || b < a) throw new Error("no UNITDECKPICK block");
  let t = src.slice(0, a) + src.slice(b + END.length), n = 0;
  for (const [nw, od] of PAIRS) { if (t.split(nw).length !== 2) throw new Error("pair not found exactly once: " + nw.slice(0, 80)); t = od === "" ? t.replace(nw + "\n", "") : t.replace(nw, od); n++; }
  return { src: t, n };
}
const BASE = withoutUdp(SRC);
ok("the control: the block cut out and " + PAIRS.length + " tagged spots put back, each found exactly once", BASE.n === PAIRS.length && SRC.split("// UNITDECKPICK_START").length === 2);
ok("…and it holds no UNITDECKPICK at all (no tag, no udp… call)", !/UNITDECKPICK|udpKeep|udpAsk|udpRows|udpPick|udpCount|udpCkSave|deckOff/.test(BASE.src));

function loader(src) {
  const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
  const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
  return ["famDefs", "famList", "famDoneN", "famTrack", "mastDrillSettings", "mastIntroMaxFor", "mastIsParked", "mastIsDue", "mastIsNeverDrill", "mastFullBank", "mastMintFromBank",
    "unitEnroll", "mhqSessDelete", "mastDefKeyOk", "ckSessionFilter", "_ustCards", "_ustStageDef", "_unitStagedEnrollPending", "_wrEnrollLocked", "ubUnchecked"].map(fn).join("\n") + "\n" +
    cut("// UNITTRACK_START", "// UNITTRACK_END") + "\n" + cut("// PUTSCHED_START", "// PUTSCHED_END") + "\n" + cut("// ── RS4K_GATE_START", "// ── RS4K_GATE_END") + "\n" +
    cut("// GATESTART_START", "// GATESTART_END") + "\n" + cut("// ── MST_ENGINE_START ──", "// ── MST_ENGINE_END ──") + "\n" +
    cut("// CHECKUP_START", "// CHECKUP_END") + cut("// CKWHOLE_START", "// CKWHOLE_END") + "\n" +
    (src.indexOf("// UNITDECKPICK_START") >= 0 ? cut("// UNITDECKPICK_START", "// UNITDECKPICK_END") : "") + "\n" +
    "function utsJ(v){ return String(v).replace(/'/g,\"\\\\'\"); }\n";
}
const CODE = { feat: loader(SRC), base: loader(BASE.src) };

// ── made-up units ──
// "Grammar Lab": no stages, 3 decks, 12 cards, 2 at a time. Commas' fronts are sentences (rule cards: the back rides the item).
function GLAB() {
  const deck = (key, names) => ({ key, mode: "flip", introCap: 2, cards: names.map((n, i) => ({ name: n[0], def: n[1], order: i + 1 })) });
  return { id: "glab", title: "Grammar Lab", emoji: "✏️", decks: [
    deck("Commas", [["Red, blue, and green.", "Comma in a list."], ["Yes, I can.", "Comma after yes."], ["Dear Ann,", "Comma after a greeting."], ["Love, Sam", "Comma after a closing."]]),
    deck("Nouns", [["cat", "a thing"], ["park", "a place"], ["teacher", "a person"], ["Ohio", "a proper noun"], ["joy", "an idea"]]),
    deck("Verbs", [["run", "an action"], ["is", "a being verb"], ["jumped", "past tense"]]) ] };
}
function ONEDECK() { return { id: "solo", title: "Solo", decks: [{ key: "Solo Words", mode: "flip", introCap: 2, cards: [{ name: "alpha", def: "first", order: 1 }, { name: "beta", def: "second", order: 2 }, { name: "gamma", def: "third", order: 3 }] }] }; }
function FACTS() {
  const cards = []; let o = 0; [3, 4].forEach(n => { for (let k = 2; k <= 9; k++) cards.push({ family: "× " + n + "s", name: n + "×" + k, def: String(n * k), stage: 1, order: ++o }); });
  return { id: "factlab", title: "Fact Lab", stages: [{ n: 1, label: "Times tables" }], decks: [{ key: "Math Facts", mode: "flash", introCap: 3, cards }] };
}
const kidData = () => ({ ladder: LADDER, auto_pull: true });
function world(which, o) {
  o = o || {}; const writes = [], toasts = [], opened = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite,
    masteryKid: null, MAST_BANK_MAP: {}, unitStudies: { glab: GLAB(), solo: ONEDECK(), factlab: FACTS() },
    masteryData: { pip: [], pip_custom_items: [], pip_settings: kidData(), wren: [], wren_custom_items: [], wren_settings: kidData(), moss: [], moss_custom_items: [], moss_settings: kidData() },
    rulesData: { familyBlocks: {} }, famProgress: {}, cbTodayISO: () => "2026-12-03",
    fbArr: x => Array.isArray(x) ? x : (x && typeof x === "object" ? Object.keys(x).sort().map(k => x[k]) : x),
    MAST_TIER_ORDER: ["daily", "every_other_day", "every_third_day", "weekly", "bi_weekly", "monthly", "learned", "graduated"],
    MAST_TIER_INT: { daily: 1, every_other_day: 2, every_third_day: 3, weekly: 5, bi_weekly: 10, monthly: 20, learned: 60, graduated: null },
    mastKnowledgeType: i => i && i.knowledge_type, famLessonMap: () => null,
    currData: { subjects: {} }, lidStamped: () => true, lidDoneIdx: () => new Set(),
    mastCustomDef: () => "", mastGetDef: () => "", mastGetVisual: () => null, MAST_ANIMAL_EMOJI: {},
    mastUniqueId: (items, b) => { const ids = new Set(items.map(i => i && i.id)); if (!ids.has(b)) return b; let n = 2; while (ids.has(b + "_" + n)) n++; return b + "_" + n; },
    mastGetPrintNum: () => 100, mastStampNextDue: (item, items, tier, pn) => { item.next_due = pn + (tier === "monthly" ? 20 : 1); },
    DAYKEY: "20261203", mstTodayKey: () => ctx.DAYKEY, MOM: true, momHere: () => ctx.MOM, DRY: !!o.dry, _dryRun: () => ctx.DRY,
    gwShowToast: m => toasts.push(m), _mastRe: () => {}, renderAll: () => {}, renderUnits: () => {}, alert: () => {}, openUnit: id => opened.push(id),
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), haKeys: x => x, haKey: k => String(k).replace(/[.#$\[\]\/%]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")),
    HA_LS: { setItem() {}, getItem() { return null; } }, document: { getElementById: () => ({}) },
    weekData: { tasks: [] }, dbg: () => {}, mhqKid: "pip", mhqSessionRows: () => [], confirm: () => true, setInterval: () => 0, clearInterval: () => {},
    db: { ref: p => ({ set: v => writes.push(["set", p, J(v)]), update: v => writes.push(["update", p, J(v)]), remove: () => writes.push(["remove", p]), transaction: () => writes.push(["tx", p]) }) } };
  vm.createContext(ctx);
  vm.runInContext(CODE[which], ctx);
  return { ctx, writes, toasts, opened, M: ctx.masteryData, U: ctx.unitStudies, which };
}
const ev = (w, js) => vm.runInContext(js, w.ctx);
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const deckOf = (w, kid) => new Set((w.M[kid + "_custom_items"] || []).map(b => b.cat));
const itemDecks = (w, kid) => new Set((w.M[kid] || []).map(i => i.subject));
const snap = w => J({ M: w.M, glab: w.U.glab, writes: w.writes }).replace(/\\?"(t|at)\\?":[0-9.]+/g, '"$1":0');   // answer seconds / clock times differ run to run
// Answer a whole-unit check-up: every card ✗ (or by rule), day after day, Keep going like Mom.
function runAll(w, kid, sid, rule) {
  const RUN = () => ev(w, "ckRun");
  for (let g = 0; g < 300; g++) {
    const s = w.ctx.ckSession(kid, sid), p = w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState(kid, sid)); if (p.complete) return true;
    if (!RUN()) { w.ctx.ckStart(kid, sid, 0); if (!RUN() || !w.ctx.ckTodayLeft(s, w.ctx.ckState(kid, sid), w.ctx.ckDayKey(), RUN().extra)) { ev(w, "ckRun = null"); w.ctx.DAYKEY = String(+w.ctx.DAYKEY + 1); continue; } }
    const q = w.ctx.ckPlan(w.ctx.ckCards(s), s, w.ctx.ckState(kid, sid)), f = w.ctx.ckMix(q.queue, kid, sid, w.ctx.ckDayKey(), false)[0];
    w.ctx.ckTap(rule ? rule(f.card.name, f.card._dk) : "m");
  }
  return false;
}

console.log("── 1 · every deck ticked = today, byte for byte ──");
{ // plain start of a 3-deck unit: the form, then Start with nothing unticked
  const w = world("feat"), c = world("base");
  w.ctx.unitEnroll("glab", "pip", 1);
  ok("+ Pip on a 3-deck unit opens the deck form first (nothing written yet)", w.writes.length === 0 && /Start Pip — which decks\?/.test(w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc)));
  const form = w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc);
  ok("…every deck ticked, with its card count; Start says 12 cards", (form.match(/type="checkbox" checked/g) || []).length === 3 && /Commas <span[^>]*>· 4/.test(form) && /Nouns <span[^>]*>· 5/.test(form) && /Verbs <span[^>]*>· 3/.test(form) && /Start Pip · 12 cards/.test(form));
  ev(w, "udpGo()"); c.ctx.unitEnroll("glab", "pip");
  ok("Start with every deck ticked: the same writes and the same data as the code without UNITDECKPICK", snap(w) === snap(c), [w.writes.length, c.writes.length]);
  ok("…no deckOff written at all", !w.writes.some(x => /deckOff/.test(x[1])) && !w.U.glab.deckOff);
  ok("…all 3 decks in Pip's list, 2 learning in each", ["Commas", "Nouns", "Verbs"].every(d => deckOf(w, "pip").has(d)) && w.M.pip.length === 6); }
{ // 🩺 Check-up first with nothing unticked
  const w = world("feat"), c = world("base");
  w.ctx.ckwOpen("glab", "wren"); c.ctx.ckwOpen("glab", "wren");
  const fw = w.ctx.ckwRowsHtml(w.U.glab, ["wren"], esc), fc = c.ctx.ckwRowsHtml(c.U.glab, ["wren"], esc);
  ok("the check-up form shows the same count and days as before (12 cards · about 2 days) plus the deck ticks", /12 cards · about 2 days/.test(fw) && /12 cards · about 2 days/.test(fc) && (fw.match(/type="checkbox" checked/g) || []).length === 3 && !/checkbox/.test(fc));
  ok("…and without the ticks it is the control's form byte for byte", fw.replace(/<div style="display:flex;flex-direction:column;gap:3px;margin:6px 0 4px">.*?<\/label><\/div>/, "") === fc);
  ev(w, "ckwGo()"); ev(c, "ckwGo()");
  ok("Start check-up with every deck ticked: the same writes and data as the control", snap(w) === snap(c), [w.writes.map(x => x[1]), c.writes.map(x => x[1])]);
  ok("…the same 12 cards asked", w.ctx.ckCards(w.ctx.ckwSessionFor("wren", "glab")).length === 12);
  const sw = w.ctx.ckwSessionFor("wren", "glab"), sc = c.ctx.ckwSessionFor("wren", "glab");
  runAll(w, "wren", sw.sid, (n, d) => d === "Nouns" ? "c" : "m"); runAll(c, "wren", sc.sid, (n, d) => d === "Nouns" ? "c" : "m");
  ok("…answered the same way, it finishes with the same writes and data", snap(w) === snap(c));
  ok("…and the same results box", w.ctx.ckwResultsHtml("wren", w.ctx.ckwSessionFor("wren", "glab"), esc) === c.ctx.ckwResultsHtml("wren", c.ctx.ckwSessionFor("wren", "glab"), esc)); }
{ // a one-deck unit: no form, starts at once
  const w = world("feat"), c = world("base");
  w.ctx.unitEnroll("solo", "pip", 1); c.ctx.unitEnroll("solo", "pip", 1);
  ok("a one-deck unit: Mom's Start tap starts at once — the control's writes and data", w.writes.length > 0 && J({ M: w.M, w: w.writes }) === J({ M: c.M, w: c.writes }) && !/which decks/.test(w.ctx.udpRowsHtml(w.U.solo, ["pip"], esc)));
  ok("…and so does every other caller (no third argument, e.g. putting a unit on the schedule) on a 3-deck unit", (() => { const v = world("feat"), b = world("base"); v.ctx.unitEnroll("glab", "moss"); b.ctx.unitEnroll("glab", "moss"); return v.writes.length > 0 && snap(v) === snap(b); })());
  ok("with the unit not open (unitOpenId elsewhere): Mom's tap opens the unit's page with the deck form", (() => { const v = world("feat"); ev(v, "var unitOpenId = null"); v.ctx.unitEnroll("glab", "moss", 1); return v.opened.join() === "glab" && v.writes.length === 0 && /Start Moss — which decks\?/.test(v.ctx.udpRowsHtml(v.U.glab, ["moss"], esc)); })());
  ok("…on the unit's own page it just shows the form (no second open)", (() => { const v = world("feat"); ev(v, "var unitOpenId = 'glab'"); v.ctx.unitEnroll("glab", "moss", 1); return v.opened.length === 0 && /Start Moss — which decks\?/.test(v.ctx.udpRowsHtml(v.U.glab, ["moss"], esc)); })()); }
{ // an existing enrolment (no deckOff): the very same deck list comes back
  const w = world("feat"); w.ctx.unitEnroll("glab", "moss"); const u = w.U.glab;
  ok("an existing enrolment has no deckOff: udpKeep hands back the very same list (same object)", w.ctx.udpKeep(u, "moss", u.decks) === u.decks && w.ctx.udpOff(u, "moss").size === 0);
  ok("…and nothing shows under Start for that kid", w.ctx.udpRowsHtml(u, ["moss"], esc) === ""); }

console.log("\n── 2 · + Kid: a deck left out ──");
{ const w = world("feat"), c = world("base");
  w.ctx.unitEnroll("glab", "pip", 1); ev(w, "udpToggle('Commas')");
  const form = w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc);
  ok("unticking Commas: its box is empty, Start says 8 cards", /onchange="udpToggle\('Commas'\)">Commas/.test(form) && (form.match(/type="checkbox" checked/g) || []).length === 2 && /Start Pip · 8 cards/.test(form));
  ev(w, "udpGo()"); c.ctx.unitEnroll("glab", "pip");
  ok("ONE targeted write for the pick: update unitStudies/glab/deckOff/pip {Commas:true}", w.writes.filter(x => /deckOff/.test(x[1])).map(x => x.join(" ")).join() === 'update unitStudies/glab/deckOff/pip {"Commas":true}' && J(w.U.glab.deckOff) === J({ pip: { Commas: true } }));
  ok("Commas is not in Pip's list; Nouns and Verbs are (8 cards)", !deckOf(w, "pip").has("Commas") && w.M.pip_custom_items.length === 8);
  ok("no Commas card started; Nouns and Verbs start 2 each, as before", !itemDecks(w, "pip").has("Commas") && w.M.pip.length === 4 && J(w.M.pip.filter(i => i.subject !== "Commas")) === J(c.M.pip.filter(i => i.subject !== "Commas")));
  const st = w.M.pip_settings;
  ok("no Commas mode, start count, back or gate in Pip's settings", !("Commas" in st.cat_modes) && !("Commas" in st.cat_intro_max) && !Object.keys(st.definitions).some(k => /,/.test(k)) && !(st.cat_gate || {}).Commas);
  ok("never handed out later: mastFullBank and mastBankEligible have no Commas (the drill's auto-pull, study sessions, Waiting Decks read these)", !("Commas" in w.ctx.mastFullBank("pip")) && J(w.ctx.mastBankEligible("pip", "Commas")) === "[]");
  ok("…where the control gives Commas to Pip (all 4 in the list)", deckOf(c, "pip").has("Commas") && c.ctx.mastBankEligible("pip", "Commas").length === 4);
  const rows = w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc);
  ok("the unit page: “Left out for Pip: ＋ Commas”", /Left out for Pip:<\/b><button onclick="udpAddOpen\('glab','pip','Commas'\)"[^>]*>＋ Commas<\/button>/.test(rows));
  ok("Pip's own check-up button counts only the decks Pip gets: 8 in the list − 4 started = 4 not started (control: 6)", /Check-up \(4 not started\) · Pip/.test(w.ctx.ckwRowsHtml(w.U.glab, ["pip"], esc)) && /Check-up \(6 not started\) · Pip/.test(c.ctx.ckwRowsHtml(c.U.glab, ["pip"], esc)));
  ok("unticking every deck: Start is off and does nothing", (() => { const v = world("feat"); v.ctx.unitEnroll("glab", "wren", 1); ["Commas", "Nouns", "Verbs"].forEach(d => ev(v, "udpToggle('" + d + "')")); const h = v.ctx.udpRowsHtml(v.U.glab, ["wren"], esc); ev(v, "udpGo()"); return /<button onclick="udpGo\(\)" disabled/.test(h) && v.writes.length === 0 && !v.U.glab.enrolled; })());
  ok("Cancel closes the form, nothing written", (() => { const v = world("feat"); v.ctx.unitEnroll("glab", "wren", 1); ev(v, "udpToggle('Verbs')"); ev(v, "udpClose()"); return v.writes.length === 0 && v.ctx.udpRowsHtml(v.U.glab, ["wren"], esc) === ""; })()); }
{ // an earlier leaf for a kid who isn't in the unit now, then Start with every deck ticked → the leaf is cleared
  const w = world("feat"); w.U.glab.deckOff = { moss: { Verbs: true } };
  w.ctx.unitEnroll("glab", "moss", 1);
  ok("an earlier pick doesn't carry over: the form opens with every deck ticked", (w.ctx.udpRowsHtml(w.U.glab, ["moss"], esc).match(/type="checkbox" checked/g) || []).length === 3);
  ev(w, "udpGo()");
  ok("…Start clears that one leaf (update {Verbs:null}) and Moss gets all 3 decks", w.writes.filter(x => /deckOff/.test(x[1])).map(x => x.join(" ")).join() === 'update unitStudies/glab/deckOff/moss {"Verbs":null}' && !(w.U.glab.deckOff || {}).moss && deckOf(w, "moss").has("Verbs")); }
{ // unitEnroll's own refusal: nothing saved
  const w = world("feat"); w.ctx.ubUnchecked = () => ["x"];
  ev(w, "ubUnchecked = () => ['x']"); w.ctx.unitEnroll("glab", "wren", 1); ev(w, "udpToggle('Verbs')"); ev(w, "udpGo()");
  ok("a unit Start would refuse (unchecked cards): the pick isn't saved either", w.writes.length === 0 && !w.U.glab.deckOff); }

console.log("\n── 3 · 🩺 Check-up first with a deck left out ──");
{ const w = world("feat"), c = world("base");
  w.ctx.ckwOpen("glab", "wren"); ev(w, "udpCkToggle('Verbs')");
  const form = w.ctx.ckwRowsHtml(w.U.glab, ["wren"], esc);
  ok("the form: Verbs unticked → 9 cards · about 1 day (10 a day)", /onchange="udpCkToggle\('Verbs'\)">Verbs/.test(form) && /· 9 cards · about 1 day</.test(form));
  ev(w, "ckwSet(5)");
  ok("…5 a day → about 2 days", /· 9 cards · about 2 days/.test(w.ctx.ckwRowsHtml(w.U.glab, ["wren"], esc)));
  ev(w, "ckwSet(10)"); ev(w, "ckwGo()");
  const s = w.ctx.ckwSessionFor("wren", "glab");
  ok("the pick is saved first: update unitStudies/glab/deckOff/wren {Verbs:true}, before the session record", (() => { const i = w.writes.findIndex(x => /deckOff/.test(x[1])), j = w.writes.findIndex(x => /_sessions/.test(x[1])); return i >= 0 && i < j && w.writes[i][2] === '{"Verbs":true}'; })());
  ok("the check-up asks 9 cards, none from Verbs", w.ctx.ckCards(s).length === 9 && !w.ctx.ckCards(s).some(c => c._dk === "Verbs"));
  ok("the toast says 9 cards", w.toasts.some(t => /— 9 cards, up to 10 a day/.test(t)));
  ok("enrolled without Verbs: not in Wren's list, modes or backs; nothing started yet", !deckOf(w, "wren").has("Verbs") && w.M.wren_custom_items.length === 9 && !("Verbs" in w.M.wren_settings.cat_modes) && w.M.wren.length === 0);
  ok("the hold follows the ticked decks: Commas and Nouns held, Verbs not", w.ctx.ckwHeld("wren", "Commas") && w.ctx.ckwHeld("wren", "Nouns") && !w.ctx.ckwHeld("wren", "Verbs"));
  ok("results box while asking: 0 of 9 asked · about 1 day left", /Check-up: 0 of 9 cards asked · about 1 day left/.test(w.ctx.ckwResultsHtml("wren", s, esc)));
  ok("while it asks, Verbs shows as left out with no ＋ (add one when the check-up is done)", /Left out for Wren:<\/b>Verbs <span[^>]*>— add one when the check-up is done/.test(w.ctx.udpRowsHtml(w.U.glab, ["wren"], esc)));
  w.ctx.udpAddOpen("glab", "wren", "Verbs");
  ok("…and adding it is refused while it asks (nothing written)", (() => { const n = w.writes.length; return ev(w, "udpAdd('start')") === null && w.writes.length === n; })());
  ev(w, "udpAddForm = null");
  ok("every card answered ✗ finishes it", runAll(w, "wren", s.sid));
  ok("the finish starts 2 of Commas and 2 of Nouns — never Verbs", J([...itemDecks(w, "wren")].sort()) === J(["Commas", "Nouns"]) && w.M.wren.length === 4);
  const R = w.ctx.ckwResults("wren", w.ctx.ckwSessionFor("wren", "glab"));
  ok("results: 9 to learn in two decks (no Verbs list)", R.total === 9 && R.learn === 9 && J(R.decks.map(d => d.deck)) === J(["Commas", "Nouns"]));
  ok("after it: the hold lifts; mastBankEligible still has no Verbs for Wren", !w.ctx.ckwHeld("wren", "Nouns") && J(w.ctx.mastBankEligible("wren", "Verbs")) === "[]" && w.ctx.mastBankEligible("wren", "Nouns").length === 5);
  // the control holds and asks all three
  c.ctx.ckwOpen("glab", "wren"); ev(c, "ckwGo()");
  ok("(control: the same check-up asks 12 and holds Verbs too)", c.ctx.ckCards(c.ctx.ckwSessionFor("wren", "glab")).length === 12 && c.ctx.ckwHeld("wren", "Verbs")); }

console.log("\n── 4 · ＋ a left-out deck later ──");
{ const w = world("feat");
  w.ctx.unitEnroll("glab", "pip", 1); ev(w, "udpToggle('Commas')"); ev(w, "udpToggle('Verbs')"); ev(w, "udpGo()");
  ok("Pip started with Nouns only (Commas and Verbs left out)", J([...deckOf(w, "pip")]) === J(["Nouns"]) && J(w.U.glab.deckOff.pip) === J({ Commas: true, Verbs: true }));
  // graduate Pip's 2 learning Nouns so a deck-wide start would have started more Nouns
  w.M.pip.forEach(i => { i.status = "active"; i.tier = "graduated"; });
  w.ctx.udpAddOpen("glab", "pip", "Commas");
  const h = w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc);
  ok("＋ Commas opens: ▶ Start it · 🩺 Check-up first (Pip has no check-up record) · Cancel", /＋ Commas for Pip · 4 cards/.test(h) && /udpAdd\('start'\)/.test(h) && /udpAdd\('checkup'\)/.test(h));
  const before = w.writes.length, iu = ev(w, "udpAdd('start')"), W = w.writes.slice(before);
  ok("▶ Start it: the leaf is removed (remove unitStudies/glab/deckOff/pip/Commas)", W.some(x => x[0] === "remove" && x[1] === "unitStudies/glab/deckOff/pip/Commas") && J(w.U.glab.deckOff.pip) === J({ Verbs: true }));
  ok("…Commas goes into Pip's list (4 cards) with its mode and start count", w.M.pip_custom_items.filter(b => b.cat === "Commas").length === 4 && w.M.pip_settings.cat_modes.Commas === "flip" && w.M.pip_settings.cat_intro_max.Commas === 2);
  ok("…its first 2 cards start as learning (rule cards: the back on the card); nothing else starts", Object.keys(iu).length === 2 && Object.values(iu).every(i => i.subject === "Commas" && i.status === "introduction" && i.review_mode === "recite") && w.M.pip.filter(i => i.subject === "Nouns" && i.status === "introduction").length === 0);
  ok("…every write targeted (no whole mastery/<kid>, settings or bank set)", W.every(x => x[0] !== "set" || /enrolled\/pip$/.test(x[1])) && W.some(x => x[0] === "update" && x[1] === "mastery/pip"));
  ok("…and Verbs is still left out (the row now offers only ＋ Verbs)", /＋ Verbs<\/button><\/div>$/.test(w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc)) && !/＋ Commas/.test(w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc)));
  // 🩺 Check-up first for Verbs
  w.ctx.udpAddOpen("glab", "pip", "Verbs"); const b2 = w.writes.length; ev(w, "udpAdd('checkup')");
  ok("🩺 Check-up first: Verbs into Pip's list with NO card started, and the check-up form opens for Pip", w.M.pip_custom_items.filter(b => b.cat === "Verbs").length === 3 && !itemDecks(w, "pip").has("Verbs") && !(w.U.glab.deckOff || {}).pip && ev(w, "ckwForm && ckwForm.kid") === "pip");
  ok("…the form is the “not started yet” check-up (no deck ticks for a started kid): 3 Nouns + 2 Commas + 3 Verbs = 8", (() => { const f = w.ctx.ckwRowsHtml(w.U.glab, ["pip"], esc); return /every card not started yet, once/.test(f) && /· 8 cards ·/.test(f) && !/checkbox/.test(f); })());
  ev(w, "ckwGo()"); const s = w.ctx.ckwSessionFor("pip", "glab");
  ok("…started, it asks those 8 (Verbs included)", w.ctx.ckCards(s).length === 8 && w.ctx.ckCards(s).filter(c => c._dk === "Verbs").length === 3); }
{ // Check-up first is not offered when the kid already has a check-up record for the unit
  const w = world("feat");
  w.ctx.ckwOpen("glab", "wren"); ev(w, "udpCkToggle('Verbs')"); ev(w, "ckwGo()"); runAll(w, "wren", w.ctx.ckwSessionFor("wren", "glab").sid);
  w.ctx.udpAddOpen("glab", "wren", "Verbs"); const h = w.ctx.udpRowsHtml(w.U.glab, ["wren"], esc);
  ok("after a finished check-up (its record kept): ＋ Verbs offers ▶ Start it only", /udpAdd\('start'\)/.test(h) && !/udpAdd\('checkup'\)/.test(h));
  ok("…udpAdd('checkup') is refused, nothing written", (() => { const n = w.writes.length; return ev(w, "udpAdd('checkup')") === null && w.writes.length === n; })());
  const iu = ev(w, "udpAdd('start')");
  ok("…▶ Start it works: 2 Verbs learning, Verbs back in Wren's list", Object.keys(iu || {}).length === 2 && deckOf(w, "wren").has("Verbs")); }

console.log("\n── 5 · staged units, dry run, a kid's device ──");
{ const w = world("feat"), c = world("base");
  ok("a staged unit: no deck form, no ＋ row, the check-up rows are the control's (none)", w.ctx.udpRowsHtml(w.U.factlab, ["pip"], esc) === "" && w.ctx.ckwRowsHtml(w.U.factlab, ["pip"], esc) === c.ctx.ckwRowsHtml(c.U.factlab, ["pip"], esc));
  w.ctx.unitEnroll("factlab", "pip", 1);
  ok("…+ Kid on it does what unitEnroll does there (nothing — staged units start per kid)", w.writes.length === 0 && !w.U.factlab.enrolled); }
{ const w = world("feat", { dry: true });
  w.ctx.unitEnroll("glab", "pip", 1); ev(w, "udpToggle('Commas')"); ev(w, "udpGo()");
  ok("dry run: the pick lives in memory only — no deckOff write", !w.writes.some(x => /deckOff/.test(x[1])) && J(w.U.glab.deckOff) === J({ pip: { Commas: true } }));
  w.ctx.udpAddOpen("glab", "pip", "Commas"); const n = w.writes.length; ev(w, "udpAdd('start')");
  ok("dry run: ＋ Commas writes nothing either", !w.writes.slice(n).some(x => /deckOff|mastery\/pip$|_custom_items|_settings/.test(x[1]))); }
{ const w = world("feat"); w.ctx.MOM = false;
  w.ctx.unitEnroll("glab", "pip", 1); w.ctx.udpAddOpen("glab", "pip", "Commas");
  ok("a kid's device: no form, no ＋, no rows, nothing written", w.writes.length === 0 && w.ctx.udpRowsHtml(w.U.glab, ["pip"], esc) === "" && ev(w, "udpForm") === null && ev(w, "udpAddForm") === null); }

console.log("\n── 6 · where the hooks are ──");
{ const rud = SRC.slice(SRC.indexOf("function renderUnitDetail("), SRC.indexOf("function unitEnroll("));
  ok("+ Kid on the unit page still reads onclick=\"unitEnroll(…)\" — now with ,1 (Mom's tap: ask which decks)", rud.indexOf(`h+='<button onclick="unitEnroll(\\''+u.id+'\\',\\''+k+'\\',1)" `) > 0);
  ok("the deck rows sit right after the check-up rows, unstaged units only", /h\+=ckwRowsHtml\(u,roster,esc\);[^\n]*\n\s*if\(!_unitStagedEnrollPending\(u\)&&typeof udpRowsHtml==="function"\) h\+=udpRowsHtml\(u,roster,esc\);/.test(rud));
  ok("the kid's “Not enrolled yet” Start is main's text, untouched — it starts every deck, as today (test_units_tab pins it)", SRC.indexOf(`unitStageFormOpen(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')':'unitEnroll(\\''+utsJ(u.id)+'\\',\\''+utsJ(kid)+'\\')')+'" `) > 0);
  ok("the block sits right after unitEnroll", /\n}\n\/\/ UNITDECKPICK_START/.test(SRC.slice(SRC.indexOf("function unitEnroll("), SRC.indexOf("// UNITDECKPICK_START") + 25))); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
