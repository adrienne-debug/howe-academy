// 📐 A Pre-K / K page that runs off the paper shrinks itself to fit (NB_AUTOFIT; Andrew 2026-12-20: "if a page runs off shouldnt
// the builder be smart and adjust things to make it work?", after the page-fit audit of 2026-12-18).
// Run: node test_nb_autofit.js        (runs the rule in Chrome, headless, when one is on this machine: CHROME_BIN, else Google
//                                      Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip that half)
// What this checks:
//   • one marked block in notebooks.js + two guarded hook lines (generate, the export); cut out → every notebook the old one
//   • off a browser (here, in Node) the builder's text is byte for byte what it was: nothing is added, nothing can be measured
//   • in Chrome, on real notebooks:
//       – a Pre-K / K notebook carries the rule as one small script; an older kid's notebook does not
//       – today's notebooks (every Pre-K look, easy and hard weeks): no page is touched — the notebook comes back the same
//       – the same weeks built without the four fit fixes (PK_NUMFIT, PK_NAMEFIT, PK_RECAPFIT, RP_TRACEFIT cut out), so pages
//         really run off: each cut daily page is shrunk, by 10% at most, and measured again nothing on it is cut; every other
//         page is untouched; doing it twice changes nothing more
//       – a page that 10% cannot save (igh + ough traced three times) is named as still cut, at 90%
//       – the notebook opened by itself (👁 Look / 🖨 Print) fits its own pages, the same way
//       – a notebook whose fonts did not load: no answer, nothing touched
// Names and decks in here are made up.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const nbFile = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(nbFile, "utf8"), idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 800) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const cutBlock = (s, n) => { const a = s.indexOf("  // " + n + "_START"), e = "  // " + n + "_END\n", b = s.indexOf(e); if (a < 0 || b < a) throw new Error(n + " not found"); return s.slice(0, a) + s.slice(b + e.length); };

console.log("the block");
const A = src.indexOf("  // NB_AUTOFIT_START"), B = src.indexOf("  // NB_AUTOFIT_END\n");
ok(A > 0 && B > A && once(src, "// NB_AUTOFIT_START") && once(src, "// NB_AUTOFIT_END"), "one NB_AUTOFIT block, marked start and end");
const block = src.slice(A, B), oldSrc = cutBlock(src, "NB_AUTOFIT");
const HOOKS = ['    if (out && juLike && typeof nbafDoc === "function") out = Object.assign({}, out, { student: nbafDoc(out.student) });   // NB_AUTOFIT: a Pre-K / K notebook fits its own pages as it opens\n',
  '    autoFitHtml: (typeof nbafHtml === "function" ? nbafHtml : null),   // NB_AUTOFIT: a notebook with its too-big pages shrunk to fit (index.html NBFITWARN)\n'];
// LIBPAGEFIT (2026-12-23, test_nb_libfit.js): the 📚 library notebooks carry this same rule through their own block, the one other place that names it
ok(HOOKS.every(h => once(src, h)) && !/nbaf|NBAF|NB_AUTOFIT/.test(HOOKS.reduce((s, h) => s.replace(h, ""), cutBlock(oldSrc, "LIBPAGEFIT"))), "two hook lines outside it (generate, the export), both guarded, and nothing else (but the library notebooks' own block)");
ok(!/🔀/.test(block) && !/https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage/.test(block), "no 🔀, no outside address, no child's or family's name, no storage");
ok(/for \(; k >= 90; k -= 2\)/.test(block) && /var w = body\.offsetWidth, h = body\.offsetHeight[^\n]*k = 98/.test(block), "the rule: 2% at a time from 98%, never under 90%");
const load = (code) => { const w = {}; new Function("window", code)(w); return w.HoweNotebooks; };
const NB = load(src), OLD = load(oldSrc);
ok(typeof NB.autoFitHtml === "function" && OLD.autoFitHtml === null, "the builder offers autoFitHtml; with the block cut out it offers none (the app then leaves every notebook alone)");

console.log("off a browser the builder's text is what it was");
const dates = { monday: "November 30, 2026", tuesday: "December 1, 2026", wednesday: "December 2, 2026", thursday: "December 3, 2026", friday: "December 4, 2026" };
{
  const mi = (subject, list) => list.map(p => ({ subject, prompt: String(p), status: "active", tier: "daily" }));
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), items = [].concat(mi("Letters", AZ), mi("Numbers", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), mi("Shapes", ["Parallelogram", "Circle", "Star"]), mi("Colors", ["Purple", "Red"]));
  const looks = Object.keys(NB.themes).map(k => ["kid9", k]).concat(Object.keys(NB.GENERATORS).map(k => [k, ""])); const diff = [];
  looks.forEach(([kid, look]) => { const c = () => ({ weekNum: "week31", weekDates: "Nov 30 – Dec 4, 2026", masteryItems: JSON.parse(JSON.stringify(items)), notebookTheme: look, nbLevel: {}, reviewCap: 0, kidName: "Wilhelminabartholomew",
      weekData: { dates, tasks: Object.keys(dates).map(d => ({ who: kid, day: d, title: "school" })) }, numberCursor: { week: 31, from: 56, adv: 5 } });
    let a, b; try { a = JSON.stringify(NB.generate(kid, c())); b = JSON.stringify(OLD.generate(kid, c())); } catch (e) { a = "threw " + e.message; b = a; }
    if (a !== b || /nb-autofit/.test(a)) diff.push(kid + "/" + look); });
  ok(looks.length >= 14 && !diff.length, looks.length + " notebooks (every Pre-K look, every kid's own builder): byte for byte as before, no script added", diff.slice(0, 5));
  ok(NB.autoFitHtml("<html></html>") instanceof Promise, "autoFitHtml answers with a promise");
}

(async function () {
  ok(await NB.autoFitHtml("<html><head></head><body></body></html>") === null, "where nothing can be drawn it has no answer (null): the app keeps the notebook as it was");
  const chrome = process.env.CHROME_BIN || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(p => fs.existsSync(p)) || "";
  if (process.env.NO_CHROME) console.log("the rule itself, in Chrome — SKIPPED (NO_CHROME is set)");
  else if (!chrome || !fs.existsSync(chrome)) console.log("the rule itself, in Chrome — SKIPPED (no Chrome found; set CHROME_BIN)");
  else {
    console.log("the rule itself, in Chrome, on real notebooks");
    let old4 = src; ["PK_NUMFIT", "PK_NAMEFIT", "PK_RECAPFIT", "RP_TRACEFIT"].forEach((n) => { old4 = cutBlock(old4, n); });   // today's builder with the four fit fixes out: pages really run off
    const cut = (name) => { const a = idx.indexOf("const " + name + "=["); let d = 0, i = idx.indexOf("[", a); const s = i; for (; i < idx.length; i++) { if (idx[i] === "[") d++; else if (idx[i] === "]") { d--; if (!d) break; } } return idx.slice(s, i + 1); };
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-autofit-")), oldFile = path.join(dir, "old4.js"), page = path.join(dir, "run.html");
    fs.writeFileSync(oldFile, old4);
    // an independent ruler (not the rule's own): the furthest any words or box of a page run past the page or a hiding box on it
    const RULER = function (doc) {
      return Array.prototype.map.call(doc.querySelectorAll(".page"), function (pg) {
        var pr = pg.getBoundingClientRect(), over = 0, lab = pg.previousElementSibling;
        var clip = function (el) { var c = { r: pr.right, b: pr.bottom }, a = el; while (a && a !== pg.parentElement) { var cs = getComputedStyle(a); if (cs.overflow !== "visible" || cs.overflowY !== "visible") { var r = a.getBoundingClientRect(); c.b = Math.min(c.b, r.bottom); c.r = Math.min(c.r, r.right); } a = a.parentElement; } return c; };
        var tw = doc.createTreeWalker(pg, 4), t;
        while ((t = tw.nextNode())) { if (!t.nodeValue.trim() || /^(STYLE|SCRIPT)$/.test(t.parentElement.nodeName)) continue; var c = clip(t.parentElement), rg = doc.createRange(); rg.selectNodeContents(t);
          Array.prototype.forEach.call(rg.getClientRects(), function (r) { if (r.width < 1 || r.height < 1) return; over = Math.max(over, r.right - c.r, (r.bottom - c.b) - r.height * 0.25); }); }
        Array.prototype.forEach.call(pg.querySelectorAll("svg, img, [class*=card], [class*=box], table"), function (el) { var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || getComputedStyle(el).position === "absolute") return;
          var c = clip(el.parentElement || el); over = Math.max(over, r.right - c.r - 1, r.bottom - c.b - 1); });
        var body = pg.querySelector(".body"), br = body ? body.getBoundingClientRect() : null, foot = pg.querySelector(".footer"), fr = foot ? foot.getBoundingClientRect() : null;
        return { name: lab ? lab.textContent.trim() : "", over: Math.round(over * 10) / 10, fit: body ? body.getAttribute("data-nb-fit") : null,
          bodyW: br ? Math.round(br.width) : 0, footGap: (br && fr) ? Math.round((fr.top - br.bottom) * 10) / 10 : 0, footIn: fr ? Math.round((pr.bottom - fr.bottom) * 10) / 10 : 0 }; });
    }.toString();
    const RUN = function () {
      var dates = { monday: "November 30, 2026", tuesday: "December 1, 2026", wednesday: "December 2, 2026", thursday: "December 3, 2026", friday: "December 4, 2026" };
      var mi = function (subject, list, status) { return list.map(function (p) { return { subject: subject, prompt: String(p), status: status || "active", tier: "daily" }; }); };
      var AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), az = AZ.map(function (l) { return l.toLowerCase(); }), n20 = []; for (var i = 1; i <= 20; i++) n20.push(i);
      var BASE = [].concat(mi("Letters", AZ), mi("Lowercase", az), mi("Letter Sounds", az), mi("Numbers", n20));
      var DECK = { short: BASE.concat(mi("Shapes", ["Circle", "Star", "Oval", "Heart", "Kite"]), mi("Colors", ["Red", "Blue", "Pink", "Gray", "Green"])),
        long: BASE.concat(mi("Shapes", ["Parallelogram", "Semicircle", "Trapezoid", "Rectangle", "Pentagon"]), mi("Colors", ["Purple", "Orange", "Yellow", "Brown", "Silver"])) };
      var EVERY = { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true }, STRIP = { abc: { days: EVERY }, daysSeasons: { days: EVERY }, thisMonth: { days: EVERY } };
      var ctx = function (kid, look, x) { var items = DECK[x.deck || "short"].concat(x.teams ? mi("Letter Teams", x.teams, "introduction") : []);
        var c = { weekNum: "week31", weekDates: "Nov 30 – Dec 4, 2026", masteryItems: items, notebookTheme: look, nbLevel: {}, reviewCap: 0, weekData: { dates: dates, tasks: Object.keys(dates).map(function (d) { return { who: kid, day: d, title: "school" }; }) },
          letterCursor: { week: 31, idx: 12, adv: 5 }, numberCursor: { week: 31, from: x.num || 1, adv: 5 }, extraPages: x.strip ? STRIP : {}, units: [] };
        if (x.name) c.kidName = x.name; if (x.pic) { c.countPic = "emoji"; c.countEmoji = "🚒"; } return c; };
      var draw = function (html, runScripts) { return new Promise(function (res) { var f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-12000px;top:0;width:1000px;height:1300px;border:0;visibility:hidden";
        f.onload = function () { var d = f.contentDocument; d.fonts.ready.then(function () { setTimeout(function () { var r = RULER(d); f.remove(); res(r); }, runScripts ? 900 : 80); }); };
        f.srcdoc = runScripts ? html : html.replace(/<script id="nb-autofit">[\s\S]*?<\/script>/, ""); document.body.appendChild(f); }); };
      var N = window.NBS, looks = Object.keys(N["new"].themes), own = Object.keys(N["new"].GENERATORS).filter(function (k) { return N["new"].GENERATORS[k].prek; }), older = Object.keys(N["new"].GENERATORS).filter(function (k) { return !N["new"].GENERATORS[k].prek; });
      var HARD = { deck: "long", num: 56, strip: 1, pic: 1, name: "Wilhelminabartholomew", teams: ["igh", "ough"] };
      var cases = [];
      looks.forEach(function (L, i) { cases.push({ tag: L + " · easy", which: "new", kid: "kid9", look: L, x: { teams: ["ck", "sh"] } }, { tag: L + " · hard", which: "new", kid: "kid9", look: L, x: HARD });
        cases.push({ tag: L + " · old, " + ["a 14-letter name", "a 15-letter name"][i % 2] + ", number 56, long words, a strip", which: "old", kid: "kid9", look: L, x: { name: ["Jacquelinemaya", "Alexandriamarie"][i % 2], deck: "long", num: 56, strip: 1, pic: 1 } }); });
      own.forEach(function (k) { cases.push({ tag: "family look " + k + " · hard", which: "new", kid: k, look: "", x: { deck: "long", num: 56, strip: 1, pic: 1, teams: ["igh", "ough"] } }, { tag: "family look " + k + " · old, long words + strip", which: "old", kid: k, look: "", x: { deck: "long", num: 56, strip: 1, pic: 1 } }); });
      cases.push({ tag: "old, igh + ough", which: "old", kid: "kid9", look: looks[2], x: { teams: ["igh", "ough"] }, tight: 1 }, { tag: "no fonts", which: "old", kid: "kid9", look: looks[0], x: { name: "Jacquelinemaya" }, nofont: 1 });
      return (async function () { var res = [], fit = N["new"].autoFitHtml;
        for (var i = 0; i < cases.length; i++) { var c = cases[i], html = N[c.which].generate(c.kid, ctx(c.kid, c.look, c.x)).student, o = { tag: c.tag, which: c.which, tight: !!c.tight, nofont: !!c.nofont };
          o.scripts = (html.match(/<script id="nb-autofit">/g) || []).length;
          if (c.nofont) html = html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace(/@font-face\{[^}]*\}/g, "");
          var r = await fit(html); o.answer = r ? { fitted: r.fitted, tight: r.tight, same: r.html === html } : null;
          if (r && !c.nofont) { o.before = await draw(html, false); o.after = await draw(r.html, false);
            var r2 = await fit(r.html); o.again = r2 ? { same: r2.html === r.html, fitted: r2.fitted, tight: r2.tight } : null;
            o.onlyBodies = r.html.replace(/(<div class="body(?: [^"]*)?") style="[^"]*" data-nb-fit="\d+"/g, "$1") === html;   // a page's middle carries no style of its own in these notebooks
            if (c.which === "old" && i % 4 === 2) o.self = await draw(html, true); }   // the notebook opened by itself: its own script does the fitting
          o.frames = document.querySelectorAll("iframe").length; res.push(o); }
        var og = older.length ? N["new"].generate(older[0], ctx(older[0], "", {})).student : ""; res.push({ tag: "older", olderScripts: (og.match(/id="nb-autofit"/g) || []).length, olderKid: older[0] || "" });
        return res; })();
    }.toString();
    fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><body><pre id="out">PENDING</pre><script>var LT_STAGES=' + cut("LT_STAGES") + ";var WF_STAGES=" + cut("WF_STAGES") + ';</script>' +
      '<script src="file://' + oldFile + '"></script><script>var NBS={old:window.HoweNotebooks};</script><script src="file://' + nbFile + '"></script><script>NBS["new"]=window.HoweNotebooks;\nvar RULER=' + RULER + ";\n(" + RUN + ")().then(function(r){document.getElementById('out').textContent='RESULT'+JSON.stringify(r)+'ENDRESULT';})" +
      ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e&&e.stack||e)})+'ENDRESULT';});\n</script>");
    const res = await new Promise((resolve) => {
      const p = cp.spawn(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--window-size=1100,1400",
        "--virtual-time-budget=36000000", "--dump-dom", "file://" + page], { stdio: ["ignore", "pipe", "ignore"] });
      let buf = ""; p.stdout.on("data", d => { buf += d; });
      const t = setTimeout(() => { try { p.kill(); } catch (e) {} }, 540000);
      p.on("close", () => { clearTimeout(t); const m = /RESULT([\s\S]*?)ENDRESULT/.exec(buf); let r = null; try { r = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {} resolve(r); });
    });
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    if (!Array.isArray(res)) ok(false, "the Chrome run finished", res && res.error);
    else {
      const older = res.filter(r => r.tag === "older")[0] || {}, rs = res.filter(r => r.tag !== "older");
      const nw = rs.filter(r => r.which === "new"), old = rs.filter(r => r.which === "old" && !r.tight && !r.nofont), tight = rs.filter(r => r.tight)[0], nf = rs.filter(r => r.nofont)[0];
      if (nw.every(r => r.answer === null)) console.log("  (the notebook's fonts did not load on this machine, so the rule gave no answer — the measuring half is SKIPPED)");
      else {
        ok(rs.every(r => r.scripts === 1) && older.olderKid && older.olderScripts === 0, "in a browser a Pre-K / K notebook carries the rule once; an older kid's notebook (" + older.olderKid + ") does not");
        ok(nw.length >= 20 && nw.every(r => r.answer && r.answer.same && !r.answer.fitted.length && !r.answer.tight.length), nw.length + " of today's notebooks (every look, easy and hard weeks): no page touched, the notebook comes back the same", nw.filter(r => !r.answer || !r.answer.same).map(r => r.tag + ": " + JSON.stringify(r.answer)).slice(0, 3));
        const cutBefore = (r) => r.before.filter(p => p.over > 2).map(p => p.name);
        ok(old.length >= 11 && old.every(r => r.answer && cutBefore(r).length >= 1), old.length + " notebooks without the four fixes: pages really run off (" + old.reduce((a, r) => a + cutBefore(r).length, 0) + " of them, by the test's own ruler)", old.filter(r => !r.answer || !cutBefore(r).length).map(r => r.tag));
        ok(old.every(r => r.answer && r.answer.fitted.length >= 1 && !r.answer.tight.length && cutBefore(r).every(n => r.answer.fitted.indexOf(n) >= 0)), "every one of those pages is shrunk, and none is left cut", old.filter(r => !r.answer || r.answer.tight.length || !cutBefore(r).every(n => r.answer.fitted.indexOf(n) >= 0)).map(r => r.tag + ": " + JSON.stringify(r.answer) + " cut " + cutBefore(r)).slice(0, 3));
        ok(old.every(r => r.after.every(p => p.over <= 2)), "measured again with the test's own ruler, nothing on any page is cut", old.filter(r => r.after.some(p => p.over > 2)).map(r => r.tag + ": " + r.after.filter(p => p.over > 2).map(p => p.name + " " + p.over)).slice(0, 3));
        const fits = [].concat.apply([], old.map(r => r.after.filter(p => p.fit).map(p => +p.fit)));
        ok(fits.length >= 20 && fits.every(k => k >= 90 && k <= 98 && k % 2 === 0), "each shrunk page is at 90–98% (met: " + Array.from(new Set(fits)).sort().join(", ") + ")", fits);
        ok(old.every(r => r.after.every((p, i) => !!p.fit === (r.answer.fitted.indexOf(p.name) >= 0) && (p.fit || p.over === r.before[i].over))), "a page that fit is not touched: only the pages named are shrunk", old.filter(r => !r.after.every((p, i) => !!p.fit === (r.answer.fitted.indexOf(p.name) >= 0))).map(r => r.tag).slice(0, 3));
        ok(old.every(r => r.after.every((p, i) => p.bodyW === r.before[i].bodyW && Math.abs(p.footGap - r.before[i].footGap) <= 0.6 && Math.abs(p.footIn - r.before[i].footIn) <= 0.6)), "a shrunk page keeps its width, and its footer stays where it was at the bottom of the sheet", old.map(r => r.after.map((p, i) => [p.bodyW - r.before[i].bodyW, p.footGap - r.before[i].footGap, p.footIn])).slice(0, 2));
        ok(old.every(r => r.onlyBodies), "in the notebook's text only the shrunk pages' middle changes (its size and a mark); every other character is the same");
        ok(old.every(r => r.again && r.again.same && !r.again.fitted.length && !r.again.tight.length), "done twice, nothing more changes");
        const self = old.filter(r => r.self);
        ok(self.length >= 3 && self.every(r => r.self.every(p => p.over <= 2) && r.self.some(p => p.fit)), self.length + " notebooks opened by themselves (👁 Look / 🖨 Print): their own script shrinks the pages, and nothing is cut", self.filter(r => !r.self.every(p => p.over <= 2)).map(r => r.tag).slice(0, 3));
        ok(tight && tight.answer && tight.answer.tight.length === 1 && /^Reading Play/.test(tight.answer.tight[0]) && !tight.answer.fitted.length && tight.after.filter(p => p.fit === "90").length === 1, "a page 10% cannot save (igh + ough three times): named as still cut, left at 90%", tight && tight.answer);
        ok(nf && nf.answer === null, "a notebook whose fonts did not load: no answer, nothing touched", nf);
      }
      ok(rs.every(r => r.frames === 0), "the hidden frame is gone after every run");
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
