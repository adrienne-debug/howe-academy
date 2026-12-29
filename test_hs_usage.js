// ✒️ HSUSAGE — English: Usage, a high school CLASS built the way Algebra 1 was (Adrienne 2026-12-29, to the question whether the
// other 17 high school classes should be built the same way as Algebra 1: "Yes, build all 17"; her rule for every class: the
// drills hold only what is memorized, a how-to or a thinking question is taught on the class's notebook page as a short line
// under the box that uses it, concepts are practiced in the notebook, no gaps on the page, Mom's answers one to a line; her
// rule 2026-12-18: everything on a notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a
// new unit joins every place that builds from the unit list). Made-up kids only.
// Run: node test_hs_usage.js
//   1. index.html: one HSUSAGE block, dated, with her words; it writes nothing
//   2. the class is its own unit: 10 stages, one flip deck, 107 cards that are grammar words and rules only
//   3. earlier work counts: 29 twins, each word for word its home unit's card, on the same-cards table; no other name is taken
//   4. the class picker: the class joins by its own record under English, a tick starts stage 1
//   5. a teen who already learned the twins is not given them twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every sentence of the practice bank: its answer fits its job, and the how-to lines are taught on the page
//   9. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/hs_usage_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// HSUSAGE_START", B = "// HSUSAGE_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_HSUSAGE_START", NB = "  // NB_HSUSAGE_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "english_usage_class", DECK = "Usage", KEY = "english_usage";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_hs_usage: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_hs_usage: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// LAU78_END\n") + "// LAU78_END\n".length === HTML.indexOf(A), "one HSUSAGE block, right after the 7th–8th grammar stages'");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move those 38"/.test(words) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "English: Usage" && u.family === "language" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled English: Usage, in the language family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(u.stages.length === 10 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "ten stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 107 && new Set(cards.map((c) => c.name)).size === 107 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "107 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 7 && n <= 16; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "7 to 16 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // words and rules only: a grammar word to say the meaning of, or a rule asked as a question; never a sentence to fix
  const WORK = /^(How do you|How can you|How would you|Fix|Rewrite|Correct|Join|Combine|Choose|Find|Write|Add the|Make it|Which fits|Which word fits|What is wrong)/i, isWord = (c) => !/\?$/.test(c.name) && /^[A-Za-z][A-Za-z -]*$/.test(c.name), isRule = (c) => /\?$/.test(c.name) && /^[A-Z]/.test(c.name);
  ok(cards.every((c) => (isWord(c) || isRule(c)) && !WORK.test(c.name) && !/___/.test(c.name)), "every front is a grammar word or a rule asked as a question; none says fix, rewrite, join, choose or how do you", cards.filter((c) => !(isWord(c) || isRule(c)) || WORK.test(c.name)).map((c) => c.name));
  ok(cards.filter(isWord).length >= 45 && cards.filter(isRule).length >= 50, "about half words and half rules", [cards.filter(isWord).length, cards.filter(isRule).length]);
  ok(["comma splice", "dangling modifier", "parallel structure", "conjunctive adverb", "restrictive clause", "Who or whom: which is the subject form?", "When is a compound modifier hyphenated?", "Affect or effect: which is usually the verb?", "Lie or lay: which needs an object?", "style manual"].every((n) => cards.some((c) => c.name === n)), "the words and rules a high school usage course asks by heart are there");
  const def = (n) => (cards.find((c) => c.name === n) || {}).def || "";
  ok(/^Who:/.test(def("Who or whom: which is the subject form?")) && /^Fewer:/.test(def("Fewer or less: which goes with things you can count?")) && /^Lay:/.test(def("Lie or lay: which needs an object?")) && /^Lay, has lain/.test(def("What are the past forms of lie, to rest?")) && /^Laid, has laid/.test(def("What are the past forms of lay, to put?")) && /^Affect is the verb/.test(def("Affect or effect: which is usually the verb?")) && /^That;/.test(def("That or which: which begins a restrictive clause?")) && /^It\u2019s;/.test(def("Its or it\u2019s: which means it is?")) && /^The objective case/.test(def("Which case follows a preposition?")) && /^Singular/.test(def("Each, everyone, anybody and nobody: singular or plural?")) && /^Principle;/.test(def("Principal or principle: which is a rule or a belief?")) && /^Than compares/.test(def("Than or then: which compares?")), "…and they are right");
  const cr = u.course;
  ok(cr && cr.key === KEY && cr.name === "English: Usage" && cr.subject === "english" && cr.bundle === "english" && J(cr.usual) === J(["9", "10"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && Array.isArray(cr.needs) && cr.needs.length >= 3 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: English, one of the four English classes, usual in 9th or 10th, after nothing, starts at stage 1, and what the catch-up check asks", cr);
  { // each thing the catch-up check asks is a real step of the placement checks
    const steps = {}; HTML.replace(/\n {4,6}\["([A-Za-z0-9]+)",\d+,"/g, (m, k) => { steps[k] = 1; return m; });
    ok(cr.needs.every((n) => n.indexOf("grammar/grammar/") === 0 && steps[n.split("/")[2]]), "each catch-up step is a step of the grammar placement check", cr.needs.filter((n) => !steps[n.split("/")[2]])); }
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, sentences in the notebook");
  ok(/goes beside your own English book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && !/credit/i.test(u.desc + cr.what + cr.name), "the unit's own words say it goes beside their course, and never say credit");

  console.log("\n3. earlier work counts");
  const twins = w.ev("usgTwins()"), FROM = w.ev("USG_FROM");
  ok(twins.length === 29 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && r[0][0] === FROM.GR && FROM.GR === "Grammar"), "29 twins, each [the earlier grammar deck, name] and [this deck, the same name]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same name and the same back", wrong.map((r) => r[0]));
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.some((c) => c.stage === s.n && !twinName[c.name])), "every stage has cards that are new here, so a teen who knows every twin still gets cards at each stage");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.ids.filter((x) => x === ID).length === 1 && reg.decks[DECK] === 1 && reg.twins.filter((r) => r[1][0] === DECK).length === 29, "the class tells the shared lists its unit, its deck and its twins");
  { const w0 = boot({ src: OLDHTML }), old = allCards(w0), now = every.filter((c) => c.unit !== ID);
    ok(J(old) === J(now), "not one card of any other unit is changed, added or taken away", [old.length, now.length]); }

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === KEY);
    ok(c && c.name === "English: Usage" && c.subject === "english" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "English: Usage is on the class list by its own record", c && c.parts.map((p) => p.id));
    const before = boot({ src: OLDHTML }).hsc.hscAll();
    ok(all.length === before.length + 1 && J(all.filter((x) => x.key !== KEY).map((x) => [x.key, x.name, x.after])) === J(before.map((x) => [x.key, x.name, x.after])), "every other class is as it was: no stand-in row is replaced");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "every usually-after note names a class on the list");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/English: Usage<\/span>/.test(s0) && /whole sentences, agreement, pronouns, modifiers/.test(s0) && !/Usually taken after[^<]*English: Usage/.test(s0), "the sheet shows it with its plain words and no usually-after note");
    h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/nine_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/" + KEY), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("nine", h.hscAll().find((x) => x.key === KEY).parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === KEY).parts[0];
    ok(h.hscPartState("ten", part) === "open", "holding the earlier units' cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.ten, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.ten_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the shared lists");
  ok(/\nvar HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};\nHS_CLASS_REG\.ids\.push\(USG_ID\);/.test(blk) && !/HSCLASS/.test(blk) && !/HSCLASS/.test(nblk), "the block pushes onto the classes' list with the same line every class uses, and adds no reader line of its own");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["english usage class"] || "") && /high school class/.test(r2["english usage class"] || ""), "the set-up survey never starts it by a grade, and the placement checks leave its check to the class list", [r1["english usage class"], r2["english usage class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "language" : u.family === "language", "Units tab: it files under the language family");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");
  { const lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
    ok(/HS_CLASS_REG\.decks\[cat\]===1/.test(lf), "the drill's answer-card line reads every class deck, this one too (a learning card flips to its answer)"); }

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// USGDATA_START", "// USGDATA_END"), D2 = dataOf(NBSRC, "// USGDATA_START", "// USGDATA_END");
  ok(D1.length > 8000 && D1 === D2 && once(HTML, "// USGDATA_START") && once(NBSRC, "// USGDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_HSUSAGE block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Upper Grammar Practice|Grammar Practice|LAU_|lau[A-Z]/.test(nblk), "it writes nothing and reads no other unit's practice cards");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { usnBox, usnWeek, usnStage, usnLbGuide, usnLbPage, USN_KINDS, USG_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.usnStage(DECK, c.name) === c.stage) && P.usnStage(DECK, "What is the capital of France?") === 0 && P.usnStage("Vocabulary", cards[0].name) === 0, "usnStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.usnStage(r[0][0], r[0][1]) === 0), "the same word on the earlier grammar deck belongs to those units: it makes no Usage page");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.usnWeek({ masteryItems: [] }, "week3") === null && P.usnWeek({}, "week3") === null && P.usnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the earlier grammar cards gets none)");
  ok(P.usnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 10; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.usnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || (k === 1 ? wk.boxes.length !== 2 : (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: the two kinds of practice of the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.usnWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.usnWeek({ masteryItems: held(7) }, "week5"), b = P.usnWeek({ masteryItems: held(7) }, "week5"), c = P.usnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has other sentences"); }
  { const one = P.usnWeek({ masteryItems: held(1) }, "week4"), three = P.usnWeek({ masteryItems: held(5) }, "week4"), n = (b) => b.cells.length;
    ok(one.boxes.every((b) => n(b) === (b.t === "fix" ? 6 : 8)) && three.boxes.every((b) => n(b) === (b.t === "fix" ? 4 : 6)), "no gaps: a page with only two boxes holds more sentences in each", [one.boxes.map(n), three.boxes.map(n)]); }
  { const wk = P.usnWeek({ masteryItems: held(8) }, "week21"), page = P.usnLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.usnLbGuide(wk);
    ok(/^<div class="page">Usage — Week 21\|Usage\|/.test(page) && (page.match(/class="usn-box" data-usn="usage\.s\d+\.[ab]"/g) || []).length === wk.boxes.length, "the page is titled Usage and each box carries its concept");
    const gAns = []; wk.boxes.forEach((b, i) => b.answers.forEach((a, j) => gAns.push("<b>Box " + (i + 1) + "</b> · " + (!j && b.lead ? b.lead + ": " : "") + a)));
    ok(Array.isArray(g) && g[0][0] === "\u2712\uFE0F" && /^Usage — /.test(g[0][1]) && /drill cards hold the grammar words and the rules/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length === 1 + wk.boxes.reduce((s, b) => s + b.cells.length, 0), "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|b)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI["Usage"] === "\u2712\uFE0F" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Usage", "the class tells the notebook its page, and leaves pages a day to the high school notebook");
  ok(typeof P.usnBox(7, "a", 12345).concept === "string" && J(P.usnBox(7, "a", 5)) === J(P.usnBox(7, "a", 5)) && P.usnBox(7, "a", 5).ans !== P.usnBox(7, "a", 6).ans && !/missed[A-Z]|Missed|masteryItems\.push|\.status\s*=[^=]/.test(nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")), "the door for a missed sentence: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. the practice bank and the how-to lines");
  { const K = P.USN_KINDS, keys = Object.keys(K), bad = []; let n = 0;
    ok(keys.length === 20 && J(keys) === J([].concat(...u.stages.map((s) => [s.n + ".a", s.n + ".b"]))), "two kinds of practice for each of the ten stages");
    const SETS = { "1.a": ["simple", "compound", "complex", "compound-complex"], "2.a": ["F", "RO", "CS", "OK"] }, all = {};
    keys.forEach((k) => { const kd = K[k]; kd.items.forEach((x) => { n++; let good = typeof x[0] === "string" && x[0].length > 4 && x[0].length <= 78 && !/[<>"]/.test(x.join("")) && !all[x[0]]; all[x[0]] = 1;
      if (kd.t === "pick") { const o = x[1].split("|"); good = good && x.length === 3 && o.length === 2 && o[0] !== o[1] && x[0].split("___").length === 2 && o.filter((v) => x[2] === v || x[2].indexOf(v + " (") === 0).length === 1; }
      else if (kd.t === "fix") good = good && x.length === 2 && x[1] !== x[0] && /[.?]( \(no commas\))?$/.test(x[1]) && /^[A-Z]/.test(x[1]) && x[0].indexOf("___") < 0 && (/\(no commas\)$/.test(x[1]) ? x[1] === x[0] + " (no commas)" : true);
      else if (SETS[k]) good = good && x.length === 2 && SETS[k].indexOf(x[1]) >= 0;
      else { const m = /^(\S+) \u2192 (\S+)$/.exec(x[1]); good = good && !!m && m[1] !== m[2] && new RegExp("(^|[^A-Za-z\u2019])" + m[1] + "([^A-Za-z\u2019]|$)").test(x[0]) && x[0].indexOf(" " + m[2] + " ") < 0; }
      if (!good) bad.push(k + ": " + x[0]); });
      if (kd.items.length < (kd.t === "fix" ? 8 : 10) || !/^[a-z]/.test(kd.label) || !/[.]$/.test(kd.label) || ["name", "fix", "pick"].indexOf(kd.t) < 0) bad.push(k + ": the kind itself"); });
    ok(bad.length === 0 && n >= 200, n + " sentences: each has an answer that fits its job (a choice that is one of the two, a label of its set, a corrected sentence), and none is used twice", bad.slice(0, 8));
    ok(keys.every((k) => SETS[k] ? SETS[k].every((l) => K[k].items.some((x) => x[1] === l)) : true) && K["7.a"].items.filter((x) => /\(no commas\)$/.test(x[1])).length >= 2 && K["2.a"].items.filter((x) => x[1] === "OK").length >= 3, "a naming box has every label in its bank, and correct sentences are mixed in (not every line is wrong)");
    // agreement answers, worked again: the choice the test knows to be right for a few fixed sentences
    const pick = (k, s) => (K[k].items.find((x) => x[0].indexOf(s) === 0) || [])[2];
    ok(pick("3.a", "The box of old letters") === "is" && pick("3.a", "Neither the coach nor the players") === "are" && pick("3.a", "Each of the puppies") === "wears" && pick("4.a", "Between you and") === "me" && pick("4.a", "___ did you invite") === "Whom" && pick("4.a", "My brother is taller than") === "I" && pick("9.a", "There were ___ people") === "fewer" && pick("9.a", "The cold did not") === "affect" && pick("8.a", "The dog wagged") === "its" && pick("8.a", "The ___ toys") === "children\u2019s" && pick("6.a", "I was tired") === "semicolon" && pick("7.b", "The book ___ I lent you") === "that (no commas)", "spot checks of the answers a parent will read off");
    const lines = [].concat(...keys.map((k) => K[k].how));
    ok(keys.every((k) => K[k].how.length >= 1) && lines.length === 40 && new Set(lines).size === 40 && lines.every((l) => l.length > 30 && l.length < 200 && !/[<"]/.test(l) && /[.]$/.test(l)), "40 short how-to lines, at least one for every kind of practice", lines.length);
    // the how-to and thinking points that are NOT drill cards are taught here
    const TELL = ["Answer the question with he or him", "leave the other one out", "Cross out any phrase between the subject and the verb", "Four ways to fix it", "Try a period in the blank", "Read it\u2019s as it is", "take the clause out", "Stack the items of the list in a column", "name the one doing the action right after the comma", "Count the clauses", "Find who or what does the action", "Cut any word that repeats", "Lay needs an object", "Affect is the action and effect is the result"], allHow = lines.join(" | ");
    ok(TELL.every((t) => allHow.indexOf(t) >= 0) && TELL.every((t) => !cards.some((c) => (c.name + " " + c.def).indexOf(t) >= 0)), "the how-to points are on the page and not in the drill deck", TELL.filter((t) => allHow.indexOf(t) < 0));
    const seen = {}, items = {}; for (let k = 1; k <= 10; k++) for (let wn = 1; wn <= 60; wn++) { const wk = P.usnWeek({ masteryItems: held(k) }, "week" + wn), page = P.usnLbPage({ name: "Sam", grade: "9th Grade", wn, weekDates: "" }, wk);
      wk.boxes.forEach((b) => { seen[b.how] = 1; if (!b.how || page.indexOf('class="usn-how"') < 0 || page.indexOf("\ud83d\udca1 " + b.how) < 0 || K[b.stage + "." + b.v].how.indexOf(b.how) < 0) seen.BAD = 1;
        if (b.t === "fix" && b.answers.some((a) => !/\(no commas\)$/.test(a) && page.indexOf(a.replace(/^\d+\. /, "")) >= 0)) seen.SHOWN = 1;
        b.cells.forEach((c) => { items[b.concept + c.replace(/<b>\d+\.<\/b>/, "")] = 1; }); }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "every box prints a how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l]));
    ok(!seen.SHOWN, "a sentence to fix never has its corrected form on the page");
    ok(Object.keys(items).length >= n - 6, "over a school year almost every sentence of the bank comes up", [Object.keys(items).length, n]); }

  console.log("\n9. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/HSUSAGE|usg[A-Z]|USG_|english_usage/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && HTML === OLDHTML.replace("// LAU78_END\n", "// LAU78_END\n" + blk), "hs_usage_out takes the class out of index.html: the block is the only change");
  ok(OLDNB.length < NBSRC.length && !/usn[A-Z]|USN_|USG_|HSUSAGE/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && NBSRC === OLDNB.replace("  // NB_LAU78_END\n", "  // NB_LAU78_END\n" + nblk), "…and out of notebooks.js: the block is the only change");
  ok(FX.hsClass === true && require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("HSUSAGE") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("HSUSAGE") < 0, "the control chain takes it out too, and Algebra 1's fixture takes it out before itself");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Usage") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 29 earlier grammar words");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8), "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Usage").length === 1 && /data-nb-day="week" data-nb-name="Usage"/.test(o.student), "a teen with the class gets one Usage page, tagged for the week", nm);
    ok(!nm.some((n) => /^(Grammar|Upper grammar|Sentences and Words)$/.test(n)), "…and no page of the earlier grammar units comes along with it", nm);
    ok(/Usage — sentences to fix/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 12, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Usage"] || "") && t.pageTurns.waiting.indexOf("Usage") < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
