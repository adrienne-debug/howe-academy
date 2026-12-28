// 🧭 BBMAZEMARK + EMJDRAWSAFE — a maze's start and end marks stay inside the maze (her ask 2026-12-26: "a maze's start arrow and
// end star print under the maze, not inside it, so a child can't see where to begin"). Run: node test_maze_marks.js
//  The live fault: bbMaze wrote ▶ and ★ as text inside the drawing; emojiToImages swapped the ▶ for a picture tag inside the
//  drawing; when the page was read again the picture fell out under the maze and took the ★ with it. The other tests run with no
//  browser page, where emojiToImages does nothing, so none of them saw it.
//  (a) the marks: one BBMAZEMARK block inside NBLIB_BB, one EMJDRAWSAFE block and its one hook line; no 🔀
//  (b) the maze as built (no browser): no text and no emoji in the drawing; a triangle in the first square and a star in the last,
//      every corner inside its square; the line under the maze still says which is the start and which is the end, with the same
//      two shapes; the same in every 📚 library notebook that prints a maze, ten weeks
//  (c) emojiToImages with a stand-in page (no browser): words of the page are swapped, a letter inside a drawing is left alone;
//      minus the feature it is swapped too
//  (d) a real browser page (headless Chromium when Playwright is installed, else skipped): the notebooks are built with the emoji
//      pictures switched on, the finished page is read again, and each mark is measured against its square; a drawing with an
//      emoji in its text keeps it; minus each half of the feature the same check fails (so this test sees the fault)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const EMJ = new RegExp("\\p{Extended_Pictographic}", "u");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const M0 = SRC.indexOf("  // BBMAZEMARK_START"), M1 = SRC.indexOf("  // BBMAZEMARK_END\n");
const E0 = SRC.indexOf("  // EMJDRAWSAFE_START"), E1 = SRC.indexOf("  // EMJDRAWSAFE_END\n");
ok("one BBMAZEMARK block, inside NBLIB_BB", M0 > SRC.indexOf("  // NBLIB_BB_START") && M1 > M0 && M1 < SRC.indexOf("  // NBLIB_BB_END\n") && SRC.split("BBMAZEMARK_START").length === 2 && SRC.split("BBMAZEMARK_END").length === 2);
ok("one EMJDRAWSAFE block, right in front of emojiToImages", E0 > 0 && SRC.slice(E1, E1 + 80).indexOf("  function emojiToImages(html) {") === "  // EMJDRAWSAFE_END\n".length && SRC.split("EMJDRAWSAFE_START").length === 2);
ok("both blocks say whose ask it is and the day", /her ask 2026-12-26/.test(SRC.slice(M0, M1)) && /her ask 2026-12-26/.test(SRC.slice(E0, E1)));
const HOOKLINE = "        if (_emjInDrawing(t)) continue;   // EMJDRAWSAFE\n";
ok("one marked hook line inside emojiToImages", SRC.split(HOOKLINE).length === 2 && SRC.indexOf(HOOKLINE) > E1);
const MC = SRC.slice(M0, M1).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("the maze code writes no text into the drawing and holds no emoji", !/<text/.test(MC) && !EMJ.test(MC) && !/[▶★]/.test(MC));
ok("index.html is not touched by it; no 🔀 in index.html", !/BBMAZEMARK|EMJDRAWSAFE/.test(IX) && IX.indexOf("\u{1F500}") < 0);
ok("it is in the notebook notes", /## BBMAZEMARK/.test(rd("NOTES_notebook_hub_blocks.md")));

// ── minus the feature: the maze as it was, and emojiToImages without the hook line ────────────────────────
const OLD_MAZE = [
  "  function bbMaze(cols, rows, seed, px) {",
  "    var g = lnMakeMaze(cols, rows, seed), d = \"\", w = cols * px, h = rows * px;",
  "    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {",
  "      if (!g[y][x].N) d += \"M\" + (x * px) + \" \" + (y * px) + \"h\" + px;",
  "      if (!g[y][x].W) d += \"M\" + (x * px) + \" \" + (y * px) + \"v\" + px;",
  "    }",
  "    d += \"M0 \" + h + \"h\" + w + \"M\" + w + \" 0v\" + h;",
  "    var mark = function (cx, cy, t) { return '<text x=\"' + (cx * px + px / 2) + '\" y=\"' + (cy * px + px / 2) + '\" font-size=\"' + Math.round(px * 0.6) + '\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"' + lbT().GM + '\">' + t + '</text>'; };",
  "    return '<svg class=\"bb-maze\" viewBox=\"-2 -2 ' + (w + 4) + ' ' + (h + 4) + '\" width=\"' + (w + 4) + '\" height=\"' + (h + 4) + '\" style=\"display:block;\">' +",
  "      '<path d=\"' + d + '\" fill=\"none\" stroke=\"' + LB_INK + '\" stroke-width=\"2\" stroke-linecap=\"square\"/>' + mark(0, 0, \"\\u25B6\") + mark(cols - 1, rows - 1, \"\\u2605\") + '</svg>';",
  "  }",
  "  function bbMazeKey() { return '<div style=\"font-size:10px;color:' + LB_MUTED + ';margin-top:4px;\">\\u25B6 = start &nbsp;&nbsp; \\u2605 = end</div>'; }",
  ""].join("\n");
const SRC_OLDMAZE = SRC.slice(0, M0) + OLD_MAZE + SRC.slice(M1 + "  // BBMAZEMARK_END\n".length);   // the old maze, the new emojiToImages
const SRC_OLDEMJ = SRC.replace(HOOKLINE, "");                                                     // the new maze, the old emojiToImages
const SRC_OLDBOTH = SRC_OLDMAZE.replace(HOOKLINE, "");                                             // main as it was
ok("the three minus-the-feature trees are real", SRC_OLDMAZE !== SRC && /<text x=/.test(SRC_OLDMAZE.slice(M0, M0 + 2000)) && SRC_OLDEMJ.length === SRC.length - HOOKLINE.length && SRC_OLDBOTH.indexOf(HOOKLINE) < 0);

const HOOK = "_internal: {", T_HOOK = HOOK + " bbMaze: bbMaze, bbMazeKey: bbMazeKey, bbBreak: bbBreak, emojiToImages: emojiToImages,";
const TYPES = { ben: "lib12", cam: "lib34", dot: "lib56", sam: "lib78" };
const load = (s, doc) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s.replace(HOOK, T_HOOK)))(w, doc); return w.HoweNotebooks; };
const NB = load(SRC), I = NB._internal;

