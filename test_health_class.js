// 🩺 HLTHCLASS — Health, a high school CLASS built the same way as Algebra 1 (Adrienne 2026-12-29: "Yes, build all 17"; her
// rule 2026-12-28 and her yes 2026-12-29 ("Yes, move those 38"): the drills hold only what is memorized, and a how-to or a
// what-would-you-do question is practiced on the class's notebook page; her rule 2026-12-28: parent's-choice cards "should
// never go in unless a parent has actually seen them and said, yes, please add"; her rule 2026-12-18: everything on a
// notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a new unit joins every place that
// builds from the unit list). Made-up kids only.
// Run: node test_health_class.js
//   1. index.html: one HLTHCLASS block, dated, with her words; it writes nothing
//   2. the class is its own unit: 13 parts, one flip deck, 244 cards that are words and facts only
//   3. earlier work counts: 14 twins, word for word the earlier health unit's cards; no other name is taken
//   4. the four heavy parts are a parent's choice: held by the see-it-first gate, never ➡'s stage, never on the teen's page
//   5. the class picker: the class joins by its own record; a tick starts part 1; a teen with the twins gets none twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every worked-out answer on the parent guide is right (worked out again here), and steps are in the right order
//   9. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/health_class_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// HLTHCLASS_START", B = "// HLTHCLASS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_HLTHCLASS_START", NB = "  // NB_HLTHCLASS_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const ID = "health_class", DECK = "Health Class", OPEN = [1, 2, 3, 4, 5, 6, 7, 8, 9], SIDE = [10, 11, 12, 13];
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_health_class: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_health_class: the 5th–6th boot's stand-in database changed shape");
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
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const num = (s) => Number(String(s).replace(/,/g, ""));
// "6:30 am" → minutes after midnight
const mins = (s) => { const m = /^(\d+):(\d\d) (am|pm)$/.exec(s); return ((+m[1] % 12) + (m[3] === "pm" ? 12 : 0)) * 60 + +m[2]; };
// one box's worked-out answers checked against the numbers printed on its own page → "" when right, else what was wrong
function checkBox(bx) {
  const id = bx.concept.replace("health.", ""), t = text(bx.cells.join("\n")), a = bx.ans, bad = [];
  const need = (c, why) => { if (!c) bad.push(id + ": " + why); };
  try {
    if (id === "s3.a") { const n = +/Servings in the package (\d+)/.exec(t)[1], cal = +/Calories in one serving (\d+)/.exec(t)[1], sug = +/Added sugars (\d+) g/.exec(t)[1], sod = +/Sodium (\d+) percent/.exec(t)[1], fib = +/Fiber (\d+) percent/.exec(t)[1];
      const lv = (x) => x <= 5 ? "low (5 or less)" : x >= 20 ? "high (20 or more)" : "in between";
      need(a.length === 5 && a[0] === "Whole package: " + n + " × " + cal + " = " + (n * cal).toLocaleString("en-US") + " calories", a[0]);
      need(a[1] === "Added sugar: " + sug + " ÷ 4 = " + sug / 4 + " teaspoons in one serving" && Number.isInteger(sug / 4), a[1]);
      need(a[2] === "Sodium, " + sod + " percent: " + lv(sod) && a[3] === "Fiber, " + fib + " percent: " + lv(fib), a[2] + " / " + a[3]); }
    else if (id === "s4.a") { need(a.length === 3, "three answers");
      a.slice(0, 2).forEach((p) => { const m = /^Age (\d+): maximum (\d+); zone (\d+) to (\d+); pulse 4 × (\d+) = (\d+) beats a minute, (in|below|above) the zone$/.exec(p), age = +m[1], mx = 220 - age, bpm = 4 * +m[5];
        need(+m[2] === mx && +m[3] === Math.round(mx * 0.5) && +m[4] === Math.round(mx * 0.85) && +m[6] === bpm && m[7] === (bpm < +m[3] ? "below" : bpm > +m[4] ? "above" : "in") && t.indexOf("Age " + age + " ") >= 0 && t.indexOf(", " + m[5] + " beats were counted in 15 seconds") > 0, p); }); }
    else if (id === "s4.b") { const m1 = /^Up at (.+?) with (\d+) hours: asleep by (.+)$/.exec(a[0]), m2 = /^Asleep (.+?) to (.+?): (\d+) hours(?: (\d+) minutes)?, (enough|not enough)/.exec(a[1]);
      need(((mins(m1[3]) + +m1[2] * 60) % 1440) === mins(m1[1]) && t.indexOf("get up at " + m1[1] + " and you need " + m1[2] + " hours") > 0, a[0]);
      const slept = (mins(m2[2]) - mins(m2[1]) + 1440) % 1440; need(slept === +m2[3] * 60 + +(m2[4] || 0) && (m2[5] === "enough") === (slept >= 480) && t.indexOf("Asleep at " + m2[1] + ", up at " + m2[2]) > 0, a[1]); }
    else if (id === "s7.a") { need(a.length === 2, "two answers");
      a.forEach((p, i) => { const k = p.lastIndexOf(": "), order = p.slice(k + 2).split(", "), cell = bx.cells[i], shown = {}; cell.replace(/ ([A-E])\. ([^<]+)<\/div>/g, (m, L, s) => { shown[L] = s; return m; });
        const steps = order.map((L) => shown[L]); need(steps.every(Boolean) && new Set(order).size === order.length && order.length === Object.keys(shown).length && order.join("") !== "ABCDE".slice(0, order.length), "order " + p);
        bx._steps = (bx._steps || []).concat([[p.slice(0, k), steps]]); }); }
    else if (id === "s9.a") { const mg = +/Pain reliever, (\d+) mg/.exec(t)[1], m = /Take (\d) tablets? every (\d) hours/.exec(t), most = +/more than (\d+) tablets in 24 hours/.exec(t)[1], bottle = +/24 hours\. (\d+) tablets/.exec(t)[1], took = /dose was taken at (\d+:\d\d (?:am|pm))/.exec(t)[1];
      need(most === +m[1] * 24 / +m[2], "the label's own limit");
      const n1 = /^Next dose: (.+?) \+ (\d) hours = (.+)$/.exec(a[0]); need(n1[1] === took && +n1[2] === +m[2] && mins(n1[3]) === (mins(took) + m[2] * 60) % 1440, a[0]);
      need(a[1] === "Most in 24 hours: " + most + " × " + mg + " = " + (most * mg).toLocaleString("en-US") + " mg" && a[2] === "The bottle: " + bottle + " ÷ " + most + " = " + Math.floor(bottle / most) + " full days", a[1] + " / " + a[2]); }
    else if (id === "s9.b") { const prem = +/premium is (\d+) dollars a month/.exec(t)[1], cp = /copay of (\d+) dollars\. The full bill was (\d+)/.exec(t), x = /X-ray costs (\d+) dollars\. The deductible is ([\d,]+) dollars, and (\d+) dollars of it/.exec(t), left = num(x[2]) - +x[3], pays = Math.min(+x[1], left);
      need(a[0] === "Premium: 12 × " + prem + " = " + (12 * prem).toLocaleString("en-US") + " dollars a year", a[0]);
      need(a[1] === "Checkup: the copay, " + cp[1] + " dollars (the plan pays the other " + (cp[2] - cp[1]) + ")" && +cp[2] > +cp[1], a[1]);
      need(a[2].indexOf("= " + left.toLocaleString("en-US") + " dollars of the deductible are left, so the family pays " + pays + " dollars") > 0 && /and the plan starts paying$/.test(a[2]) === (pays < +x[1]) && left > 0, a[2]); }
  } catch (e) { bad.push(id + ": " + e.message); }
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// ALGEBRA1_END\n") && HTML.indexOf(B) < HTML.indexOf("HS_CLASS_REG.twins.forEach(function(row){ SAME_CARDS.push(row); })"), "one HLTHCLASS block, after Algebra 1's and before the same-cards table reads the classes' list");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /"Yes, move those 38"/.test(words) && /yes, please add/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Health" && u.family === "health" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Health, in the health family, with no grade start and no unit path");
  ok(u.stages.length === 13 && J(u.stages.map((s) => s.n)) === J(OPEN.concat(SIDE)) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "thirteen parts in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.slice(0, 9).map((s) => s.label)) === J(["Catch-up: mind, friends and daily habits", "Wellness and good decisions", "Food and nutrition", "Fitness, sleep and the body", "Stress and mental health", "Relationships and communication", "Safety and first aid", "Disease and the body’s defenses", "Being a smart health consumer"]), "the nine open parts");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 244 && new Set(cards.map((c) => c.name)).size === 244 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "244 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 12 && n <= 26; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "12 to 26 cards a part, in part order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // words and facts only: a question to answer by heart, never a what-would-you-do or a how-to
  const THINK = /^(What would you|What should you|How do you|How would you|How can you|How should|When should you|Should you|Is it okay|What can you do)/i;
  ok(cards.every((c) => /\?$/.test(c.name) && !THINK.test(c.name) && !/\byou do\b|\bwould you\b/i.test(c.name)), "every front is a by-heart question: none asks what would you do or how do you", cards.filter((c) => !/\?$/.test(c.name) || THINK.test(c.name) || /\byou do\b|\bwould you\b/i.test(c.name)).map((c) => c.name));
  ok(cards.every((c) => c.def.length <= 125), "every back is short enough to say by heart", cards.filter((c) => c.def.length > 125).map((c) => c.name + " " + c.def.length));
  const back = (n) => (cards.find((c) => c.name === n) || {}).def;
  ok(back("How fast are chest compressions in CPR?") === "100 to 120 a minute" && back("How deep are chest compressions for an adult?") === "At least 2 inches" && back("What is the phone number for Poison Control?") === "1-800-222-1222" && back("What is the rough formula for maximum heart rate?") === "220 minus your age" && back("How many hours of sleep does a teen need each night?") === "8 to 10" && back("On a food label, what percent Daily Value is low and what is high?") === "5 percent or less is low. 20 percent or more is high" && /^9-8-8/.test(back("What number is the Suicide and Crisis Lifeline?")) && back("What is the National Domestic Violence Hotline number?") === "1-800-799-7233" && /1-800-662-4357$/.test(back("What free helpline helps with drug or alcohol problems?")), "the numbers a health class asks by heart are there, and right");
  const cr = u.course;
  ok(cr && cr.key === "health" && cr.name === "Health" && cr.subject === "life" && J(cr.usual) === J(["9"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && J(cr.needs) === J([{ own: 0, stage: 1 }]), "its course record: life skills, usual in 9th, after nothing, starts at part 1, and the catch-up check asks from its own catch-up part", cr);
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, what-would-you-do in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && /stay out until you have seen their cards and said yes/.test(u.desc) && !/\bcredit\b/i.test(u.desc + cr.what), "the unit's own words: beside their course, never called a credit, four parts wait for a parent's yes");

  console.log("\n3. earlier work counts");
  const twins = w.ev("hlcTwins()"), FROM = w.ev("HLC_FROM");
  ok(twins.length === 14 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && r[0][0] === FROM.HS) && FROM.HS === "Health and Safety", "14 twins, each [the earlier health deck, front] and [this deck, the same front]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length !== 1 || !mine || home[0].def !== mine.def; });
  ok(wrong.length === 0, "each twin is word for word a card of the earlier health unit: the same front and the same back", wrong.map((r) => r[0]));
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  ok(cards.filter((c) => twinName[c.name]).every((c) => c.stage === 1), "every twin sits in the catch-up part");
  { const homeU = w.STARTER_UNITS[every.find((c) => c.deck === FROM.HS).unit](), pc = {}; homeU.stages.forEach((s) => { if (/a parent(’|')s choice/i.test(s.label)) pc[s.n] = 1; });
    const fromPc = twins.filter((r) => pc[every.find((c) => c.deck === r[0][0] && c.name === r[0][1]).stage]);
    ok(Object.keys(pc).length >= 5 && fromPc.length === 0, "no twin comes from a parent's-choice stage of the earlier unit (a yes here never stands in for a yes there)", fromPc.map((r) => r[0][1])); }
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.some((c) => c.stage === s.n && !twinName[c.name])), "every part has cards that are new here");
  { const old = allCards(boot({ src: OLDHTML })), now = every.filter((c) => c.unit !== ID);
    ok(J(old) === J(now) && old.length > 10000, "no card of any earlier unit is changed, added or taken away", [old.length, now.length]); }
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.ids.filter((x) => x === ID).length === 1 && reg.decks[DECK] === 1 && twins.every((r) => reg.twins.some((x) => J(x) === J(r))), "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the four parent's-choice parts");
  { const gate = HTML.split("\n").find((l) => /^function pcgIs\(u,n\)/.test(l)) || "";
    const pcgIs = new Function("_ustStageDef", gate + "; return pcgIs;")((uu, n) => uu.stages.find((s) => s.n === n));
    ok(gate.length > 50 && J(u.stages.filter((s) => pcgIs(u, s.n)).map((s) => s.n)) === J(SIDE), "the see-it-first gate's own rule holds parts 10 to 13 and no other (read from the tree)", u.stages.filter((s) => pcgIs(u, s.n)).map((s) => s.n));
    ok(u.stages.every((s) => SIDE.indexOf(s.n) >= 0 ? (s.sideOnly === true && s.openFrom === 1) : (s.sideOnly === undefined && s.openFrom === undefined)), "they are side parts, open to a parent's look from the start; the nine others are plain");
    ok(J(u.stages.slice(9).map((s) => s.label)) === J(["Alcohol, tobacco, vaping and other drugs (a parent’s choice)", "Suicide, self-harm and eating disorders (a parent’s choice)", "Reproduction, pregnancy and infections (a parent’s choice)", "Dating, consent and abuse (a parent’s choice)"]), "their names");
    const open = cards.filter((c) => OPEN.indexOf(c.stage) >= 0), HEAVY = /suicid|self-harm|self-injury|\bsex|pregnan|contracept|abstinen|\bSTI\b|HIV|HPV|alcohol|drunk|nicotine|vape|vaping|tobacco|marijuana|opioid|fentanyl|overdose|anorexi|bulimi|eating disorder|assault|rape|traffick|abuse/i;
    const leak = open.filter((c) => HEAVY.test(c.name + " " + c.def));
    ok(leak.length === 0, "no card of an open part names suicide, self-harm, sex, pregnancy, alcohol, drugs, eating disorders or abuse", leak.map((c) => c.name));
    if (typeof w.ev("typeof geoxNext") === "string" && w.ev("typeof geoxNext") === "function") {
      const uu = Object.assign({}, u, { kidStage: { nine: { stage: 9 } }, enrolled: { nine: true } }), nx = w.ev("geoxNext")(uu, { stage: 9 }, null, "nine"), n3 = w.ev("geoxNext")(uu, { stage: 3 }, u.stages[3], "nine");
      ok(nx === null && n3 && n3.n === 4, "➡ goes 3 → 4 and stops after part 9: it never steps onto a parent's-choice part", [nx && nx.n, n3 && n3.n]); }
    else ok(u.stages.filter((s) => !s.sideOnly).map((s) => s.n).join() === OPEN.join(), "➡'s parts are the nine open ones"); }

  console.log("\n5. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "health");
    ok(c && c.name === "Health" && c.subject === "life" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Health is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(all.filter((x) => x.key === "health").length === 1 && all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "once, and every \"usually after\" still names a class on the list");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/Health<\/span>/.test(s0) && /food, fitness, sleep, stress, relationships, first aid, disease, being a smart patient/.test(s0), "the sheet shows it with its plain words");
    h.hscTick("health"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on part 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c2) => c2.stage === 1 && c2.name === it.prompt && c2.def === it.answer)), "the first two part 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    const bank = G.masteryData.nine_custom_items || [];
    ok(!items.concat(bank.map((b) => ({ prompt: b.name, subject: b.cat }))).some((it) => it.subject === DECK && SIDE.indexOf((cards.find((c2) => c2.name === it.prompt) || {}).stage) >= 0), "no parent's-choice card came in with the start");
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/nine_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/health"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1])); }
  { const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "health").parts[0];
    ok(h.hscPartState("ten", part) === "open", "holding the earlier health unit's cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick("health"); h.hscSave(); await tick(); await tick();
    const mine = G.masteryData.ten.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt)); }

  console.log("\n6. the shared lists");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && !/HSCLASS/.test(code) && !/_learnFlip|SAME_CARDS|SVM_NOSTART|PLC_NOCHECK|HSC_LIST|PCG_|pcg[A-Z]/.test(code), "the block only pushes onto the classes' list: it edits no shared line and names no other block's list");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")(reg), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")(reg);
    ok(/high school class/.test(r1["health class"] || "") && /high school class/.test(r2["health class"] || ""), "the set-up survey starts it by no grade, and the placement checks leave its check to the class list", [r1["health class"], r2["health class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "health" : u.family === "health", "Units tab: it files under the health family (the survey's Health and safety row)");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");
  { const lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
    ok(/HS_CLASS_REG\.decks\[cat\]===1/.test(lf) && reg.decks[DECK] === 1, "a card of the class flips to its answer in the drill (the classes' one clause)"); }

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// HLCDATA_START", "// HLCDATA_END"), D2 = dataOf(NBSRC, "// HLCDATA_START", "// HLCDATA_END");
  ok(D1.length > 15000 && D1 === D2 && once(HTML, "// HLCDATA_START") && once(NBSRC, "// HLCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf(NA) > NBSRC.indexOf("  // NB_ALGEBRA1_END\n") && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_HLTHCLASS block, after Algebra 1's, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Health and Safety|hsp[A-Z]|HSP_|hs78|HS78/.test(nblk), "it writes nothing and names nothing of the earlier health unit");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { hlnBox, hlnWeek, hlnStage, hlnChoice, hlnLbGuide, hlnLbPage, HLN_VARS, HLN_HOW, HLN_TALK, HLN_ORDER, HLC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.hlnStage(DECK, c.name) === c.stage) && P.hlnStage(DECK, "What is the capital of France?") === 0 && P.hlnStage("Vocabulary", cards[0].name) === 0 && twins.every((r) => P.hlnStage(r[0][0], r[0][1]) === 0), "hlnStage reads every card's part, and only on the class's own deck");
  const it = (k, st) => cards.filter((c) => OPEN.indexOf(c.stage) >= 0 && (st ? c.stage === k : c.stage < k)).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  const sideItems = (n) => cards.filter((c) => c.stage === n).slice(0, 3).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: "introduction" }));
  ok(P.hlnWeek({ masteryItems: [] }, "week3") === null && P.hlnWeek({}, "week3") === null && P.hlnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the earlier health cards gets none)");
  ok(P.hlnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 9; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.hlnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || (k > 1 ? (wk.boxes.length !== 3 || st[2] >= k) : wk.boxes.length !== 2)) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every part and week: two different kinds of box from the newest part, then one looking back, never a part ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.hlnWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier part in its turn", Object.keys(seen)); }
  { const a = P.hlnWeek({ masteryItems: held(7) }, "week5"), b = P.hlnWeek({ masteryItems: held(7) }, "week5"), c = P.hlnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has new questions"); }
  { // a parent's-choice part: never a box on the teen's page; a Talk it over line for the grown-up
    const only = P.hlnWeek({ masteryItems: sideItems(11) }, "week4"), both = P.hlnWeek({ masteryItems: held(5).concat(sideItems(10), sideItems(13)) }, "week4"), none = P.hlnWeek({ masteryItems: held(5) }, "week4");
    ok(only === null && both.boxes.every((b) => OPEN.indexOf(b.stage) >= 0) && J(both.boxes) === J(none.boxes) && both.top === 5, "a parent's-choice part never puts a box on the teen's page and never becomes the newest part");
    const page = P.hlnLbPage({ name: "Sam", grade: "9th Grade", wn: 4, weekDates: "" }, both), g = P.hlnLbGuide(both), talk = g.filter((r) => /^<b>Talk it over<\/b> · /.test(r[1]));
    ok(none.talk.length === 0 && both.talk.length === 2 && talk.length === 2 && P.HLN_TALK[10].indexOf(both.talk[0]) >= 0 && P.HLN_TALK[13].indexOf(both.talk[1]) >= 0 && both.talk.every((t) => page.indexOf(t) < 0), "…it gives the grown-up's page one Talk it over question a week, and only when its cards are in");
    ok(J(Object.keys(P.HLN_TALK).map(Number)) === J(SIDE) && SIDE.every((n) => P.hlnChoice(n) && P.HLN_TALK[n].length === 3) && OPEN.every((n) => !P.hlnChoice(n)), "three questions for each of the four parts, taken in turn");
    const heavy = /suicid|self-harm|\bsex|pregnan|alcohol|drunk|drinking|vape|drug|eating disorder|abuse|dating|boyfriend/i, bad = [];
    for (let k = 1; k <= 9; k++) P.HLN_VARS[k].forEach((v) => { for (let seed = 1; seed < 300; seed += 3) { const bx = P.hlnBox(k, v, seed), t = text(bx.cells.join(" ")) + " " + bx.label + " " + bx.how; if (heavy.test(t.replace(/energy drinks?|drinks two sodas|drink water|Drink it|drink it/gi, ""))) bad.push(bx.concept + ": " + (t.match(heavy) || [])[0]); } });
    ok(bad.length === 0, "no box of an open part touches a parent's-choice topic", Array.from(new Set(bad)).slice(0, 6)); }
  { const wk = P.hlnWeek({ masteryItems: held(8) }, "week21"), page = P.hlnLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.hlnLbGuide(wk);
    ok(/^<div class="page">Health — Week 21\|Health\|/.test(page) && (page.match(/class="hln-box" data-hln="health\.s\d\.[ab]"/g) || []).length === wk.boxes.length, "the page is titled Health and each box carries its concept");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "🩺" && /^Health — /.test(g[0][1]) && /drill cards hold the words and facts/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && gAns.length >= 6, "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])), "no stray < on the guide"); }
  { // her look 2026-12-29: no gaps. Every box grows, and every box has writing lines or blanks that take the room
    let good = true; const why = [];
    for (let k = 1; k <= 9; k++) P.HLN_VARS[k].forEach((v) => { for (let seed = 1; seed < 200; seed += 11) { const bx = P.hlnBox(k, v, seed), h = bx.cells.join("");
      if (!(bx.cells.length >= 2 && bx.cells.every((c) => /class="hln-cell" style="width:[^;]+;flex:1 1 auto;/.test(c)) && (/class="hln-line"/.test(h) || (h.match(/border-bottom:2px solid/g) || []).length >= 4) && bx.ans.length >= 2 && bx.ans.every((a) => a.length > 8 && a.length < 330 && !/undefined|NaN|<|\[object/.test(a)) && !/undefined|NaN|\[object/.test(h) && bx.how && bx.label.length < 150)) { good = false; why.push(bx.concept + " " + seed); } } });
    ok(good, "every kind of box fills its room (cells grow, lines stretch), has a 💡 how-to line and at least two answer lines", why.slice(0, 5));
    const body = P.hlnLbPage({ name: "Sam", grade: "9th Grade", wn: 3, weekDates: "" }, P.hlnWeek({ masteryItems: held(4) }, "week3"));
    ok(/class="hln-box" data-hln="[^"]+" style="flex:1 1 auto;display:flex;flex-direction:column;/.test(body) && /class="hln-line" style="flex:1 1 22px;min-height:22px;/.test(body) && /class="hln-how"/.test(body), "the boxes share the page's whole height"); }
  ok(Object.keys(P.HLN_HOW).length === 18 && Object.keys(P.HLN_HOW).every((k) => { const m = /^(\d)\.([ab])$/.exec(k); return m && P.HLN_VARS[+m[1]].indexOf(m[2]) >= 0 && P.HLN_HOW[k].every((l) => l.length > 30 && l.length < 190 && !/</.test(l) && /[.]$/.test(l)); }), "a how-to line for each of the 18 kinds of box: the how-to is taught on the page, not in the drill");
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI["Health"] === "🩺" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Health" && (nblk.match(/HS_CLASS_PAGES/g) || []).length === 4, "the class tells the notebook its page through the classes' list, and leaves pages a day to the high school notebook");
  ok(typeof P.hlnBox(7, "a", 12345).concept === "string" && J(P.hlnBox(7, "a", 5)) === J(P.hlnBox(7, "a", 5)) && J(P.hlnBox(7, "a", 5).ans) !== J(P.hlnBox(7, "a", 6).ans) && !/masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed question: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. the worked-out answers are right");
  { let n = 0; const bad = [], orders = {};
    for (let s = 1; s <= 9; s++) P.HLN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 97) { const bx = P.hlnBox(s, v, seed * 97 + s), r = checkBox(bx); n++; if (r) bad.push(r + " (seed " + seed + ")"); (bx._steps || []).forEach((x) => { orders[x[0]] = orders[x[0]] || []; orders[x[0]].push(J(x[1])); }); } });
    ok(n === 18 * 26 && bad.length === 0, n + " boxes: every food label, heart rate, bedtime, medicine label and insurance answer worked out again here and found right", bad.slice(0, 6));
    const want = {}; P.HLN_ORDER.forEach((o) => { want[o[0]] = J(o[1]); });
    ok(Object.keys(orders).length === 4 && Object.keys(orders).every((k) => orders[k].every((x) => x === want[k])), "put-the-steps-in-order: the answer's letters always give the steps in their true order, and the page never prints them already in order");
    const cpr = P.HLN_ORDER[0][1].join(" "), chk = P.HLN_ORDER[1][1].join(" ");
    ok(/Call 9-1-1/.test(cpr) && cpr.indexOf("Call 9-1-1") < cpr.indexOf("Push hard and fast") && /at least 2 inches deep, 100 to 120 times a minute/.test(cpr) && chk.indexOf("5 back blows") < chk.indexOf("5 abdominal thrusts"), "hands-only CPR calls first and matches the cards (2 inches, 100 to 120); choking is 5 back blows, then 5 abdominal thrusts"); }
  { const bx = P.hlnBox(3, "a", 77), wrong = Object.assign({}, bx, { ans: bx.ans.map((a, i) => i ? a : a.replace(/= ([\d,]+) calories/, "= 7 calories")) });
    const b2 = P.hlnBox(4, "b", 78), wrong2 = Object.assign({}, b2, { ans: b2.ans.map((a, i) => i ? a : a.replace(/asleep by \d+/, "asleep by 4")) });
    ok(checkBox(bx) === "" && checkBox(wrong) !== "" && checkBox(b2) === "" && checkBox(wrong2) !== "", "(a wrong answer is caught: the check has teeth)"); }

  console.log("\n9. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/HLTHCLASS|hlc[A-Z]|HLC_|health_class/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && OLDHTML === HTML.replace(blk, ""), "health_class_out takes the class out of index.html: the block and nothing else");
  ok(OLDNB.length < NBSRC.length && !/hln[A-Z]|HLN_|HLC_|HLTHCLASS/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && OLDNB === NBSRC.replace(nblk, ""), "…and out of notebooks.js");
  ok(FX.hsClass === true && FX.controlChain === "2027-01-03l" && require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("HLTHCLASS") < 0, "the control chain takes it out too, and Algebra 1's fixture knows it is a later class");
  { const A1 = require("./test_fixtures/algebra1_out.js"); let good = true; try { const t = A1.out(HTML); good = !/HLTHCLASS|ALGEBRA1/.test(t); A1.nb(NBSRC); } catch (e) { good = String(e.message); }
    ok(good === true, "Algebra 1's fixture still works with this class in the tree", good); }
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Health") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 14 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8), "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Health").length === 1 && nm.indexOf("Health") < nm.indexOf("End of week") && /data-nb-day="week" data-nb-name="Health"/.test(o.student), "a teen with the class gets one Health page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /My healthy habits/.test(n)), "…and the earlier health unit's habits page does not come along with it", nm);
    ok(/Health — what-would-you-do questions and how-to practice/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 6, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Health"] || "") && t.pageTurns.waiting.indexOf("Health") < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
