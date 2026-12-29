// 💵 PERSONALFIN — Personal finance, a high school CLASS built the way Algebra 1 was (Adrienne 2026-12-29: "Yes, build all 17";
// her rules: the drills hold only what is memorized, a how-to or thinking question is taught on the notebook page under the
// box that uses it, problems are practiced in the notebook, no gaps, Mom's answers one to a line; her rule 2026-12-18:
// everything on a notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a new unit joins
// every place that builds from the unit list). Made-up kids only.
// Run: node test_personal_finance.js
//   1. index.html: one PERSONALFIN block, dated, with her words; it writes nothing
//   2. the class is its own unit: 12 parts, one flip deck, 278 cards that are words, rules and formulas only
//   3. earlier work counts: 122 twins, each word for word its home unit's card, on the same-cards table
//   4. the class picker: the class joins by its own record, the stand-in row is gone, a tick starts part 1
//   5. a teen who already learned the twins is not given them twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every problem's answer on the parent guide is right (worked out again here, every kind × 278 sets of numbers)
//   9. the how-to lines, and the fixture; nothing changes for a child without the class
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/personal_finance_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// PERSONALFIN_START", B = "// PERSONALFIN_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_PERSONALFIN_START", NB = "  // NB_PERSONALFIN_END\n\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "personal_finance_class", DECK = "Personal Finance", KEY = "personal_finance";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_personal_finance: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_personal_finance: the 5th–6th boot's stand-in database changed shape");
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

