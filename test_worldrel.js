// 🕊️ NB_WORLDREL — the weekly World religions page, for a parent's-choice topic a parent said yes to (Adrienne 2026-12-29:
// "Let's include all the touchy topics in my notebooks so that way I'll be able to see them and decide like if they need to be
// out"). Pretend children only. Run: node test_worldrel.js
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/worldrel_out.js"), OLD = FIX.nb(SRC);
let pass = 0, fail = 0;
function ok(name, c, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + JSON.stringify(d).slice(0, 700) : "")); } }
const load = s => { const win = {}; new Function("window", s)(win); return win.HoweNotebooks; }, NB = load(SRC), NB0 = load(OLD), J = JSON.stringify;
const CARDS = new Function("return " + /const G78_REL_CARDS=(\[[^]*?\]\]\]\]);/.exec(HTML)[1])().reduce((a, f) => a.concat(f[1]), []);
const BACK = {}; CARDS.forEach(c => { BACK[c[0]] = c[1]; });
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const items = (n, learn) => CARDS.slice(0, n).map((c, i) => ({ id: "r" + i, subject: "World Religions", prompt: c[0], answer: c[1], status: i >= n - learn ? "introduction" : "active", tier: "weekly" }));
const gen = (L, its, wk, kid) => L.generate(kid || "zed", { nbKidName: "Zed", kidName: "Zed", grade: "7th grade", notebookType: "lib78", weekNum: "week" + wk, weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: [{ subject: "Colors", prompt: "Red", status: "active" }].concat(its), letterSounds: BACK, extraPages: {} });
const page = (h, r) => { const i = h.search(r || /<div class="page-label">World Religions/); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
const text = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(), ans = g => page(g.parent, /<div class="page-label">[^<]*World Religions/);

console.log("\n1. the code");
const blk = SRC.slice(SRC.indexOf("// NB_WORLDREL_START"), SRC.indexOf("// NB_WORLDREL_END"));
ok("one block, dated, writes nothing, and the fixture takes it out whole", /2026-12-29/.test(blk) && !/db\.ref|localStorage/.test(blk) && OLD !== SRC && FIX.nb(OLD) === OLD && typeof FIX.controlChain === "string");
const T = n => new Function("return " + new RegExp("var " + n + " = (\\[[^]*?\\]);\\n").exec(blk)[1])(), ROWS = T("WRL_ROWS"), WHO = T("WRL_WHO"), FIND = T("WRL_FIND");
ok("every card the page names is a card of the deck, by its exact words", ROWS.every(r => BACK["Where and about when did " + r[0] + " begin?"] && (!r[1] || BACK[r[1]]) && BACK[r[2]]) && WHO.every(p => (BACK[p[0]] || "").indexOf(p[1]) >= 0) && FIND.every(f => f[1].every(n => BACK[n])));
const age = b => { let m; return (m = /([\d,]+) years ago/.exec(b)) ? +m[1].replace(/,/g, "") : (m = /in the (\d+)s/.exec(b)) ? 2000 - +m[1] : 0; };
ok("the order it uses is the order the cards say", ROWS.every(r => age(BACK["Where and about when did " + r[0] + " begin?"]) === r[3]), ROWS.map(r => [r[0], age(BACK["Where and about when did " + r[0] + " begin?"]), r[3]]));

console.log("\n2. only with the child's own cards");
ok("no card, or one: no page, and both books are exactly as before (7th–8th grade and 6th-grade notebooks)", ["zed", "lincoln"].every(k => [0, 1].every(n => J(gen(NB, items(n, n), 16, k)) === J(gen(NB0, items(n, n), 16, k)))));
{ const parked = items(6, 6).map(i => Object.assign(i, { status: "parked" })); ok("cards that are parked do not count", !page(gen(NB, parked, 16).student)); }
{ const p = text(page(gen(NB, items(2, 2), 16).student)); ok("the first two cards: the chart, two rows, and nothing from a card the child has not met", /Judaism/.test(p) && /Christianity/.test(p) && !/Islam|Hinduism|Buddhism|Sikhism|Mecca|mosque|Quran/.test(p) && !/3,000|2,000/.test(p), p); }
for (let n = 2; n <= 26; n += 3) { const g = gen(NB, items(n, 2), 17), p = page(g.student), L = items(n, 2).slice(-2);
  if (L.some(i => { const b = i.answer.split(";")[0]; return b.length > 6 && text(p).indexOf(b) >= 0; })) ok("a card being learned never has its answer printed (" + n + " cards)", false, text(p)); }
ok("a card being learned never has its answer printed, from 2 cards to 26", true);
ok("all learned: one week in four", [16, 17, 18, 19, 20].map(w => !!page(gen(NB, items(26, 0), w).student)).join() === "true,false,false,false,true");

console.log("\n3. the answers are right, every week");
{ const weeks = []; for (let w = 1; w <= 36; w++) weeks.push(w); const bad = []; let orders = 0, whos = 0; const seen = {};
  weeks.forEach(w => { const g = gen(NB, items(26, 2), w), p = text(page(g.student)), a = text(ans(g));
    const bank = (/the oldest one first: ([^.]+?) \./.exec(p) || /the oldest one first: ([^.]+)\./.exec(p) || [])[1], right = (/Oldest to newest: ([A-Za-z, ]+?) Who/.exec(a) || [])[1];
    if (bank && right) { orders++; const B = bank.trim().split(/, /), R = right.trim().split(/, /), yr = r => ROWS.find(x => x[0] === r)[3]; if (B.slice().sort().join() !== R.slice().sort().join() || R.some((r, i) => i && yr(R[i - 1]) <= yr(r)) || B.join() === R.join() || (B.indexOf("Judaism") >= 0 && B.indexOf("Hinduism") >= 0)) bad.push([w, B, R]); }
    const m = /Who goes with which: ([^]*?) In my own words/.exec(a), let4 = {}; (p.match(/([A-D])\. (Judaism|Christianity|Islam|Buddhism|Sikhism)/g) || []).forEach(x => { let4[x[0]] = x.slice(3); });
    if (m) { whos++; m[1].split(", ").forEach(x => { const l = x.trim().slice(-1), who = x.trim().slice(0, -2); if ((WHO.find(q => q[1] === who) || [])[2] !== let4[l]) bad.push([w, x, let4]); }); }
    (p.match(/Which [^?]+\?|In which [^?]+\?/g) || []).forEach(q => { seen[q] = 1; }); });
  ok("oldest to newest (" + orders + " weeks) and who goes with which (" + whos + " weeks): right, never already in order, never Judaism beside Hinduism", !bad.length && orders === 36 && whos === 36, bad.slice(0, 3));
  ok("the questions take turns: every one comes up", Object.keys(seen).length === 7, Object.keys(seen)); }
{ const lines = (n, w) => { const w0 = page(gen(NB, items(n, 2), w).student), d = /Draw it/.test(w0); return [d, (w0.match(/height:117px/g) || []).length, w0]; };
  ok("a new topic's first weeks are light: a map to draw, and four lines for what the child found out", [2, 4, 6].every(n => lines(n, 17)[0] && lines(n, 17)[1] === 1) && !lines(26, 17)[0]);
  ok("the star on that map is where the card says: Arabia is Islam, India is Hinduism and Buddhism", (() => { let n = 0; for (let w = 1; w <= 12; w++) { const t = text(lines(6, w)[2]), m = /a small map of ([A-Za-z ]+)\. Put in the seas or countries around it, and a star where ([A-Za-z ]+) began/.exec(t); if (!m) return false; n++; if (!m[2].split(" and ").every(r => { const b = BACK["Where and about when did " + r + " begin?"], key = m[1].replace("the ", ""); return b.indexOf(key) >= 0 || (key === "India" && /India/.test(b)); })) return false; } return n === 12; })());
  ok("a full page never carries every part at once", [16, 17, 18, 19].every(w => { const t = text(page(gen(NB, items(26, 2), w).student)), q = (t.match(/In my own words (.*?) (Find it|My question)/) || ["", ""])[1].split("?").length - 1; return w % 2 ? q === 1 && /Find it/.test(t) : !/Find it/.test(t) && q > 1; })); }
{ const css = gen(NB, items(26, 2), 17).student; ok("the week on the dark band is the light colour, on every page of a ready-made notebook (NB_WEEKINK)", !/font-family:'Fraunces',serif;font-size:1[45]px;(font-weight:600;)?color:#0d9488/.test(css) && /font-size:14px;color:#cbd5e1;line-height:1\.3/.test(css) && /🕯️ A Closer Look: Hard Chapters/.test(SRC)); }
{ const g = gen(NB, items(26, 2), 17), a = text(ans(g)); ok("the grown-up's page has every part, and says beliefs are the family's own", /The chart:/.test(a) && /Find it:/.test(a) && /What your family believes is yours to tell/.test(a)); ok("the parent guide names the page", /World religions — from the drill cards you said yes to/.test(g.parent)); }
{ const g = gen(NB, items(26, 2), 17, "lincoln"); ok("the 6th-grade notebook gets the page too, answers with the grown-up's pages", /World Religions/.test(page(g.student)) && /The chart:/.test(text(ans(g)))); }

console.log("\n4. the Hard chapters page beside the child's own");
{ const c = (deck, name, def, st, o) => ({ deck, name, def, status: st, family: "f", order: o, img: "" });
  const us = (stage, cards, more) => ({ stage, label: "L" + stage, grade: "7", cards, more }), own = [c("U.S. History", "Black Codes", "1865 — a", "learning", 1), c("U.S. History", "B", "1866 — b", "learning", 2), c("U.S. History", "C", "1870 — c", "learning", 3)];
  const hard = [c("U.S. History", "One", "1865 — a", "learning", 4), c("U.S. History", "Two", "1865 — b", "learning", 5), c("U.S. History", "Three", "1890 — c", "", 6)];
  const run = (L, u) => { const x = { nbKidName: "Zed", kidName: "Zed", grade: "7th grade", notebookType: "lib78", weekNum: "week16", weekDates: "", weekData: { dates, tasks: [] }, masteryItems: [], letterSounds: {}, extraPages: {}, units: [{ unitId: "us_path", title: "United States Path", emoji: "x", learning: [{ name: "Black Codes", bio: "a" }], learned: [], next: [], us: u }] }; return L.generate("zed", x).student; };
  const labs = h => (h.match(/page-label">United States Path — Stage \d+/g) || []).map(x => x.replace(/.*Stage /, "")).join();
  ok("without a yes: the child's own stage page, exactly as before", labs(run(NB, us(11, own))) === "11" && run(NB, us(11, own)) === run(NB0, us(11, own)));
  const h = run(NB, us(11, own, [us(16, hard)])); ok("after a yes: the child's own page, then A Closer Look: Hard Chapters", labs(h) === "11,16" && /A Closer Look: Hard Chapters/.test(h), labs(h));
  ok("two events of one year: the page says either box is right", /Two of these happened in 1865\. Either box is right/.test(h)); }

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
