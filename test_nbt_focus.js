// 🔍 NBTFOCUS (Andrew's ask 2026-12-11, from Melanie: 3D's writing on his tablet notebook is too small; "I like how it looks" —
// each section zoomed in, then on to the next one in order). Close up on the tablet notebook: the page holder is blown up and the
// stage scrolled to one section at a time; nothing is redrawn, nothing a notebook prints or sends changes. Per kid
// notebookSettings/<kid>/nbFocus (Mom only, one field). Run: node test_nbt_focus.js
//   • the block: markers, parses, no kid names, one targeted write, Mom only, ?dryrun=1 inert
//   • the hooks: nbtFitAll / nbtShowPage / the bar / the Today list / the ink canvas / the Customize switch — each typeof-guarded
//   • nbtFocusSteps (pure): every stop between the whole-page size and 3.2×; a half-width card about 2× on an upright tablet;
//     thin neighbours share a stop; a tall section is sliced top to bottom with no gap
//   • Chromium (skipped without Playwright): every page of five real notebooks splits into 2+ sections inside the page, every
//     writing spot sits inside a section, and on a 800×1100 tablet stage every writing spot is drawn bigger than on the whole
//     page; the real nbtFocusFit + nbtPt: every stop is wholly on screen and a touch lands where it shows, in page units
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d ? "  → " + d : "")); } }
const fnOf = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) return ""; let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}" && --d === 0) return s.slice(s.lastIndexOf("\n", i) + 1, k + 1); } return ""; };