// ── (b) the maze as built ─────────────────────────────────────────────────────────────────────────
console.log("(b) the maze as built");
const ptsOf = (svg, cls) => { const m = svg.match(new RegExp('<polygon class="' + cls + '" points="([^"]+)"')); return m ? m[1].split(" ").map((p) => p.split(",").map(Number)) : null; };
// every corner of the mark inside the square (a hair's breadth off the walls), and the mark is big enough to see
const inside = (pts, x0, y0, px) => !!pts && pts.length >= 3 && pts.every((p) => p[0] > x0 + 2 && p[0] < x0 + px - 2 && p[1] > y0 + 2 && p[1] < y0 + px - 2) &&
  Math.max.apply(null, pts.map((p) => p[0])) - Math.min.apply(null, pts.map((p) => p[0])) >= px * 0.4;
const checkMaze = (svg, cols, rows, px) => {
  const bad = [];
  if (/<text|<img|<tspan/.test(svg)) bad.push("text or picture tag in the drawing");
  if (EMJ.test(svg) || /[▶★]/.test(svg)) bad.push("emoji in the drawing");
  if (!inside(ptsOf(svg, "bb-maze-start"), 0, 0, px)) bad.push("start not in the first square");
  if (!inside(ptsOf(svg, "bb-maze-end"), (cols - 1) * px, (rows - 1) * px, px)) bad.push("end not in the last square");
  if ((svg.match(/<polygon/g) || []).length !== 2) bad.push("not exactly two marks");
  return bad;
};
const SIZES = [[11, 12, 32], [25, 17, 28], [15, 13, 24], [3, 3, 16], [40, 30, 12]];
{
  const bad = [];
  for (const [c, r, px] of SIZES) for (let seed = 1; seed <= 12; seed++) { const b = checkMaze(I.bbMaze(c, r, seed * 7919, px), c, r, px); if (b.length) bad.push([c, r, px, seed, b]); }
  ok("bbMaze, five sizes × twelve mazes: no text, no emoji, the triangle in the first square and the star in the last", bad.length === 0, bad.slice(0, 3));
}
ok("the start is a triangle that points into the maze, the end is a five-point star", (() => { const s = I.bbMaze(11, 12, 5, 32), a = ptsOf(s, "bb-maze-start"), b = ptsOf(s, "bb-maze-end"); return a.length === 3 && a[1][0] > a[0][0] && a[1][0] > a[2][0] && b.length === 10; })());
const KEY = I.bbMazeKey(), keyText = KEY.replace(/<svg[\s\S]*?<\/svg>/g, "@").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
ok("the line under the maze: the start mark = start, the end mark = end", keyText === "@ = start @ = end", keyText);
ok("the line shows the same two shapes, as drawings with no text or emoji", (KEY.match(/class="bb-maze-key"/g) || []).length === 2 && KEY.indexOf('class="bb-maze-start"') < KEY.indexOf('class="bb-maze-end"') && KEY.indexOf('class="bb-maze-start"') > 0 && !/<text|<img/.test(KEY) && !EMJ.test(KEY) && !/[▶★]/.test(KEY));
ok("the old maze fails this check (so the check sees the fault)", (() => { const O = load(SRC_OLDBOTH)._internal; return checkMaze(O.bbMaze(11, 12, 5, 32), 11, 12, 32).length >= 3 && /▶ = start/.test(O.bbMazeKey()); })());

