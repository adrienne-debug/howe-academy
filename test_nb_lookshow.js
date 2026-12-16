// 🖼️ NBLOOKSHOW — the look picker shows pictures, and a sample page before Mom changes a look (Andrew 2026-12-15, after walking the
// builder as a new kid: "the look changers to customize the look of the notebooks isnt where it needs to be either"; his "yes" to
// "a picture picker with a sample-page preview for Mom and kid"). Run: node test_nb_lookshow.js
//  (a) the marks: one NBLOOKSHOW block right after NB_LOOKPICK, its two hook lines, NBLOOKCARD in notebooks.js; the fixture puts
//      both files back; the block writes nothing itself; Mom-gated; no scrolling box; no 🔀
//  (b) notebooks.js: a library look's card gains its header colour and banner; every other card, and every notebook, as before
//  (c) the small page top: drawn only from a well-formed banner and colour
//  (d) the Customize cards: one per look for a library notebook, the one that is on marked; the pills stay for every other notebook
//  (e) the sample: the child's own daily page in that look, one page, no script, nothing saved, the app's context left as it was
//  (f) the sheet: Mom only; "Use this look" is the old save (nbSetLook), once; not offered for the look that is on or when the
//      kid picks; Close changes nothing
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), SRC = rd("notebooks.js"), FX = require("./test_fixtures/nb_lookshow_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const A = "// NBLOOKSHOW_START", E = "// NBLOOKSHOW_END\n", B0 = IX.indexOf(A), B1 = IX.indexOf(E), PRE = "// NB_LOOKPICK_END\n";
ok("one NBLOOKSHOW block, right after NB_LOOKPICK", B0 > 0 && B1 > B0 && IX.split(A).length === 2 && B0 === IX.indexOf(PRE) + PRE.length);
const BLK = IX.slice(B0, B1 + E.length), BC = code(BLK), REST = IX.slice(0, B0) + IX.slice(B1 + E.length);
ok("the block dates his words", /2026-12-15/.test(BLK) && /look changers to customize the look of the notebooks isnt where it needs to be/.test(BLK));
ok("two hook lines outside it, each waiting on the function it calls", (REST.match(/NBLOOKSHOW/g) || []).length === 2 &&
  REST.indexOf('const pills=((typeof nbLookShowPills==="function")&&nbLookShowPills(sel,lookOpts))||\'<div style="display:flex;gap:6px;flex-wrap:wrap">\'+looks+\'</div>\';') > 0 &&
  REST.indexOf('(((typeof nbLookShowMini==="function")&&nbLookShowMini(c,110)&&') > 0 && (REST.match(/nbLookShow[A-Z]/g) || []).length === 5);
const IX0 = FX.out(IX), NB0 = FX.nb(SRC);
ok("the fixture takes it out of both files without a trace, and leaves a tree without it alone", !/NBLOOKSHOW|nbLookShow|_nls[A-Z]/.test(IX0) && !/NBLOOKCARD|nlcCard0/.test(NB0) && FX.out(IX0) === IX0 && FX.nb(NB0) === NB0 && IX0.length < IX.length && NB0.length < SRC.length);
ok("the fixture is on the control chain, after the features it sits beside", /^2026-12-1[6-9]/.test(FX.controlChain));
ok("the block itself writes nothing: no database, no storage, no settings change", !/db\.ref|\.set\(|\.update\(|\.remove\(\)|HA_LS|localStorage|notebookSettings\[/.test(BC.replace(/o\.remove\(\)/g, "")));
ok("the sample sheet and the save are Mom's", /function nbLookShowOpen\(kid,key\)\{\n  if\(!momHere\(\)\) return false;/.test(BLK) && /function nbLookShowUse\(\)\{\n  const at=nbLookShowAt; if\(!at\|\|!momHere\(\)\) return false;/.test(BLK));
ok("no scrolling box in the block (nothing to jump back to the top)", !/overflow(-y)?:\s*(auto|scroll)/.test(BC));
ok("the sample is shown in a frame that can run no script", /sandbox="allow-same-origin"/.test(BLK) && !/allow-scripts/.test(BLK));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
const NA = "  // NBLOOKCARD_START", NE = "  // NBLOOKCARD_END\n", TE = "  // NBTHEME_END\n";
ok("notebooks.js: one NBLOOKCARD block, right after NBTHEME, waiting on the looks and the banner", SRC.split(NA).length === 2 && SRC.indexOf(NA) === SRC.indexOf(TE) + TE.length && SRC.indexOf(NE) > SRC.indexOf(NA) &&
  /if \(nlcCard0 && typeof nlkFind === "function" && typeof nthBand === "function"\) lookCard = function/.test(SRC));

// ── the two notebook trees ──────────────────────────────────────────────────────────────────
const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(NB0);
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook"];
const GR = { ben: "2nd Grade", cat: "4th Grade", dan: "6th Grade", sam: "7th Grade", zed: "5th Grade", zara: "4th Grade" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: GR[kid] || "3rd Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, WEEK), tasks: [].concat.apply([], Object.keys(WEEK).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":1" + i + " AM" })))) }, extraPages: {} }, extra || {});
const LIBS = ["ben", "cat", "dan", "sam"];
const looksOf = (kid) => NB.notebookOptions(kid, {}).looks.map((l) => l.key);
const BAND = /^#[0-9a-f]{6} url\('data:image\/svg\+xml,[A-Za-z0-9%._~!*()-]+'\) left center \/ auto 100% repeat-x$/;

// ── (b) the cards ───────────────────────────────────────────────────────────────────────────
console.log("(b) notebooks.js: the picture cards");
{
  const bad = [];
  LIBS.forEach((kid) => looksOf(kid).forEach((k) => { const c = NB.lookCard(k), o = OLD.lookCard(k);
    if (k === "lb-plain") { if (J(c) !== J(o)) bad.push(k + " changed"); return; }
    if (!BAND.test(c.band || "") || !/^#[0-9a-f]{6}$/.test(c.dark || "")) bad.push(k + " band/dark");
    const rest = Object.assign({}, c); delete rest.band; delete rest.dark; if (J(rest) !== J(o)) bad.push(k + " the rest of the card"); }));
  ok("every library look with colours: its card gains a header colour and a banner, the rest of the card as before; 📚 Plain as before", bad.length === 0, bad);
  const other = Object.keys(NB.themes).concat(["", "nope", null]);
  ok("every other card (the Pre-K looks, an unknown key) as before", other.every((k) => J(NB.lookCard(k)) === J(OLD.lookCard(k))));
  const gen = (N, kid, extra) => { const o = N.generate(kid, ctxFor(kid, extra)); return (o.student || "") + "<<P>>" + (o.parent || ""); };
  ok("no notebook prints differently (a library look, 📚 Plain, a kid's own, the starter)", gen(NB, "sam", { notebookTheme: "lb-navy" }) === gen(OLD, "sam", { notebookTheme: "lb-navy" }) && gen(NB, "ben", {}) === gen(OLD, "ben", {}) &&
    gen(NB, "lucy", {}) === gen(OLD, "lucy", {}) && gen(NB, "zed", {}) === gen(OLD, "zed", {}));
}

// ── the block, run with the app's pieces stood in ───────────────────────────────────────────
function world(o) {
  o = o || {};
  const S = { mom: o.mom !== false, set: [], gen: [], kidPicks: !!o.kidPicks, cur: o.cur || {}, body: [], ctxSeen: null };
  const el = (id) => S.body.find((e) => e.id === id) || null;
  const mk = () => { const e = { id: "", style: {}, _html: "", srcdoc: undefined, remove() { S.body = S.body.filter((x) => x !== e); } };
    Object.defineProperty(e, "innerHTML", { get() { return e._html; }, set(v) { e._html = v; (v.match(/<iframe id="([^"]+)"/g) || []).forEach((m) => { const f = mk(); f.id = /id="([^"]+)"/.exec(m)[1]; f.parent = e; S.frames.push(f); }); } }); return e; };
  S.frames = [];
  const document = { createElement: () => mk(), body: { appendChild: (e) => { S.body.push(e); } }, getElementById: (id) => el(id) || S.frames.find((f) => f.id === id && S.body.indexOf(f.parent) >= 0) || null };
  const window = { HoweNotebooks: o.lib === null ? null : Object.assign({}, NB, o.throws ? { generate() { throw new Error("boom"); } } : { generate(kid, c) { S.gen.push([kid, c.notebookTheme]); S.ctxSeen = c; return NB.generate(kid, c); } }), innerWidth: o.w || 1000, innerHeight: o.h || 900 };
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  S.ctx = {};
  const haNbContext = (kid) => (S.ctx[kid] = S.ctx[kid] || ctxFor(kid, { notebookTheme: S.cur[kid] || "" }));
  const nbLookOpts = (kid) => NB.notebookOptions(kid, { notebookTheme: S.cur[kid] || "", isPreK: kid === "pk" });
  const _nlpOkKey = (k) => typeof k === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(k);
  const nbLookPickOffer = (kid, oo) => { oo = oo || nbLookOpts(kid); const out = []; oo.looks.forEach((l) => { if (!l || !_nlpOkKey(l.key)) return; const c = NB.lookCard(l.key); if (c) out.push({ key: l.key, label: String(l.label), card: c }); }); return out; };
  const fns = new Function("window", "document", "esc", "cap", "momHere", "haNbContext", "nbLookOpts", "_nlpOkKey", "nbLookPickOffer", "nbLookKidPicks", "nbSetLook",
    BLK + "\nreturn { nbLookShowMini, nbLookShowPills, nbLookShowSample, nbLookShowOpen, nbLookShowUse, nbLookShowClose, at: () => nbLookShowAt };")(
    window, document, esc, cap, () => S.mom, haNbContext, nbLookOpts, _nlpOkKey, nbLookPickOffer, () => S.kidPicks, (kid, key) => { S.set.push([kid, key]); S.cur[kid] = key; });
  return Object.assign(S, fns, { el, nbLookOpts });
}

// ── (c) the small page top ──────────────────────────────────────────────────────────────────
console.log("(c) the small page top");
{
  const W = world(), oc = NB.lookCard("lb-ocean"), m = W.nbLookShowMini(oc, 96);
  ok("a library look: its header colour, its picture, its banner, three lines; nothing to read aloud", m.indexOf("background:" + oc.dark + ";") > 0 && m.indexOf("background:" + oc.band + '"') > 0 && m.indexOf("🐳") > 0 && /aria-hidden="true"/.test(m) && /width:96px/.test(m));
  ok("no banner → nothing (the caller keeps what it drew): 📚 Plain, a Pre-K look, no card", W.nbLookShowMini(NB.lookCard("lb-plain")) === "" && W.nbLookShowMini(NB.lookCard(Object.keys(NB.themes)[0])) === "" && W.nbLookShowMini(null) === "");
  const evil = [{ band: oc.band + '"><script>x</script>', dark: oc.dark }, { band: "red", dark: oc.dark }, { band: oc.band, dark: 'red" onload="x' }, { band: oc.band.replace("data:image/svg+xml", "https://x.example/a"), dark: oc.dark }];
  ok("a banner or colour that is not exactly the notebook's kind is never put on the page", evil.every((c) => W.nbLookShowMini(Object.assign({ emoji: "x" }, c)) === ""));
  ok("the picture is escaped; the width is kept sensible", W.nbLookShowMini(Object.assign({}, oc, { emoji: "<b>" })).indexOf("<b>") < 0 && /width:220px/.test(W.nbLookShowMini(oc, 9999)) && /width:60px/.test(W.nbLookShowMini(oc, 1)));
}

// ── (d) the Customize cards ─────────────────────────────────────────────────────────────────
console.log("(d) the Customize cards");
LIBS.forEach((kid) => {
  const W = world({ cur: { [kid]: looksOf(kid)[2] } }), o = W.nbLookOpts(kid), h = W.nbLookShowPills(kid, o) || "";
  const btns = h.split("<button ").slice(1);
  ok(kid + ": one card per look, in the notebook's order, each opening its sample; only the look that is on is marked", btns.length === o.looks.length && o.looks.every((l, i) => btns[i].indexOf("onclick=\"nbLookShowOpen('" + kid + "','" + l.key + "')\"") === 0 && btns[i].indexOf(">" + l.label.replace(/&/g, "&amp;") + "</span>") > 0 &&
    (btns[i].indexOf('aria-pressed="true"') > 0) === (l.key === o.current) && (btns[i].indexOf("✓") > 0) === (l.key === o.current)) && h.indexOf("nbSetLook") < 0, btns.length);
  ok(kid + ": every look with colours shows its page top; 📚 Plain shows its picture; each card is big enough to tap", btns.filter((b) => /class="nls-mini"/.test(b)).length === o.looks.length - 1 && /📚/.test(btns[0]) && btns.every((b) => /min-height:44px/.test(b) && /width:118px/.test(b)));
});
{
  const W = world();
  const pk = NB.notebookOptions("pk", { isPreK: true }), own = NB.notebookOptions("lucy", {});
  ok("a Pre-K notebook and a kid's own notebook keep their pills (no banner in their looks)", W.nbLookShowPills("pk", pk) === null && W.nbLookShowPills("lucy", own) === null && pk.looks.length > 1);
  ok("nothing to choose from, or no options yet → the pills", W.nbLookShowPills("sam", null) === null && W.nbLookShowPills("sam", { looks: [{ key: "lb-navy", label: "x" }], current: "" }) === null);
}

// ── (e) the sample ──────────────────────────────────────────────────────────────────────────
console.log("(e) the sample page");
{
  const W = world({ cur: { sam: "" } }), before = J(ctxFor("sam", { notebookTheme: "" }));
  const s = W.nbLookShowSample("sam", "lb-ember") || "";
  ok("one page: the child's first daily page, built in that look", (s.match(/<div class="page"/g) || []).length === 1 && />Monday — Daily page</.test(s) && /class="nth-band"/.test(s) && s.indexOf(NB.lookCard("lb-ember").dark) > 0 && s.indexOf("#0f766e") < 0);
  ok("it is a whole document with the notebook's own styles, and no script", /^<!DOCTYPE html>|^<html/i.test(s.trim()) && /<style/.test(s) && /<\/body><\/html>$/.test(s) && !/<script/i.test(s));
  ok("built with this child's own week and only the look changed; the app's context is left as it was", J(W.gen) === J([["sam", "lb-ember"]]) && W.ctxSeen !== W.ctx.sam && J(W.ctx.sam) === before && J(Object.assign({}, W.ctxSeen, { notebookTheme: "" })) === before);
  ok("looking saves nothing", W.set.length === 0);
  const P = world(), sp = P.nbLookShowSample("sam", "lb-plain") || "";
  ok("📚 Plain's sample is the plain page", (sp.match(/<div class="page"/g) || []).length === 1 && !/nth-band/.test(sp) && sp.indexOf("#0f766e") > 0);
  ok("a key that is not a look's kind, no notebook code yet, or a build that fails → no sample, no error", world().nbLookShowSample("sam", "x'y") === null && world({ lib: null }).nbLookShowSample("sam", "lb-navy") === null && world({ throws: true }).nbLookShowSample("sam", "lb-navy") === null);
}

// ── (f) the sheet ───────────────────────────────────────────────────────────────────────────
console.log("(f) the sheet");
{
  let W = world({ mom: false });
  ok("not Mom: no sheet, nothing built, nothing saved", W.nbLookShowOpen("sam", "lb-navy") === false && W.body.length === 0 && W.gen.length === 0 && W.nbLookShowUse() === false && W.set.length === 0);
  W = world({ cur: { sam: "lb-navy" } });
  ok("a look this notebook does not offer: no sheet", W.nbLookShowOpen("sam", "lb-ocean") === false && W.nbLookShowOpen("sam", "shark") === false && W.body.length === 0);
  ok("Mom taps Ember: the sheet opens with the sample in its frame, named, with Use this look and Close", W.nbLookShowOpen("sam", "lb-ember") === true && W.body.length === 1 && W.body[0].id === "nblookshow-ov" && /🔥 Ember/.test(W.body[0].innerHTML) && /a sample page for Sam/.test(W.body[0].innerHTML) &&
    /id="nblookshow-use" onclick="nbLookShowUse\(\)"/.test(W.body[0].innerHTML) && /onclick="nbLookShowClose\(\)"/.test(W.body[0].innerHTML) && /Nothing changes until you tap/.test(W.body[0].innerHTML) &&
    W.frames.length === 1 && /Monday — Daily page/.test(W.frames[0].srcdoc || "") && W.set.length === 0);
  ok("the page is scaled to fit the screen (no scrolling inside the sheet)", (() => { const m = /transform:scale\(([\d.]+)\)/.exec(W.body[0].innerHTML); return m && +m[1] <= 0.8 && 1056 * +m[1] <= 900 - 200; })());
  ok("tapping another card swaps the sheet (never two)", W.nbLookShowOpen("sam", "lb-plum") === true && W.body.length === 1 && /🍇 Plum/.test(W.body[0].innerHTML) && J(W.at()) === J({ kid: "sam", key: "lb-plum" }));
  ok("Use this look: the old save, once, for the look on the sheet; the sheet closes", W.nbLookShowUse() === true && J(W.set) === J([["sam", "lb-plum"]]) && W.body.length === 0 && W.at() === null && W.nbLookShowUse() === false && W.set.length === 1);
  ok("the look that is on: a sample to look at, no Use button", W.nbLookShowOpen("sam", "lb-plum") === true && !/nblookshow-use/.test(W.body[0].innerHTML) && /This look is on now/.test(W.body[0].innerHTML));
  W.nbLookShowClose();
  ok("Close: gone, nothing saved, and a late Use does nothing", W.body.length === 0 && W.at() === null && W.nbLookShowUse() === false && W.set.length === 1);
  W = world({ kidPicks: true, cur: { ben: "" } });
  ok("when the kid picks (2 or more ticked): Mom can look, but there is no Use button", W.nbLookShowOpen("ben", "lb-space") === true && !/nblookshow-use/.test(W.body[0].innerHTML) && /picks the look in Kids’ Corner/.test(W.body[0].innerHTML));
  W = world({ throws: true });
  ok("no sample can be built: the sheet says so and the look can still be used", W.nbLookShowOpen("sam", "lb-navy") === true && /id="nblookshow-none"/.test(W.body[0].innerHTML) && W.frames.length === 0 && /nblookshow-use/.test(W.body[0].innerHTML) && W.nbLookShowUse() === true && J(W.set) === J([["sam", "lb-navy"]]));
  W = world({ w: 360, h: 640 });
  ok("a phone: the page still fits the width", W.nbLookShowOpen("sam", "lb-navy") === true && (() => { const m = /transform:scale\(([\d.]+)\)/.exec(W.body[0].innerHTML); return m && 816 * +m[1] <= 360 - 24; })());
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