// ── this test's own arithmetic, in whole cents: every answer line is read back and worked out again from the numbers in it ──
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const $ = (s) => { const m = /^(−)?\$([\d,]+)(?:\.(\d\d))?$/.exec(String(s).trim()); if (!m) throw new Error("not money: " + s); return (m[1] ? -1 : 1) * (parseInt(m[2].replace(/,/g, ""), 10) * 100 + (m[3] ? +m[3] : 0)); };
const M = "(−?\\$\\d{1,3}(?:,\\d{3})*(?:\\.\\d\\d)?)";   // a money amount in an answer line
const rx = (s) => new RegExp("^" + s.replace(/\$\$/g, () => M) + "$");
const MSGS = { scam: ["pay a $5 shipping fee", "type your password", "send $50", "gift cards", "type your card number", "keep this a secret"], fine: ["never ask for your pin", "reply c to confirm", "library book", "paycheck was deposited"] };
const WANT = { "s1.a": 4, "s1.b": 2, "s2.a": 2, "s2.b": 2, "s2.c": 3, "s3.a": 2, "s3.b": 2, "s3.c": 3, "s4.a": 2, "s4.b": 2, "s5.a": 3, "s5.b": 2, "s5.c": 3, "s6.a": 3, "s6.b": 2, "s7.a": 2, "s7.b": 2, "s8.a": 2, "s8.b": 2, "s9.a": 3, "s9.b": 2, "s9.c": 2, "s10.a": 2, "s10.b": 2, "s11.a": 2, "s11.b": 2, "s12.a": 2, "s12.b": 4 };
// one box's answers checked against its own problems → "" when every one is right, else what was wrong
function checkBox(bx) {
  const parts = bx.ans.split(" · "), id = bx.concept.replace("personal_finance.", ""), bad = [], page = text(bx.cells.join("\n"));
  if (parts.length !== WANT[id]) return id + ": " + parts.length + " answers, wanted " + WANT[id];
  parts.forEach((p, pi) => { let good = false, m;
    try {
      const cell = text(bx.cells[Math.min(pi, bx.cells.length - 1)]), given = p.split(": ")[0];
      // every money amount and percent given in the answer's first half is printed in the problem itself
      const nums = (given.match(/−?\$\d{1,3}(?:,\d{3})*(?:\.\d\d)?|\d+(?:\.\d+)?%/g) || []);
      if (id !== "s12.b" && id !== "s3.b" && !nums.every((n) => (id === "s9.c" ? page : cell).indexOf(n) >= 0)) { bad.push(id + " #" + pi + " is not the problem on the page: " + p); return; }
      if (id === "s1.a") {
        if ((m = rx("$$ with (\\d+)% sales tax: tax $$, total $$").exec(p)) || (m = rx("$$ with a (\\d+)% tip: tip $$, total $$").exec(p))) good = $(m[3]) === $(m[1]) * m[2] / 100 && $(m[4]) === $(m[1]) + $(m[3]);
        else if ((m = rx("$$ at (\\d+)% off: you save $$, you pay $$").exec(p))) good = $(m[3]) === $(m[1]) * m[2] / 100 && $(m[4]) === $(m[1]) - $(m[3]) && /% off/.test(cell); }
      else if (id === "s1.b") { m = rx("earn $$, spend $$ and $$ a week: $$ left, (\\d+) weeks to save $$").exec(p); const left = $(m[1]) - $(m[2]) - $(m[3]); good = left > 0 && $(m[4]) === left && +m[5] === Math.ceil($(m[6]) / left) && +m[5] >= 2; }
      else if (id === "s2.a") { if ((m = rx("(\\d+) hours at $$ an hour: gross pay $$").exec(p))) good = +m[1] <= 40 && $(m[3]) === m[1] * $(m[2]);
        else { m = rx("(\\d+) hours at $$ an hour: 40 regular hours $$, (\\d+) overtime hours $$, gross pay $$").exec(p); good = +m[1] > 40 && +m[4] === m[1] - 40 && $(m[3]) === 40 * $(m[2]) && $(m[5]) === m[4] * $(m[2]) * 1.5 && $(m[6]) === $(m[3]) + $(m[5]); } }
      else if (id === "s2.b") { m = rx("gross $$, (\\d+)% income tax, 7\\.65% Social Security and Medicare, $$ health insurance: income tax $$, Social Security and Medicare $$, taken out $$, net pay $$").exec(p); const g = $(m[1]);
        good = $(m[4]) === g * m[2] / 100 && $(m[5]) === Math.round(g * 0.0765) && Math.abs(g * 0.0765 - $(m[5])) < 1e-6 && $(m[6]) === $(m[4]) + $(m[5]) + $(m[3]) && $(m[7]) === g - $(m[6]) && $(m[7]) > 0; }
      else if (id === "s2.c") { m = rx("taxable income $$: 10% of \\$10,000 is \\$1,000, 20% of $$ is $$, tax $$").exec(p); good = $(m[2]) === $(m[1]) - 1000000 && $(m[2]) > 0 && $(m[3]) === $(m[2]) / 5 && $(m[4]) === 100000 + $(m[3]) && /made-up tax/.test(bx.label); }
      else if (id === "s3.a") { m = rx("$$ a month: needs $$, wants $$, saving and debt $$").exec(p); const t = $(m[1]); good = $(m[2]) === t / 2 && $(m[3]) === t * 0.3 && $(m[4]) === t / 5 && $(m[2]) + $(m[3]) + $(m[4]) === t; }
      else if (id === "s3.b") { m = rx("assets $$, liabilities $$: net worth $$").exec(p); const halves = cell.split(" owes: "), sum = (s) => (s.match(/\$\d{1,3}(?:,\d{3})*(?:\.\d\d)?/g) || []).reduce((a, x) => a + $(x), 0);
        good = halves.length === 2 && sum(halves[0]) === $(m[1]) && sum(halves[1].split(" assets ")[0]) === $(m[2]) && $(m[3]) === $(m[1]) - $(m[2]); }
      else if (id === "s3.c") { m = rx("(\\d+) ounces for $$ or (\\d+) ounces for $$: (\\d+) cents and (\\d+) cents an ounce, the (\\d+) ounce one is the better buy").exec(p);
        good = $(m[2]) === m[1] * m[5] && $(m[4]) === m[3] * m[6] && m[5] !== m[6] && +m[7] === (+m[5] < +m[6] ? +m[1] : +m[3]); }
      else if (id === "s4.a") { m = /^start (\S+): (.+)$/.exec(p); const tds = []; bx.cells[pi].replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { tds.push(v); return q; });
        const moves = tds.filter((v) => /^[+−] \$/.test(v)).map((v) => (v[0] === "−" ? -1 : 1) * $(v.slice(2))), bal = m[2].split(", ").map($); let t = $(m[1]);
        good = moves.length === 4 && bal.length === 4 && moves.every((x, i) => (t += x) === bal[i] && t > 0) && moves.some((x) => x > 0 || true) && tds.filter((v) => v === "").length >= 5; }
      else if (id === "s4.b") { m = rx("statement $$, deposit $$, checks $$ and $$: true balance $$").exec(p); good = $(m[5]) === $(m[1]) + $(m[2]) - $(m[3]) - $(m[4]) && $(m[5]) > 0; }
      else if (id === "s5.a") { m = rx("$$ at (\\d+)% for (\\d+) years: interest $$, total $$").exec(p); good = $(m[4]) === $(m[1]) * m[2] * m[3] / 100 && $(m[5]) === $(m[1]) + $(m[4]) && cell.indexOf(m[3] + " years") > 0; }
      else if (id === "s5.b") { m = rx("$$ at (\\d+)% compounded once a year: $$, $$, $$; simple interest would make $$").exec(p); const P0 = $(m[1]), f = 1 + m[2] / 100, near = (a, b) => Math.abs(a - b) < 1e-6;
        good = near($(m[3]), P0 * f) && near($(m[4]), P0 * f * f) && near($(m[5]), P0 * f * f * f) && $(m[6]) === P0 + P0 * m[2] * 3 / 100 && $(m[5]) > $(m[6]); }
      else if (id === "s5.c") { m = rx("$$ at (\\d+)%: doubles in about (\\d+) years, to about $$; about $$ after (\\d+) years").exec(p); good = m[2] * m[3] === 72 && $(m[4]) === 2 * $(m[1]) && $(m[5]) === 4 * $(m[1]) && +m[6] === 2 * m[3] && cell.indexOf("after " + m[6] + " years") > 0; }
      else if (id === "s6.a") { m = rx("$$ owed on a $$ limit: (\\d+)%, (under|over) 30%").exec(p); good = $(m[1]) * 100 === $(m[2]) * m[3] && (m[4] === "under") === (+m[3] < 30) && +m[3] !== 30; }
      else if (id === "s6.b") { m = rx("$$ owed at (\\d+)% APR, you pay $$: (\\d+)% ÷ 12 = ([\\d.]+)% a month, interest $$, new balance $$").exec(p);
        good = m[2] === m[4] && +m[5] === m[2] / 12 && $(m[6]) === $(m[1]) * m[5] / 100 && $(m[7]) === $(m[1]) + $(m[6]) - $(m[3]) && $(m[7]) > 0; }
      else if (id === "s7.a") { m = rx("$$ borrowed\\. Loan A: $$ × (\\d+) = $$, interest $$; Loan B: $$ × (\\d+) = $$, interest $$; Loan B has the smaller payment and costs $$ more").exec(p); const L = $(m[1]);
        good = $(m[4]) === $(m[2]) * m[3] && $(m[5]) === $(m[4]) - L && $(m[5]) > 0 && $(m[8]) === $(m[6]) * m[7] && $(m[9]) === $(m[8]) - L && $(m[6]) < $(m[2]) && $(m[10]) === $(m[8]) - $(m[4]) && $(m[10]) > 0 && cell.indexOf(m[3] + " months") > 0 && cell.indexOf(m[7] + " months") > 0; }
      else if (id === "s7.b") { m = rx("$$ with (\\d+)% down, then $$ × (\\d+): down payment $$, borrow $$, paid in all $$, $$ more than the price").exec(p); const C = $(m[1]);
        good = $(m[5]) === C * m[2] / 100 && $(m[6]) === C - $(m[5]) && $(m[7]) === $(m[5]) + $(m[3]) * m[4] && $(m[8]) === $(m[7]) - C && $(m[8]) > 0 && cell.indexOf(m[4] + " months") > 0; }
      else if (id === "s8.a") { m = rx("cost $$, grants $$, scholarships $$: net price $$ a year, $$ for four years").exec(p); good = $(m[4]) === $(m[1]) - $(m[2]) - $(m[3]) && $(m[4]) > 0 && $(m[5]) === 4 * $(m[4]); }
      else if (id === "s8.b") { m = rx("training $$, pay from $$ to $$ an hour, 2,000 hours a year: $$ more a year, paid back in (\\d+) years").exec(p); good = $(m[4]) === ($(m[3]) - $(m[2])) * 2000 && $(m[4]) > 0 && $(m[1]) === $(m[4]) * m[5] && +m[5] >= 2 && /2,000 hours a year/.test(cell); }
      else if (id === "s9.a") { m = rx("(\\d+) shares bought at $$, sold at $$: (gain|loss) of $$, return (−?)(\\d+)%").exec(p); const g = m[1] * ($(m[3]) - $(m[2]));
        good = Math.abs(g) === $(m[5]) && (m[4] === "loss") === (g < 0) && (m[6] === "−") === (g < 0) && g !== 0 && Math.abs(g) * 100 === m[7] * m[1] * $(m[2]) && cell.indexOf(m[1] + " shares") > 0; }
      else if (id === "s9.b") { m = rx("$$ a year, you put in (\\d+)%, match up to (\\d+)%: you $$, employer $$, total $$ a year").exec(p); const S = $(m[1]);
        good = $(m[4]) === S * m[2] / 100 && $(m[5]) === S * Math.min(m[2], m[3]) / 100 && $(m[6]) === $(m[4]) + $(m[5]) && cell.indexOf("up to " + m[3] + "%") > 0; }
      else if (id === "s9.c") { if (pi === 0) { m = rx("$$ at (\\d+)% from age (\\d+), doubling about every (\\d+) years: $$, $$, $$, $$ by age (\\d+)").exec(p); const P0 = $(m[1]), tds = []; bx.cells[0].replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { tds.push(v); return q; });
          good = m[2] * m[4] === 72 && [5, 6, 7, 8].every((k, i) => $(m[k]) === P0 * Math.pow(2, i + 1)) && +m[9] === +m[3] + 4 * m[4] && J(tds.slice(1, 6).map(Number)) === J([0, 1, 2, 3, 4].map((i) => +m[3] + i * m[4])) && tds[7] === m[1] && tds.slice(8).every((v) => v === ""); }
        else { m = rx("starting (\\d+) years later: $$ at age (\\d+), less by $$").exec(p); const first = rx("$$ at (\\d+)% from age (\\d+), doubling about every (\\d+) years: $$, $$, $$, $$ by age (\\d+)").exec(parts[0]);
          good = m[1] === first[4] && $(m[2]) === $(first[7]) && m[3] === first[9] && $(m[4]) === $(first[8]) - $(first[7]) && text(bx.cells[1]).indexOf("until age " + (+first[3] + +first[4])) > 0; } }
      else if (id === "s10.a") { m = rx("bill $$, deductible $$, (\\d+)% coinsurance: you pay $$, insurance pays $$").exec(p); const Bv = $(m[1]), Dv = $(m[2]); good = Bv > Dv && $(m[4]) === Dv + (Bv - Dv) * m[3] / 100 && $(m[5]) === Bv - $(m[4]); }
      else if (id === "s10.b") { m = rx("Plan A $$ a month with a $$ deductible, Plan B $$ a month with a $$ deductible, (no claim|one claim of $$): Plan A $$, Plan B $$, Plan (A|B) costs less").exec(p); const claim = m[5] !== "no claim";
        good = $(m[7]) === 12 * $(m[1]) + (claim ? $(m[2]) : 0) && $(m[8]) === 12 * $(m[3]) + (claim ? $(m[4]) : 0) && $(m[7]) !== $(m[8]) && (m[9] === "A") === ($(m[7]) < $(m[8])) && (!claim || ($(m[6]) > $(m[4]) && $(m[6]) > $(m[2]))) && /no claim/.test(cell) === !claim; }
      else if (id === "s11.a") { m = rx("rent $$, fee $$, income $$ a month: move-in cost $$, $$ for the lease, rent is (\\d+)% of income").exec(p); good = $(m[4]) === 2 * $(m[1]) + $(m[2]) && $(m[5]) === 12 * $(m[1]) && $(m[1]) * 100 === $(m[3]) * m[6]; }
      else if (id === "s11.b") { if (pi === 0) { m = rx("$$ new, losing 20% the first year and then 10% of what is left each year: $$, $$, $$").exec(p); good = $(m[2]) === $(m[1]) * 0.8 && $(m[3]) === $(m[2]) * 0.9 && $(m[4]) === $(m[3]) * 0.9 && /made up/.test(bx.label); }
        else { m = rx("payment $$, insurance $$, gas $$, upkeep $$: $$ a month, $$ a year").exec(p); good = $(m[5]) === $(m[1]) + $(m[2]) + $(m[3]) + $(m[4]) && $(m[6]) === 12 * $(m[5]); } }
      else if (id === "s12.a") { if (pi === 0) { m = rx("$$ a month for (\\d+) months, $$ fee to leave early: whole contract $$, leaving after (\\d+) months costs $$ in all").exec(p); good = $(m[4]) === $(m[1]) * m[2] && $(m[6]) === $(m[1]) * m[5] + $(m[3]) && +m[5] < +m[2] && cell.indexOf("after " + m[5] + " months") > 0 && cell.indexOf(m[2] + "-month") > 0; }
        else { m = rx("subscriptions of $$, $$ and $$ a month: $$ a month, $$ a year").exec(p); good = $(m[4]) === $(m[1]) + $(m[2]) + $(m[3]) && $(m[5]) === 12 * $(m[4]); } }
      else if (id === "s12.b") { m = /^“(.+)”: (scam|fine), (.+)$/.exec(p); const low = m[1].toLowerCase(), mine = MSGS.scam.some((t) => low.indexOf(t) >= 0) ? "scam" : MSGS.fine.some((t) => low.indexOf(t) >= 0) ? "fine" : "?";
        good = mine === m[2] && cell.indexOf(m[1]) >= 0 && cell.indexOf(m[3]) < 0 && m[3].length > 10; }
    } catch (e) { good = false; }
    if (!good) bad.push(id + " #" + pi + ": " + p); });
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// RATIO78_END\n") + "// RATIO78_END\n".length === HTML.indexOf(A), "one PERSONALFIN block, right after the 7th grade ratios block");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move those 38"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Personal Finance" && u.family === "measure" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Personal Finance, in the family that holds the money unit, with no grade start and no unit path");
  ok(u.stages.length === 12 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "twelve parts in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.map((s) => s.label)) === J(["Catch-up: money words", "Paychecks and taxes", "Budgets and spending", "Banking", "Saving and interest", "Credit and credit scores", "Loans", "Careers and paying for school", "Investing", "Insurance", "Renting and cars", "Contracts, scams and your rights"]), "the parts of a one-semester course");
  ok(u.stages.every((s) => !/parent.s choice/i.test(s.label)), "no part is a parent's choice: nothing in it waits behind the see-it-first step");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 278 && new Set(cards.map((c) => c.name)).size === 278 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "278 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 12 && n <= 30; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "12 to 30 cards a part, in part order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // words, rules and formulas only: a question to answer by heart, never a problem to work out, never a how-to
  const WORK = /: (How do you|How can you|How much|Find |Work out|Solve)|, so (how|what|can)\b|\d+ dollars/;
  ok(cards.every((c) => /\?$/.test(c.name) && /^([A-Z][A-Za-z ]+: )?[A-Z]/.test(c.name) && !WORK.test(c.name)), "every front is a by-heart question under its topic word, and none is a problem to work out or a how-to", cards.filter((c) => !/\?$/.test(c.name) || WORK.test(c.name) ).map((c) => c.name));
  ok(cards.every((c) => !/\$\s?\d|\d+ dollars an hour/.test(c.def)), "no back names a wage or a price that changes from year to year", cards.filter((c) => /\$\s?\d/.test(c.def)).map((c) => c.name));
  const back = (n) => (cards.find((c) => c.name === n) || {}).def;
  ok(back("Paycheck: What is the formula for net pay?") === "Net pay = gross pay − deductions" && back("Budget: What is the formula for net worth?") === "Net worth = assets − liabilities" && back("What is the simple interest formula?") === "Interest = principal × rate × time (I = prt)" && /^A = P\(1 \+ r\)ⁿ/.test(back("Interest: What is the formula for compound interest added once a year?")) && /^72 ÷ the yearly interest rate/.test(back("Interest: What is the Rule of 72?")) && back("Credit: What is the formula for credit utilization?") === "Utilization = balance ÷ credit limit, written as a percent" && back("Loans: What is the formula for the interest paid on a loan?") === "Interest = total paid − amount borrowed" && back("College: What is the formula for net price?") === "Net price = cost of attendance − grants and scholarships" && back("Investing: What is the formula for percent return?") === "Percent return = gain or loss ÷ amount invested × 100" && back("Shopping: What is the formula for a unit price?") === "Unit price = price ÷ amount", "the formulas a personal finance course asks by heart are there, and right");
  ok(["Taxes: What is a Form W-4?", "Taxes: What is a Form W-2?", "College: What is the FAFSA?", "Investing: What is a 401(k)?", "Insurance: What is a copay?", "Scams: What is a credit freeze?", "Credit: What five things make up a credit score?", "Banking: What does FDIC stand for?"].every((n) => !!back(n)), "the words a first job, a first loan and a first lease meet are there");
  const cr = u.course;
  ok(cr && cr.key === KEY && cr.name === "Personal finance" && cr.subject === "life" && J(cr.usual) === J(["9", "10"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && Array.isArray(cr.needs) && cr.needs.length >= 3 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: life skills, usual in 9th or 10th, after nothing, starts at part 1, and what the catch-up check asks", cr);
  { const PL = HTML.slice(HTML.indexOf("const PLC_CHECKS=["), HTML.indexOf("// PLACE78_END"));
    ok(cr.needs.every((n) => { const p = n.split("/"); return PL.indexOf('key:"' + p[0] + '"') >= 0 && PL.indexOf('{key:"' + p[1] + '"') >= 0 && PL.indexOf('["' + p[2] + '",') >= 0; }), "each thing the catch-up check asks is a real step of the placement checks", cr.needs); }
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, problems in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && !/credit\b(?! (and|score|card))/i.test(u.desc.replace(/credit and credit scores/g, "")), "the unit's own words say it goes beside their course, and never call it a credit");

  console.log("\n3. earlier work counts");
  const twins = w.ev("pfcTwins()"), FROM = w.ev("PFC_FROM");
  ok(twins.length === 122 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "122 twins, each [the earlier deck, front] and [this deck, the same front]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  ok(J(Array.from(new Set(twins.map((r) => r[0][0]))).sort()) === J(["Money", "Ratios and Percents"]), "from the money unit's deck and the ratios deck");
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length >= 4), "every part has at least four cards that are new here, so a teen who knows every twin still gets cards at each part", u.stages.map((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length));
  { const before = allCards(boot({ src: OLDHTML })), now = every.filter((c) => c.unit !== ID);
    ok(J(before) === J(now), "not one card of any earlier unit is changed, added or taken away", [before.length, now.length]);
    const lowerWork = every.filter((c) => c.unit !== ID && c.deck === "Money" && /, so (how|what|can)\b|: How do you/.test(c.name));
    ok(lowerWork.length > 40 && lowerWork.every((c) => !cards.some((x) => x.name === c.name)), "the money unit's work-it-out and how-to cards are not brought into the class", lowerWork.length); }
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.decks[DECK] === 1 && twins.every((r) => reg.twins.some((x) => x[1][0] === DECK && x[1][1] === r[1][1])), "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === KEY);
    ok(c && c.name === "Personal finance" && c.subject === "life" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Personal finance is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(!all.some((x) => x.key === "money_teens") && !/money_teens|Money for teens/.test(hcode), "the stand-in row \"Money for teens\" is gone");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "every \"usually after\" note still names a class on the list");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/Personal finance<\/span>/.test(s0) && /usual in 9th/.test(s0) && /paychecks and taxes, budgets, banking, interest, credit, loans, paying for school, investing, insurance, renting, contracts and scams/.test(s0), "the sheet shows it with its plain words, usual in 9th and 10th grade", (/Personal finance.{0,300}/.exec(s0) || [""])[0]);
    h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on part 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two part 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/nine_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/" + KEY), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("nine", h.hscAll().find((x) => x.key === KEY).parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === KEY).parts[0];
    ok(h.hscPartState("ten", part) === "open", "holding the money unit's cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.ten, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.ten_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the shared lists");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && once(code, 'var HS_CLASS_REG=(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG)||{ids:[],decks:{},twins:[]};') && !/HSC_LIST|SVM_|PLC_|SAME_CARDS|_learnFlip/.test(code), "the class only pushes onto the classes' list from its own block: it edits no shared line");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["personal finance class"] || "") && /high school class/.test(r2["personal finance class"] || ""), "Set up school and the placement checks know it is a class: Mom ticks it on the class list; its check is the class list's own", [r1["personal finance class"], r2["personal finance class"]]); }
  { const lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
    ok(/HS_CLASS_REG\.decks\[cat\]===1/.test(lf) && reg.decks[DECK] === 1, "the drill's answer-card line knows its deck: a learning card flips to its answer"); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "measure" : u.family === "measure", "Units tab: it files with the money unit's family");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// PFCDATA_START", "// PFCDATA_END"), D2 = dataOf(NBSRC, "// PFCDATA_START", "// PFCDATA_END");
  ok(D1.length > 25000 && D1 === D2 && once(HTML, "// PFCDATA_START") && once(NBSRC, "// PFCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_MONEY78_END\n\n") + "  // NB_MONEY78_END\n\n".length === NBSRC.indexOf(NA) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_PERSONALFIN block, dated, with her words");
  const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && !/msWeek|msCards|MS_PRE|M5_PRE|m78/.test(ncode), "it writes nothing, leaves pages a day alone and touches none of the money unit's own page");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { pfnBox, pfnWeek, pfnStage, pfnLbGuide, pfnLbPage, PFN_VARS, PFN_HOW, PFN_MSGS, PFC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.pfnStage(DECK, c.name) === c.stage) && P.pfnStage(DECK, "What is the capital of France?") === 0 && P.pfnStage("Vocabulary", cards[0].name) === 0, "pfnStage reads every card's part, and only on the class's own deck");
  ok(twins.every((r) => P.pfnStage(r[0][0], r[0][1]) === 0), "the same words on the money unit's deck belong to that unit: they make no Personal finance page");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.pfnWeek({ masteryItems: [] }, "week3") === null && P.pfnWeek({}, "week3") === null && P.pfnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the money unit's cards gets none)");
  ok(P.pfnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true, why = [];
    for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.pfnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || wk.boxes.length < 2 || wk.boxes.length > 3 || (k > 1 && (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every part and week: two different kinds of box from the newest part, then one looking back, never a part ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.pfnWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier part in its turn", Object.keys(seen)); }
  { const a = P.pfnWeek({ masteryItems: held(7) }, "week5"), b = P.pfnWeek({ masteryItems: held(7) }, "week5"), c = P.pfnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has new problems"); }
  { const wk = P.pfnWeek({ masteryItems: held(8) }, "week21"), page = P.pfnLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.pfnLbGuide(wk);
    ok(/^<div class="page">Personal finance — Week 21\|Personal finance\|/.test(page) && (page.match(/class="pfn-box" data-pfn="personal_finance\.s\d+\.[abc]"/g) || []).length === wk.boxes.length, "the page is titled Personal finance and each box carries its concept");
    ok(/flex:1 1 auto/.test(page) && /align-content:stretch/.test(page) && wk.boxes.every((b) => b.cells.every((c) => /class="pfn-work" style="flex:1 1 auto/.test(c))), "the boxes grow to fill the page and every problem's work room stretches with them: no gap is left");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "💵" && /^Personal finance — /.test(g[0][1]) && /drill cards hold the words, rules and formulas/.test(g[0][1]) && /made up for practice/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 7, "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|table|tr|td)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  { let shown = []; for (let s = 1; s <= 12; s++) P.PFN_VARS[s].forEach((v) => { for (let seed = 3; seed < 400; seed += 61) { const bx = P.pfnBox(s, v, seed), page = text(bx.cells.join(" ")); bx.ans.split(" · ").forEach((a) => { const res = (a.split(": ").slice(1).join(": ").match(/\$[\d,]+\.\d\d/g) || []); res.forEach((r) => { if (v !== "x" && page.indexOf(r) >= 0 && !(a.split(": ")[0].indexOf(r) >= 0)) shown.push(bx.concept + " " + r); }); }); } });
    ok(shown.length < 4, "the page does not print its own answers", shown.slice(0, 6)); }
  ok(P.WPD_EMOJI["Personal finance"] === "💵" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Personal finance" && once(ncode, 'var HS_CLASS_PAGES = (typeof HS_CLASS_PAGES === "object" && HS_CLASS_PAGES) || [];'), "the class tells the notebook its page from its own block, and leaves pages a day to the high school notebook");
  ok(typeof P.pfnBox(7, "a", 12345).concept === "string" && J(P.pfnBox(7, "a", 5)) === J(P.pfnBox(7, "a", 5)) && P.pfnBox(7, "a", 5).ans !== P.pfnBox(7, "a", 6).ans && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. every answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [], kinds = Object.keys(P.PFN_VARS).reduce((a, k) => a + P.PFN_VARS[k].length, 0);
    for (let s = 1; s <= 12; s++) P.PFN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 9) { const bx = P.pfnBox(s, v, seed * 97 + s), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; if (r) bad.push(r); } });
    ok(kinds === 28 && n === 28 * 278 && bad.length === 0, n + " boxes, " + probs + " problems: every answer worked out again here and found right", bad.slice(0, 6));
    ok(Object.keys(P.PFN_VARS).length === 12 && Object.keys(P.PFN_VARS).every((k) => P.PFN_VARS[k].length >= 2) && J(Object.keys(WANT).sort()) === J([].concat(...Object.keys(P.PFN_VARS).map((k) => P.PFN_VARS[k].map((v) => "s" + k + "." + v))).sort()), "every part has at least two kinds of box, and this test knows every kind"); }
  { let cents = true; for (let s = 1; s <= 12; s++) P.PFN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 3000; seed += 7) { const bx = P.pfnBox(s, v, seed); if (/NaN|undefined|\.\d{3,}|\$-|\$0\b(?!\.)/.test(bx.ans + text(bx.cells.join(" ")).replace(/\d+\.\d+%/g, ""))) cents = bx.concept + " seed " + seed + ": " + bx.ans; } });
    ok(cents === true, "over 12,000 boxes: every amount is whole cents, none is blank, zero or broken", cents); }
  { const bx = P.pfnBox(6, "b", 77), wrong = Object.assign({}, bx, { ans: bx.ans.replace(/new balance \$(\d)/, (m, d) => "new balance $" + ((+d + 1) % 10)) });
    const b2 = P.pfnBox(2, "a", 78), wrong2 = Object.assign({}, b2, { ans: b2.ans.replace(/gross pay \$(\d)/g, (m, d) => "gross pay $" + ((+d + 1) % 10)) });
    const b3 = P.pfnBox(12, "b", 5), wrong3 = Object.assign({}, b3, { ans: b3.ans.replace(/: scam,/, ": fine,") });
    ok(checkBox(bx) === "" && checkBox(wrong) !== "" && checkBox(b2) === "" && checkBox(wrong2) !== "" && checkBox(b3) === "" && (b3.ans.indexOf(": scam,") < 0 || checkBox(wrong3) !== ""), "(a wrong answer is caught: the check has teeth)"); }
  ok(P.PFN_MSGS.length === 10 && P.PFN_MSGS.filter((q) => q[1] === "scam").length === 6 && P.PFN_MSGS.every((q) => (q[1] === "scam" || q[1] === "fine") && !/</.test(q[0] + q[2])), "the scam-or-fine messages: six scams and four that are fine, so a teen cannot just write scam every time");

  console.log("\n9. the how-to lines, the fixture, and a child without the class");
  { const HOW = P.PFN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(Object.keys(HOW).length === 28 && lines.length === 33 && lines.every((l) => l.length > 30 && l.length < 175 && !/</.test(l) && /[.]$/.test(l)) && Object.keys(HOW).every((k) => { const m = /^(\d+)\.([abc])$/.exec(k); return m && P.PFN_VARS[+m[1]].indexOf(m[2]) >= 0; }), "33 short how-to lines, at least one for each of the 28 kinds of box", [Object.keys(HOW).length, lines.length]);
    // the money unit's how-to and thinking cards are not cards of the class: each is taught in a how-to line instead
    const TAUGHT = [["Shopping: How do you find a unit price?", "divide the price by how many you get"], ["Shopping: Is the bigger package always the better buy?", "bigger package is not always the better buy"], ["Borrowing: How can you use a credit card and pay no interest?", "pay the whole bill on time every month"], ["Loans: When you compare two loans, what should you look at?", "the apr, the length of the loan and the total you will pay back"], ["Loans: Is the loan with the lowest monthly payment always the cheapest?", "lowest monthly payment is not always the cheapest"], ["Budget: Which should be bigger, your income or your expenses?", "income should be the bigger"], ["Contracts: What should you do before you sign anything?", "read all of it, ask about what you do not understand, and keep a copy"], ["Investing: Why does it help to start investing when you are young?", "more years to double"], ["Interest: Which grows faster over many years, simple interest or compound interest?", "compound interest beats simple interest"]];
    const allHow = lines.join(" | ").toLowerCase();
    ok(TAUGHT.every((t) => every.some((c) => c.deck === "Money" && c.name === t[0]) && !cards.some((c) => c.name === t[0]) && allHow.indexOf(t[1]) >= 0), "nine how-to and thinking questions of the money unit are not cards here: each is a how-to line on the page", TAUGHT.filter((t) => allHow.indexOf(t[1]) < 0 || cards.some((c) => c.name === t[0])).map((t) => t[0]));
    const seen = {}; for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 40; wn++) { const wk = P.pfnWeek({ masteryItems: held(k) }, "week" + wn), page = P.pfnLbPage({ name: "Sam", grade: "9th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { if (b.how) { seen[b.how] = 1; if (page.indexOf('class="pfn-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[b.stage + "." + b.v] || []).indexOf(b.how) < 0) seen.BAD = 1; } else seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "every box prints a how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l])); }
  ok(OLDHTML.length < HTML.length && !/PERSONALFIN|pfc[A-Z]|PFC_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && /key:"money_teens"/.test(OLDHTML) && FX.hsClass === true, "personal_finance_out takes the class out of index.html and puts the stand-in row back");
  ok(OLDNB.length < NBSRC.length && !/pfn[A-Z]|PFN_|PFC_|PERSONALFIN/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("PERSONALFIN") < 0 && require("./test_fixtures/algebra1_out.js").later(HTML, "out").indexOf("PERSONALFIN") < 0, "the control chain takes it out too, and so does Algebra 1's fixture (a later class goes first)");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Personal finance") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 122 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8), "9th Grade")), nm = names(o), base = names(N0.generate("zed", ctx("lib78", held(8), "9th Grade")));
    ok(nm.filter((n) => n === "Personal finance").length === 1 && /data-nb-day="week" data-nb-name="Personal finance"/.test(o.student) && J(nm.filter((n) => n !== "Personal finance")) === J(base), "a teen with the class gets one Personal finance page, tagged for the week, and no other page comes or goes with it", nm);
    ok(!nm.some((n) => /Money sense|Date in coins/.test(n)), "…and the money unit's own page does not come along with it", nm);
    ok(/Personal finance — money problems to work on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 6, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Personal finance"] || "") && t.pageTurns.waiting.indexOf("Personal finance") < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
