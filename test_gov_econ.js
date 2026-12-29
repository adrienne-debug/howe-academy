// 🏛️ GOVECON — Government and economics, a high school CLASS built the way Algebra 1 was (Adrienne 2026-12-29: "Yes, build all
// 17"; her rule for every class the same day, "Yes, move those 38": the drills hold only what is memorized, and a how-to or
// a thinking question is taught on the class's notebook page; her rule 2026-12-28 for a topic families differ on: a
// parent's-choice stage, off until a parent has seen its cards; her rule 2026-12-18: everything on a notebook page comes
// from a unit that is on for the child; her standing rule 2026-12-24: a new unit joins every place that builds from the
// unit list). Made-up kids only.
// Run: node test_gov_econ.js
//   1. index.html: one GOVECON block, dated, with her words; it writes nothing
//   2. the class is its own unit: 17 stages, one flip deck, 447 cards that are words, names and facts only
//   3. earlier work counts: 157 twins, each word for word its home unit's card, on the same-cards table
//   4. the class picker: the class joins by its own record, starts at stage 3, and says what its catch-up check asks
//   5. a teen who already learned the twins is not given them twice
//   6. the parent's-choice stage is held by its label; plain facts only
//   7. the lists a class joins without a row of its own
//   8. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   9. every number answer on the parent guide is right (worked out again here)
//  10. no how-to card on the deck; the how-to lines are on the page; Mom's answers one to a line; no gaps
//  11. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/gov_econ_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// GOVECON_START", B = "// GOVECON_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_GOVECON_START", NB = "  // NB_GOVECON_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "gov_econ_class", DECK = "Government and Economics", PAGE = "Government and economics";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_gov_econ: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_gov_econ: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { twelve: { key: "12", from: "family" }, eleven: { key: "11", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };
// the country unit's cards live in us.js (the unit is a shell until that file loads)
const US = (() => { const s = fs.readFileSync(path.join(__dirname, "us.js"), "utf8"), a = s.indexOf("const US_DATA=") + 14; return JSON.parse(s.slice(a, s.indexOf("\n", a)).replace(/;\s*$/, "")).cards; })();
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const num = (s) => Number(String(s).replace(/,/g, "").replace("−", "-"));
const tds = (h) => { const out = []; h.replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { out.push(v); return q; }); return out; };
// one number box's answers checked against its own page → "" when every one is right, else what was wrong
function checkNum(bx) {
  const s = bx.stage, bad = [], T = bx.cells.map(text), all = T.join(" ‖ ");
  bx.ans.forEach((p, i) => { let good = false, m;
    try {
      if (s === 5) {
        if ((m = /^(\d+) voting: (\d+) yes votes$/.exec(p))) good = all.indexOf(m[1] + " members of the House are voting") >= 0 && +m[2] * 2 > +m[1] && (+m[2] - 1) * 2 <= +m[1];
        else if ((m = /^(\d+) and (\d+) voting: (\d+) in the House, (\d+) in the Senate$/.exec(p))) good = all.indexOf(m[1] + " House members and " + m[2] + " senators") >= 0 && [[m[1], m[3]], [m[2], m[4]]].every(([n, v]) => 3 * v >= 2 * n && 3 * (v - 1) < 2 * n);
        else if ((m = /^(\d+) for cloture: (yes|no), it takes 60$/.exec(p))) good = all.indexOf(m[1] + " senators vote to end") >= 0 && (m[2] === "yes") === (+m[1] >= 60);
        else if ((m = /^(\d+) House: (\d+) members in all$/.exec(p))) good = all.indexOf("has " + m[1] + " House district") >= 0 && +m[2] === +m[1] + 2;
      } else if (s === 9) {
        if ((m = /^(\d+) House: (\d+) electors$/.exec(p))) good = all.indexOf("has " + m[1] + " seat") >= 0 && +m[2] === +m[1] + 2;
        else if ((m = /^(\d+) \+ (\d+) \+ (\d+) \+ (\d+) = (\d+): (yes|no), it takes 270$/.exec(p))) good = all.indexOf("holds " + m[1] + " electors and then wins states with " + m[2] + ", " + m[3] + " and " + m[4]) >= 0 && +m[1] + +m[2] + +m[3] + +m[4] === +m[5] && (m[6] === "yes") === (+m[5] >= 270);
        else if ((m = /^(\d+) percent, margin (\d+): from (\d+) to (\d+); (yes|no)$/.exec(p))) good = all.indexOf(m[1] + " percent favor a plan, with a margin of error of " + m[2] + " points") >= 0 && +m[3] === m[1] - m[2] && +m[4] === +m[1] + +m[2] && (m[5] === "yes") === (+m[3] > 50);
        else if ((m = /^([\d,]+) of ([\d,]+): (\d+) percent$/.exec(p))) good = all.indexOf(m[1] + " of the " + m[2] + " registered voters") >= 0 && num(m[1]) * 100 === num(m[2]) * +m[3];
      } else if (s === 11) { const t = tds(bx.cells[0]).map(num), bikes = t.slice(6, 10), boards = t.slice(11, 15);
        if ((m = /^A to B: (\d+) skateboards$/.exec(p))) good = +m[1] === boards[0] - boards[1] && bikes[0] === 0 && boards[3] === 0;
        else if ((m = /^C to D: (\d+) skateboards$/.exec(p))) good = +m[1] === boards[2] - boards[3] && boards[2] - boards[3] > boards[0] - boards[1];
        else if ((m = /^(\d+) bikes and (\d+) skateboards: (inside|on|outside) the curve$/.exec(p))) { const at = boards[bikes.indexOf(+m[1])]; good = all.indexOf("makes " + m[1] + " bikes and " + m[2] + " skateboards") >= 0 && (m[3] === "inside" ? +m[2] < at : m[3] === "outside" ? +m[2] > at : +m[2] === at); }
        else if ((m = /^(\d+) in, (\d+) out: (yes|no)$/.exec(p))) good = all.indexOf("bring a shop " + m[1] + " dollars and cost it " + m[2] + " dollars") >= 0 && (m[3] === "yes") === (+m[1] > +m[2]) && m[1] !== m[2];
      } else if (s === 12) { const ci = Math.floor(i / 3), t = tds(bx.cells[ci]).map(num), pr = t.slice(1, 6), qd = t.slice(7, 12), qs = t.slice(13, 18), e = qd.findIndex((v, k) => v === qs[k]);
        if ((m = /^(.+): equilibrium price (\d+), quantity (\d+)$/.exec(p))) good = T[ci].toLowerCase().indexOf(m[1]) === 0 && e > 0 && e < 4 && +m[2] === pr[e] && +m[3] === qd[e] && qd.filter((v, k) => v === qs[k]).length === 1 && qd.every((v) => v > 0) && qs.every((v) => v > 0);
        else if ((m = /^(.+) at (\d+) dollars: a (surplus|shortage) of (\d+)$/.exec(p))) { const k = pr.indexOf(+m[2]); good = k >= 0 && T[ci].indexOf("At " + m[2] + " dollars") >= 0 && (m[3] === "surplus" ? qs[k] - qd[k] : qd[k] - qs[k]) === +m[4] && +m[4] > 0; }
      } else if (s === 13) { m = /^(.+) stand, (\d+) sold: cost ([\d,]+), revenue ([\d,]+), (profit|loss) ([\d,]+), breaks even at (\d+)$/.exec(p);
        const c = /fixed costs of ([\d,]+) dollars\. Each .+? costs (\d+) dollars to make and sells for (\d+) dollars\. It sells (\d+)\./.exec(T[i]), F = num(c[1]), v = +c[2], pz = +c[3], n = +c[4];
        good = T[i].indexOf("A " + m[1] + " stand") === 0 && n === +m[2] && num(m[3]) === F + v * n && num(m[4]) === pz * n && num(m[6]) === Math.abs(pz * n - F - v * n) && (m[5] === "profit") === (pz * n >= F + v * n) && +m[7] * (pz - v) === F && pz > v;
      } else if (s === 14) {
        if ((m = /^([\d,]+) with jobs and ([\d,]+) looking: labor force ([\d,]+), rate (\d+) percent$/.exec(p))) good = all.indexOf(m[1] + " people with jobs and " + m[2] + " people looking") >= 0 && num(m[1]) + num(m[2]) === num(m[3]) && num(m[2]) * 100 === num(m[3]) * +m[4];
        else if ((m = /^([\d,]+) billion and (\d+) million people: ([\d,]+) dollars each$/.exec(p))) good = all.indexOf("GDP is " + m[1] + " billion dollars, and it has " + m[2] + " million people") >= 0 && num(m[1]) * 1000 === +m[2] * num(m[3]);
        else if ((m = /^index (\d+) to (\d+): (\d+) percent$/.exec(p))) good = all.indexOf("price index was " + m[1] + " last year and is " + m[2] + " this year") >= 0 && (m[2] - m[1]) * 100 === m[1] * m[3];
        else if ((m = /^nominal (\d+), prices (\d+): real GDP changed about (−?\d+) percent$/.exec(p))) good = all.indexOf("grew " + m[1] + " percent while prices rose " + m[2] + " percent") >= 0 && num(m[3]) === m[1] - m[2] && m[1] !== m[2];
      } else if (s === 15) {
        if ((m = /^(\d+) percent of ([\d,]+): keeps ([\d,]+), may lend ([\d,]+)$/.exec(p))) good = all.indexOf("keep " + m[1] + " percent of its deposits. A customer puts in " + m[2] + " dollars") >= 0 && num(m[3]) * 100 === num(m[2]) * +m[1] && num(m[3]) + num(m[4]) === num(m[2]);
        else if ((m = /^reserve share (\d+) percent: multiplier (\d+), up to ([\d,]+) dollars$/.exec(p))) { const c = /how much money could ([\d,]+) dollars of new reserves/.exec(all); good = all.indexOf("reserve share is " + m[1] + " percent") >= 0 && +m[2] * +m[1] === 100 && num(m[3]) === num(c[1]) * +m[2]; }
        else if ((m = /^([\d,]+) at (\d+) and (\d+) percent: pays ([\d,]+), collects ([\d,]+), keeps ([\d,]+)$/.exec(p))) good = all.indexOf("pays " + m[2] + " percent a year on savings and charges " + m[3] + " percent a year on loans. On " + m[1] + " dollars") >= 0 && num(m[4]) * 100 === num(m[1]) * m[2] && num(m[5]) * 100 === num(m[1]) * m[3] && num(m[6]) === num(m[5]) - num(m[4]) && num(m[6]) > 0;
      } else if (s === 16) {
        if ((m = /^income ([\d,]+), 10 percent to ([\d,]+) then (\d+) percent: tax ([\d,]+)$/.exec(p))) good = all.indexOf("10 percent of the first " + m[2] + " dollars and " + m[3] + " percent of every dollar above that. What is the tax on an income of " + m[1] + " dollars") >= 0 && num(m[4]) === num(m[2]) * 0.1 + (num(m[1]) - num(m[2])) * m[3] / 100 && num(m[1]) > num(m[2]);
        else if ((m = /^collects ([\d,]+), spends ([\d,]+): a (deficit|surplus) of ([\d,]+) billion; debt ([\d,]+) becomes ([\d,]+) billion$/.exec(p))) { const d = num(m[2]) - num(m[1]); good = all.indexOf("collects " + m[1] + " billion dollars and spends " + m[2] + " billion") >= 0 && all.indexOf("debt was " + m[5] + " billion") >= 0 && d !== 0 && (m[3] === "deficit") === (d > 0) && num(m[4]) === Math.abs(d) && num(m[6]) === num(m[5]) + d; }
        else if ((m = /^(\d+) percent sales tax: A pays ([\d,]+), (\d+) percent of income; B pays ([\d,]+), (\d+) percent of income; regressive$/.exec(p))) { const c = /Family A earns ([\d,]+) dollars and spends ([\d,]+) of it on taxed goods\. Family B earns ([\d,]+) dollars and spends ([\d,]+)\./.exec(all);
          good = all.indexOf("sales tax is " + m[1] + " percent") >= 0 && num(m[2]) * 100 === num(c[2]) * m[1] && num(m[4]) * 100 === num(c[4]) * m[1] && num(m[2]) * 100 === num(c[1]) * m[3] && num(m[4]) * 100 === num(c[3]) * m[5] && +m[3] > +m[5] && num(c[3]) > num(c[1]); }
      } else if (s === 17) {
        if ((m = /^1 ton of wheat costs (\d+) cloth in A and (\d+) cloth in B: wheat ([AB]), cloth ([AB])$/.exec(p))) { const t = tds(bx.cells[0]).map((v) => parseInt(v, 10)); good = t[5] === t[4] * m[1] && t[8] === t[7] * m[2] && m[1] !== m[2] && m[3] === (+m[1] < +m[2] ? "A" : "B") && m[4] !== m[3] && t[4] !== t[7]; }
        else if ((m = /^(\d+) pesos to the dollar: (\d+) dollars = ([\d,]+) pesos; (\d+) pesos = (\d+) dollars$/.exec(p))) good = all.indexOf("One dollar buys " + m[1] + " pesos. How many pesos is a " + m[2] + "-dollar jacket? How many dollars is a meal that costs " + m[4] + " pesos") >= 0 && num(m[3]) === m[1] * m[2] && +m[4] === m[1] * m[5];
        else if ((m = /^(\d+) dollars with a (\d+) percent tariff: tariff (\d+), new price (\d+); the buyer pays more$/.exec(p))) good = all.indexOf("costs " + m[1] + " dollars. A tariff of " + m[2] + " percent") >= 0 && m[3] * 100 === m[1] * m[2] && +m[4] === +m[1] + +m[3];
      }
    } catch (e) { good = false; }
    if (!good) bad.push("s" + s + " #" + i + ": " + p); });
  const want = { 5: 4, 9: 4, 11: 4, 12: 6, 13: 2, 14: 4, 15: 3, 16: 3, 17: 3 }[s];
  if (bx.ans.length !== want) bad.push("s" + s + ": " + bx.ans.length + " answers, wanted " + want);
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(B) + B.length === HTML.indexOf("// SAMECARD_START"), "one GOVECON block, right in front of the same-cards table");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /"Yes, move those 38"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Same rule"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && !/HSCLASS|ALGEBRA1|A1C_|a1c[A-Z]/.test(blk), "it joins the shared high school lists from inside its own block, and names nothing of Algebra 1's");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === PAGE && u.family === "world" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Government and economics, with the country and world units, no grade start and no unit path");
  const LABELS = ["Catch-up: how our government is set up", "Catch-up: how an economy works", "The ideas behind our government", "The Constitution and federalism", "Congress", "The President and the executive branch", "The courts and landmark cases", "Rights and liberties", "Elections, parties and taking part", "Points of view and debated court cases (a parent’s choice)", "How economists think", "Supply, demand and prices", "Businesses, workers and markets", "Measuring the economy", "Money, banks and the Federal Reserve", "Taxes, spending and the national debt", "Trade and the world economy"];
  ok(u.stages.length === 17 && J(u.stages.map((s) => s.n)) === J(LABELS.map((l, i) => i + 1)) && J(u.stages.map((s) => s.label)) === J(LABELS), "seventeen stages in order: two catch-up, government, then economics", u.stages.map((s) => s.label));
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 447 && new Set(cards.map((c) => c.name)).size === 447 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "447 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 20 && n <= 34; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "20 to 34 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100 && c.def.length <= 190), "a front is a legal key (no . / # $ [ ]), no card has a < sign, and no back runs long", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def) || c.def.length > 190).map((c) => c.name));
  const cr = u.course;
  ok(cr && cr.key === "gov_econ" && cr.name === PAGE && cr.subject === "social" && J(cr.usual) === J(["12"]) && J(cr.after) === J(["civics_econ"]) && cr.stage === 3 && cr.what.length > 20, "its course record: history and government, usual in 12th, usually after the 7th–8th class, starting at stage 3", cr);
  ok(J(cr.needs) === J([{ own: 0, stage: 1 }, { own: 0, stage: 2 }]) && cr.needs.every((n) => n.stage < cr.stage && /^Catch-up: /.test(u.stages[n.stage - 1].label) && cards.filter((c) => c.stage === n.stage).length >= 10), "the catch-up check asks from the two catch-up stages, which come before the class and hold ten cards and more");
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, the questions in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && /a parent\u2019s choice/.test(u.desc) && !/\bcredit\b/i.test(u.desc + cr.what), "the unit's own words: beside their course, a parent's choice named, never called a credit");
  ok(["What is the commerce clause?", "What did Miranda v Arizona decide?", "What does it take to ratify an amendment?", "What is real GDP?", "What are the three functions of money?", "What is a progressive tax?", "What is the federal funds rate?"].every((n) => cards.some((c) => c.name === n)), "the facts a government and economics course asks by heart are there");
  const def = (n) => (cards.find((c) => c.name === n) || {}).def || "";
  ok(/^Three-fourths of the states: 38 of 50$/.test(def("What does it take to ratify an amendment?")) && /^1966: /.test(def("What did Miranda v Arizona decide?")) && /^1954: /.test(def("What did Brown v Board of Education decide?")) && /^1819: /.test(def("What did McCulloch v Maryland decide?")) && def("How many executive departments are there?") === "15" && def("How many Federal Reserve district banks are there?") === "12" && /^Stable prices and maximum employment$/.test(def("What is the dual mandate of the Federal Reserve?")) && /October 1 to September 30/.test(def("What is the fiscal year of the federal government?")) && /35 years old/.test(def("What are the three requirements to be President?")) && /250,000/.test(def("What does the Federal Deposit Insurance Corporation do?")), "…and the numbers and years on them are right");

  console.log("\n3. earlier work counts");
  const twins = w.ev("gecTwins()"), FROM = w.ev("GEC_FROM");
  ok(twins.length === 157 && twins.every((r) => (r.length === 2 || r.length === 3) && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "157 twins, each [the earlier deck, front] and [this deck, the same front]", twins.length);
  const homeOf = (deck, name) => every.filter((c) => c.deck === deck && c.name === name && c.unit !== ID).concat(US.filter((c) => c.deck === deck && c.name === name));
  const wrong = twins.filter((r) => { const home = homeOf(r[0][0], r[0][1]), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  ok(J(Array.from(new Set(twins.map((r) => r[0][0]))).sort()) === J(["Amendments", "Civics", "Economics", "Government", "Money", "Story Words"]), "from six earlier decks", Array.from(new Set(twins.map((r) => r[0][0]))));
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  { // a home card that already stood on the table beside a third unit's card keeps that pairing
    const w0 = boot({ src: OLDHTML }), TW0 = w0.ev("SAME_TWINS"), lost = [];
    Object.keys(TW0).forEach((k) => TW0[k].forEach((o) => { if ((TW[k] || []).indexOf(o) < 0) lost.push(k.replace("\u0001", "/") + " ↔ " + o.replace("\u0001", "/")); }));
    ok(lost.length === 0 && twins.filter((r) => r.length === 3).length === 5, "no pairing the table already held is lost (five rows name the third card too)", lost); }
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && (every.some((x) => x.unit !== ID && x.name === c.name) || US.some((x) => x.name === c.name)));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.filter((s) => s.n >= 3).every((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length >= 13) && cards.filter((c) => c.stage < 3).every((c) => twinName[c.name]), "the two catch-up stages are earlier cards only; every stage of the class itself has 13 and more that are new here", u.stages.map((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length));
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.decks[DECK] === 1 && reg.twins.filter((r) => r[1][0] === DECK).length === 157, "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "gov_econ");
    ok(c && c.name === PAGE && c.subject === "social" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 3, "Government and economics is on the class list by its own record, from stage 3", c && c.parts.map((p) => p.id + ":" + p.stage));
    ok(all.some((x) => x.key === "civics_econ") && all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "the 7th–8th class stays on the list, and every \"usually after\" names a class that is there");
    const G = w.G; h.hscOpen("twelve"); const s0 = G.content.innerHTML;
    ok(/Government and economics<\/span>/.test(s0) && /usual in 12th grade/.test(s0) && /Usually taken after Civics and economics\. You can still start it now\./.test(s0) && /the Constitution, Congress, the President, the courts, rights, elections; then markets, prices, business, money, taxes, trade/.test(s0), "the sheet shows it with its plain words, usual in 12th grade, and a note that never blocks");
    h.hscTick("gov_econ"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.twelve || [];
    ok(us && us.enrolled.twelve === true && us.kidStage.twelve.stage === 3 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 3");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 3 && c.name === it.prompt && c.def === it.answer)), "the first two stage 3 cards are in the teen's drills, backs and all; no catch-up card comes by itself", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/twelve_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/twelve/courses/gov_econ"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("twelve", h.hscAll().find((x) => x.key === "gov_econ").parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { const mast = { eleven: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "gov_econ").parts[0];
    ok(h.hscPartState("eleven", part) === "open", "holding the earlier units' cards does not look like \"already taking this class\"");
    h.hscOpen("eleven"); h.hscTick("gov_econ"); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.eleven, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.eleven.stage === 3 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.eleven_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the parent's-choice stage, and plain facts");
  { const pc = u.stages.filter((s) => /a parent(\u2019|')s choice/i.test(s.label));
    ok(pc.length === 1 && pc[0].n === 10 && /\/a parent\(\\u2019\|'\)s choice\/i/.test(HTML), "one stage says \"a parent's choice\" in its label, which is the see-it-first gate's own rule");
    const s10 = cards.filter((c) => c.stage === 10), HOT = /abortion|same-sex|handgun|2nd Amendment applies|Democratic Party|Republican Party|\bliberal\b|\bconservative\b|libertarian|official prayer|death penalty|affirmative action|Citizens United|Bush v Gore|Obergefell|Dobbs|Roe v Wade|Heller|flag/i;
    ok(s10.length === 21 && s10.every((c) => !twinName[c.name]), "21 cards, none of them an earlier unit's (so none can reach a teen another way)");
    const leak = cards.filter((c) => c.stage !== 10 && HOT.test(c.name + " " + c.def) && !/^2nd Amendment$/.test(c.name) && !/Lopez|Texas|symbolic/.test(c.name));
    ok(leak.length === 0, "the debated topics are in that stage and nowhere else on the deck", leak.map((c) => c.name));
    ok(s10.every((c) => !/\b(should|must|wrong|right thing|good|bad|better|worse|unfair|fair)\b/i.test(c.def.replace(/right to|right of center|the right\b|states must|rights|what government should do/gi, ""))), "its backs state what a word means or what the Court decided, and take no side", s10.filter((c) => /\b(should|must|wrong|good|bad|better|worse|unfair|fair)\b/i.test(c.def.replace(/right to|right of center|the right\b|states must|rights|what government should do/gi, ""))).map((c) => c.def));
    ok(/^1973: .*Dobbs overturned it in 2022$/.test(def("What did Roe v Wade decide?")) && /^2022: /.test(def("What did Dobbs v Jackson decide?")) && /^2008: /.test(def("What did District of Columbia v Heller decide?")) && /^2010: /.test(def("What did McDonald v Chicago decide?")) && /^2010: /.test(def("What did Citizens United v FEC decide?")) && /^2015: /.test(def("What did Obergefell v Hodges decide?")) && /^1962: /.test(def("What did Engel v Vitale decide?")) && /^1989: /.test(def("What did Texas v Johnson decide?")) && /^2000: /.test(def("What did Bush v Gore decide?")) && /in 2023/.test(def("What is affirmative action?")), "the years on its cases are right");
    const lib = def("What does liberal mean in American politics?"), con = def("What does conservative mean in American politics?");
    ok(/^Generally /.test(lib) && /^Generally /.test(con) && Math.abs(lib.length - con.length) < 40 && /left of center/.test(def("Where does the Democratic Party sit on the political spectrum?")) && /right of center/.test(def("Where does the Republican Party sit on the political spectrum?")), "the two points of view are said the same way, at the same length"); }

  console.log("\n7. the shared lists");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["gov econ class"] || "") && /high school class/.test(r2["gov econ class"] || ""), "the set-up survey and the placement checks know it as a class, by the shared lists (no row of its own)", [r1["gov econ class"], r2["gov econ class"]]); }
  ok(/HS_CLASS_REG\.decks\[cat\]===1/.test(HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || ""), "the drill's answer-card line takes every class deck: a card flips to its answer");
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "world" : u.family === "world", "Units tab: it files with the country and world units (the survey's history row)");
  ok(w.gruGrade("twelve") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n8. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// GECDATA_START", "// GECDATA_END"), D2 = dataOf(NBSRC, "// GECDATA_START", "// GECDATA_END");
  ok(D1.length > 40000 && D1 === D2 && once(HTML, "// GECDATA_START") && once(NBSRC, "// GECDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_CIVECON_END\n") + "  // NB_CIVECON_END\n".length === NBSRC.indexOf(NA) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, move those 38"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_GOVECON block, dated, with her words");
  const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(ncode), "it writes nothing, leaves pages a day to the high school notebook, and builds no missed-problem system");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { genBox, genWeek, genStage, genLbGuide, genLbPage, GEN_VARS, GEN_ASK, GEN_SORT, GEN_WRITE, GEN_HOW, GEN_NUM, GEC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.genStage(DECK, c.name) === c.stage) && P.genStage(DECK, "What is the capital of France?") === 0 && P.genStage("Vocabulary", cards[40].name) === 0, "genStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.genStage(r[0][0], r[0][1]) === 0), "the same words on an earlier unit's deck belong to that unit: they make no page of this class");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : (c.stage < k && c.stage >= 3 && c.stage !== 10)).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.genWeek({ masteryItems: [] }, "week3") === null && P.genWeek({}, "week3") === null && P.genWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with every earlier card gets none)");
  ok(P.genWeek({ masteryItems: it(3, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 3; k <= 17; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.genWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || new Set(wk.boxes.map((b) => b.v)).size !== 3 || wk.boxes.length !== 3 || (k > 3 && st[2] >= k) || (k !== 10 && st.indexOf(10) >= 0) || wk.boxes.some((b) => !b.cells.length || b.cells.length !== b.ans.length && !P.GEN_NUM[b.stage])) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: two kinds of box from the newest stage, then one of the third kind looking back, never a stage ahead of the drill, never the parent's-choice stage without its cards", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 40; wn++) P.genWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 6, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.genWeek({ masteryItems: held(14) }, "week5"), b = P.genWeek({ masteryItems: held(14) }, "week5"), c = P.genWeek({ masteryItems: held(14) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week is a new one"); }
  { // think it through follows the cards: a case is printed only when every card it leans on is held
    const front = {}; cards.forEach((c) => { front[c.name] = c.stage; });
    ok(P.GEN_ASK.length >= 17 * 7 && P.GEN_ASK.every((q) => q.length === 4 && q[1].split("|").every((n) => front[n] && front[n] <= q[0]) && q[2].length > 20 && q[3].length > 1 && !/</.test(q[2] + q[3])), "every case leans on cards of its own stage or an earlier one", P.GEN_ASK.filter((q) => !q[1].split("|").every((n) => front[n] && front[n] <= q[0])).map((q) => q[1]));
    ok([...Array(17)].every((x, i) => P.GEN_ASK.filter((q) => q[0] === i + 1).length >= 7 && P.GEN_WRITE[i + 1].length === 3 && (P.GEN_NUM[i + 1] ? !P.GEN_SORT[i + 1] : P.GEN_SORT[i + 1][1].length >= 8)), "every stage has seven cases and more, three things to write about, and things to sort or numbers to work out");
    const few = it(7, 1).slice(0, 12), have = {}; few.forEach((x) => { have[x.prompt] = 1; });
    const bx = P.genBox(7, "a", 291, have), qs = bx.cells.map(text), asked = P.GEN_ASK.filter((q) => q[0] === 7 && qs.some((t) => t.indexOf(q[2].replace(/’/g, "’")) === 0));
    const okd = P.GEN_ASK.filter((q) => q[0] === 7 && q[1].split("|").every((n) => have[n]));
    ok(asked.length === bx.cells.length && asked.length >= 3 && okd.every((q) => asked.indexOf(q) >= 0 || okd.length > 4) && asked.filter((q) => okd.indexOf(q) < 0).every((q) => P.GEN_ASK.filter((z) => z[0] === 7).indexOf(q) < 4), "a teen new to a stage gets the cases whose cards they hold; the stage's first cases stand in while those are few", asked.map((q) => q[1]));
    const full = {}; cards.forEach((c) => { full[c.name] = 1; }); const seen = {};
    for (let k = 1; k < 60; k++) P.genBox(12, "a", k, full).cells.forEach((c) => { seen[text(c).slice(0, 40)] = 1; });
    ok(Object.keys(seen).length === P.GEN_ASK.filter((q) => q[0] === 12).length, "over the weeks every case of a stage has its turn"); }
  { const wk = P.genWeek({ masteryItems: held(12) }, "week21"), page = P.genLbPage({ name: "Sam", grade: "12th Grade", wn: 21, weekDates: "" }, wk), g = P.genLbGuide(wk);
    ok(/^<div class="page">Government and economics — Week 21\|Government and economics\|/.test(page) && (page.match(/class="gen-box" data-gen="govecon\.s\d+\.[abc]"/g) || []).length === 3, "the page is titled Government and economics and each box carries its concept");
    ok(wk.boxes.every((b) => b.ans.every((a) => page.indexOf(a) < 0)), "the page never shows an answer");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a.replace(/&/g, "&amp;"))));
    ok(Array.isArray(g) && g[0][0] === "🏛️" && /^Government and economics — /.test(g[0][1]) && /drill cards hold the words, names and facts/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 8, "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|table|tr|td)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(P.WPD_EMOJI[PAGE] === "🏛️" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === PAGE && (nblk.match(/HS_CLASS_PAGES/g) || []).length === 4, "the class tells the notebook its page from inside its own block");
  ok(J(P.genBox(12, "b", 5)) === J(P.genBox(12, "b", 5)) && J(P.genBox(12, "b", 5).ans) !== J(P.genBox(12, "b", 6).ans) && P.genBox(12, "b", 5).concept === "govecon.s12.b", "the door for a missed problem: the same concept with a new seed is a new box");

  console.log("\n9. every number answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [];
    Object.keys(P.GEN_NUM).map(Number).forEach((s) => { for (let seed = 1; seed <= 4000; seed += 37) { const bx = P.genBox(s, "b", seed), r = checkNum(bx); n++; probs += bx.ans.length; if (r) bad.push(r); } });
    ok(J(Object.keys(P.GEN_NUM)) === J(["5", "9", "11", "12", "13", "14", "15", "16", "17"]) && n === 9 * 109 && bad.length === 0, n + " boxes, " + probs + " problems: every answer worked out again here and found right", bad.slice(0, 6));
    const bx = P.genBox(12, "b", 77), wrong = Object.assign({}, bx, { ans: bx.ans.map((a, i) => i ? a : a.replace(/quantity (\d+)/, (m, v) => "quantity " + (+v + 10))) });
    const b2 = P.genBox(16, "b", 78), wrong2 = Object.assign({}, b2, { ans: b2.ans.map((a) => a.replace(/tax ([\d,]+)$/, "tax 1")) });
    const b3 = P.genBox(14, "b", 79), wrong3 = Object.assign({}, b3, { ans: b3.ans.map((a) => a.replace(/rate (\d+) percent/, (m, v) => "rate " + (+v + 1) + " percent")) });
    ok(checkNum(bx) === "" && checkNum(wrong) !== "" && checkNum(b2) === "" && checkNum(wrong2) !== "" && checkNum(b3) === "" && checkNum(wrong3) !== "", "(a wrong answer is caught: the check has teeth)");
    const sorts = Object.keys(P.GEN_SORT).map(Number);
    ok(J(sorts) === J([1, 2, 3, 4, 6, 7, 8, 10]) && sorts.every((s) => { const L = P.GEN_SORT[s], letters = (L[0].match(/\b([A-Z]{1,4}|\d)\b(?= \(|,| or|\.)/g) || []); return L[1].every((x) => L[0].indexOf(x[1]) >= 0 && x[0].length > 3) && new Set(L[1].map((x) => x[1])).size >= 2 && letters.length >= 2; }), "every sorting answer is one of the choices its box offers"); }

  console.log("\n10. her rule for every class: how-to on the page, facts in the drill; one answer to a line; no gaps");
  { const HOWTO = /^(How do you|How can you|How would|When is|When should|Why |Is .* the same|Explain|Compare|Solve|Work out|Find |Write |Sort |Which .* should)/;
    ok(cards.every((c) => !HOWTO.test(c.name)), "no front asks how to do something, why, or to work something out", cards.filter((c) => HOWTO.test(c.name)).map((c) => c.name));
    ok(cards.every((c) => /\?$/.test(c.name) ? /^(What|Who|Which|Where|How many|How old|How long|How is|On a|Earning: |Spending: |Paycheck: |Investing: )/.test(c.name) : twinName[c.name]), "a front is a by-heart question (what, who, which, where, how many), or the bare word of an earlier unit's card", cards.filter((c) => /\?$/.test(c.name) ? !/^(What|Who|Which|Where|How many|How old|How long|How is|On a|Earning: |Spending: |Paycheck: |Investing: )/.test(c.name) : !twinName[c.name]).map((c) => c.name));
    const HOW = P.GEN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(Object.keys(HOW).length === 34 && lines.length >= 44 && lines.every((l) => l.length > 30 && l.length < 190 && !/</.test(l) && /[.?]$/.test(l) && /^(How to|Remember)/.test(l)) && [...Array(17)].every((x, i) => HOW[(i + 1) + ".a"] && HOW[(i + 1) + ".b"]), "a how-to line for the thinking box and the sorting or number box of every stage", [Object.keys(HOW).length, lines.length]);
    const seen = {}; for (let k = 3; k <= 17; k++) for (let wn = 1; wn <= 60; wn++) { const wk = P.genWeek({ masteryItems: held(k) }, "week" + wn), page = P.genLbPage({ name: "Sam", grade: "12th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { if (b.how) { seen[b.how] = 1; if (page.indexOf('class="gen-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[b.stage + "." + b.v] || []).indexOf(b.how) < 0) seen.BAD = 1; } else if (HOW[b.stage + "." + b.v]) seen.BAD = 1; }); }
    const mineLines = [].concat(...Object.keys(HOW).filter((k) => +k.split(".")[0] >= 3 && +k.split(".")[0] !== 10).map((k) => HOW[k]));
    ok(!seen.BAD && mineLines.every((l) => seen[l]), "a box prints its how-to line under its title, and over the weeks every line has its turn", mineLines.filter((l) => !seen[l]));
    const wk = P.genWeek({ masteryItems: held(16) }, "week8"), page = P.genLbPage({ name: "Sam", grade: "12th Grade", wn: 8, weekDates: "" }, wk);
    ok((page.match(/class="gen-box" data-gen="[^"]+" style="flex:[123] 1 auto;/g) || []).length === 3 && (page.match(/class="gen-line" style="flex:1 1 20px;/g) || []).length >= 6 && /<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;">/.test(page), "the three boxes share the whole page and their writing lines stretch with them: no gap is left");
    ok(P.genLbGuide(wk).slice(1).every((r) => (r[1].match(/<b>Box/g) || []).length === 1), "Mom's answers print one to a line"); }

  console.log("\n11. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/GOVECON|gec[A-Z]|GEC_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && FX.hsClass === true && FX.controlChain === "2027-01-03m", "gov_econ_out takes the class out of index.html, and says it is a high school class");
  ok(OLDNB.length < NBSRC.length && !/GEN_|GEC_|GOVECON/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("GOVECON") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("GOVECON") < 0, "the control chain takes it out too, and so does Algebra 1's fixture (ahead of itself)");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: (cards.find((c) => c.name === r[1][1]) || {}).def, status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf(PAGE) < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 157 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(12), "12th Grade")), nm = names(o);
    ok(nm.filter((n) => n === PAGE).length === 1 && /data-nb-day="week" data-nb-name="Government and economics"/.test(o.student), "a teen with the class gets one Government and economics page, tagged for the week", nm);
    ok(!nm.some((n) => /Civics and economics|Money sense|Algebra 1/.test(n)), "…and no page of the earlier units or of another class comes along with it", nm);
    ok(/Government and economics — questions to think through/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 7, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(12), "12th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days[PAGE] || "") && t.pageTurns.waiting.indexOf(PAGE) < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
