// 🧒 The 📚 1st–2nd grade notebook's pages fit a 6 to 7 year old (YOUNGPAGE; Andrew 2026-12-24: "okay yes lets do that", to the
// offer "bigger type, picture support tied to the task, double lines, shorter directions"; his note the same day: "we use the
// handwritting without tears currciulum for all writing just for guidance on that"). The check of 2026-12-24 found a 1st
// grader's week reading like an older child's: 73% of the words 14px (10.5pt) or smaller, 18 bare sums on the Adding &
// Subtracting page, grown-up directions, single writing lines, and a look that stopped at the header.
// Run: node test_young_page.js     (page fit: set CHROME_BIN, else Google Chrome on a Mac, else that part is skipped)
// What this checks:
//   (a) the marks: one block in notebooks.js right above NBREASON, one guarded line in generate(), nothing in index.html; the
//       fixture test_fixtures/young_page_out.js takes exactly that out; no DOM, no Firebase, no window, no name
//   (b) cut out → every notebook the old one; with it, every notebook that is not the 1st–2nd library one is byte for byte the
//       same, the grown-up's pages of the 1st–2nd one are too, and ctx.ageFit === false gives the old child pages
//   (c) bigger type: no size under 13px is left on a child's page, most words are 15px or more, the page headers and footers
//       are the same text as before
//   (d) directions: "From my … drill —" is gone, the long ones are short, the labels are no longer small capitals
//   (e) the Adding & Subtracting page: the child's own cards carry tens sticks and ones that match each number (both numbers
//       to add, the first to take away from), the new ones stay bare, the same problems in the same order, no answer printed
//   (f) double lines: wide for 1st grade (her answer 2026-12-24: "wide" — a mid line 30px, 5/16 in, above a heavier base line),
//       regular for 2nd grade (18px, 3/16 in); My Words gives two a word; a blank for a number stays a single line
//   (g) no colour is put behind a page's boxes (her answer 2026-12-24: "drop"), and no picture is added for a look
//   (h) in Chrome: across looks, weeks, job counts and units, no page has more cut off than the same page had before, and the
//       full daily page is no taller
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("notebooks.js"), IX = rd("index.html"), FX = require("./test_fixtures/young_page_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const J = JSON.stringify;

console.log("(a) the marks");
const S = "  // YOUNGPAGE_START", E = "  // YOUNGPAGE_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// YOUNGPAGE_START") && once(src, "// YOUNGPAGE_END"), "one YOUNGPAGE block, marked start and end");
ok(src.indexOf(E + "  // NBREASON_START") === B, "it sits right above NBREASON (after every page builder it reads)");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(once(src, FX.HOOK) && src.indexOf(FX.HOOK + '    if (typeof rdwBuild === "function") g = rdwBuild(kid, g);') > 0, "one guarded line in generate(), ahead of the two that hold pages back");
ok(oldSrc === (src.slice(0, A) + src.slice(B + E.length)).replace(FX.HOOK, "") && FX.nb(oldSrc) === oldSrc && !/ygp[A-Z]|YGP_|YOUNGPAGE|ageFit/.test(oldSrc), "the fixture cuts exactly the block and the line; a tree without them is returned as it is");
ok(!/YOUNGPAGE|ygpBuild|YGP_|ageFit/.test(IX), "index.html has nothing of it");
ok(/2026-12-24/.test(BLK) && /okay yes lets do that/.test(BLK) && /handwritting without tears/.test(BLK), "the block cites the ask, the handwriting note and the date");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ YGP_ON = false; \}/.test(BLK) && /typeof adsBody === "function" && typeof lbPage === "function"/.test(BLK), "the flag is put back after a build; the block is inert when the page library is cut out");

