// 📐 The app's side of "a page that runs off is shrunk to fit" (NBFITWARN; Andrew 2026-12-18: "pages are a fixed size, so anything
// too tall gets cut off without warning", and 2026-12-20: "if a page runs off shouldnt the builder be smart and adjust things to
// make it work?"). The rule itself is notebooks.js NB_AUTOFIT (test_nb_autofit.js measures it in Chrome); this is index.html.
// Run: node test_nb_fit_warn.js
// What this checks:
//   • one marked block + four one-line calls (Look / Print, PDF, Print days, Send); taken out by its fixture → the app before,
//     byte for byte
//   • 📄 PDF, Print days and 📱 Send are made from the fitted notebook (the call comes before the PDF is built / the copy is
//     saved); 👁 Look / 🖨 Print is never held up (its call comes after the notebook has opened and is not awaited); the parent
//     guide is never touched
//   • nbFitBake: a notebook that does not carry the rule goes through untouched and the builder is not asked; the builder's
//     fitted notebook is what comes back; no answer, or an error, = the notebook exactly as it was
//   • the note: only for a page still cut after shrinking, never from the automatic (quiet) tablet build; the pages by name,
//     six at most and then "and N more"
//   • it writes nothing of its own: no Firebase, no storage in the block
// Names in here are made up.
const fs = require("fs"), path = require("path"), vm = require("vm");
const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FIX = require(path.join(__dirname, "test_fixtures", "nb_fit_warn_out.js"));
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };

