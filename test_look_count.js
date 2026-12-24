// 🐟 LOOKCOUNT — the look's own picture is what a 1st–2nd grader counts on the 🎲 Math play page (Andrew 2026-12-24: "yes" to "Use
// each new look's own pictures as the counters in 1st–2nd math, like Pre-K has"). Run: node test_look_count.js
// (page fit: set CHROME_BIN, else Google Chrome on a Mac, else that part is skipped)
//  (a) the marks: one LOOKCOUNT block, right after LOOKFUN; nothing else in notebooks.js changed; index.html untouched; no DOM, no
//      Firebase, no kid or family name; the fixture cuts it exactly
//  (b) no look picked, 📚 Plain, 3rd–8th in a look, a Pre-K / K page: byte for byte what the tree without LOOKCOUNT prints
//  (c) 1st–2nd with each of the 15 kids' looks: the three asks (color, one more / one less, even or odd) print the look's drawing,
//      exactly as many as before, in the same room; their words, the 🔊 words and the parent guide name the look's picture; every
//      other ask and every other page is as before; the tens-and-ones dots and the number bond's dots stay dots
//  (d) page fit in headless Chrome: with any look, the Math play page has nothing cut off and no ask's box overflows
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), HTML = rd("index.html"), FX = require("./test_fixtures/look_count_out.js"), BASE = FX.nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const END = "  // LOOKCOUNT_END\n", B0 = SRC.indexOf("  // LOOKCOUNT_START"), B1 = SRC.indexOf(END), PRE = "  // LOOKFUN_END\n";
ok("one LOOKCOUNT block, right after LOOKFUN", B0 > 0 && B1 > B0 && SRC.split("LOOKCOUNT_START").length === 2 && B0 === SRC.indexOf(PRE) + PRE.length);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/LOOKCOUNT|LKC_|\blkc[A-Z]/.test(BASE));
ok("the block dates his words", /2026-12-24/.test(BLK) && /pictures as the counters in 1st–2nd math, like Pre-K has/.test(BLK));
ok("no DOM, no Firebase, no storage, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage|\.set\(|\.update\(/i.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("the hook-up waits on what it wraps, and on the looks", /if \(typeof nbLibGen === "function" && typeof lbMpWeek === "function" && typeof mpPicRows === "function"\) \{/.test(BLK) &&
  /typeof NTH_CUR === "undefined"/.test(BLK) && /typeof LKF_DAY === "object"/.test(BLK));
ok("index.html does not know about it, and has no 🔀", !/LOOKCOUNT|LKC_|lkc-pic/.test(HTML) && HTML.indexOf("\u{1F500}") < 0 && BLK.indexOf("\u{1F500}") < 0);

// ── the two trees, and ctx.mathPlay from the real 🧮 Math Fluency Path (as test_nblib_mp.js builds it) ──────────────────────
const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return false; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  function esc(s){ return String(s||""); } function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
  function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  return { STARTER_UNITS, nbMathPlayCtx };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U; U.enrolled = { sam: true };
const EV = (n, st) => ({ deck: "Place Value", name: n + ": even or odd?", family: "Even or odd", stage: st, strand: "bignum", forms: ["say"], when: "now" });   // the Numbers to 1,000 pack's cards
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = JSON.parse(J(Wd.nbMathPlayCtx("sam"))); if (n >= 4) MPC[n].cards = MPC[n].cards.concat([7, 9, 12, 14, 18, 20, 36].map((v) => EV(v, n))); }
ok("the app hands a ctx.mathPlay at stages 1–8", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => MPC[n] && MPC[n].on === true && MPC[n].stage === n && MPC[n].cards.length));
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ctxFor = (extra) => Object.assign({ nbKidName: "Sam", kidName: "Sam", grade: "2nd Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, WEEK), tasks: [] }, extraPages: {}, units: [],
  personal: { name: "Kid Example", address: ["1 Elm St"] } }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(extra))); } catch (e) { return "THROW " + e.message; } };
const OLD7 = ["lb-ocean", "lb-forest", "lb-space", "lb-sunset", "lb-berry", "lb-sports", "lb-garden"];
const NEW8 = ["lb-dino", "lb-unicorn", "lb-puppies", "lb-kittens", "lb-robots", "lb-dragons", "lb-trucks", "lb-horses"];
const KIDS15 = OLD7.concat(NEW8);
const MANY = { "lb-ocean": "fish", "lb-forest": "leaves", "lb-space": "planets", "lb-sunset": "suns", "lb-berry": "berries", "lb-sports": "balls", "lb-garden": "flowers", "lb-dino": "eggs", "lb-unicorn": "hearts",
  "lb-puppies": "bones", "lb-kittens": "paws", "lb-robots": "bolts", "lb-dragons": "flames", "lb-trucks": "wheels", "lb-horses": "horseshoes" };
