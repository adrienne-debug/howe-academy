// 📄 PDFLINES — the writing lines and striped bars that were on the screen but not in the 🖨 Print PDF (found 2026-12-28: the lines under
// "Something I learned or figured out today", 3rd grade and up). html2canvas 1.4.1 draws linear-gradient, not repeating-linear-gradient.
// Run: node test_pdf_lines.js
"use strict";
const fs = require("fs"), path = require("path"), SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let ok = 0, bad = 0; const t = (n, c, x) => { if (c) { ok++; console.log("  ok  - " + n); } else { bad++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } }, J = JSON.stringify;
const w = {}; new Function("window", "document", SRC)(w, undefined); const N = w.HoweNotebooks, S = N.pdfStripe;
t("one block, dated", SRC.split("// PDFLINES_START").length === 2 && /2026-12-28/.test(SRC.slice(SRC.indexOf("// PDFLINES_START"), SRC.indexOf("// PDFLINES_END"))));
t("it runs in the PDF maker, before the pages are captured, and nowhere else", (SRC.match(/pdfStripes\(/g) || []).length === 2 && SRC.indexOf("pdfStripes(d);") > SRC.indexOf("function toPdf(") && SRC.indexOf("pdfStripes(d);") < SRC.indexOf("return h2c(pg"));
// as a browser words it (computed style)
t("writing lines", J(S("repeating-linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0) 23.5px, rgb(203, 213, 225) 23.5px, rgb(203, 213, 225) 25px)")) === J({ image: "linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0) 23.5px, rgb(203, 213, 225) 23.5px, rgb(203, 213, 225) 25px)", size: "100% 25px" }));
t("a striped bar", J(S("repeating-linear-gradient(90deg, rgb(1, 2, 3) 0px, rgb(1, 2, 3) 12px, rgb(4, 5, 6) 12px, rgb(4, 5, 6) 22px)")) === J({ image: "linear-gradient(90deg, rgb(1, 2, 3) 0px, rgb(1, 2, 3) 12px, rgb(4, 5, 6) 12px, rgb(4, 5, 6) 22px)", size: "22px 100%" }));
t("two places on one color", S("repeating-linear-gradient(to bottom, transparent 0px 32px, rgb(1, 2, 3) 32px 34px)").size === "100% 34px");
[["a slanted stripe", "repeating-linear-gradient(135deg, red 0px, red 12px)"], ["a plain gradient", "linear-gradient(red, blue)"], ["two pictures at once", "repeating-linear-gradient(red 0px, red 5px), url(x.png)"], ["no length", "repeating-linear-gradient(red, blue)"], ["percent", "repeating-linear-gradient(red 0%, blue 10%)"], ["starts part way", "repeating-linear-gradient(red 5px, blue 10px)"], ["none", "none"], ["nothing", null]].forEach(x => t(x[0] + " is left as it was", S(x[1]) === null, S(x[1])));
// the stripes the notebooks really use: every straight one can be drawn
const used = [...SRC.matchAll(/repeating-linear-gradient\(((?:[^()]|\([^()]*\))*)\)/g)].map(m => m[1].replace(/\\n/g, " ").replace(/["'] *\+[^+]*\+ *["']|\{\{[^}]*\}\}|var\([^)]*\)/g, "red").replace(/\s+/g, " ").trim()).filter(x => /px$/.test(x) && !/135deg|45deg|…/.test(x) && !/["+]|redpx/.test(x));
t("the notebooks' own straight stripes: " + used.length, used.length >= 5 && used.every(x => S("repeating-linear-gradient(" + x + ")")), used.filter(x => !S("repeating-linear-gradient(" + x + ")")));
// on a page: only what can be turned is touched
{ const mk = b => ({ b, style: {} }), els = [mk("none"), mk("repeating-linear-gradient(red 0px, red 5px)"), mk("repeating-linear-gradient(45deg, red 0px, red 5px)")], src = SRC.slice(SRC.indexOf("  // PDFLINES_START"), SRC.indexOf("  // PDFLINES_END"));
  const run = new Function(src + "\nreturn pdfStripes;")(), n = run({ defaultView: { getComputedStyle: e => ({ backgroundImage: e.b }) }, querySelectorAll: () => els }); t("one box changed, the others left alone", n === 1 && els[1].style.backgroundSize === "100% 5px" && !Object.keys(els[0].style).length && !Object.keys(els[2].style).length); t("a page it cannot read is left as it was", run({}) === 0); }
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