const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const load = (c) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const NB = load(src), OLD = load(oldSrc);
const T = { reading: JSON.parse(rd("ladders/read_and_answer.json")), number: JSON.parse(rd("ladders/number_thinking.json")), reasoning: JSON.parse(rd("ladders/reasoning.json")) };
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const TITLES = ["📝 Spelling — Step 3", "📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "🔬 Science", "📓 Closing Notebook", "🎨 Art", "🎵 Music", "🌍 Geography", "✏️ Handwriting", "📚 Read aloud", "🏃 Outside time", "🧩 Puzzle time", "🗣️ Poem", "🧹 Tidy up", "🎲 Math game"];
const tasksFor = (kid, n) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.slice(0, n).map((t, i) => ({ who: kid, day: d, title: t, time: (8 + (i % 4)) + ":" + (i < 4 ? "00" : i < 8 ? "15" : i < 12 ? "30" : "45") + " AM" }))));
const ladFor = (N, wk) => { const L = N.ladders, o = {};
  Object.keys(T).forEach((k) => { const st = { on: true, lv: "g1", lvFrom: k === "number" ? "saved" : "grade", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, wk, L.perWeek[k]) }); });
  return o; };
const card = (s, p, st) => ({ subject: s, prompt: p, status: st || "review" });
const ADS = ["30 − 10", "50 − 20", "70 − 30", "99 − 40", "40 + 30", "57 + 42", "34 + 5", "47 − 3"].map((p, i) => card("Add and Subtract", p, i < 2 ? "introduction" : ""));
const WORDS = [card("Word Problems", "Sam has 20 shells. He finds 30 more. How many shells now?", "introduction"), card("Word Problems", "There are 50 birds. 20 fly away. How many are left?")];
const UNITS = [].concat(
  [card("Measuring", "Which pencil is longer, A or B?", "introduction"), card("Measuring", "Which ribbon is shorter, A or B?", "introduction"), card("Graphs", "Count the tally marks: how many birds?", "introduction"), card("Graphs", "Count the tally marks: how many dogs?")],
  ["3:00", "7:00", "4:30"].map((p) => card("Clock", p, "introduction")), ["every", "the", "said", "was", "they"].map((p) => card("Sight Words", p)),
  [card("Story Words", "character", "introduction"), card("Story Words", "setting")], ["enormous", "tiny", "brave"].map((p) => card("Vocabulary", p, "introduction")),
  [card("Sentences and Words", "noun", "introduction"), card("Sentences and Words", "verb")], ["penny", "nickel", "dime"].map((p) => card("Coins", p)),
  [card("Letter Teams", "th sound"), card("Letter Teams", "sh sound", "introduction"), card("Word Families", "at family", "introduction"), card("Blends", "st blend", "introduction"), card("Syllables", "nap·kin", "introduction")]);
const ME = { name: "Ben Quillfeather", address: ["12 Oak Lane", "Springfield, NC 27000"], mom_phone: "555-0100", dad_phone: "555-0101" };
// o: { look, wk, jobs, items, lad, name, grade, extra }
const ctxFor = (N, kid, o) => { o = o || {}; const wk = o.wk || 18, nm = o.name || kid[0].toUpperCase() + kid.slice(1);
  return Object.assign({ nbKidName: nm, kidName: nm, grade: o.grade || "1st Grade", weekNum: "week" + wk, weekDates: "Jan 11–15, 2027", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, o.jobs == null ? 6 : o.jobs) },
    extraPages: {}, masteryItems: (o.items || []).slice(), letterSounds: {}, units: [], personal: ME, calendarPath: { stage: 3 }, ladders: o.lad === false ? null : ladFor(N, wk), notebookTheme: o.look || "" }, o.extra || {}); };
const gen = (N, kid, o) => N.generate(kid, ctxFor(N, kid, o));
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const FULL = { items: ADS.concat(WORDS, UNITS) };