const ONE = { "lb-ocean": "fish", "lb-forest": "leaf", "lb-space": "planet", "lb-sunset": "sun", "lb-berry": "berry", "lb-sports": "ball", "lb-garden": "flower", "lb-dino": "egg", "lb-unicorn": "heart",
  "lb-puppies": "bone", "lb-kittens": "paw", "lb-robots": "bolt", "lb-dragons": "flame", "lb-trucks": "wheel", "lb-horses": "horseshoe" };
ok("the shelf this test knows is the shelf: Plain and the 15 kids' looks", J(NB.notebookOptions("b12", {}).looks.map((l) => l.key)) === J(["lb-plain"].concat(KIDS15)));

// ── (b) the notebooks this block is not for ─────────────────────────────────────────────────
console.log("(b) no look, 📚 Plain, 3rd–8th, Pre-K / K");
const CB = [];
[1, 3, 5, 6].forEach((st) => { ["b12", "b34", "b56", "b78"].forEach((k) => { CB.push([k, { mathPlay: MPC[st] }]); CB.push([k, { mathPlay: MPC[st], notebookTheme: "lb-plain" }]); }); });
[3, 5, 6].forEach((st) => { KIDS15.forEach((l) => CB.push(["b34", { mathPlay: MPC[st], notebookTheme: l }])); ["lb-navy", "lb-graphite"].forEach((l) => { CB.push(["b56", { mathPlay: MPC[st], notebookTheme: l }]); CB.push(["b78", { mathPlay: MPC[st], notebookTheme: l }]); }); });
Object.keys(NB.GENERATORS).forEach((k) => CB.push([k, { mathPlay: MPC[3] }]));
CB.push(["b12", { notebookTheme: "lb-puppies" }]);   // a look on, off the Math Fluency Path
const diffB = CB.filter((c) => { const a = gen(NB, c[0], c[1]), b = gen(OLD, c[0], c[1]); return a !== b || a.indexOf("THROW") === 0; });
ok(CB.length + " notebooks: byte for byte as before", diffB.length === 0, diffB.map((c) => c[0] + "/" + (c[1].notebookTheme || "") + "/" + (c[1].mathPlay ? c[1].mathPlay.stage : "")));
ok("those really printed a Math play page with dots or pictures on it", /class="mp-ask lnt-q mp-(color|more|less)"/.test(gen(NB, "b34", { mathPlay: MPC[3], notebookTheme: "lb-dino" })) && Object.keys(NB.GENERATORS).some((k) => /class="mp-ask lnt-q mp-(color|more|less)"/.test(gen(NB, k, { mathPlay: MPC[3] }))));