// the notebooks themselves
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "📓 Closing Notebook"];
const ctxFor = (kid, name, grade, wk) => ({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: name, grade: grade, weekNum: "week" + wk, weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":10 AM" })))) }, extraPages: {} });
const KIDS = [["ben", "Benno", "2nd Grade", 1], ["cam", "Camila", "4th Grade", 0], ["dot", "Dorothea", "5th Grade", 1], ["sam", "Samira", "7th Grade", 1]];   // [, , , mazes in a week]
const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 16, 33];
const BYW = { 356: [11, 12, 32], 704: [25, 17, 28], 364: [15, 13, 24] };   // the three mazes the 📚 notebooks print, by drawing width
const mazes = (h) => String(h).match(/<svg class="bb-maze"[\s\S]*?<\/svg>/g) || [];
{
  const bad = []; let n = 0;
  for (const [kid, name, grade, want] of KIDS) for (const wk of WEEKS) {
    const o = NB.generate(kid, ctxFor(kid, name, grade, wk)), ms = mazes(o.student);
    if (ms.length !== want) bad.push([kid, wk, "mazes", ms.length]);
    if ((o.student.match(/= start/g) || []).length !== want || (o.student.match(/class="bb-maze-key"/g) || []).length !== want * 2) bad.push([kid, wk, "key lines"]);
    for (const svg of ms) { n++; const dim = BYW[+(svg.match(/ width="(\d+)"/) || [])[1]]; const b = dim ? checkMaze(svg, dim[0], dim[1], dim[2]) : ["unknown size"]; if (b.length) bad.push([kid, wk, b]); }
  }
  ok(n + " mazes in the 📚 notebooks (one a week in 1st–2nd, 5th–6th and 7th–8th since PAGETHINK, ten weeks): each mark in its square, each with its line", n === 30 && bad.length === 0, bad.slice(0, 4));
}

