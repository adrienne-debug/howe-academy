// node tools/lesson_fit.js <playwright folder> [chromium] — how tight each lesson page has to be set to print on one sheet, measured
// in a real browser (the printed PDFs were set by another program, and a browser breaks lines a little differently).
// 1. python3 tools/build_lessons.py … fit=0 (then fit=1, 2, 3)   2. this script each time: a page that fits keeps its number in
// tools/lesson_fit.json   3. build once more without fit=. Prints the pages that still need two sheets.
const fs = require("fs"), path = require("path"), L = path.join(__dirname, "..", "lessons"), FIT = path.join(__dirname, "lesson_fit.json");
const { chromium } = require(path.resolve(process.argv[2])), step = Number(process.env.FIT || 0);
(async () => {
  const ix = JSON.parse(fs.readFileSync(path.join(L, "index.json"), "utf8")), fit = JSON.parse(fs.readFileSync(FIT, "utf8")), b64 = f => fs.readFileSync(path.join(L, "fonts", f + ".woff2")).toString("base64");
  const face = (n, w, s, f) => "@font-face{font-family:'" + n + "';font-weight:" + w + ";font-style:" + s + ";src:url(data:font/woff2;base64," + b64(f) + ")}";
  const faces = [400, 500, 600, 700, 800].map(w => face("DM Sans", w, "normal", "dm-" + w)).concat([400, 600, 700].map(w => face("DM Sans", w, "italic", "dm-" + w + "i")), [600, 700].map(w => face("Fraunces", w, "normal", "fr-" + w)), [face("NT", 400, "normal", "nt")]).join("");
  const b = await chromium.launch({ executablePath: process.argv[3], args: ["--no-sandbox"] }), P = ix.pages.filter(p => /^math-[a-z]+-?\d/.test(p.id) || step === 0), over = [];
  const one = async p => { const t = await b.newPage(), css = fs.readFileSync(path.join(L, "pages", p.css + ".css"), "utf8"), body = fs.readFileSync(path.join(L, "pages", p.id + ".html"), "utf8");
    await t.setContent("<!doctype html><html><head><style>" + faces + css + "</style></head><body>" + body + "</body></html>"); await t.evaluate(() => document.fonts.ready);
    const pdf = (await t.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1"), n = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length; await t.close(); if (n > 1) over.push(p.id + " " + n); else { const k = p.id.replace(/^math-/, ""); if (step && fit[k] == null) fit[k] = step; if (!step && /^[a-z]+-?\d/.test(k)) fit[k] = 0; } };
  for (let i = 0; i < P.length; i += 6) await Promise.all(P.slice(i, i + 6).map(one));
  fs.writeFileSync(FIT, JSON.stringify(Object.fromEntries(Object.entries(fit).filter(([k]) => ix.pages.some(p => p.id === "math-" + k)).sort((a, b) => a[0] < b[0] ? -1 : 1)))+"\n"); console.log("more than one sheet:", over.length, over.join(", ")); await b.close();
})();
