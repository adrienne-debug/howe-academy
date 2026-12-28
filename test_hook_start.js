/* HOOKSTART + SUYES (2026-12-27) — found while turning on the January units:
 *   1. every 🔗 Hook up leaves each card it adds WITH its answer (the two grammar hook-ups saved 46 cards with none);
 *   2. a deck brand new to the kid starts its first cards, up to its "new at a time", as "+ Kid" does — a deck the kid has, or one
 *      held or opened by a book, starts nothing; no card a kid already has is ever in the plan;
 *   3. an answer already saved for the kid is never replaced;
 *   4. ＋ Add the new stages: a long stage list folds to one line, and the plan scrolls into view.
 * Run: node test_hook_start.js   (pretend data only) */
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const J = o => JSON.stringify(o);
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + J(d).slice(0, 900) : "")); } }
const fnSrc = n => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
const cut = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b, HTML.indexOf(a)));
const BLOCK = cut("// STARTER_UNITS_START", "// STARTER_UNITS_END");
const LATER = HTML.slice(HTML.indexOf("// LOOSEDECKS_START"), HTML.indexOf("// VOCAB56_END"));   // the word units, built after the unit block
const VOCAB = cut("const MAST_VOCAB_DEFS={", 'if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS');
const cm = HTML.indexOf("const MAST_COLOR_MAP={"), CMAP = HTML.slice(cm, HTML.indexOf("};", cm) + 2);
const FNS = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
function boot(md, o) {
  o = o || {};
  const G = { writes: [], masteryData: md || {}, unitStudies: {}, dry: !!o.dry, scrolled: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "BANKS", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; function ldPin(){ return null; } function subjName(k,s){ return s; }
    const document={ getElementById:id=>({ innerHTML:"", scrollIntoView(a){ G.scrolled.push([id,a&&a.block]); } }) };
    function laGrowRetired(){ return false; }
    let masteryKid="kida"; const MAST_BANK_MAP=BANKS; ${VOCAB}
    ${CMAP}
    ${FNS}
    ${BLOCK}
    ${LATER}
    return { STARTER_UNITS, UA_ATTACH, MAST_VOCAB_DEFS, uaSpec, uaPlanAttach, uaApplyAttach, uaAttachOpen, uaAttachHtml, suOpen, suHtml, suPlan, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _ustCards, mastFullBank, get view(){ return uaAttachView; } };`)(G, db, o.banks || {});
  w.G = G; return w;
}
const esc = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"), flush = () => new Promise(r => setTimeout(r, 0));
const LAN = "la_next_path", PRAC = "Grammar Practice", KID = "ellis";
const NOUN = { id: "k0", subject: "Grammar", prompt: "noun", answer: "a person, place or thing", status: "active", tier: "weekly", next_due: 212, consecutive_correct: 3 };
const world = (settings, items, o) => { const w = boot({ [KID]: items || [Object.assign({}, NOUN)], [KID + "_custom_items"]: [{ cat: "Grammar", name: "noun" }], [KID + "_settings"]: Object.assign({ cat_modes: {}, cat_intro_max: {}, definitions: {} }, settings || {}) }, o); w.G.unitStudies[LAN] = w.STARTER_UNITS[LAN](); return w; };
const starts = (P, k) => P.writes.filter(x => new RegExp("^mastery/" + (k || KID) + "/\\d+$").test(x.path));

(async () => {
  console.log("\n1. Every hook-up saves the answers");
  { const w0 = boot({}), rows = []; Object.keys(w0.UA_ATTACH).forEach(id => Object.keys(w0.UA_ATTACH[id]).forEach(k => rows.push([id, k])));
    ok(rows.length >= 15, "the hook-up rows in the code are all checked", rows.length);
    const MATH = new Set(["Math Facts"]);   // a fact's answer is worked out by the app itself (MAST_MATH_ANS)
    const bare = []; let checked = 0;
    rows.forEach(([id, k]) => { const w = boot({ [k]: [] }); if (!w.STARTER_UNITS[id]) return; const u = w.G.unitStudies[id] = w.STARTER_UNITS[id](); if (u._shell) return;
      const P = w.uaPlanAttach(id, k, 1); if (!P.ok) return; checked++;
      const saved = {}; P.writes.forEach(x => { const m = /_settings\/definitions\/(.+)$/.exec(x.path); if (m) saved[m[1].replace(/%([0-9A-F]{2})/g, (z, h) => String.fromCharCode(parseInt(h, 16)))] = x.value; });
      const cards = w._ustCards(u, P.sum.stage); P.sum.added.forEach(n => { const c = cards.find(x => x.name === n); if (!c || c.def == null || MATH.has(c._dk)) return;
        if (saved[n] !== String(c.def) && w.MAST_VOCAB_DEFS[n.toLowerCase()] !== String(c.def)) bare.push(id + " · " + k + " · " + n); }); });
    ok(checked >= 10 && !bare.length, "no hook-up adds a card whose answer is nowhere", [checked, bare.slice(0, 6), bare.length]); }

  console.log("\n2. A deck new to the child starts, as “+ Kid” does");
  { const w = world(), before = J(w.G.masteryData[KID]), P = w.uaPlanAttach(LAN, KID, 5), st = starts(P).filter(x => x.value.subject === PRAC);
    const prac = w._ustCards(w.G.unitStudies[LAN], 1).filter(c => c._dk === PRAC);
    ok(st.length === 2 && st.every((x, i) => x.value.prompt === prac[i].name && x.value.answer === prac[i].def && x.value.status === "introduction"), "the first 2 practice cards start with their answers", st);
    ok(starts(P).every(x => Number(x.path.split("/").pop()) >= 1) && !starts(P).some(x => x.value.subject === "Grammar"), "after the card the child has; Grammar, a deck the child has, starts nothing");
    // the same card "+ Kid" makes for a new child
    const n = boot({ kidz: [] }); n.G.unitStudies[LAN] = n.STARTER_UNITS[LAN](); n.unitStageFormOpen(LAN, "kidz"); n.unitStageFormSet("stage", "1"); n.unitStageEnroll();
    const z = n.G.masteryData.kidz.filter(i => i.subject === PRAC), shape = c => { const o = Object.assign({}, c); delete o.id; return Object.keys(o).sort().map(k => [k, o[k]]); };
    ok(z.length === 2 && J(z.map(shape)) === J(st.map(x => shape(x.value))), "card for card what “+ Kid” starts", [z[0], st[0] && st[0].value]);
    w.uaAttachOpen(LAN, KID); const html = w.uaAttachHtml(w.G.unitStudies[LAN], KID, esc, () => "");
    ok(/<b>Grammar Practice<\/b> is new to Ellis, so its first <b>2<\/b> cards start now: /.test(html) && /The next ones come as those are learned/.test(html), "the plan says so before Yes");
    { const f = boot({ [KID]: [] }); f.G.unitStudies[LAN] = f.STARTER_UNITS[LAN](); f.uaAttachOpen(LAN, KID); const t = f.uaAttachHtml(f.G.unitStudies[LAN], KID, esc, () => "");
      ok(starts(f.view.plan).some(x => /<u>/.test(x.value.prompt)) && !/&lt;\/?u\b|<u>/.test(t), "an underlined word reads as a word in the plan, not as <u> marks (the card keeps its underline)"); }
    ok(w.uaApplyAttach(w.view.plan) === true, "Yes is taken"); await flush();
    const it = w.G.masteryData[KID];
    ok(w.G.writes.length === 1 && w.G.writes[0][0] === "update" && J(it.slice(0, 1)) === before.slice(0) && it.filter(i => i.subject === PRAC).length === 2 && new Set(it.map(i => i.id)).size === it.length, "one update; the card the child had is byte for byte the same; no id twice", it.map(i => i.id));
    ok(!w.uaPlanAttach(LAN, KID, 6).ok, "a second hook-up is refused: nothing starts twice"); }

  console.log("\n3. What starts nothing, and what is kept");
  { const F = "Find the two nouns: The puppy chewed a shoe\u2024";
    const mine = world({ definitions: { [F]: "typed by Mom" } }), P = mine.uaPlanAttach(LAN, KID, 5);
    ok(!P.writes.some(x => x.path.endsWith("/definitions/" + F)), "an answer already saved for the child is never written over");
    const has = world({}, [NOUN, { id: "k1", subject: PRAC, prompt: F, answer: "typed by Mom", status: "introduction", tier: "daily", tally_dots: 2 }]), b = J(has.G.masteryData[KID]), H = has.uaPlanAttach(LAN, KID, 5);
    ok(H.ok && !starts(H).some(x => x.value.subject === PRAC) && J(has.G.masteryData[KID]) === b, "a child who already has a card in the deck: nothing starts, nothing changes");
    const listed = world(); listed.G.masteryData[KID + "_custom_items"].push({ cat: PRAC, name: "her own practice card" });
    ok(!starts(listed.uaPlanAttach(LAN, KID, 5)).some(x => x.value.subject === PRAC), "a deck already on the child's list, waiting on purpose: nothing starts");
    ok(!starts(world({ cat_hold: { [PRAC]: true } }).uaPlanAttach(LAN, KID, 5)).some(x => x.value.subject === PRAC), "a held deck: nothing starts");
    ok(!starts(world({ cat_gate: { [PRAC]: { subject: "ela" } } }).uaPlanAttach(LAN, KID, 5)).some(x => x.value.subject === PRAC), "a deck its book opens: nothing starts");
    ok(starts(world({ cat_intro_max: { [PRAC]: 1 } }).uaPlanAttach(LAN, KID, 5)).filter(x => x.value.subject === PRAC).length === 1, "the child's own “new at a time” is kept: 1 → 1 card");
    const dry = world({}, null, { dry: true }), D = dry.uaPlanAttach(LAN, KID, 5); ok(dry.uaApplyAttach(D) === false && dry.G.writes.length === 0 && dry.G.masteryData[KID].length === 1, "?dryrun=1: Yes writes nothing");
    const none = boot({}); none.G.unitStudies[LAN] = none.STARTER_UNITS[LAN](); const N = none.uaPlanAttach(LAN, KID, 5); ok(N.ok && starts(N)[0].path === "mastery/" + KID + "/0", "a child with no cards at all: the first card is number 0", N.why); }

  console.log("\n4. ＋ Add the new stages: Yes in sight");
  { const w = boot({}), u = w.STARTER_UNITS.first_vocabulary(); u.starterVer = 1; u.stages = u.stages.filter(s => s.n >= 1 && s.n <= 3);
    u.decks = u.decks.filter(d => d.key === "Vocabulary").map(d => Object.assign({}, d, { cards: d.cards.filter(c => c.stage >= 1 && c.stage <= 3) })); w.G.unitStudies.first_vocabulary = u;
    w.suOpen("first_vocabulary"); const h = w.suHtml(u), P = w.suPlan("first_vocabulary"), n = P.sum.stages.length, folded = h.slice(h.indexOf("<details><summary"), h.indexOf("</details>"));
    ok(n > 20 && h.indexOf("Adds <b>" + n + " new stages</b>") > 0 && P.sum.stages.every(s => folded.indexOf("Stage " + s.n + " · ") > 0), "a long stage list is one line, every stage still there to open", n);
    ok(h.split("</details>").join("").indexOf("Yes, add them") > 0 && (h.replace(/<details[\s\S]*?<\/details>/g, "").match(/<li/g) || []).length <= 8, "eight lines or fewer before Yes");
    ok(/id="su-panel"/.test(h) && J(w.G.scrolled) === J([["su-panel", "center"]]), "opening the plan brings it into view", w.G.scrolled); }

  console.log("\n5. The fixture");
  { const FIX = require("./test_fixtures/hook_start_out.js"), old = FIX.out(HTML); ok(!/HOOKSTART|SUYES|su-panel/.test(old) && old !== HTML && FIX.out(old) === old && /^\d{4}-\d\d-\d\d/.test(FIX.controlChain), "test_fixtures/hook_start_out.js takes it all back out, and leaves a tree without it as it is"); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