console.log("(b) the notebooks this is not for");
{ const kids = Object.keys(NB.GENERATORS).concat(["cy", "dee", "sam", "zara", "nobody"]), diff = [];
  kids.forEach((k) => [{}, FULL, Object.assign({ look: "lb-ocean" }, FULL)].forEach((o, i) => { let a, b; try { a = both(gen(NB, k, o)); b = both(gen(OLD, k, o)); } catch (e) { a = "THROW " + e.message; } if (a !== b) diff.push(k + "/" + i); }));
  ok(kids.length * 3 + " notebooks that are not the 📚 1st–2nd one (each child's own, the starter, Pre-K / K, 📚 3rd–8th): byte for byte as before", diff.length === 0, diff);
  const bad = [];
  [{}, FULL, Object.assign({ look: "lb-dino" }, FULL), Object.assign({ look: "lb-plain", jobs: 12 }, FULL), { lad: false, jobs: 0 }].forEach((o, i) => {
    const a = gen(NB, "ben", o), b = gen(OLD, "ben", o), off = gen(NB, "ben", Object.assign({}, o, { extra: { ageFit: false } }));
    if (a.parent !== b.parent) bad.push(i + " parent"); if (a.student === b.student) bad.push(i + " child pages not changed"); if (both(off) !== both(b)) bad.push(i + " ageFit:false");
    if (/[\u0001\u0002]/.test(both(a))) bad.push(i + " a mark left in");
    if (J(Object.keys(a).sort()) !== J(Object.keys(b).sort()) || J(Object.assign({}, a, { student: 0 })) !== J(Object.assign({}, b, { student: 0 }))) bad.push(i + " something else the builder hands back");
  });
  ok("the 📚 1st–2nd notebook: the grown-up's pages and every place the builder hands back are as before; ctx.ageFit === false gives the old child pages", bad.length === 0, bad);
}

const pagesOf = (h) => h.split('<div class="page-label">').slice(1).map((p) => ({ label: p.slice(0, p.indexOf("</div>")), html: p }));
const page = (h, re) => pagesOf(h).filter((p) => re.test(p.label))[0];
const newDoc = gen(NB, "ben", FULL).student, oldDoc = gen(OLD, "ben", FULL).student;
const dino = gen(NB, "ben", Object.assign({ look: "lb-dino" }, FULL)).student, dinoOld = gen(OLD, "ben", Object.assign({ look: "lb-dino" }, FULL)).student;

console.log("(c) bigger type");
{ const HEAD = /<div style="background:[^"]*padding:\d+px 40px \d+px;display:flex;justify-content:space-between[\s\S]*?flex-shrink:0"><\/div>/g, FOOT = /<div style="flex-shrink:0;border-top:1\.5px solid [^"]*padding:6px 40px;[\s\S]*?<\/div>/g;
  const chrome = (h) => (h.match(HEAD) || []).concat(h.match(FOOT) || []);
  ok(chrome(newDoc).length > 30 && J(chrome(newDoc)) === J(chrome(oldDoc)) && J(chrome(dino)) === J(chrome(dinoOld)), "every page header and footer is the same text as before, in 📚 Plain and in a look", [chrome(newDoc).length, chrome(oldDoc).length]);
  const sizes = (h) => { const body = h.replace(HEAD, "").replace(FOOT, ""); return (body.slice(body.indexOf('<div class="page-label">')).match(/font-size:\s*[\d.]+px/g) || []).map((s) => parseFloat(s.replace(/font-size:\s*/, ""))); };
  const sn = sizes(newDoc), so = sizes(oldDoc), small = (l, n) => l.filter((x) => x <= n).length / l.length;
  ok(sn.length === so.length && Math.min.apply(null, sn) >= 13 && Math.min.apply(null, so) < 10, "on the child's pages no size under 13px is left (there were sizes under 10px)", [Math.min.apply(null, sn), Math.min.apply(null, so)]);
  const up = (l) => l.slice().sort((a, b) => a - b);
  ok(small(so, 14) > 0.5 && small(sn, 14) < 0.2 && up(sn).every((x, i) => x >= up(so)[i]), "over half of the sizes were 14px or less, now under a fifth; none got smaller", [small(so, 14), small(sn, 14)]);
  const css = (h) => h.slice(0, h.indexOf('<div class="page-label">'));
  ok(!/font-size:\s*(?:\d|1[0-2])(?:\.\d+)?px/.test(css(newDoc)) && /font-size:\s*(?:\d|1[0-2])(?:\.\d+)?px/.test(css(oldDoc)), "the pages' own style rules are raised with them");
  const px = new Function("return " + /function ygpPx\(n\) \{[^\n]*\}/.exec(BLK)[0])();
  ok(J([6.5, 8, 9, 10, 11, 12.5, 13, 14, 15.5, 16, 17, 18, 22, 31].map(px)) === J([13, 13, 13, 14, 15, 15, 16, 17, 17, 18, 18, 18, 22, 31]), "the size table: 14px → 17px, the smallest → 13px, 18px and up left alone");
}

