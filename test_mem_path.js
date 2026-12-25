// 🎤 MEMPATH / NB_MEMPATH — the Memory Path: things to know by heart + memory skills (Andrew 2026-12-24, "get all the things
// built", memory work from the missing-subjects list; and "also other things in memory, like being given a 5-digit number and
// them repeating it … start it at a low level … any kid could start at a different level").
// Run: node test_mem_path.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one NB_MEMPATH block in notebooks.js (no line outside it), one MEMPATH block in index.html + one drill line;
//      no kid / family name; no 🔀; writes only under notebookSettings/<kid>/memPath and the deck's own keys in <kid>_settings
//  (b) off, nothing picked, or no app hook → every notebook byte for byte as before
//  (c) the built-in pieces: ids and titles one of a kind, titles fit a saved key, every group has pieces, the Pledge and the
//      Preamble word for word as the Memory & Civics page has them
//  (d) the By heart page: the piece shown, blanks only for a reader, traced for the young, nothing to read or write asked of
//      a Pre-K child, the family's own words escaped, Keep it fresh, the tablet tag, memPathHas for the Memory & Civics page
//  (e) memory skills: the right length at every level, no digit twice, new every day and the same on a reprint, backward only
//      from level 3, "but first" from level 5, two rounds that share nothing, the script and answers only in the parent guide
//  (f) the Notebook tab card's code in a sandbox: Mom-only, one field or one piece per write, dry run, the drill card added
//      through the app's own paths, the page follows the drill (learning → this week, learned → keep it fresh)
//  (g) the control chain takes it out of index.html and notebooks.js (test_fixtures/mem_path_out.js)
//  (h) page fit: no Memory Path page overflows its sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/mem_tap_out.js").out(rd("index.html")) /* 🎤 MEMTAP (2026-12-25, test_mem_tap.js): the 🌱 button switches the path on for a 5th or 6th grader from its own block, taken out first */, FX = require("./test_fixtures/mem_path_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;   // (Abraham Lincoln is a byline here)
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // NB_MEMPATH_START", nE = "  // NB_MEMPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one NB_MEMPATH block, after generate() and before the About Me path's (another path's block may sit between)", nA > 0 && nB > nA && count(SRC, "NB_MEMPATH_START") === 1 && SRC.lastIndexOf("  function generate(kid, ctx) {", nA) > 0 && SRC.indexOf("  // NBAMPATH_START", nB) > nB);
const NBLK = SRC.slice(nA, nB + nE.length), BASE = FX.nb(SRC);
ok("cut out, notebooks.js has no trace of it (no line outside the block)", !/memw|MEMW_|memPath(?!Has\b)|HoweMemPath|NB_MEMPATH/.test(BASE)   /* LIB34RULE (2026-12-24) asks memPathHas by name from its own block, behind a typeof check */ && BASE.length === SRC.length - NBLK.length);
ok("the block dates Andrew's words", /2026-12-24/.test(NBLK) && /5-digit number/.test(NBLK) && /2026-12-18/.test(NBLK));
ok("no kid or family name in the notebook block's code (outside the pieces)", !NAMES.test(code(NBLK).replace(/var MEMW_PIECES = \[[\s\S]*?\n  \]\.map/, "")));
ok("notebooks.js block: no DOM, no Firebase; the app is read only through window.haMemPathOf", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haMemPathOf" || w === "window.HoweMemPath"));
ok("older tests' grep words stay out of the block", !/(^|[^A-Z])MP_|lvG\(|mplay/.test(NBLK));
const iS = "// MEMPATH_START", iE = "// MEMPATH_END\n", iA = IX.indexOf("\n" + iS) + 1, iB = IX.indexOf("\n" + iE) + 1;
ok("index.html: one MEMPATH block, right before the About Me path's card", iA > 0 && iB > iA && count(IX, "\n// MEMPATH_START") === 1 && IX.indexOf("// NBAMPATH_START", iB) === iB + iE.length);
const IBLK = IX.slice(iA, iB + iE.length);
ok("index.html block: no kid or family name", !NAMES.test(code(IBLK)) && !/lincoln/i.test(code(IBLK)));
const refs = IBLK.match(/db\.ref\([^)]*\)/g) || [];
ok("two Firebase paths: one field under notebookSettings/<kid>/memPath, and the deck's own keys in <kid>_settings (an update)", J(refs) === J(['db.ref("notebookSettings/"+kid+"/memPath/"+sub)', 'db.ref("mastery/"+kid+"_settings")']) && /db\.ref\("mastery\/"\+kid\+"_settings"\)\.update\(up\)/.test(IBLK) && !/_settings"\)\.set\(/.test(IBLK));
ok("every write is Mom's and stays out of a dry run", /if\(!momHere\(\)\|\|!kid\|\|!\/\^\(on\|skOn\|sk/.test(IBLK) && /db&&!_dryRun\(\)\)\{ const r=db\.ref/.test(IBLK) && /if\(!momHere\(\)\|\|!kid\|\|!name\|\|!back\|\|_dryRun\(\)/.test(IBLK));
const ixMarked = FX.out(IX) === IX ? [] : IX.split("\n").filter((l, i, a) => /MEMPATH/.test(l) && IBLK.indexOf(l + "\n") < 0);
ok("one marked line outside it, in the drill's big card", ixMarked.length === 1 && ixMarked.every((l) => /it\.subject==="By Heart"/.test(l)) && J(ixMarked.map((l) => l + "\n")) === J(FX.LINES));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("the card redraws through renderAll (the page keeps its place); no scrolling box of its own", /function memwRepaint\(\)\{ try\{ renderAll\(\); \}catch\(e\)\{\} \}/.test(IBLK) && !/overflow(-y)?:\s*(auto|scroll)/.test(IBLK));

// ── loading ────────────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", sam: "lib78", zara: "g4", ell: "lib34" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haMemPathOf = hook; (new Function("window", "document", s))(w, undefined); return w; };
const W = load(SRC), NB = W.HoweNotebooks, MP = W.HoweMemPath, OLD = load(BASE).HoweNotebooks;
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };
const KIDS = ["lincoln", "ellis", "lucy", "julian", "ben", "sam", "zara", "ell", "zed"];
const pagesOf = (html) => html.split('<div class="page-label">').slice(1).filter((p) => /data-mw="1"/.test(p));
const heartOf = (o) => pagesOf(o.student).find((p) => /By heart — Week/.test(p)) || "";
const skillOf = (o) => pagesOf(o.student).find((p) => /Memory skills — Week/.test(p)) || "";
const SK = (n) => ({ say: n, back: n, do: n, look: n });

// ── (b) off = before ───────────────────────────────────────────────────────────────────────────
console.log("(b) off, nothing picked, or no hook → byte for byte");
ok("no memPath, no hook: all nine notebooks as before", KIDS.every((k) => gen(NB, k) === gen(OLD, k) && gen(NB, k).indexOf("THROW") !== 0), KIDS.filter((k) => gen(NB, k) !== gen(OLD, k)));
ok("off (on missing or not true): as before", ["ben", "lucy", "julian"].every((k) => gen(NB, k, { memPath: { cur: { id: "twinkle" }, sk: SK(3) } }) === gen(OLD, k) && gen(NB, k, { memPath: { on: "yes", cur: { id: "twinkle" } } }) === gen(OLD, k)));
ok("on, nothing picked and skills off: as before", gen(NB, "ben", { memPath: { on: true, cur: null, fresh: [], sk: null } }) === gen(OLD, "ben"));
ok("a hook that says null: as before", gen(load(SRC, () => null).HoweNotebooks, "sam") === gen(OLD, "sam"));
ok("the About Me path still prints, with the Memory Path's pages after it", (() => { const s = NB.generate("ben", ctxFor("ben", { aboutMePath: { on: true, step: 2 }, memPath: { on: true, cur: { id: "rain" } } })).student; return s.indexOf('data-am="1"') > 0 && s.indexOf('data-mw="1"') > s.indexOf('data-am="1"'); })());

// ── (c) the pieces ─────────────────────────────────────────────────────────────────────────────
console.log("(c) the built-in pieces");
const P = MP.pieces, G = MP.groups;
ok("45 pieces in 7 groups, every group has some", P.length === 45 && G.length === 7 && G.every((g) => P.some((p) => p.group === g.key)) && P.every((p) => G.some((g) => g.key === p.group)), [P.length, G.length]);
ok("ids one of a kind and plain (a saved key)", new Set(P.map((p) => p.id)).size === P.length && P.every((p) => /^[a-z0-9]{2,20}$/.test(p.id)));
ok("titles one of a kind, at most 70 long, with nothing a saved key can't hold", new Set(P.map((p) => p.title)).size === P.length && P.every((p) => p.title.length <= 70 && !/[.#$\[\]\/%"'<>&`\\]/.test(p.title) && MP.cardName(p.title) === p.title), P.filter((p) => MP.cardName(p.title) !== p.title).map((p) => p.title));
ok("every piece has words; no markup in them", P.every((p) => p.text.length >= 40 && !/[<>]/.test(p.text) && !/ \/ /.test(p.text)));
const LN = /"pledge": "([^"]+)"[\s\S]*?"preamble": "([^"]+)"/.exec(SRC) || /"preamble": "([^"]+)"[\s\S]*?"pledge": "([^"]+)"/.exec(SRC);
const flat = (t) => t.replace(/\s+/g, " ").trim();
const civ = { pledge: (/"pledge": "([^"]+)"/.exec(SRC) || [])[1], preamble: (/"preamble": "([^"]+)"/.exec(SRC) || [])[1] };
ok("the Pledge and the Preamble: word for word as on the Memory & Civics page", !!LN && flat(MP.piece("pledge").text) === civ.pledge && flat(MP.piece("preamble").text) === civ.preamble);
ok("a title the family types is made key-safe for the card", MP.cardName("Psalm 1. [our] verse/hymn #2 $") === "Psalm 1 our verse hymn 2");
ok("the little rhymes are short (eight lines at most)", P.filter((p) => p.group === "r1").every((p) => p.text.split("\n").filter(Boolean).length <= 8));

// ── (d) the By heart page ──────────────────────────────────────────────────────────────────────
console.log("(d) the By heart page");
const o2 = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", memPath: { on: true, cur: { id: "swing" }, fresh: [{ id: "rain" }, { id: "pledge" }], has: ["swing", "rain", "pledge"], wait: 1 } }));
const h2 = heartOf(o2);
ok("one student page and one parent page, no skills page while skills are off", pagesOf(o2.student).length === 1 && pagesOf(o2.parent).length === 1 && !skillOf(o2));
ok("2nd grade: the piece to read, its poet, missing words, the first line traced, a box a day, a drawing box", /How do you like to go up in a swing,/.test(h2) && /Robert Louis Stevenson/.test(h2) && /Read it out loud/.test(h2) && count(h2, 'class="mw-blank"') >= 4 && /mw-trace/.test(h2) && count(h2, "width:22px;height:22px;margin:4px auto 0;") === 5 && /Draw what it makes you see/.test(h2));
ok("Keep it fresh lists the learned pieces by name only", /Keep it fresh/.test(h2) && />Rain</.test(h2) && />The Pledge of Allegiance</.test(h2) && !/The rain is raining/.test(h2) && !/I pledge allegiance/.test(h2));
ok("the parent page: the words to check against, how to teach it, that it follows the drill, how many wait", (() => { const p = pagesOf(o2.parent)[0]; return /check against this/.test(p) && /Till I look down on the garden green/.test(p) && /follows the drill/.test(p) && /\(1 waiting\)/.test(p) && /By Heart<\/b> drill deck/.test(p); })());
const h7 = heartOf(NB.generate("sam", ctxFor("sam", { grade: "7th Grade", memPath: { on: true, cur: { id: "invictus" } } })));
ok("7th grade: blanks and a line to copy, write from memory on Friday, nothing traced, no drawing box", /mw-blank/.test(h7) && /Copy the line you like best/.test(h7) && /from memory on the back/.test(h7) && !/mw-trace"/.test(h7) && !/Draw what it makes/.test(h7));
const hg = heartOf(NB.generate("sam", ctxFor("sam", { grade: "7th Grade", memPath: { on: true, cur: { id: "gettysburg" } } })));
ok("a long piece (the Gettysburg Address): all of it, small, with no fill-in box", /Four score and seven years ago/.test(hg) && /shall not perish from the earth\./.test(hg) && !/mw-blank"/.test(hg));
const hk = heartOf(NB.generate("zed", ctxFor("zed", { grade: "Pre-K", memPath: { on: true, cur: { id: "twinkle" } } })));
ok("Pre-K: a grown-up reads it; nothing to read, fill in, trace or copy; a box a day and a drawing box", /A grown-up reads it — say each line after them/.test(hk) && !/mw-blank"|mw-trace"|Copy the line/.test(hk) && /with a grown-up — tick the box/.test(hk) && /Draw what it makes you see/.test(hk));
ok("Kindergarten the same; a little rhyme with no grade the same", /A grown-up reads it/.test(heartOf(NB.generate("zed", ctxFor("zed", { grade: "Kindergarten", memPath: { on: true, cur: { id: "rain" } } })))) && /A grown-up reads it/.test(heartOf(NB.generate("zed", ctxFor("zed", { memPath: { on: true, cur: { id: "humpty" } } })))));
const own = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", memPath: { on: true, cur: { t: "Our <b>verse</b> & song", x: "Be kind & brave.\nAlways tell the <i>truth</i>, every day." } } }));
ok("the family's own piece prints, escaped (student and parent)", /Our &lt;b&gt;verse&lt;\/b&gt; &amp; song/.test(heartOf(own)) && /Be kind &amp; brave\./.test(heartOf(own)) && !/<b>verse|<i>truth/.test(own.student + own.parent) && /Be kind &amp; brave\./.test(pagesOf(own.parent)[0]));
const done = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", memPath: { on: true, cur: null, fresh: [{ id: "rain" }, { t: "Ours", x: "One line here that is ours." }] } }));
ok("every piece learned: a Keep it fresh page, no piece shown, the grown-up told to pick the next", /You know every piece on your list/.test(heartOf(done)) && />Rain</.test(heartOf(done)) && />Ours</.test(heartOf(done)) && !/Read it out loud/.test(heartOf(done)) && /Pick the next piece on the Notebook tab/.test(pagesOf(done.parent)[0]));
ok("an unknown piece id, or an own piece with no words, is no piece", !heartOf(NB.generate("ben", ctxFor("ben", { memPath: { on: true, cur: { id: "nope" } } }))) && !heartOf(NB.generate("ben", ctxFor("ben", { memPath: { on: true, cur: { t: "Name only", x: " " } } }))));
const two = heartOf(NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] }, memPath: { on: true, cur: { id: "rain" } } })));
ok("a two-day week: two tick boxes", count(two, "width:22px;height:22px;margin:4px auto 0;") === 2 && />Mon</.test(two) && />Wed</.test(two) && !/>Tue</.test(two));
ok("the blanks change from week to week", heartOf(NB.generate("sam", ctxFor("sam", { grade: "7th Grade", weekNum: "week16", memPath: { on: true, cur: { id: "arrow" } } }))).split("Fill in the missing words")[1] !== heartOf(NB.generate("sam", ctxFor("sam", { grade: "7th Grade", weekNum: "week17", memPath: { on: true, cur: { id: "arrow" } } }))).split("Fill in the missing words")[1].replace(/Week 17/g, "Week 16"));
const tab = NB.generate("lucy", ctxFor("lucy", { nbPageTags: true, memPath: { on: true, cur: { id: "rain" }, sk: SK(2) } })).student;
ok("tagged for the tablet as week pages, by name", /data-nb-day="week" data-nb-name="🎤 By heart"/.test(tab) && /data-nb-day="week" data-nb-name="🧠 Memory skills"/.test(tab));
ok("every notebook kind prints it: built-in, starter, Pre-K look, library, 4th grade", KIDS.every((k) => count(NB.generate(k, ctxFor(k, { memPath: { on: true, cur: { id: "rain" }, sk: SK(1) } })).student, 'data-mw="1"') === 2), KIDS.map((k) => count(NB.generate(k, ctxFor(k, { memPath: { on: true, cur: { id: "rain" }, sk: SK(1) } })).student, 'data-mw="1"')));
const HOOK = load(SRC, (k) => (k === "ben" ? { on: true, cur: { id: "eagle" }, fresh: [], has: ["eagle", "pledge"], sk: null } : null)).HoweNotebooks;
ok("the app's hook (window.haMemPathOf) is read when the context has none", /He clasps the crag with crooked hands;/.test(heartOf(HOOK.generate("ben", ctxFor("ben")))) && HOOK.generate("sam", ctxFor("sam")).student.indexOf('data-mw="1"') < 0);
ok("memPathHas: true only for a piece on this child's list, only while the path is on", MP.has("ben", { memPath: { on: true, has: ["pledge"] } }, "pledge") === true && MP.has("ben", { memPath: { on: true, has: ["pledge"] } }, "preamble") === false && MP.has("ben", { memPath: { has: ["pledge"] } }, "pledge") === false && MP.has("ben", {}, "pledge") === false);
ok("memPathHas is there for the Memory & Civics page to call inside notebooks.js", /function memPathHas\(kid, ctx, id\)/.test(NBLK));

// ── (e) memory skills ──────────────────────────────────────────────────────────────────────────
console.log("(e) memory skills");
const skGen = (kid, lv, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade: "3rd Grade", memPath: { on: true, cur: null, fresh: [], sk: typeof lv === "number" ? SK(lv) : lv } }, extra || {})));
const scriptOf = (o) => (pagesOf(o.parent).find((p) => /This week’s script/.test(p)) || "");
const rowsOf = (o) => scriptOf(o).split("<tr>").slice(2).map((r) => r.split("</tr>")[0]);
const runs = (cell) => (cell.match(/<b>(\d(?: – \d)*)<\/b>/g) || []).map((m) => m.replace(/<\/?b>/g, "").split(" – ").map(Number));
let lenOk = true, uniq = true, backOk = true, firstOk = true, stepOk = true; const seen = [];
for (let lv = 1; lv <= 6; lv++) {
  const o = skGen("ben", lv), rows = rowsOf(o);
  if (rows.length !== 5) lenOk = false;
  rows.forEach((r, i) => {
    const cells = r.split("</td>"), say = runs(cells[1])[0] || [];
    if (say.length !== lv + 1 || new Set(say).size !== say.length || say.some((d) => d < 1 || d > 9)) { lenOk = false; uniq = false; }
    seen.push(lv + ":" + say.join(""));
    const hasBack = /Say it backward<\/th>/.test(scriptOf(o));
    if (hasBack !== (lv >= 3)) backOk = false;
    if (hasBack) { const b = runs(cells[2])[0] || [], said = (/They say ([\d – ]+)/.exec(cells[2]) || [])[1] || ""; if (b.length !== lv - 1 || said.trim() !== b.slice().reverse().join(" – ")) backOk = false; }
    const doCell = cells[hasBack ? 3 : 2], nThen = count(doCell.split("<b>But first")[0], ", then ") + 1, bf = /But first,/.test(doCell);
    if (bf !== (lv >= 5)) firstOk = false;
    const want = [i < 2 ? 1 : 2, 2, 3, 4, 3, 4][lv - 1];   // level 5–6: the "but first" step is one of the 4 or 5
    if (nThen !== want) stepOk = false;
    if (bf && !/They do: /.test(doCell)) firstOk = false;
  });
}
ok("Say it back: level 1–6 = 2–7 numbers, five days, digits 1–9 with none twice in a run", lenOk && uniq);
ok("new numbers every day (25 of the 30 runs differ at least)", new Set(seen).size >= 25, new Set(seen).size);
ok("Say it backward: only from level 3 (2, 3, 4, 5 numbers), with the answer turned around for the grown-up", backOk);
ok("Do what I say: 1 then 2 steps, 2, 3, 4; a “but first” at levels 5 and 6, with the order to check", stepOk && firstOk);
ok("a reprint of the same week gives the same script; another week or another child a new one", scriptOf(skGen("ben", 4)) === scriptOf(skGen("ben", 4)) && scriptOf(skGen("ben", 4)) !== scriptOf(skGen("ben", 4, { weekNum: "week17" })).replace(/Week 17/g, "Week 16") && scriptOf(skGen("ben", 4)) !== scriptOf(skGen("sam", 4)).replace(/Sam/g, "Ben"));
ok("each kind has its own level", (() => { const o = skGen("ben", { say: 5, back: 3, do: 1, look: 2 }), r = rowsOf(o)[4].split("</td>"); return runs(r[1])[0].length === 6 && runs(r[2])[0].length === 2 && !/But first/.test(r[3]) && /level 5<\/b> \(6 numbers\)/.test(scriptOf(o)) && /level 2<\/b> \(4 pictures\)/.test(scriptOf(o)); })());
ok("a level out of range is level 1", runs(rowsOf(skGen("ben", { say: 99, back: "x", do: 0, look: -2 }))[0].split("</td>")[1])[0].length === 2);
const s3 = skillOf(skGen("ben", 3)), p3 = scriptOf(skGen("ben", 3));
ok("the child's page: the week's trick, a tick a day for each spoken kind, two look rounds, the cover line", /This week’s memory trick/.test(s3) && /Whisper it over and over/.test(s3) && count(s3, 'class="mw-tick"') === 15 && /Round A — look for/.test(s3) && /Round B — look for/.test(s3) && /COVER EVERYTHING ABOVE THIS LINE/.test(s3));
ok("the script's numbers are never on the child's page", rowsOf(skGen("ben", 3)).every((r) => runs(r).every((d) => s3.indexOf(d.join(" – ")) < 0)));
const emo = (h) => (h.match(/class="mw-pic"[^>]*>([^<]+)</g) || []).map((m) => m.replace(/^.*>([^<]+)<$/, "$1"));
const part = (h, a, b) => h.slice(h.indexOf(a), b ? h.indexOf(b) : undefined);
[[1, 3], [2, 4]].forEach(([lv, n]) => { const s = skillOf(skGen("ben", lv)), A = emo(part(s, "Round A — look", "Round B — look")), B = emo(part(s, "Round B — look", "COVER EVERYTHING")), tA = emo(part(s, "Round A — one is gone", "Round B — one is gone"));
  ok("look level " + lv + ": " + n + " pictures a round, one gone, the rounds share nothing", A.length === n && B.length === n && tA.length === n - 1 && tA.every((e) => A.indexOf(e) >= 0) && A.every((e) => B.indexOf(e) < 0), [A, B, tA]); });
[[3, 6], [4, 8]].forEach(([lv, n]) => { const s = skillOf(skGen("ben", lv)), A = emo(part(s, "Round A — look", "Round B — look")), B = emo(part(s, "Round B — look", "COVER EVERYTHING")), tA = emo(part(s, "Round A — circle", "Round B — circle")), tB = emo(part(s, "Round B — circle"));
  ok("look level " + lv + ": " + n + " pictures, " + (n + n / 2) + " to choose from, the rounds share nothing", A.length === n && B.length === n && tA.length === n + n / 2 && A.every((e) => tA.indexOf(e) >= 0) && new Set(tA).size === tA.length && A.concat(tA).every((e) => B.indexOf(e) < 0 && tB.indexOf(e) < 0), [A.length, B.length, tA.length]); });
[[5, 10], [6, 12]].forEach(([lv, n]) => { const o = skGen("sam", lv), s = skillOf(o), ans = (scriptOf(o) ? pagesOf(o.parent).find((p) => /Look, cover, tell — the answers/.test(p)) : "") || "";
  const a = ((/Round A:<\/b> ([^<]+)\./.exec(ans) || [])[1] || "").split(", "), b = ((/Round B:<\/b> ([^<]+)\./.exec(ans) || [])[1] || "").split(", ");
  ok("look level " + lv + ": a list of " + n + " words a round, lines to write them, the rounds share nothing", a.length === n && b.length === n && a.every((w) => b.indexOf(w) < 0 && s.indexOf(w) > 0) && /write every word you remember \(there were/.test(s) && (lv === 5) === /Notice the groups/.test(s), [a, b]); });
ok("the parent page: how to run it, the answers, the levels, the up/down rule, the placing check, the honest note", (() => { const p = pagesOf(skGen("ben", 4).parent).join("\n"); return /one number a second/.test(p) && /Look, cover, tell — the answers/.test(p) && /Three good days in a row/.test(p) && /Two hard days/.test(p) && /two-minute placing check/.test(p) && /carries over very little to reading or math/.test(p) && /Break it into chunks/.test(p); })());
ok("Pre-K to 7th, levels 1 to 6: nothing throws", [["zed", "Pre-K"], ["ben", "1st Grade"], ["ell", "4th Grade"], ["sam", "7th Grade"], ["julian", ""], ["lincoln", ""]].every(([k, g]) => [1, 2, 3, 4, 5, 6].every((lv) => { try { return !!skillOf(NB.generate(k, ctxFor(k, { grade: g, memPath: { on: true, sk: SK(lv) } }))); } catch (e) { return false; } })));

// ── (f) the card's code in a sandbox ───────────────────────────────────────────────────────────
console.log("(f) the Notebook tab card");
// a clock that never gives the same millisecond twice: two pieces added in one millisecond tie on their order stamp and then sort
// by id ("pledge" before "rain"), which made the order checks below fail about one run in three on a busy machine (2026-12-24).
// A real second tap is never in the same millisecond as the first.
let tick = Date.now();
class TICK extends Date { static now() { tick = Math.max(tick + 1, Date.now()); return tick; } }
const mk = (mom, dry, pre) => {
  const writes = [], calls = [];
  const ctx = { notebookSettings: { ben: {} }, masteryData: pre || {}, masteryKid: "sam", momHere: () => mom, _dryRun: () => dry, renderAll: () => { ctx.renders++; }, renders: 0,
    esc: (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    haKey: (k) => k, HA_LS: { setItem: () => {} }, Date: TICK, document: { getElementById: (id) => ctx.inputs[id] || null }, inputs: {},
    nbAmPathCardHtml: (kid) => "<am " + kid + ">",
    mastBankAddMany: (kid, cat, entries) => { calls.push(["bank", kid, cat, J(entries)]); const k = kid + "_custom_items"; ctx.masteryData[k] = (ctx.masteryData[k] || []).concat(entries.map((e) => ({ cat, name: e.name }))); },
    mastSeedCat: (cat) => { calls.push(["seed", ctx.masteryKid, cat]); const kid = ctx.masteryKid, items = ctx.masteryData[kid] || (ctx.masteryData[kid] = []);
      if (items.some((i) => i.subject === cat && i.status === "introduction")) return 0;
      const next = (ctx.masteryData[kid + "_custom_items"] || []).find((c) => c.cat === cat && !items.some((i) => i.subject === cat && i.prompt === c.name)); if (next) items.push({ subject: cat, prompt: next.name, status: "introduction" }); return next ? 1 : 0; },
    db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: (v) => writes.push(["update", p, v]) }) }, window: { HoweMemPath: MP } };
  vm.createContext(ctx); vm.runInContext(IBLK, ctx); ctx.writes = writes; ctx.calls = calls; return ctx;
};
const g = (C, expr) => vm.runInContext(expr, C);
let C = mk(true, false);
C.memwSetOn("ben", true);
ok("on: one field written, Mom here", J(C.writes) === J([["set", "notebookSettings/ben/memPath/on", true]]) && C.notebookSettings.ben.memPath.on === true && C.renders === 1);
ok("on with nothing picked: the hook says on, no piece, no skills", J(C.window.haMemPathOf("ben")) === J({ on: true, cur: null, fresh: [], has: [], wait: 0, sk: null }) && C.window.haMemPathOf("sam") === null);
C.memwAdd("ben", "rain");
const w1 = C.writes.slice(1);
ok("pick a piece: one piece record written under list/<id> (when and its name)", w1[0][0] === "set" && w1[0][1] === "notebookSettings/ben/memPath/list/rain" && w1[0][2].t === "Rain" && Number.isFinite(w1[0][2].o) && Object.keys(w1[0][2]).length === 2);
ok("…and its drill card: the deck's own keys in one update (flip, one at a time, how to run it, the words as the back)", w1.length === 2 && w1[1][0] === "update" && w1[1][1] === "mastery/ben_settings" && J(Object.keys(w1[1][2]).sort()) === J(["cat_instructions/By Heart", "cat_instructions_kid/By Heart", "cat_intro_max/By Heart", "cat_modes/By Heart", "definitions/Rain"]) && w1[1][2]["cat_modes/By Heart"] === "flip" && w1[1][2]["cat_intro_max/By Heart"] === 1 && w1[1][2]["definitions/Rain"] === "The rain is raining all around,\nIt falls on field and tree,\nIt rains on the umbrella here,\nAnd on the ships at sea.");
ok("…added through the app's own card paths, for this child, and the Drills page's child put back", J(C.calls) === J([["bank", "ben", "By Heart", J([{ name: "Rain" }])], ["seed", "ben", "By Heart"]]) && g(C, "masteryKid") === "sam");
ok("the hook now gives the piece the drill is teaching", J(C.window.haMemPathOf("ben").cur) === J({ id: "rain" }) && J(C.window.haMemPathOf("ben").has) === J(["rain"]));
C.memwAdd("ben", "rain"); C.memwAdd("ben", "nope");
ok("a piece already on the list, or an unknown one, writes nothing", C.writes.length === 3);
C.memwAdd("ben", "pledge");
ok("a second piece: its record and its back only (the deck's settings are not written again); it waits", (() => { const w = C.writes.slice(3); return w.length === 2 && w[0][1] === "notebookSettings/ben/memPath/list/pledge" && J(Object.keys(w[1][2])) === J(["definitions/The Pledge of Allegiance"]) && C.window.haMemPathOf("ben").wait === 1 && J(C.window.haMemPathOf("ben").cur) === J({ id: "rain" }); })());
C.masteryData.ben.find((i) => i.prompt === "Rain").status = "active"; C.masteryData.ben.push({ subject: "By Heart", prompt: "The Pledge of Allegiance", status: "introduction" });
ok("the drill moves on → the page does: the Pledge is this week's, Rain is kept fresh", J(C.window.haMemPathOf("ben")) === J({ on: true, cur: { id: "pledge" }, fresh: [{ id: "rain" }], has: ["rain", "pledge"], wait: 0, sk: null }));
C.inputs["memw-own-title"] = { value: "  Our verse. [Psalm] <1>  " }; C.inputs["memw-own-text"] = { value: "Blessed is the man\r\n  that walketh   not <b>astray</b>.\n\n\n\nHis leaf also shall not wither." };
const nW = C.writes.length; C.memwOpen("ben", "own"); C.memwAddOwn("ben");
const wo = C.writes.slice(nW);
ok("type our own: one record list/own_<id> with its name and words, cleaned (no < >, key-safe name, tidy lines)", wo.length === 2 && /^notebookSettings\/ben\/memPath\/list\/own_[a-z0-9]+$/.test(wo[0][1]) && wo[0][2].t === "Our verse Psalm 1" && wo[0][2].x === "Blessed is the man\nthat walketh not bastray/b.\n\nHis leaf also shall not wither." && wo[1][2]["definitions/Our verse Psalm 1"] === wo[0][2].x);
ok("…the hook hands its words to the notebook; the picker closes", (() => { const h = C.window.haMemPathOf("ben"); return h.wait === 1 && g(C, "memwUi.open") === "" && C.memwList("ben").some((p) => p.own && p.title === "Our verse Psalm 1"); })());
C.inputs["memw-own-title"] = { value: " " }; C.inputs["memw-own-msg"] = { textContent: "" }; const nW2 = C.writes.length; C.memwAddOwn("ben");
ok("no name or no words: nothing written, a plain message", C.writes.length === nW2 && C.inputs["memw-own-msg"].textContent === "It needs a name and the words.");
C.memwSkOn("ben", true); C.memwSkSet("ben", "say", 4); C.memwSkSet("ben", "look", 2);
ok("memory skills: the switch and each kind's level are single fields", J(C.writes.slice(nW2)) === J([["set", "notebookSettings/ben/memPath/skOn", true], ["set", "notebookSettings/ben/memPath/sk/say", 4], ["set", "notebookSettings/ben/memPath/sk/look", 2]]) && J(C.window.haMemPathOf("ben").sk) === J({ say: 4, back: 1, do: 1, look: 2 }));
const nW3 = C.writes.length; C.memwSkSet("ben", "say", 7); C.memwSkSet("ben", "say", 0); C.memwSkSet("ben", "jump", 2); C.memwSkSet("ben", "say", "x"); C.memwWrite("ben", "list", {}); C.memwWrite("ben", "cur", "x"); C.memwWrite("ben", "list/a.b", { o: 1, t: "x" }); C.memwWrite("ben", "on", "yes"); C.memwWrite("ben", "list/zz", { t: "no time" });
ok("a level out of 1–6, an unknown kind, any other field or a bad record is never written", C.writes.length === nW3);
const card = C.memwCardHtml("ben");
ok("the card: on, this week's piece named, the list with what the drill says, the pick and type buttons, the four levels with − and ＋", /🎤 Memory Path/.test(card) && /this week: The Pledge of Allegiance/.test(card) && /✓ knows it/.test(card) && />waiting</.test(card) && /· ours/.test(card) && /Pick a poem or verse/.test(card) && /Type our own/.test(card) && count(card, "memwSkSet('ben',") === 8 && /level 4 <span[^>]*>\(5 numbers\)/.test(card) && count(card, "memwRemove('ben',") === 3);
ok("the wrap: the card sits right under the About Me path's", C.nbAmPathCardHtml("ben").indexOf("<am ben>") === 0 && C.nbAmPathCardHtml("ben").indexOf('id="memw-card"') > 0);
C.memwOpen("ben", "pick"); C.memwGrp("ben", "us");
const pick = C.memwCardHtml("ben");
ok("the picker (no survey answer = secular): six groups, this group's pieces with a first line, ✓ for one already picked, ＋ Add for the rest", count(pick, "memwGrp('ben',") === 6 && !/Verses and hymns/.test(pick) && /The Gettysburg Address/.test(pick) && /Four score and seven years ago/.test(pick) && /✓ on the list/.test(pick) && count(pick, "memwAdd('ben',") === 5 && !/Twinkle/.test(pick));
// MEMFAITH (2026-12-24): Verses and hymns only for a family the setup survey has set to Christian; read at draw time, never saved
ok("the tag: only the Verses and hymns group is tagged, as christian", J(G.filter((x) => x.faith).map((x) => [x.key, x.faith])) === J([["vh", "christian"]]));
ok("the filter is in the MEMPATH block, guarded, and writes nothing", /typeof svyFaith==="function"/.test(IBLK) && !/ref\([^)]*settings\/setup/.test(IBLK));
{ const C0 = C; let asked = []; C = mk(true, false); C.memwSetOn("ben", true); C.memwOpen("ben", "pick"); const nWf = C.writes.length;
  C.memwGrp("ben", "vh"); const sec = C.memwCardHtml("ben");
  ok("secular: asking for the hidden group falls back to the first group, no verse shown", !/Psalm 23|Amazing Grace|Verses and hymns/.test(sec) && /Twinkle/.test(sec));
  C.svyFaith = (kid) => { asked.push(kid); return "christian"; };
  const chr = C.memwCardHtml("ben");
  ok("christian: seven groups, the verses and hymns listed, the child passed to svyFaith", count(chr, "memwGrp('ben',") === 7 && /Verses and hymns/.test(chr) && /Psalm 23/.test(chr) && /Amazing Grace/.test(chr) && asked.length > 0 && asked.every((k) => k === "ben"));
  C.memwAdd("ben", "psalm23");
  C.svyFaith = () => "secular"; C.memwGrp("ben", "us"); const back = C.memwCardHtml("ben");
  ok("set back to secular: the group is gone again, a piece already picked stays on the list", count(back, "memwGrp('ben',") === 6 && !/Verses and hymns/.test(back) && /Psalm 23/.test(back) && !!C.notebookSettings.ben.memPath.list.psalm23);
  C.svyFaith = () => { throw new Error("x"); }; ok("a broken or odd answer reads secular", count(C.memwCardHtml("ben"), "memwGrp('ben',") === 6 && (C.svyFaith = () => "Christian", count(C.memwCardHtml("ben"), "memwGrp('ben',") === 6));
  delete C.svyFaith;
  ok("drawing the picker under either setting wrote nothing but the one picked piece", C.writes.slice(nWf).every((w) => /memPath\/list\/psalm23|mastery\/ben_settings/.test(w[1])), C.writes.slice(nWf)); C = C0; }
