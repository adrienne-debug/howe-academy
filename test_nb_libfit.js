// 📐 The 📚 library notebooks' pages stay on the paper (LIBPAGEFIT; Andrew 2026-12-23: "go on all", to "Fix the squashed box on the
// daily page, and add shrink-to-fit like Pre-K/K has"; found by the 1st–2nd readiness check of 2026-12-21: on a day with a
// picture puzzle and the sight word, "Something I learned today" was squeezed to about 18 px and spilled behind the closing card).
// Run: node test_nb_libfit.js        (runs the pages in Chrome, headless, when one is on this machine: CHROME_BIN, else Google
//                                     Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip that half)
// What this checks:
//   • one marked block in notebooks.js + one guarded hook line in generate; cut out → every notebook the old one
//   • off a browser (here, in Node): no script and no font names are added to any notebook; a child's own notebook, the starter
//     and a Pre-K look are byte for byte what they were; a library notebook differs only in the learned box and the closing box
//   • the learned box: never smaller than its title and one line, nothing drawn outside it, the drawing left out when small
//   • in Chrome, a 1st grader with sight words and both daily questions, 16 weeks in a row:
//       – without the block, some day's learned box really is squashed and spills (the bug);
//       – with it, no learned box is under its smallest size and nothing spills out of one;
//       – a library notebook carries the shrink rule once and names its fonts; the pages that run off are shrunk (90–98%) and,
//         measured again with the test's own ruler, nothing on any page is cut; a page that fit is not touched;
//       – opened by itself (👁 Look / 🖨 Print) the notebook fits its own pages;
//       – a 7th grader's library notebook carries the rule too, and with nothing cut nothing is touched.
// Names, words and cards in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const nbFile = path.join(__dirname, "notebooks.js"), src = require("./test_fixtures/nb_trail_out.js").nb(fs.readFileSync(nbFile, "utf8"));   // 🐴 NBTRAIL (2026-12-28, test_nb_trail.js) asks this rule by name
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 800) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };

console.log("the block");
const S = "  // LIBPAGEFIT_START", E = "  // LIBPAGEFIT_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIBPAGEFIT_START") && once(src, "// LIBPAGEFIT_END"), "one LIBPAGEFIT block, marked start and end");
ok(A === src.indexOf("  // NB_AUTOFIT_END\n") + "  // NB_AUTOFIT_END\n".length, "it sits right under the shrink-to-fit rule it reuses");
const block = src.slice(A, B);
const HOOK = '    if (out && g && g.lib && typeof lbfDoc === "function") out = lbfDoc(out);   // LIBPAGEFIT: a 📚 library notebook fits its own pages too\n';
const FONTLINE = '      var need = String((doc.documentElement && doc.documentElement.getAttribute("data-nb-fonts")) || "NoTears,Nunito").split(",");   // LIBPAGEFIT: a notebook may name its own fonts; none named = the Pre-K / K pair\n';
const oldSrc = (src.slice(0, A) + src.slice(B + E.length)).replace(HOOK, "");
ok(once(src, HOOK) && once(src, FONTLINE) && !/lbf|LBF|LIBPAGEFIT/.test(oldSrc.replace(FONTLINE, "")), "one hook line in generate (guarded) and one line in the rule's font check; nothing else outside the block");
ok(!/🔀/.test(block) && !/https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage|window\./.test(block), "no 🔀, no outside address, no child's or family's name, no storage");
ok(/2026-12-23/.test(block) && /go on all/.test(block), "the block cites the ask and its date");

const load = (code, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", code)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const READ = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/read_and_answer.json"), "utf8")), NUM = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/number_thinking.json"), "utf8")), REA = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/reasoning.json"), "utf8"));
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "⭐ Mastery Drills", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const SIGHT = ["after", "again", "an", "any", "as"].map((w, i) => ({ id: "sw" + i, subject: "Sight Words", prompt: w, status: "introduction", tier: "daily", drop_count: 0, recentMiss: 0 }));
const ladFor = (N, lv, cur, wk) => { const L = N.ladders, o = {}, T = { reading: READ, number: NUM, reasoning: REA };
  Object.keys(T).forEach((k) => { const st = { on: true, lv: lv, opt: false, cur: (cur || {})[k] || null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, wk, L.perWeek[k]) }); }); return o; };