console.log("(d) directions");
{ ok(/From my [A-Z][A-Za-z& ]+ drill — /.test(oldDoc) && !/From my [A-Z][A-Za-z&; ]+ drills? — /.test(newDoc), "“From my … drill —” was on the child's pages and is gone");
  const PAIRS = [["work each one. Line up the tens and the ones.", "My drill cards. The sticks are tens. The dots are ones."], ["New ones, the same kinds as my drill cards.", "New ones. Draw tens and ones if you want."],
    ["Word problems from my drill — write the number sentence, then the answer.", "Story problems. Draw it. Then write the numbers."], ["what time is it? Write the time under each clock.", "What time is it? Write the time."],
    ["Draw the hands. A short hand for the hour, a long hand for the minutes.", "Draw the hands. Short hand: hour. Long hand: minutes."],
    ["Open a book you are reading. Each time you spot one of these words, make a tally mark in its box.", "Find these words in a book. Make a tally mark each time."],
    ["Say the word slowly. One part does not sound the way it looks. Draw a heart over that part.", "Say the word slowly. Draw a heart over the tricky part."],
    ["Write these words in ABC order. If two words start with the same letter, look at the next letter.", "Write the words in ABC order. Same first letter? Look at the next one."],
    ["Read each word. Copy it on the first line. Cover it and write it on the next. Check it, then write it once more.", "Read each word. Copy it one time. Cover it and write it again. Then check it!"]];
  const miss = PAIRS.filter((p) => oldDoc.indexOf(p[0]) < 0 || newDoc.indexOf(p[0]) >= 0 || newDoc.indexOf(p[1]) < 0).map((p) => p[1]);
  ok(miss.length === 0, PAIRS.length + " long directions are now short ones", miss);
  const longest = (t) => Math.max.apply(null, t.split(/[.?!]\s+/).map((x) => x.split(/\s+/).filter(Boolean).length));
  ok(PAIRS.every((p) => longest(p[1]) <= 8 && p[1].length < p[0].length + 12), "no sentence in a new direction is over 8 words", PAIRS.map((p) => longest(p[1])));
  ok(/Circle the SHORTER one in each pair\./.test(newDoc) && /Count the tally marks\. Write the number\./.test(newDoc), "a direction that was short after its “From my …” keeps its own words, with a capital");
  const LAB = "font-family:'DM Mono',monospace;font-size:9px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;";
  ok(oldDoc.split(LAB).length > 8 && newDoc.indexOf("letter-spacing:0.16em;text-transform:uppercase;") < 0 && /<div style="font-size:14px;font-weight:800;color:[^;]+;margin-bottom:5px;">[^<]*(?:<span[^>]*>[^<]*<\/span>)?My jobs today — tick each one<\/div>/.test(newDoc.replace(/font-size:17px;font-weight:800;color/g, "font-size:14px;font-weight:800;color")), "the small all-capital labels over a box are plain bold words");
}