console.log("the block");
const bs = src.indexOf("// NBTFOCUS_START"), be = src.indexOf("// NBTFOCUS_END");
const blk = src.slice(bs, be);
ok(bs > 0 && be > bs && src.split("// NBTFOCUS_START").length === 2 && src.split("// NBTFOCUS_END").length === 2, "NBTFOCUS block found, once");
try { new Function(blk); ok(true, "block parses as JavaScript"); } catch (e) { ok(false, "block parses as JavaScript", e.message); }
ok(!/\b(lincoln|ellis|lucy|julian|caleb|taylor|makenzie|zuri)\b/i.test(blk.replace(/Andrew's ask|Melanie|3D's/g, "")), "no kid names in the code — same code serves every family");
ok(blk.indexOf("\u{1F500}") < 0, "no 🔀");
ok(/function nbtFocusSetPref\(kid,on\)\{\s*if\(!momHere\(\)\) return;/.test(blk), "the switch: Mom only");
const writes = blk.match(/db\.ref\([^)]*\)\.(set|update|remove)\(/g) || [];
ok(writes.length === 1 && writes[0] === 'db.ref("notebookSettings/"+kid+"/nbFocus").set(', "one write in the block: notebookSettings/<kid>/nbFocus", writes.join(" | "));
ok(blk.indexOf('if(db&&!_dryRun()) db.ref("notebookSettings/"+kid+"/nbFocus").set(on?true:null)') > 0, "…only when db && !_dryRun(); off removes the field");
ok(/_preserveUI\(\(\)=>renderNotebook\(el\)\)/.test(blk), "the switch redraws the Notebook tab in place (keeps its scroll)");
ok(/function nbtFocusOn\(\)\{[\s\S]*?if\(v\.focus==null\) v\.focus=\(!v\.ans&&nbtFocusPref\(v\.kid\)\);/.test(blk), "the kid's setting opens Close up — never with Mom's answer-key pane");
ok(nbSrc.indexOf("nbFocus") < 0 && nbSrc.indexOf("NBTFOCUS") < 0 && fnOf(src, "haNbContext").indexOf("nbFocus") < 0 && fnOf(src, "nbtSend").indexOf("Focus") < 0,
  "notebooks.js, the build context and the tablet send know nothing of Close up");

console.log("the hooks");
const has = (s, name) => ok(src.indexOf(s) > 0, name);
has('function nbtFitAll(){\n  if(typeof nbtFocusOn==="function"&&nbtFocusOn()){ nbtFocusFit(); nbtTodayFitCheck(); return; }', "nbtFitAll hands the stage to Close up (guarded)");
ok(/nbtAcDraw\(\);[^\n]*\n  if\(typeof nbtFocusOn==="function"&&nbtFocusOn\(\)\) nbtFocusFit\(\);[^\n]*\n  nbtBarRender\(\);/.test(fnOf(src, "nbtShowPage")), "a page turn lays out the new page's sections");
const bar = fnOf(src, "nbtBarRender");
ok(bar.indexOf('const fo=(typeof nbtFocusOn==="function")&&nbtFocusOn();') > 0 && bar.indexOf('btn("◀",fo?"nbtFocusGo(-1)":"nbtGo(-1)")') > 0 && bar.indexOf('btn("▶",fo?"nbtFocusGo(1)":"nbtGo(1)")') > 0, "the bar's ◀ ▶ step through sections in Close up, pages otherwise");
ok(bar.indexOf('(typeof nbtFocusBtn==="function"?nbtFocusBtn(v,btn):"")') > 0, "the bar carries the Close up / Whole page button");
ok(fnOf(src, "nbtTodayRender").indexOf('||(typeof nbtFocusOn==="function"&&nbtFocusOn())){ el.style.display="none"; el.innerHTML=""; return; }') > 0, "the Today list is put away in Close up");
const fc = fnOf(src, "nbtFitCanvas");
ok(/let dpr=Math\.min\(window\.devicePixelRatio\|\|1,2\.5\);\s*if\(r\.width\*r\.height\*dpr\*dpr>8e6\) dpr=Math\.sqrt\(8e6\/\(r\.width\*r\.height\)\);/.test(fc), "the ink canvas stays under 8 M pixels when the page is blown up");
ok(fnOf(src, "nbtSegHtml").indexOf('((mode==="tablet"&&typeof nbtFocusSegHtml==="function")?nbtFocusSegHtml(kid):"")') > 0, "the Customize card's switch shows for a tablet kid only");

console.log("the stops (pure)");
const P = new Function(blk.replace(/^const /gm, "var ") + "\nreturn {nbtFocusSteps, NBTF_KMAX, NBTF_MOST};")();
const fitK = (sw) => Math.min(Math.max(200, sw - 20) / 816, 1.6);
for (const [sw, sh] of [[800, 1100], [1280, 700], [600, 900], [1100, 1300]]) {
  const blocks = [{ x: 40, y: 30, w: 736, h: 120 }, { x: 40, y: 170, w: 350, h: 300 }, { x: 420, y: 170, w: 356, h: 300 }, { x: 40, y: 490, w: 736, h: 540 }];
  const S = P.nbtFocusSteps(blocks, sw, sh);
  ok(S.length >= 4 && S.every((s) => s.k >= fitK(sw) - 1e-9 && s.k <= P.NBTF_KMAX + 1e-9), sw + "×" + sh + ": " + S.length + " stops, each between the whole-page size and 3.2×", S.map((s) => s.k.toFixed(2)).join(","));
  ok(S.every((s) => s.w * s.k <= sw + 1 || s.k === fitK(sw)), sw + "×" + sh + ": a stop's width fits the screen");
  const half = S.find((t) => t.x <= 215 && t.x + t.w >= 215 && t.y <= 320 && t.y + t.h >= 320);
  ok(half && half.k >= Math.min(1.8 * fitK(sw), P.NBTF_KMAX, 0.95 * sh / 320, 0.95 * sw / 370), sw + "×" + sh + ": a half-width card comes out " + (half ? (half.k / fitK(sw)).toFixed(1) : "?") + "× the whole-page size");
  const tall = S.filter((t) => t.slice);
  if (tall.length) {
    let gap = false; for (let i = 1; i < tall.length; i++) if (tall[i].y > tall[i - 1].y + tall[i - 1].h + 0.5) gap = true;
    ok(!gap && tall.every((t, i) => !i || t.y > tall[i - 1].y) && Math.max(...tall.map((t) => t.y + t.h)) >= 1040 - 1, sw + "×" + sh + ": the tall section is shown in " + tall.length + " slices, top to bottom, no gap");
  }
}
// neighbours that show just as big share a stop; a small card beside a wide one does not
{ const S = P.nbtFocusSteps([{ x: 0, y: 0, w: 816, h: 60 }, { x: 36, y: 70, w: 744, h: 60 }, { x: 36, y: 140, w: 744, h: 50 }, { x: 36, y: 200, w: 350, h: 200 }], 800, 1100);
  ok(S.length === 2 && S[0].h > 180 && S[1].w < 400, "three thin full-width rows are one stop; the half-width card after them is its own", JSON.stringify(S.map((t) => [Math.round(t.y), Math.round(t.w), Math.round(t.h)]))); }
ok(P.nbtFocusSteps([], 800, 1100).length === 1 && P.nbtFocusSteps([], 800, 1100)[0].k === fitK(800), "no sections (a covered page): one stop, the whole page");

(async () => {
  let pw = null;
  try { pw = require("playwright"); } catch (e) { try { pw = require(path.join(require("child_process").execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(), "playwright")); } catch (e2) {} }
  let browser = null;
  if (!pw) console.log("Chromium — SKIPPED (Playwright not installed)");
  else { try { browser = await pw.chromium.launch(); } catch (e) { console.log("Chromium — SKIPPED: " + e.message.split("\n")[0]); } }
  if (browser) {
    console.log("Chromium: real notebooks");
    global.window = {}; eval(nbSrc); const NB = window.HoweNotebooks;
    const dates = { monday: "November 9, 2026", tuesday: "November 10, 2026", wednesday: "November 11, 2026", thursday: "November 12, 2026", friday: "November 13, 2026" };
    const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), mi = (s, a) => a.map((p) => ({ subject: s, prompt: String(p), tier: "daily" }));
    const items = [].concat(mi("Letters", AZ), mi("Numbers", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), mi("Shapes", ["Circle", "Square", "Triangle"]));
    const ctx = (e) => Object.assign({ weekNum: "week30", weekDates: "Nov 9–13, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, nbPageTags: true, bindingMargin: false }, e || {});
    const prep = fnOf(src, "nbtPrepDoc"), pages = fnOf(src, "nbtPages");
    const fns = ["nbtFocusBlocks", "nbtFocusSteps", "nbtFocusStepsAt"].map((n) => fnOf(blk, n)).join("\n") + "\nvar NBTF_KMAX=3.2, NBTF_MOST=8;\n" + prep + "\n" + pages;
    const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
    for (const [kid, e, label] of [["julian", {}, "Pre-K (Julian's look)"], ["d3", { notebookTheme: "dino" }, "Pre-K dinosaurs (3D's kind)"], ["lucy", {}, "1st grade"], ["ellis", {}, "4th grade"], ["lincoln", {}, "6th grade"]]) {
      const o = NB.generate(kid, ctx(e));
      await page.setContent(o.student.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, ""));
      const r = await page.evaluate((code) => {
        (0, eval)(code); nbtPrepDoc(document);
        const out = [];
        nbtPages(document).forEach((pg, i) => {
          nbtPages(document).forEach((q) => q.classList.remove("nbt-on")); pg.classList.add("nbt-on");
          const P = pg.getBoundingClientRect(), B = nbtFocusBlocks(pg);
          const lines = Array.prototype.map.call(pg.querySelectorAll(".write-line,.write-line-sm,.nt-trace,.hwt-line,.draw-box"), (l) => { const r = l.getBoundingClientRect(); return { x: r.left - P.left + r.width / 2, y: r.top - P.top + r.height / 2, w: r.width }; }).filter((l) => l.w > 4);
          const inside = (l) => B.some((b) => l.x >= b.x - 1 && l.x <= b.x + b.w + 1 && l.y >= b.y - 1 && l.y <= b.y + b.h + 1);
          const S = nbtFocusSteps(B, 800, 1100), fitK = Math.min(780 / 816, 1.6);
          const lineK = lines.map((l) => { const s = S.find((s) => l.x >= s.x && l.x <= s.x + s.w && l.y >= s.y && l.y <= s.y + s.h); return s ? s.k : 0; });
          out.push({ i: i + 1, n: B.length, inPage: B.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= P.width + 1 && b.y + b.h <= P.height + 1),
            stops: S.length, lines: lines.length, lost: lines.filter((l) => !inside(l)).length, bigger: lineK.filter((k) => k > fitK * 1.2).length });
        });
        return out;
      }, fns);
      const few = r.filter((p) => p.n < 2), out = r.filter((p) => !p.inPage), lost = r.filter((p) => p.lost);
      const L = r.reduce((a, p) => a + p.lines, 0), Bg = r.reduce((a, p) => a + p.bigger, 0);
      ok(r.length > 5 && !few.length && !out.length, label + ": all " + r.length + " pages split into 2+ sections inside the page (" + r.map((p) => p.n).join(",") + ")", few.concat(out).map((p) => "p" + p.i).join(" "));
      const most = Math.max(...r.map((p) => p.stops));
      ok(most <= 8, label + ": on an 800×1100 tablet a page is at most " + most + " stops (" + r.map((p) => p.stops).join(",") + ")");
      ok(!lost.length, label + ": every writing line (" + L + ") is inside a section", lost.map((p) => "p" + p.i + ":" + p.lost).join(" "));
      ok(L > 0 && (/Pre-K/.test(label) ? Bg / L >= 0.8 : Bg > 0), label + ": on an 800-wide tablet, " + Bg + " of " + L + " writing spots are drawn at least 1.2× bigger than on the whole page" + (/Pre-K/.test(label) ? " (Pre-K: 80% or more)" : " (full-width lines stay page-width)"));
    }

    console.log("Chromium: the real viewer layout + touch mapping");
    const o = NB.generate("d3", ctx({ notebookTheme: "dino" }));
    const vw = await browser.newPage({ viewport: { width: 800, height: 1180 } });
    await vw.setContent('<div id="nbt-stage" style="width:800px;height:1100px;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:10px;box-sizing:border-box"><div id="nbt-hold" style="position:relative;line-height:0;overflow:hidden;width:816px;height:1056px;flex:none"><iframe id="nbt-doc" style="position:absolute;left:0;top:0;width:816px;height:1056px;border:0;transform-origin:0 0"></iframe><canvas id="nbt-ink" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div></div>');
    const viewer = ["nbtFocusBlocks", "nbtFocusSteps", "nbtFocusStepsAt", "nbtFocusFit", "nbtFocusUnset", "nbtFocusWhere"].map((n) => fnOf(blk, n)).join("\n") + "\nvar NBTF_KMAX=3.2, NBTF_MOST=8;\n" + prep + "\n" + pages + "\n" + fnOf(src, "nbtFitCanvas") + "\n" + fnOf(src, "nbtPt") + "\nfunction nbtPaint(){}";
    const res = await vw.evaluate(async ([code, html]) => {
      (0, eval)(code);
      const fr = document.getElementById("nbt-doc");
      await new Promise((r) => { fr.onload = r; fr.srcdoc = html; });
      nbtPrepDoc(fr.contentDocument);
      const pg = nbtPages(fr.contentDocument);
      pg[1].classList.add("nbt-on");
      window.nbtView = { page: 2, n: pg.length, fStep: 0, ready: true, focus: true };
      const out = [];
      nbtFocusFit();
      const S = nbtView._fSteps, st = document.getElementById("nbt-stage"), cv = document.getElementById("nbt-ink");
      for (let i = 0; i < S.length; i++) {
        nbtView.fStep = i; nbtFocusFit();
        const s = S[i], sr = st.getBoundingClientRect();
        const cx = sr.left + st.clientWidth / 2, cy = sr.top + st.clientHeight / 2;
        const p = nbtPt({ clientX: cx, clientY: cy }, cv);
        // where the middle of the screen is on the page, from the scroll alone; and is the stop wholly on screen?
        const ex = (st.scrollLeft + st.clientWidth / 2) / s.k, ey = (st.scrollTop + st.clientHeight / 2) / s.k;
        const vis = s.x * s.k >= st.scrollLeft - 1 && (s.x + s.w) * s.k <= st.scrollLeft + st.clientWidth + 1 && s.y * s.k >= st.scrollTop - 1 && (s.y + s.h) * s.k <= st.scrollTop + st.clientHeight + 1;
        out.push({ k: s.k, px: p[0] * 816, py: p[1] * 1056, sx: ex, sy: ey, vis, cw: cv.width, ch: cv.height, hw: document.getElementById("nbt-hold").clientWidth });
      }
      nbtFocusUnset();
      return { out, where: (nbtView.fStep = 1, nbtFocusWhere(nbtView)), overflow: st.style.overflow };
    }, [viewer, o.student.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "")]);
    const far = res.out.filter((s) => Math.abs(s.px - s.sx) > 2 || Math.abs(s.py - s.sy) > 2);
    ok(res.out.length >= 2 && res.out.every((s) => s.vis), "every stop is wholly on screen (" + res.out.map((s) => s.k.toFixed(2) + "×").join(" ") + ")");
    ok(!far.length, "a touch lands where it shows on the page, in page units, at every stop",
      far.map((s) => [s.px.toFixed(0), s.sx.toFixed(0), s.py.toFixed(0), s.sy.toFixed(0)].join("/")).join(" "));
    ok(res.out.every((s) => s.cw * s.ch <= 8e6 + 5000 && Math.abs(s.hw - Math.round(816 * s.k)) <= 1), "the holder is the stop's size; the ink canvas stays under 8 M pixels");
    ok(res.where === "Part 2 of " + res.out.length + " · " && res.overflow === "auto", "the bar says Part 2 of N; Whole page gives the stage its scroll back");
    await browser.close();
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("  ✗ crashed: " + (e && e.stack || e)); process.exit(1); });