// ── (c) emojiToImages with a stand-in page ──────────────────────────────────────────────────────────
console.log("(c) emojiToImages leaves a drawing's text alone (stand-in page, no browser)");
const XH = "http://www.w3.org/1999/xhtml", SV = "http://www.w3.org/2000/svg", MM = "http://www.w3.org/1998/Math/MathML";
function standIn(src) {
  // three text nodes: page words, a letter in a drawing, page words in a box inside a drawing — each remembers what replaced it
  const mk = (name, ns, val) => { const par = { nodeName: name, namespaceURI: ns, got: null, replaceChild(f) { this.got = f; } }; return { nodeValue: val, parentNode: par }; };
  const nodes = [mk("DIV", XH, "🌟 Find your way"), mk("text", SV, "🌟"), mk("DIV", XH, "🎯 in a box"), mk("mtext", MM, "🌟"), mk("STYLE", XH, "🌟")];
  const frag = () => ({ kids: [], appendChild(c) { this.kids.push(c); } });
  const doc = { body: {}, head: { appendChild() {} }, documentElement: { outerHTML: "<html>OUT</html>" },
    createTreeWalker() { let i = -1; return { nextNode() { i++; this.currentNode = nodes[i]; return i < nodes.length; }, currentNode: null }; },
    createDocumentFragment: frag, createTextNode: (s) => ({ text: s }),
    createElement: (t) => ({ tag: t, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }) };
  const page = { createElement: () => ({ getContext: () => ({ fillText() {} }), toDataURL: () => "data:image/png;base64,AAAA" }) };
  const had = global.DOMParser; global.DOMParser = function () { this.parseFromString = () => doc; };
  let out; try { out = load(src, page)._internal.emojiToImages("<html><body>🌟</body></html>"); } finally { if (had === undefined) delete global.DOMParser; else global.DOMParser = had; }
  const swapped = (n) => !!(n.parentNode.got && n.parentNode.got.kids.some((k) => k.tag === "img"));
  return { out: out, swapped: nodes.map(swapped) };
}
{
  const a = standIn(SRC), b = standIn(SRC_OLDEMJ);
  ok("the page's own words are swapped for pictures, in a box inside a drawing too", a.out === "<!DOCTYPE html>\n<html>OUT</html>" && a.swapped[0] && a.swapped[2]);
  ok("a letter inside a drawing is left as it is; so is one in a math formula; a style sheet as before", !a.swapped[1] && !a.swapped[3] && !a.swapped[4], a.swapped);
  ok("minus the hook line the drawing's letter is swapped too (the fault)", b.swapped[0] && b.swapped[1] && !b.swapped[4], b.swapped);
  ok("with no browser page emojiToImages still does nothing", I.emojiToImages("<p>🌟</p>") === "<p>🌟</p>");
}