console.log("(e) the Adding & Subtracting page");
{ const pn = page(newDoc, /^Adding and Subtracting/), po = page(oldDoc, /^Adding and Subtracting/);
  const probs = (h) => h.split('<div class="ads-prob').slice(1).map((x) => ({ p: /data-p="([^"]*)"/.exec(x)[1], pics: (x.match(/<svg class="ygp-blocks" data-n="\d+"[\s\S]*?<\/svg>/g) || []) }));
  const A2 = probs(pn.html), B2 = probs(po.html);
  ok(A2.length === 12 && J(A2.map((x) => x.p)) === J(B2.map((x) => x.p)), "the same problems in the same order as before (six of the child's cards, six new ones)", [A2.map((x) => x.p), B2.map((x) => x.p)]);
  const bad = [];
  A2.slice(0, 6).forEach((x) => { const m = /^(\d+) ([+\u2212]) (\d+)$/.exec(x.p), want = m[2] === "+" ? [+m[1], +m[3]] : [+m[1]];
    if (x.pics.length !== want.length) { bad.push(x.p + " pictures " + x.pics.length); return; }
    x.pics.forEach((svg, i) => { const n = want[i], sticks = (svg.match(/<rect /g) || []).length, dots = (svg.match(/<circle /g) || []).length, w = +/ width="([\d.]+)"/.exec(svg)[1];
      if (+/data-n="(\d+)"/.exec(svg)[1] !== n || sticks !== Math.floor(n / 10) || dots !== n % 10) bad.push(x.p + " draws " + sticks + " tens " + dots + " ones for " + n);
      if (w > 216 - 84 - 10) bad.push(x.p + " picture too wide " + w); }); });
  ok(bad.length === 0, "each of the child's cards: tens sticks and ones that match the number — both numbers to add, only the first to take away from", bad);
  ok(A2.slice(6).every((x) => x.pics.length === 0) && B2.every((x) => x.pics.length === 0), "the new ones stay bare, so the help fades on the same page");
  ok(/grid-template-columns:repeat\(3,1fr\)/.test(pn.html.split('class="ads-fresh"')[0]) && /grid-template-columns:repeat\(6,1fr\)/.test(pn.html.split('class="ads-fresh"')[1]), "the cards with pictures print three across, the bare ones six across");
  const answers = ["20", "30", "40", "59", "70", "99"];
  ok(!/=\s*\d/.test(pn.html.replace(/<[^>]+>/g, " ")) && answers.every((a) => !new RegExp('data-n="' + a + '"').test(pn.html) || A2.slice(0, 6).some((x) => x.p.split(" ").indexOf(a) >= 0)), "no answer is printed or drawn");
  ok(gen(NB, "ben", { items: WORDS }).student.indexOf("ygp-blocks") < 0 && /class="ads-word"/.test(gen(NB, "ben", { items: WORDS }).student), "a child with only word problems gets the page with no drawing");
  ok(gen(NB, "cy", FULL).student.indexOf("ygp-") < 0 && Object.keys(NB.GENERATORS).every((k) => gen(NB, k, FULL).student.indexOf("ygp-") < 0), "no other notebook draws them");
}

console.log("(f) double writing lines");
{ // her answer 2026-12-24: "wide" for 1st grade (5/16 inch = 30px between the lines); 2nd grade keeps regular (3/16 inch = 18px)
  const second = gen(NB, "ben", Object.assign({ grade: "2nd Grade" }, FULL)).student;
  const mids = (h) => { const MID = /class="ygp-line" style="([^"]*border-bottom:(\d+(?:\.\d+)?)px solid ([^;"]+);[^"]*)background:linear-gradient\(to top,transparent 0 (\d+)px,([^ ]+) \4px (\d+)px,transparent \6px\) no-repeat;"/g, out = []; let m;
    while ((m = MID.exec(h))) out.push({ base: +m[2], same: m[3] === m[5], gap: +m[4], thick: +m[6] - +m[4], box: +(/(?:^|;)height:(\d+)px/.exec(m[1]) || [0, 0])[1] }); return out; };
  const W = mids(newDoc), R = mids(second);
  ok(W.length >= 30 && W.every((x) => x.gap === 30 && x.box === 56 && x.base >= 2.5 && x.same && x.thick === 1), "1st grade: every writing line is wide — a mid line 30px (5/16 inch) above a heavier base line, in a box 56px tall, in the line's own colour", [W.length, W.filter((x) => x.gap !== 30 || x.box !== 56).slice(0, 3)]);
  ok(R.length === W.length && R.every((x) => x.gap === 18 && x.box >= 28 && x.box <= 36 && x.base >= 2.5 && x.same), "2nd grade: the same lines are regular — 18px (3/16 inch), in the box the page already had", [R.length, W.length]);
  ok(oldDoc.indexOf("linear-gradient(to top,transparent 0 ") < 0, "(none before)");
  const g = (o) => mids(gen(NB, "ben", Object.assign({}, FULL, o)).student)[0].gap;
  ok(g({ grade: "" }) === 30 && g({ grade: "Kindergarten" }) === 30 && g({ grade: "2nd Grade", extra: { writeLines: "wide" } }) === 30 && g({ grade: "1st Grade", extra: { writeLines: "regular" } }) === 18, "no grade known = wide; ctx.writeLines (“wide” / “regular”) wins over the grade, for a per-child pick later");
  const mwN = page(newDoc, /^My Words/), mwO = page(oldDoc, /^My Words/), mw2 = page(second, /^My Words/);
  ok(mwN && (mwO.html.match(/height:17px"><\/div>/g) || []).length === 15 && (mwN.html.match(/class="ygp-line"/g) || []).length === 10 && mwN.html.indexOf("height:17px") < 0 && (mw2.html.match(/class="ygp-line"/g) || []).length === 10, "My Words: three thin 17px rows a word became two double lines a word");
  const many = { weekNum: "week18", spelling: { title: "Spelling", sections: [{ label: "Step 3", words: "cat hat mat sat bat rat pat".split(" ") }, { label: "Step 4", words: "map cap tap lap nap gap zap".split(" ") }], practice: [] } };
  const sp = page(gen(NB, "ben", { extra: many }).student, /^Spelling/), sp2 = page(gen(NB, "ben", { grade: "2nd Grade", extra: many }).student, /^Spelling/);
  ok(sp && (sp.html.match(/class="ygp-line"/g) || []).length === 14 && /Write each word\. Say the sounds as you write\./.test(sp.html) && (sp2.html.match(/class="ygp-line"/g) || []).length === 28, "a wide page with more than twelve words gives one line a word (and says so); the regular page keeps two", sp && (sp.html.match(/class="ygp-line"/g) || []).length);
  const dn = page(newDoc, /Daily page/), dO = page(oldDoc, /Daily page/);
  ok(/<span>Write it:<\/span><span class="ygp-line"/.test(dn.html) && (dn.html.match(/class="ygp-line"/g) || []).length >= 3, "the daily page: the sight word's “Write it” line and the “Something I learned” lines are double");
  const READ = "📖 Read it to a grown-up ☐</div>", RIGHT = '</div><div style="flex:1;min-width:0;">';
  ok(dO.html.indexOf(READ) > dO.html.indexOf(RIGHT) && dn.html.indexOf(READ) > 0 && dn.html.indexOf(READ) < dn.html.indexOf(RIGHT) && dn.html.split(READ).length === 2 && page(second, /Daily page/).html.indexOf(READ) > page(second, /Daily page/).html.indexOf(RIGHT), "wide: “Read it to a grown-up” moves under the sight word, which pays for the taller “Write it” line (regular: where it was)");
  ok(/Something I learned today<\/div><style>@container lbf \(max-height:152px\)\{\.lbf-learn \.ygp-line\{height:34px!important;background:linear-gradient\(to top,transparent 0 18px,[^ ]+ 18px 19px,transparent 19px\) no-repeat!important;\}\}<\/style><div class="ygp-line"/.test(dn.html) && page(second, /Daily page/).html.indexOf("@container lbf (max-height:152px)") < 0, "wide: on a day too full for wide lines, “Something I learned” falls back to the regular size, so its line is whole");
  const ads = page(newDoc, /^Adding and Subtracting/), tm = page(newDoc, /^This Month/);
  ok(ads.html.indexOf("ygp-line") < 0 && /Number sentence:/.test(ads.html) && tm.html.indexOf("ygp-line") < 0, "a blank for a number or a short answer stays a single line");
  const wp = page(newDoc, /^Word Play/), wp2 = page(second, /^Word Play/);
  ok(/flex:0 1 112px;min-height:0;background:repeating-linear-gradient\(to bottom, transparent 0 22\.5px, [^,]+ 22\.5px 23\.5px, transparent 23\.5px 53\.5px, [^,]+ 53\.5px 56px\)/.test(wp.html) &&
    /flex:0 1 102px;min-height:0;background:repeating-linear-gradient\(to bottom, transparent 0 12\.5px, [^,]+ 12\.5px 13\.5px, transparent 13\.5px 31\.5px, [^,]+ 31\.5px 34px\)/.test(wp2.html), "lines ruled to the bottom of a box (Word Play's sentence) are double too: two wide lines, or three regular ones");
}

console.log("(g) a look stays as it was past the header");
{ // her answer 2026-12-24 to "keep the soft colour behind unit pages?": "drop"
  const bodies = (h) => (h.match(/<div class="body lb-b" style="[^"]*">/g) || []);
  ok(bodies(dino).length > 12 && bodies(dino).every((b) => b.indexOf("background") < 0) && J(bodies(dino)) === J(bodies(newDoc)), "Dinosaurs: no page gets a colour behind its boxes", bodies(dino).filter((b) => b.indexOf("background") >= 0).length);
  const pg = pagesOf(dino), daily = pg.filter((p) => / — Daily page$/.test(p.label)), rest = pg.filter((p) => !/ — Daily page$/.test(p.label));
  ok(rest.every((p) => (p.html.match(/<img|<svg/g) || []).length === ((pagesOf(dinoOld).filter((q) => q.label === p.label)[0] || { html: "" }).html.match(/<img|<svg/g) || []).length || /^Adding and Subtracting/.test(p.label)), "no picture is added for the look (only the tens and ones on the Adding & Subtracting page)");
  ok(daily.length === 5 && daily.every((p) => p.html.indexOf('<div class="body lb-b" style="padding:10px 40px 8px;gap:7px;">') >= 0 && p.html.indexOf("padding:8px 14px;") < 0), "the daily page gives up a little padding for its bigger words");
}

console.log("(h) page fit in headless Chrome");
const CHROME = [process.env.CHROME_BIN, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].filter((p) => p && fs.existsSync(p))[0];
if (!CHROME) console.log("  skip - no Chrome (set CHROME_BIN)");
else {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ygp-"));
  // per page: [label, words cut off by the page or a box on it, how far the page's middle runs past its room, the middle's height]
  const probe = '<script>document.fonts.ready.then(function(){document.title="FIT:"+JSON.stringify([].slice.call(document.querySelectorAll(".page")).map(function(pg){var cut=0,tw=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT),n;' +
    'while((n=tw.nextNode())){if(!n.textContent.trim())continue;var r=document.createRange();r.selectNodeContents(n);var rr=r.getBoundingClientRect();if(!rr.width)continue;var a=n.parentElement;' +
    'while(a&&a!==pg.parentElement){var s=getComputedStyle(a);if(s.overflow!=="visible"||a===pg){var ar=a.getBoundingClientRect();if(rr.bottom>ar.bottom+1.5||rr.right>ar.right+1.5){cut++;break;}}a=a.parentElement;}}' +
    'var b=pg.querySelector(".body"),lab=pg.previousElementSibling;return [lab?lab.textContent:"",cut,b?b.scrollHeight-b.clientHeight:pg.scrollHeight-pg.clientHeight,b?b.scrollHeight:0];}));});</script>';
  const fit = (N, o) => { const f = path.join(dir, "p.html"); fs.writeFileSync(f, gen(N, "ben", o).student.replace("</body>", probe + "</body>"));
    const out = cp.execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=5000", "--dump-dom", "file://" + f], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
    const m = /<title>FIT:(.*?)<\/title>/.exec(out); return m ? JSON.parse(m[1].replace(/&amp;/g, "&")) : null; };
  // the app's own units, so the weeks below print what a real child's would: every starter unit's cards up to a stage (the
  // newest two of each deck still being learned), the reading paths' lists, and ctx.mathPlay from the Math Fluency Path
  const fnSrc = (h, n) => { const i = h.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = h.indexOf("{", i); k < h.length; k++) { if (h[k] === "{") d++; else if (h[k] === "}") { d--; if (!d) return h.slice(i, k + 1); } } };
  const sl = (x, y) => { const i = IX.indexOf(x), j = IX.indexOf(y, i); if (i < 0 || j < 0) throw new Error("not found: " + x); return IX.slice(i, j); };
  const G = { masteryData: { ben: [], ben_custom_items: [], ben_settings: {} }, unitStudies: {}, nbs: {} };
  const Wd = new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
    function momHere(){ return false; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(s){ return String(s||""); } function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
    function renderNotebook(){} function ldPin(){ return null; } let masteryKid="ben"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${sl("const MAST_VOCAB_DEFS={", 'if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS')}
    ${["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(IX, n)).join("\n")}
    ${sl("// STARTER_UNITS_START", "// STARTER_UNITS_END")}
    ${sl("// NB_MATHPLAY_WIRE_START", "// NB_MATHPLAY_WIRE_END")}
    return { STARTER_UNITS, nbMathPlayCtx };`)(G);
  const unitCards = (top) => { const out = [], defs = {};
    Object.keys(Wd.STARTER_UNITS).forEach((k) => { let u; try { u = Wd.STARTER_UNITS[k](); } catch (e) { return; }
      (u.decks || []).forEach((d) => { const cs = (d.cards || []).filter((c) => c && c.name && (c.stage || 1) >= 1 && (c.stage || 1) <= top).slice(-14);
        cs.forEach((c, i) => { out.push(card(d.key, c.name, i >= cs.length - 2 ? "introduction" : "active")); if (c.def) defs[c.name] = c.def; }); }); });
    return { items: out, defs: defs }; };
  const U = Wd.STARTER_UNITS.math_fluency_path(); G.unitStudies.math_fluency_path = U; U.enrolled = { ben: true };
  const MPC = {}; [1, 3, 5, 6].forEach((n) => { U.kidStage = { ben: { stage: n } }; MPC[n] = JSON.parse(J(Wd.nbMathPlayCtx("ben"))); });
  const LISTS = sl("const LT_STAGES=[", "function _ltCards(){") + sl("const WF_STAGES=[", "function wfWords(") + sl("const BL_STAGES=[", "function blCardName(") + sl("const SY_STAGES=[", "function _syDecks(") + sl("const SW_STAGES=[", "function _swDecks(");
  const loadL = (c) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", LISTS + "\n" + c)(w, undefined); return w.HoweNotebooks; };
  const NBF = loadL(src), OLDF = loadL(oldSrc);
  const LOOKS = ["", "lb-dino", "lb-ocean", "lb-unicorn", "lb-trucks"], GRID = [], SETS = [{ items: ADS.concat(UNITS), defs: {} }, unitCards(2), unitCards(5), unitCards(99)], seen = {};
  [3, 16, 18, 29].forEach((wk, wi) => [0, 6, 9, 16].forEach((jobs, ji) => {
    const k = wi * 4 + ji, set = SETS[(wi + ji) % 4];
    GRID.push({ look: LOOKS[k % LOOKS.length], wk: wk, jobs: jobs, items: set.items, lad: k % 5 !== 4, name: k % 4 === 3 ? "Bartholomew-Alexander" : "Ben", grade: k % 2 ? "2nd Grade" : "1st Grade",
      extra: { letterSounds: set.defs, mathPlay: k % 2 ? MPC[[1, 3, 5, 6][(k >> 1) % 4]] : undefined } });
  }));
  const worse = [], taller = []; let pages = 0, none = 0;
  GRID.forEach((o) => { const a = fit(NBF, o), b = fit(OLDF, o), tag = [o.look || "none", o.wk, o.jobs].join("/");
    if (!a || !b || a.length !== b.length) { none++; return; }
    a.forEach((x, i) => { const y = b[i]; pages++; seen[x[0].replace(/ — .*$/, "").replace(/^(Mon|Tues|Wednes|Thurs|Fri)day$/, "A day")] = 1;
      if (x[0] !== y[0] || x[1] > y[1] || x[2] > Math.max(y[2], 0)) worse.push([tag, x, y]);
      if (/Daily page/.test(x[0]) && x[3] > y[3] + 4) taller.push([tag, x, y]); }); });
  ok(none === 0 && pages > 250 && worse.length === 0, GRID.length + " weeks, " + pages + " pages (looks, weeks, 0 to 16 jobs, units on and off, a long name, 1st and 2nd grade): no page has more cut off or runs further past its room than before", worse.slice(0, 6));
  ok(taller.length === 0, "the daily page is no taller than it was", taller.slice(0, 6));
  const KINDS = Object.keys(seen);
  ok(KINDS.length >= 18 && ["Math Play", "Adding and Subtracting", "Telling Time", "Word Play", "Reading Play", "Date in Coins", "My week"].every((k) => KINDS.some((x) => x.indexOf(k) === 0)), "those weeks printed " + KINDS.length + " kinds of page, the unit pages and Math play among them", KINDS);
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