const ctxFor = (N, kid, grade, lv, wk, cur, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week" + wk, weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], ladders: lv ? ladFor(N, lv, cur, wk) : null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");

console.log("off a browser");
{
  const own = Object.keys(NB.GENERATORS).map((k) => [k, "", null, {}]).concat([["zed", "1st Grade", null, {}], ["zed", "Pre-K", null, { notebookTheme: Object.keys(NB.themes)[0] }], ["zara", "4th Grade", "g4", {}]]);
  const diff = own.filter(([kid, g, lv, x]) => { let a, b; try { a = both(NB.generate(kid, ctxFor(NB, kid, g, lv, 16, null, x))); b = both(OLD.generate(kid, ctxFor(OLD, kid, g, lv, 16, null, x))); } catch (e) { a = "threw " + e.message; b = ""; } return a !== b; });
  ok(own.length >= 6 && !diff.length, own.length + " notebooks that are not library notebooks (each child's own, the starter, a Pre-K look, 🤖 4th grade): byte for byte as before", diff.map((d) => d[0]));
  const LIBS = [["ben", "1st Grade", "g1", { masteryItems: SIGHT }], ["cy", "3rd Grade", "g3", {}], ["dee", "5th Grade", "g5", {}], ["sam", "7th Grade", "g78", {}]];
  const un = (h) => h.replace(/<div class="lbf-learn" style="flex:1;min-height:\d+px;overflow:hidden;container:lbf \/ size;/g, '<div style="flex:1;min-height:0;').replace(/<div class="lbf-draw" style="flex:1;min-height:0;overflow:hidden;/g, '<div style="flex:1;min-height:90px;')
    .replace(/<style>@container lbf \(max-height:\d+px\)\{\.lbf-draw\{display:none!important\}\}<\/style>/g, "").replace(/<div class="lbf-card" style="/g, '<div style="')
    // 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): a 1st grader's wide writing lines step down to the regular size when the learned box is short. That rule sits inside the learned box and only exists when the box can be measured, so it goes with the box.
    .replace(/<style>@container lbf \(max-height:\d+px\)\{\.lbf-learn \.ygp-line\{[^}]*\}\}<\/style>/g, "");
  let seen = 0; const bad = [];
  LIBS.forEach(([kid, g, lv, x]) => { let n, o; try { n = NB.generate(kid, ctxFor(NB, kid, g, lv, 16, null, x)); o = OLD.generate(kid, ctxFor(OLD, kid, g, lv, 16, null, x)); } catch (e) { bad.push(kid + " threw " + e.message); return; }
    if (/nb-autofit|data-nb-fonts/.test(n.student + n.parent)) bad.push(kid + ": a script or font names off a browser");
    if (n.parent !== o.parent) bad.push(kid + ": the parent copy changed");
    const days = (n.student.match(/<div class="lbf-learn"/g) || []).length; seen += days;
    if (n.student === o.student) bad.push(kid + ": nothing changed");
    // the old page, with only the ruled lines' own smallest height put back for the older bands (it is in the learned box alone)
    const ruled = (x) => x.replace(/(<div style="flex:1;min-height:)\d+(?:px)?(;background:repeating-linear-gradient)/g, "$1@$2");
    const same = ruled(un(n.student)) === ruled(o.student);
    if (!same) bad.push(kid + ": more than the learned box and the closing box changed"); });
  ok(!bad.length && seen >= 8, "4 library notebooks (1st, 3rd, 5th, 7th): no script, the parent copy untouched, and in the child's copy only the learned box and the closing box differ", bad.slice(0, 4));
  const h = NB.generate("ben", ctxFor(NB, "ben", "1st Grade", "g1", 16, null, { masteryItems: SIGHT })).student;
  const m = /<div class="lbf-learn" style="flex:1;min-height:(\d+)px;overflow:hidden;container:lbf \/ size;/.exec(h), q = /@container lbf \(max-height:(\d+)px\)\{\.lbf-draw\{display:none!important\}\}/.exec(h);
  ok(m && +m[1] >= 60 && +m[1] <= 80 && q && +q[1] > +m[1] + 60, "1st–2nd: the box is at least its title and one line tall (" + (m && m[1]) + " px), hides what runs past it, and leaves the drawing out under " + (q && q[1]) + " px", [m && m[1], q && q[1]]);
  ok((h.match(/<div class="lbf-card" style="/g) || []).length === 5, "each daily page's closing box carries the name the rule's box check knows (5 days)");
}

(async function () {
  const chrome = process.env.CHROME_BIN || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p)) || "";
  if (process.env.NO_CHROME) console.log("the pages, in Chrome — SKIPPED (NO_CHROME is set)");
  else if (!chrome || !fs.existsSync(chrome)) console.log("the pages, in Chrome — SKIPPED (no Chrome found; set CHROME_BIN)");
  else {
    console.log("the pages, in Chrome");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-libfit-")), oldFile = path.join(dir, "old.js"), page = path.join(dir, "run.html");
    fs.writeFileSync(oldFile, oldSrc);
    // an independent ruler (not the rule's own): per page, the furthest any words or box run past the page or a hiding box on it,
    // the learned box's height, and how far anything of the learned box is drawn outside it
    const RULER = function (doc) {
      return Array.prototype.map.call(doc.querySelectorAll(".page"), function (pg) {
        var pr = pg.getBoundingClientRect(), over = 0, lab = pg.previousElementSibling;
        var clip = function (el) { var c = { r: pr.right, b: pr.bottom }, a = el; while (a && a !== pg.parentElement) { var cs = getComputedStyle(a); if (cs.overflow !== "visible" || cs.overflowY !== "visible") { var r = a.getBoundingClientRect(); c.b = Math.min(c.b, r.bottom); c.r = Math.min(c.r, r.right); } a = a.parentElement; } return c; };
        var tw = doc.createTreeWalker(pg, 4), t;
        while ((t = tw.nextNode())) { if (!t.nodeValue.trim() || /^(STYLE|SCRIPT)$/.test(t.parentElement.nodeName)) continue; var ps = getComputedStyle(t.parentElement); if (ps.display === "none" || ps.visibility === "hidden") continue;
          var c = clip(t.parentElement), rg = doc.createRange(); rg.selectNodeContents(t);
          Array.prototype.forEach.call(rg.getClientRects(), function (r) { if (r.width < 1 || r.height < 1) return; over = Math.max(over, r.right - c.r, (r.bottom - c.b) - r.height * 0.25); }); }
        var body = pg.querySelector(".body"), br = body ? body.getBoundingClientRect() : null;
        // every bordered box in the page's middle: its bottom edge against the middle's own
        if (body) Array.prototype.forEach.call(body.children, function (el) { var r = el.getBoundingClientRect(), cs = getComputedStyle(el); if (r.height < 4 || cs.borderBottomWidth === "0px") return; over = Math.max(over, r.bottom - br.bottom - 1); });
        var learn = null, spill = 0;
        Array.prototype.forEach.call(pg.querySelectorAll("div"), function (el) { var f = el.firstElementChild; if (!f || f.children.length || !/^Something I learned/.test(f.textContent || "")) return;
          var r = el.getBoundingClientRect(); learn = Math.round(r.height);
          Array.prototype.forEach.call(el.querySelectorAll("div"), function (k) { var kr = k.getBoundingClientRect(), ks = getComputedStyle(k); if (kr.height < 1 || ks.display === "none") return; var a = k.parentElement, hid = false; while (a && a !== el.parentElement) { if (getComputedStyle(a).overflow !== "visible") hid = true; a = a.parentElement; } if (!hid) spill = Math.max(spill, kr.bottom - r.bottom); }); });
        return { name: lab ? lab.textContent.trim() : "", over: Math.round(over * 10) / 10, fit: body ? body.getAttribute("data-nb-fit") : null, learn: learn, spill: Math.round(spill) }; });
    }.toString();
    const RUN = function () {
      var DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
      var TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "⭐ Mastery Drills", "📓 Closing Notebook"];
      var tasksFor = function (kid) { return [].concat.apply([], Object.keys(DATES).map(function (d) { return TITLES.map(function (t, i) { return { who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }; }); })); };
      var SIGHT = ["after", "again", "an", "any", "as"].map(function (w, i) { return { id: "sw" + i, subject: "Sight Words", prompt: w, status: "introduction", tier: "daily", drop_count: 0, recentMiss: 0 }; });
      var draw = function (html, runScripts) { return new Promise(function (res) { var f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-12000px;top:0;width:1000px;height:1300px;border:0;visibility:hidden";
        f.onload = function () { var d = f.contentDocument; d.fonts.ready.then(function () { setTimeout(function () { var r = RULER(d); f.remove(); res(r); }, runScripts ? 900 : 80); }); };
        f.srcdoc = runScripts ? html : html.replace(/<script id="nb-autofit">[\s\S]*?<\/script>/, ""); document.body.appendChild(f); }); };
      var week = function (N, kid, grade, lv, wk, cur, items) { var L = N.ladders, lad = {}, T = { reading: LAD.read, number: LAD.num, reasoning: LAD.rea };
        Object.keys(T).forEach(function (k) { var st = { on: true, lv: lv, opt: false, cur: cur[k] || null, days: null, wf: null }; lad[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, wk, L.perWeek[k]) }); });
        var o = N.generate(kid, { nbKidName: "Kid", kidName: "Kid", grade: grade, weekNum: "week" + wk, weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: items, units: [], ladders: lad });
        if (o.readingCursor) cur.reading = o.readingCursor; if (o.numberLadderCursor) cur.number = o.numberLadderCursor; if (o.reasoningLadderCursor) cur.reasoning = o.reasoningLadderCursor;
        return o.student; };
      return (async function () { var res = [], fit = NBS["new"].autoFitHtml, curN = {}, curO = {};
        for (var wk = 1; wk <= 16; wk++) {
          var hn = week(NBS["new"], "ben", "1st Grade", "g1", wk, curN, SIGHT), ho = week(NBS.old, "ben", "1st Grade", "g1", wk, curO, SIGHT);
          var o = { tag: "1st · week " + wk, scripts: (hn.match(/<script id="nb-autofit">/g) || []).length, fonts: /<html data-nb-fonts="DM Sans,Fraunces"/.test(hn), oldScripts: (ho.match(/id="nb-autofit"/g) || []).length };
          o.old = await draw(ho, false); o.before = await draw(hn, false);
          var r = await fit(hn); o.answer = r ? { fitted: r.fitted, tight: r.tight, same: r.html === hn } : null;
          if (r) { o.after = await draw(r.html, false); if (r.fitted.length && !res.some(function (x) { return x.self; })) o.self = await draw(hn, true);
            o.onlyBodies = r.html.replace(/(<div class="body lb-b") style="[^"]*" data-nb-fit="\d+"/g, "$1").length <= hn.length; }
          res.push(o); }
        var h7 = week(NBS["new"], "sam", "7th Grade", "g78", 3, {}, []), r7 = await fit(h7);
        res.push({ tag: "7th", scripts: (h7.match(/<script id="nb-autofit">/g) || []).length, fonts: /<html data-nb-fonts="DM Sans,Fraunces"/.test(h7), answer: r7 ? { fitted: r7.fitted, tight: r7.tight, same: r7.html === h7 } : null, before: await draw(h7, false) });
        res.push({ tag: "frames", frames: document.querySelectorAll("iframe").length });
        return res; })();
    }.toString();
    const jf = (f) => fs.readFileSync(path.join(__dirname, "ladders", f), "utf8");
    fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><body><pre id="out">PENDING</pre><script>var LAD={read:' + jf("read_and_answer.json") + ",num:" + jf("number_thinking.json") + ",rea:" + jf("reasoning.json") + '};var TYPES={ben:"lib12",sam:"lib78"};window.haNbTypeOf=function(k){return TYPES[k]||"";};</script>' +
      '<script src="file://' + oldFile + '"></script><script>var NBS={old:window.HoweNotebooks};</script><script src="file://' + nbFile + '"></script><script>NBS["new"]=window.HoweNotebooks;\nvar RULER=' + RULER + ";\n(" + RUN + ")().then(function(r){document.getElementById('out').textContent='RESULT'+JSON.stringify(r)+'ENDRESULT';})" +
      ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e&&e.stack||e)})+'ENDRESULT';});\n</script>");
    const res = await new Promise((resolve) => {
      const p = cp.spawn(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--window-size=1100,1400",
        "--virtual-time-budget=36000000", "--dump-dom", "file://" + page], { stdio: ["ignore", "pipe", "ignore"] });
      let buf = ""; p.stdout.on("data", (d) => { buf += d; });
      const t = setTimeout(() => { try { p.kill(); } catch (e) {} }, 540000);
      p.on("close", () => { clearTimeout(t); const m = /RESULT([\s\S]*?)ENDRESULT/.exec(buf); let r = null; try { r = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {} resolve(r); });
    });
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    if (!Array.isArray(res)) ok(false, "the Chrome run finished", res && res.error);
    else {
      const wk = res.filter((r) => /^1st/.test(r.tag)), g7 = res.filter((r) => r.tag === "7th")[0] || {}, fr = res.filter((r) => r.tag === "frames")[0] || {};
      if (wk.every((r) => r.answer === null)) console.log("  (the notebook's fonts did not load on this machine, so the rule gave no answer — the measuring half is SKIPPED)");
      else {
        const daily = (list) => list.filter((p) => /Daily page$/.test(p.name));
        const squashed = wk.reduce((a, r) => a + daily(r.old).filter((p) => p.learn !== null && p.learn < 40 && p.spill > 10).length, 0);
        ok(wk.length === 16 && squashed >= 2, "without the block, 16 weeks: on " + squashed + " days the learned box is squashed under 40 px and spills out below itself (the bug)", squashed);
        const small = [].concat.apply([], wk.map((r) => daily(r.before).filter((p) => p.learn !== null && (p.learn < 60 || p.spill > 1)).map((p) => r.tag + " " + p.name + " " + p.learn + "/" + p.spill)));
        ok(!small.length && wk.every((r) => daily(r.before).length === 5 && daily(r.before).every((p) => p.learn !== null)), "with it, on all 80 daily pages the learned box is at least its title and a line tall, and nothing of it is drawn outside it", small.slice(0, 4));
        ok(wk.every((r) => r.scripts === 1 && r.fonts && r.oldScripts === 0) && g7.scripts === 1 && g7.fonts, "in a browser a library notebook (1st and 7th) carries the rule once and names its two fonts; without the block it carries none");
        const cutBefore = (r) => r.before.filter((p) => p.over > 2).map((p) => p.name), cuts = wk.reduce((a, r) => a + cutBefore(r).length, 0);
        ok(cuts >= 2 && wk.every((r) => cutBefore(r).every((n) => /Daily page$/.test(n))), cuts + " daily pages now run off at the bottom, by the test's own ruler (the box no longer gives way), and no other page does", wk.filter((r) => cutBefore(r).some((n) => !/Daily page$/.test(n))).map((r) => r.tag + ": " + cutBefore(r)).slice(0, 3));
        ok(wk.every((r) => r.answer && !r.answer.tight.length && cutBefore(r).every((n) => r.answer.fitted.indexOf(n) >= 0) && r.answer.fitted.length === cutBefore(r).length), "exactly those pages are shrunk; none is left cut and no page that fit is touched", wk.filter((r) => !r.answer || r.answer.tight.length || r.answer.fitted.length !== cutBefore(r).length).map((r) => r.tag + ": " + JSON.stringify(r.answer) + " cut " + cutBefore(r)).slice(0, 3));
        ok(wk.every((r) => r.after.every((p) => p.over <= 2)), "measured again with the test's own ruler, nothing on any page is cut", wk.filter((r) => r.after.some((p) => p.over > 2)).map((r) => r.tag + ": " + r.after.filter((p) => p.over > 2).map((p) => p.name + " " + p.over)).slice(0, 3));
        const fits = [].concat.apply([], wk.map((r) => r.after.filter((p) => p.fit).map((p) => +p.fit)));
        ok(fits.length === cuts && fits.every((k) => k >= 90 && k <= 98 && k % 2 === 0), "each shrunk page is at 90–98% (met: " + Array.from(new Set(fits)).sort().join(", ") + ")", fits);
        ok(wk.every((r) => r.answer.fitted.length ? !r.answer.same : r.answer.same) && wk.every((r) => r.onlyBodies), "a week with nothing cut comes back the same notebook");
        const self = wk.filter((r) => r.self);
        ok(self.length === 1 && self[0].self.every((p) => p.over <= 2) && self[0].self.some((p) => p.fit), "the notebook opened by itself (👁 Look / 🖨 Print): its own script shrinks the page, and nothing is cut", self.map((r) => r.self.filter((p) => p.over > 2)));
        ok(g7.answer && g7.answer.same && !g7.answer.fitted.length && !g7.answer.tight.length && g7.before.every((p) => p.over <= 2), "a 7th grader's library week with nothing cut: no page touched", g7.answer);
      }
      ok(fr.frames === 0, "the hidden frame is gone after every run");
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