// ── (c) 1st–2nd with a look ─────────────────────────────────────────────────────────────────
console.log("(c) 1st–2nd grade with a kids' look");
const DOT = /<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" style="fill:var\(--ju-deep\);stroke:var\(--ju-dark\);stroke-width:1\.5"\/>/g;
const ASK = '    <div class="mp-ask lnt-q mp-';
const asks = (h) => h.split(ASK).slice(1).map((s) => { const cut = s.indexOf("</div></div>\n"); return { kind: s.slice(0, s.indexOf('"')), html: cut < 0 ? s : s.slice(0, cut) }; });
const words = (a) => (/<span class="mp-words">(.*?)<\/span>(?:<span class="mp-tag">|<\/div>)/.exec(a.html) || [])[1] || "";
const svgBox = (a) => (a.html.match(/<svg class="mp-svg" width="[\d.]+" height="[\d.]+" viewBox="[^"]+"/g) || []).join("|");
const n = (s, re) => (s.match(re) || []).length;
const TARGET = { color: 1, more: 1, less: 1, evod: 1 };
const seen = { color: 0, more: 0, less: 0, evod: 0, evodBig: 0, other: 0 }, bad = { count: [], room: [], words: [], other: [], rest: [], guide: [], say: [], dots: [] };
const WEEKS = ["week3", "week8", "week16", "week21", "week29"];
KIDS15.forEach((look, li) => [1, 3, 4, 5, 6].forEach((st) => WEEKS.forEach((wk, wi) => {
  if ((li + st + wi) % 2) return;   // half of the grid: every look meets every stage and week kind, and the test stays quick
  const ex = { weekNum: wk, mathPlay: MPC[st], notebookTheme: look, nbPageTags: wi === 0 }, tag = look + "/" + st + "/" + wk;
  const a = gen(NB, "b12", ex), b = gen(OLD, "b12", ex), A = asks(a.split("\n<<P>>\n")[0]), B = asks(b.split("\n<<P>>\n")[0]);
  if (a.indexOf("THROW") === 0 || A.length !== B.length || !A.length) { bad.other.push(tag + " asks " + A.length + "/" + B.length); return; }
  // everything that is not one of the three asks' boxes, or their lines in the parent guide, is as before
  let ra = a, rb = b;
  A.forEach((x, i) => { if (x.html !== B[i].html) { ra = ra.split(x.html).join("§" + i); rb = rb.split(B[i].html).join("§" + i); } });
  const KEY = '<div class="mp-key">', ka = ra.split(KEY), kb = rb.split(KEY), nKey = ka.filter((l, i) => l !== kb[i]).length;   // (a guide line ends the row list with the card's close, so the last one is compared whole too)
  if (ka.length !== kb.length || ka[0] !== kb[0] || nKey > A.filter((x, i) => x.html !== B[i].html).length) bad.rest.push(tag);
  A.forEach((x, i) => {
    const y = B[i], many = MANY[look], one = ONE[look];
    if (x.kind !== y.kind) { bad.other.push(tag + " kind"); return; }
    if (!TARGET[x.kind]) { seen.other++; if (x.html !== y.html || /lkc-pic/.test(x.html)) bad.other.push(tag + " " + x.kind); return; }
    if (x.kind === "evod" && !DOT.test(y.html)) { DOT.lastIndex = 0; seen.evodBig++; if (x.html !== y.html) bad.other.push(tag + " evod past 20"); return; }   // past 20: a number, no dots
    DOT.lastIndex = 0; seen[x.kind]++;
    const was = x.kind === "color" ? n(y.html, /<g transform=/g) : n(y.html, DOT), now = n(x.html, /<g class="lkc-pic"/g);
    if (!was || was !== now || n(x.html, DOT) || n(x.html, /<g /g) !== now) bad.count.push(tag + " " + x.kind + " " + was + "→" + now);
    if (svgBox(x) !== svgBox(y) || !svgBox(x) || (/style="min-height:\d+px"/.exec(x.html) || [])[0] !== (/style="min-height:\d+px"/.exec(y.html) || [1])[0]) bad.room.push(tag + " " + x.kind);
    const wx = words(x), wy = words(y), want = x.kind === "color" ? wy.replace(/of the [a-z]+\.$/, "of the " + many + ".") : x.kind === "evod" ? wy.replace("Ring the dots two", "Ring the " + many + " two") : wy.replace("Count the dots.", "Count the " + many + ".");
    if (!wx || wx !== want || wx.indexOf(many) < 0 || /\bdots\b/.test(wx)) bad.words.push(tag + " " + x.kind + " " + wx);
    if (ex.nbPageTags && (!/data-nb-say="/.test(x.html) || (/data-nb-say="([^"]*)"/.exec(x.html) || [])[1].indexOf(many) < 0)) bad.say.push(tag + " " + x.kind);
    // its line in the parent guide: the same picture's word; an even/odd line speaks of one of them
    const plain = wx.replace(/<[^>]+>/g, ""), line = a.split("\n<<P>>\n")[1].split('<div class="mp-key">').slice(1).filter((l) => l.indexOf('<span class="mp-key-a">' + plain + '</span>') >= 0)[0] || "";
    if (!line || (x.kind === "color" && !new RegExp(" " + many + " colored, ").test(line)) || (x.kind === "evod" && (!new RegExp("(every " + one + " has a partner|one " + one + " is left with no partner)").test(line) || /\bdot\b/.test(line)))) bad.guide.push(tag + " " + x.kind + " " + line.slice(0, 200));
  });
  // the dots that stay dots: tens-and-ones, hundreds and a number bond's part
  A.forEach((x, i) => { if (/^(tread|tbuild|hread|hbuild|bondpart)$/.test(x.kind) && (n(x.html, /<circle /g) !== n(B[i].html, /<circle /g) || /lkc-pic/.test(x.html))) bad.dots.push(tag + " " + x.kind); });
})));
ok("the grid met each of the three asks many times (color " + seen.color + ", one more " + seen.more + ", one less " + seen.less + ", even or odd " + seen.evod + ") and " + seen.other + " other asks", seen.color > 20 && seen.more > 10 && seen.less > 10 && seen.evod > 10 && seen.other > 100, seen);
ok("each prints the look's drawing, exactly as many as the dots or pictures it had, and no dot", bad.count.length === 0, bad.count);
ok("in the same room: the same drawing box and the same height class", bad.room.length === 0, bad.room);
ok("the words name the look's picture, and only that changed in them", bad.words.length === 0, bad.words);
ok("the tablet's 🔊 says the same word", bad.say.length === 0, bad.say);
ok("the parent guide's line names it too", bad.guide.length === 0, bad.guide);
ok("every other ask is as before (an even or odd past 20 too)", bad.other.length === 0, bad.other);
ok("the tens-and-ones, hundreds and number bond dots stay dots", bad.dots.length === 0, bad.dots);
ok("nothing else on any page changed: only those asks' boxes and their parent guide lines", bad.rest.length === 0, bad.rest);
// the drawing itself: the look's own shape (the one LOOKFUN's closing box colours), one plain outline, every one in a set the same
const one = gen(NB, "b12", { weekNum: "week3", mathPlay: MPC[5], notebookTheme: "lb-puppies" }), pics = one.match(/<g class="lkc-pic"[^>]*>.*?<\/g>/g) || [];
const bodies = pics.map((p) => p.replace(/^<g [^>]*>/, "").replace(/<\/g>$/, ""));
ok("the drawing is the look's own shape, and every one in a set is the same", pics.length > 3 && bodies.every((b) => b === bodies[0]) && BLK.indexOf("LKF_DAY[key].shape") > 0 && one.indexOf(bodies[0].replace(/ fill="none"/g, "")) > 0, pics.length);
ok("an outline with a dark line that prints in black and white: white to colour in, the look's light colour to count", pics.every((p) => /style="fill:(#fff|var\(--ju-light\));stroke:var\(--ju-dark\);stroke-width:[\d.]+;/.test(p)));
ok("no emoji, no numeral and no word inside a drawing", bodies.every((b) => !/<text|[^\x00-\x7f]/.test(b)));
ok("a reprint is the same page", gen(NB, "b12", { weekNum: "week3", mathPlay: MPC[5], notebookTheme: "lb-puppies" }) === one);

// ── (d) page fit ────────────────────────────────────────────────────────────────────────────
console.log("(d) page fit in headless Chrome");
const CHROME = [process.env.CHROME_BIN, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter((p) => p && fs.existsSync(p))[0];
if (!CHROME) console.log("  skip - no Chrome (set CHROME_BIN)");
else {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lkc-"));
  const probe = '<script>document.title="FIT:"+JSON.stringify([].slice.call(document.querySelectorAll(".mp-asks")).map(function(m){var p=m.closest(".page")||m.parentNode.parentNode;return [p.scrollHeight-p.clientHeight,Math.max.apply(null,[].slice.call(m.querySelectorAll(".mp-ask")).map(function(a){return Math.max(a.scrollHeight-a.clientHeight,a.scrollWidth-a.clientWidth);}))];}));</script>';
  const fit = (extra) => { const f = path.join(dir, "p.html"); fs.writeFileSync(f, NB.generate("b12", ctxFor(extra)).student.replace("</body>", probe + "</body>"));
    const out = cp.execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=4000", "--dump-dom", "file://" + f], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
    const m = /<title>FIT:(.*?)<\/title>/.exec(out); return m ? JSON.parse(m[1]) : null; };
  const over = [];
  ["lb-horses", "lb-puppies", "lb-space", "lb-garden"].forEach((look) => [3, 5].forEach((st) => ["week3", "week16"].forEach((wk) => {
    const r = fit({ weekNum: wk, mathPlay: MPC[st], notebookTheme: look }), p = fit({ weekNum: wk, mathPlay: MPC[st], notebookTheme: "lb-plain" });
    if (!r || !p || r.length !== 1 || r[0][0] > p[0][0] || r[0][1] > Math.max(0, p[0][1])) over.push([look, st, wk, r, p]);
  })));
  ok("16 Math play pages in a look: nothing more cut off than in 📚 Plain, no ask's box overflowing", over.length === 0, over);
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