C.memwOpen("ben", "own");
ok("the type-our-own form: a name, the words, one save button", /id="memw-own-title"/.test(C.memwCardHtml("ben")) && /id="memw-own-text"/.test(C.memwCardHtml("ben")) && /memwAddOwn\('ben'\)/.test(C.memwCardHtml("ben")));
const nW4 = C.writes.length, nC = C.calls.length; C.memwRemove("ben", "rain");
ok("take a piece off: its one record removed, the drill left alone", J(C.writes.slice(nW4)) === J([["remove", "notebookSettings/ben/memPath/list/rain"]]) && C.calls.length === nC && C.masteryData.ben.some((i) => i.prompt === "Rain") && J(C.window.haMemPathOf("ben").has) === J(["pledge"]));
C.memwSetOn("ben", false);
ok("off: the on field removed, the list and levels kept; the hook says off; the card shows only the switch", J(C.writes[C.writes.length - 1]) === J(["remove", "notebookSettings/ben/memPath/on"]) && !!C.notebookSettings.ben.memPath.list.pledge && C.window.haMemPathOf("ben") === null && !/memwAdd|memwSkSet|memwOpen/.test(C.memwCardHtml("ben")) && /off/.test(C.memwCardHtml("ben")));
const K = mk(false, false); K.memwSetOn("ben", true); K.memwAdd("ben", "rain"); K.memwSkSet("ben", "say", 3); K.memwOpen("ben", "pick");
ok("Mom not here: nothing written, no drill card, no card, no picker", K.writes.length === 0 && K.calls.length === 0 && K.memwCardHtml("ben") === "" && !K.notebookSettings.ben.memPath && g(K, "memwUi.open") === "");
const D = mk(true, true); D.memwSetOn("ben", true); D.memwAdd("ben", "rain");
ok("dry run: saved on this device only; nothing to Firebase and no drill card made", D.writes.length === 0 && D.calls.length === 0 && D.notebookSettings.ben.memPath.on === true && !!D.notebookSettings.ben.memPath.list.rain && J(D.window.haMemPathOf("ben").cur) === J({ id: "rain" }));
const E = mk(true, false, { ben_settings: { cat_modes: { "By Heart": "quiz" }, cat_intro_max: { "By Heart": 2 }, definitions: { Rain: "Mom's own wording" } } }); E.memwSetOn("ben", true); E.memwAdd("ben", "rain");
ok("a deck setting or a back the family already has is never replaced", J(Object.keys(E.writes[2][2]).sort()) === J(["cat_instructions/By Heart", "cat_instructions_kid/By Heart"]) && E.masteryData.ben_settings.cat_modes["By Heart"] === "quiz" && E.masteryData.ben_settings.definitions.Rain === "Mom's own wording");
ok("the drill's big card: a microphone and “Say it by heart”, never a word of the piece", /Say it by heart/.test(C.memwVis("Rain")) && !/rain/i.test(C.memwVis("Rain")));
ok("…and it carries the rule for this card's back: line breaks kept, smaller for a long piece", (() => { const X = mk(true, false); X.mastGetDef = (kid, p, deck) => (deck === "By Heart" && p === "Long" ? new Array(60).join("word after word ") : "short\nlines"); vm.runInContext("masteryKid='ben'", X);
  return /<style>\.mast-flip-back \.mast-flip-def\{white-space:pre-line;font-size:24px;/.test(X.memwVis("Rain")) && /font-size:12\.5px;line-height:1\.45;max-width:560px/.test(X.memwVis("Long")) && /font-size:24px/.test(C.memwVis("no back known")); })());
ok("mastery items saved as an object (Firebase's sparse list) are read too", (() => { const X = mk(true, false, { ben: { 0: { subject: "By Heart", prompt: "Rain", status: "active" } } }); X.notebookSettings.ben.memPath = { on: true, list: { rain: { o: 1, t: "Rain" } } }; return J(X.window.haMemPathOf("ben").fresh) === J([{ id: "rain" }]) && X.window.haMemPathOf("ben").cur === null; })());

// ── (g) the control chain ──────────────────────────────────────────────────────────────────────
console.log("(g) the control chain");
const CH = require("./test_fixtures/control_chain.js"), outIx = FX.out(IX);
ok("the fixture takes the block and its drill line out of index.html", !/MEMPATH|memw|haMemPathOf|By Heart/.test(outIx) && outIx.length === IX.length - IBLK.length - FX.LINES.join("").length);
ok("…and leaves a tree without it alone (both files)", FX.out(outIx) === outIx && FX.nb(BASE) === BASE);
ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("mem_path_out.js") >= 0 && typeof FX.controlChain === "string");