// ── (d) a real page: built with the emoji pictures on, then read again ───────────────────────────────────
(async () => {
  console.log("(d) built in a real browser page with the emoji pictures on, then read again");
  let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
  if (!pw) console.log("  (Playwright is not installed here — the real-page check is skipped)");
  else {
    let br = null; try { br = await pw.chromium.launch(); } catch (e) { br = null; console.log("  (no Chromium to launch here — the real-page check is skipped)"); }
    if (br) {
      try {
        // build in a real page (so emojiToImages is switched on), hand the finished pages back as text
        const build = async (src, jobs) => {
          const pg = await br.newPage();
          await pg.setContent("<!DOCTYPE html><html><head></head><body></body></html>");
          await pg.evaluate((T) => { window.haNbTypeOf = (k) => T[k] || ""; }, TYPES);
          await pg.addScriptTag({ content: src.replace(HOOK, T_HOOK) });
          const out = await pg.evaluate((jobs) => jobs.map((j) => j.html !== undefined ? window.HoweNotebooks._internal.emojiToImages(j.html) : window.HoweNotebooks.generate(j.kid, j.ctx).student), jobs);
          await pg.close(); return out;
        };
        // read a finished page again and measure each maze's marks against their squares
        const pg2 = await br.newPage({ viewport: { width: 900, height: 1200 } });
        const measure = async (html) => {
          await pg2.setContent(html, { waitUntil: "domcontentloaded" });
          return pg2.evaluate((BYW) => {
            const res = { pics: document.querySelectorAll("img.ha-emj").length, picsInDrawings: document.querySelectorAll("svg img").length, mazes: [], keys: 0 };
            document.querySelectorAll("div").forEach((d) => { if (!d.querySelector("div") && /= start/.test(d.textContent) && /= end/.test(d.textContent)) res.keys++; });
            document.querySelectorAll("svg.bb-maze").forEach((svg) => {
              const dim = BYW[svg.getAttribute("width")], r = svg.getBoundingClientRect(), bad = [];
              if (!dim) { res.mazes.push(["unknown size"]); return; }
              const k = r.width / (dim[0] * dim[2] + 4), px = dim[2] * k, x0 = r.left + 2 * k, y0 = r.top + 2 * k;
              const marks = [...svg.children].filter((e) => e.tagName.toLowerCase() !== "path");
              if (marks.length !== 2) bad.push("marks inside the drawing: " + marks.length);
              const sq = [[x0, y0], [x0 + (dim[0] - 1) * px, y0 + (dim[1] - 1) * px]];
              marks.slice(0, 2).forEach((m, i) => {
                const b = m.getBoundingClientRect(), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
                if (!(b.width > px * 0.25 && b.height > px * 0.25)) bad.push((i ? "end" : "start") + " cannot be seen");
                if (!(cx > sq[i][0] + px * 0.25 && cx < sq[i][0] + px * 0.75 && cy > sq[i][1] + px * 0.25 && cy < sq[i][1] + px * 0.75)) bad.push((i ? "end" : "start") + " is not in the middle of its square");
                if (m.namespaceURI === "http://www.w3.org/2000/svg" && m.tagName === "polygon" && !(b.left >= sq[i][0] && b.right <= sq[i][0] + px && b.top >= sq[i][1] && b.bottom <= sq[i][1] + px)) bad.push((i ? "end" : "start") + " runs out of its square");
              });
              const next = svg.nextElementSibling; if (next && next.tagName === "IMG") bad.push("a picture fell out under the maze");
              res.mazes.push(bad);
            });
            return res;
          }, BYW);
        };
        const jobs = []; for (const [kid, name, grade] of KIDS) for (const wk of [3, 16, 33]) jobs.push({ kid: kid, ctx: ctxFor(kid, name, grade, wk), want: KIDS.find((k) => k[0] === kid)[3] });
        const run = async (src) => { const pages = await build(src, jobs), bad = []; let n = 0, pics = 0, keys = 0;
          for (let i = 0; i < pages.length; i++) { const m = await measure(pages[i]); pics += m.pics; keys += m.keys; if (m.mazes.length !== jobs[i].want) bad.push([jobs[i].kid, "mazes", m.mazes.length]); if (m.picsInDrawings) bad.push([jobs[i].kid, "picture tags inside drawings", m.picsInDrawings]);
            m.mazes.forEach((b) => { n++; if (b.length) bad.push([jobs[i].kid, jobs[i].ctx.weekNum, b]); }); }
          return { n: n, pics: pics, keys: keys, bad: bad }; };
        const now = await run(SRC);
        ok("the emoji pictures really were switched on (" + now.pics + " pictures in the twelve notebooks)", now.pics > 200);
        ok(now.n + " mazes read again (four bands × three weeks): both marks inside the drawing, each in the middle of its own square", now.n === 15 && now.bad.length === 0, now.bad.slice(0, 4));
        ok("each maze still has its line saying which is the start and which is the end", now.keys === 15, now.keys);
        const was = await run(SRC_OLDBOTH);
        ok("main as it was fails the same check on every maze (so this test sees the fault)", was.n === 15 && was.bad.length >= 15 && was.bad.every((b) => J(b).indexOf("a picture fell out under the maze") > 0), [was.n, was.bad.length, was.bad[0]]);
        const half = await run(SRC_OLDMAZE);
        ok("the old maze with the new emojiToImages: the letters stay in their squares (no later drawing breaks this way)", half.n === 15 && half.bad.length === 0, half.bad.slice(0, 3));
        // a drawing with an emoji in its text, and page words beside it
        const DRAW = '<!DOCTYPE html><html><head></head><body><div id="w">🌟 words</div><svg id="d" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="none"/><text x="50" y="50">🌟</text><circle id="after" cx="80" cy="80" r="5"/></svg><p id="p">after</p></body></html>';
        const look = async (src) => { const [h] = await build(src, [{ html: DRAW }]); await pg2.setContent(h); return pg2.evaluate(() => ({ kids: [...document.getElementById("d").children].map((e) => e.tagName.toLowerCase()).join(","), t: (document.querySelector("#d text") || {}).textContent || "", word: document.querySelectorAll("#w img.ha-emj").length, loose: document.querySelectorAll("body > img").length })); };
        const d1 = await look(SRC), d0 = await look(SRC_OLDEMJ);
        ok("a drawing with an emoji in its text keeps it after the page is read again; the words beside it are swapped", d1.kids === "rect,text,circle" && d1.t === "🌟" && d1.word === 1 && d1.loose === 0, d1);
        ok("minus the hook line the same drawing breaks: the picture and what came after it fall out", d0.kids !== "rect,text,circle" && d0.loose >= 1, d0);
      } finally { await br.close(); }
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