console.log("the block and its four calls");
const A = idx.indexOf("// NBFITWARN_START"), END = "// NBFITWARN_END\n", B = idx.indexOf(END);
ok(A > 0 && B > A && once(idx, "// NBFITWARN_START") && once(idx, "// NBFITWARN_END"), "one NBFITWARN block, marked start and end");
const block = idx.slice(A, B + END.length);
const before = FIX.out(idx);
ok(before.length === idx.length - block.length - FIX.LINES.join("").length && !/nbFit|NBFITWARN/.test(before), "the fixture takes out the block and four lines, and nothing of it is left");
ok(FIX.out(before) === before, "a tree without it comes back as it is");
const fn = (name) => { const a = idx.indexOf("async function " + name + "("), b = idx.indexOf("\n}\n", a); return idx.slice(a, b); };
{
  const open = fn("haNbOpen"), pdf = fn("haNbPdf"), days = fn("nbPdPrint"), send = fn("nbtSend");
  ok(open.indexOf(FIX.LINES[0]) > open.indexOf("lib.openHtml(html, fname);") && open.indexOf("lib.openHtml(html, fname);") > 0 && !/await[^\n]*nbFit/.test(open), "👁 Look / 🖨 Print: its call comes after the notebook has opened and is not awaited (never held up)");
  ok(pdf.indexOf(FIX.LINES[1]) > 0 && pdf.indexOf(FIX.LINES[1]) < pdf.indexOf("const html=(which===\"parent\")") && pdf.indexOf("const html=(which===\"parent\")") < pdf.indexOf("await lib.toPdf("), "📄 PDF: the notebook is fitted before the PDF is made from it");
  ok(days.indexOf(FIX.LINES[2]) > days.indexOf("nbPdFilterHtml(") && days.indexOf(FIX.LINES[2]) < days.indexOf("await lib.toPdf(f.html"), "Print days: the chosen days' pages are fitted before their PDF is made");
  ok(send.indexOf(FIX.LINES[3]) > 0 && send.indexOf(FIX.LINES[3]) < send.indexOf("const student=(out&&out.student)") && send.indexOf("const student=(out&&out.student)") < send.indexOf("await db.ref().update(upd);") && /nbFitBake\(kid,out\.student,quiet\)/.test(FIX.LINES[3]),
    "📱 Send: the copy is fitted before it is saved, and the automatic build is told to stay quiet");
  ok(/which!=="parent"/.test(FIX.LINES[0]) && /which!=="parent"/.test(FIX.LINES[1]) && !/out\.parent/.test(FIX.LINES.join("")), "the parent guide is never touched");
}
ok(!/db\.ref|firebase|localStorage|sessionStorage|\.set\(|\.update\(|\.remove\(/.test(block) && !/🔀/.test(block) && !/https?:\/\//.test(block), "the block writes nothing of its own: no Firebase, no storage; no 🔀, no outside address");

console.log("the words Mom sees");
const sand = { cap: (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1), alerts: [], window: {}, Promise };
sand.alert = (m) => sand.alerts.push(m); vm.createContext(sand); vm.runInContext(block + "\nthis.nbFitText=nbFitText;this.nbFitBake=nbFitBake;this.nbFitTell=nbFitTell;", sand);
{
  const one = sand.nbFitText("sam", ["Reading Play — Week 31"]), many = sand.nbFitText("sam", ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"]);
  ok(/^⚠ Sam's notebook:/.test(one) && /made this page smaller to fit, and something is still cut off at the edge:\n• Reading Play — Week 31\n/.test(one) && /Look at it before you print/.test(one), "one page: named, said as one", one);
  ok(/these 8 pages smaller/.test(many) && /• P6\n• and 2 more/.test(many) && !/P7/.test(many) && /Look at them before you print/.test(many), "many pages: six by name, then \"and 2 more\"", many);
}
(async function () {
  console.log("nbFitBake");
  const MARK = '<html><head><script id="nb-autofit">x</script></head><body>pages</body></html>', PLAIN = "<html><body>an older kid's notebook</body></html>";
  let asked = 0, answer = null;
  const reset = () => { asked = 0; sand.alerts.length = 0; };
  ok(await sand.nbFitBake("sam", MARK) === MARK, "no builder loaded: the notebook as it was");
  sand.window.HoweNotebooks = { autoFitHtml: (h) => { asked++; if (answer === "throw") throw new Error("boom"); return Promise.resolve(typeof answer === "function" ? answer(h) : answer); } };
  reset(); ok(await sand.nbFitBake("sam", PLAIN) === PLAIN && asked === 0, "a notebook that does not carry the rule (not Pre-K / K): untouched, and the builder is not asked");
  reset(); answer = (h) => ({ html: h.replace("pages", "fitted pages"), fitted: ["Daily Page — Monday"], tight: [] });
  ok(await sand.nbFitBake("sam", MARK) === MARK.replace("pages", "fitted pages") && asked === 1 && sand.alerts.length === 0, "pages shrunk to fit: the fitted notebook comes back, and nothing is said");
  reset(); answer = (h) => ({ html: h, fitted: [], tight: [] });
  ok(await sand.nbFitBake("sam", MARK) === MARK && sand.alerts.length === 0, "every page fits: the same notebook, nothing said");
  reset(); answer = (h) => ({ html: h + "<!--90-->", fitted: ["Daily Page — Monday"], tight: ["Reading Play — Week 31"] });
  ok(await sand.nbFitBake("sam", MARK) === MARK + "<!--90-->" && sand.alerts.length === 1 && /Reading Play — Week 31/.test(sand.alerts[0]) && !/Daily Page/.test(sand.alerts[0]), "a page still cut after shrinking: one note, naming that page only (not the ones that now fit)", sand.alerts);
  reset(); ok(await sand.nbFitBake("sam", MARK, true) === MARK + "<!--90-->" && sand.alerts.length === 0, "the automatic (quiet) build: the fitted copy, and never a note");
  reset(); answer = null; ok(await sand.nbFitBake("sam", MARK) === MARK && sand.alerts.length === 0, "no answer (fonts not loaded, frame too slow): the notebook exactly as it was, nothing said");
  reset(); answer = "throw"; ok(await sand.nbFitBake("sam", MARK) === MARK && sand.alerts.length === 0, "the builder fails: the notebook exactly as it was, nothing said");
  reset(); answer = (h) => ({ html: h, fitted: [], tight: ["Daily Page — Friday"] }); sand.nbFitTell("sam", { student: MARK }); await new Promise(r => setTimeout(r, 20));
  ok(sand.alerts.length === 1 && /Daily Page — Friday/.test(sand.alerts[0]), "beside an opened notebook (Look / Print): the same note, and nothing else happens");
  reset(); sand.nbFitTell("sam", null); sand.nbFitTell("sam", {}); await new Promise(r => setTimeout(r, 10)); ok(asked === 0 && sand.alerts.length === 0, "nothing built: nothing asked");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