// ── (h) page fit ───────────────────────────────────────────────────────────────────────────────
console.log("(h) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const pg = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [], BANDS = [["ben", "2nd Grade"], ["sam", "7th Grade"], ["zed", "Pre-K"], ["ell", "4th Grade"], ["lucy", ""]];
  const fresh = ["twinkle", "pledge", "preamble", "woods", "psalm23", "declaration", "road", "thirtydays"].map((id) => ({ id }));
  const fit = async (tag, html) => {
    await pg.setContent(html, { waitUntil: "load" });
    const ov = await pg.evaluate(() => [...document.querySelectorAll('.page[data-mw="1"]')].map((p) => { const r = p.getBoundingClientRect(); let m = p.scrollHeight - p.clientHeight; p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); return Math.round(m); }));
    if (!ov.length || ov.some((x) => x > 1)) worst.push([tag, ov]);
  };
  for (let i = 0; i < P.length; i++) for (const k of [i % BANDS.length, (i + 1) % BANDS.length]) {
    const [kid, grade] = BANDS[k], o = NB.generate(kid, ctxFor(kid, { grade, memPath: { on: true, cur: { id: P[i].id }, fresh, wait: 2, sk: SK((i % 6) + 1) } }));
    await fit(kid + " " + P[i].id + " student", o.student); await fit(kid + " " + P[i].id + " parent", o.parent);
  }
  const longOwn = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", memPath: { on: true, cur: { t: "A long one of ours with quite a long name to it, longer than most", x: new Array(40).join("This is a line of our own that is fairly long, to see it fit.\n") }, fresh, sk: SK(6) } }));
  await fit("own long student", longOwn.student); await fit("own long parent", longOwn.parent);
  await b.close();
  ok("no Memory Path page (45 pieces × 2 notebooks, 6 skill levels, a long piece of the family's own) overflows its 8.5×11in sheet", worst.length === 0, worst);
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }
